'use strict'
const postgres=require('postgres')
const {randomBytes,createHash}=require('node:crypto')
const {check,field,coords,route}=require('../lib/validate')
const token=(n=24)=>randomBytes(n).toString('hex')
const hash=s=>createHash('sha256').update(String(s)).digest('hex')
let db,ready
async function init(sql){
 await sql`CREATE TABLE IF NOT EXISTS ct_campuses(id text PRIMARY KEY,name text NOT NULL,zone text NOT NULL,admin_hash text NOT NULL,notice text NOT NULL DEFAULT '')`
 await sql`CREATE TABLE IF NOT EXISTS ct_routes(campus text REFERENCES ct_campuses(id), code text, config jsonb NOT NULL, driver_hash text, gps jsonb, PRIMARY KEY(campus,code))`
 await sql`CREATE TABLE IF NOT EXISTS ct_passes(campus text REFERENCES ct_campuses(id), pin text, secret_hash text NOT NULL, label text NOT NULL, expires bigint NOT NULL, PRIMARY KEY(campus,pin))`
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const send=data=>res.status(200).json(data)
 try{
 check(req.method==='POST'&&req.headers['content-type']?.startsWith('application/json'),'Use a JSON POST.',405)
 check(!req.headers['sec-fetch-site']||['same-origin','none'].includes(req.headers['sec-fetch-site']),'Origin denied.',403)
 const b=req.body
 check(b&&JSON.stringify(b).length<18000,'Request too large.')
 const url=process.env.DATABASE_URL||process.env.POSTGRES_URL
 check(url,'Connect a Postgres database to this deployment to enable shared campuses.',503)
 if(!db)db=postgres(url,{max:2,idle_timeout:15,connect_timeout:8,prepare:false,ssl:process.env.CT_LOCAL_DB==='1'?false:'require'})
 const sql=db
 await (ready ||=init(sql).catch(e=>{ready=null;throw e}))
 const op=b.op,id=b.id,auth=hash(b.key)
 if(op==='create'){
 const name=field(b.name,65,3),zone=field(b.zone,60),key=token(),code=token(8)
 try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{check(false,'Unknown time zone.')}
 await sql`INSERT INTO ct_campuses(id,name,zone,admin_hash) VALUES(${code},${name},${zone},${hash(key)})`
 return send({id:code,key})
 }
 check(typeof id==='string'&&/^[a-f0-9]{16}$/.test(id),'Check your campus code.')
 const [campus]=await sql`SELECT id,name,zone,notice,admin_hash FROM ct_campuses WHERE id=${id}`
 check(campus,'Campus not found.',404)
 const admin=campus.admin_hash===auth
 if(op==='read'){
 const rows=await sql`SELECT config,gps FROM ct_routes WHERE campus=${id} ORDER BY code`
 delete campus.admin_hash
 return send({...campus,routes:rows.map(({config,gps})=>({...config,gps:gps&&Date.now()-gps.at<=90000?gps:null}))})
 }
 if(op==='pass'){
 const [pass]=await sql`SELECT pin,label,expires FROM ct_passes WHERE campus=${id} AND secret_hash=${auth} AND expires>${Date.now()}`
 check(pass,'Pass not found, expired or revoked.',404)
 return send(pass)
 }
 if(op==='verify'){
 if(!admin){
 const [match]=await sql`SELECT code FROM ct_routes WHERE campus=${id} AND driver_hash=${auth}`
 check(match,'Staff key required.',403)
 }
 const [pass]=await sql`SELECT pin,label,expires FROM ct_passes WHERE campus=${id} AND pin=${field(b.pin,12).toUpperCase()} AND expires>${Date.now()}`
 check(pass,'Pass not found, expired or revoked.',404)
 return send(pass)
 }
 if(['locate','stop','driver'].includes(op)){
 const code=field(b.code,5)
 const [r]=await sql`SELECT config FROM ct_routes WHERE campus=${id} AND code=${code} AND driver_hash=${auth}`
 check(r,'Invalid route or driver key.',403)
 if(op==='driver')return send({ok:true})
 let gps=null
 if(op==='locate'){
 check(Number.isInteger(b.next)&&b.next>=0&&b.next<r.config.stops.length)
 check(['Low','Moderate','Full'].includes(b.load))
 gps={...coords(b),next:b.next,load:b.load,at:Date.now()}
 }
 const rows=await sql`UPDATE ct_routes SET gps=${gps?sql.json(gps):null} WHERE campus=${id} AND code=${code} AND driver_hash=${auth} RETURNING code`
 check(rows.length,'Driver access has changed.',403)
 return send({ok:true})
 }
 check(admin,'Invalid campus administrator key.',403)
 switch(op){
 case 'admin':return send({ok:true})
 case 'route':{
 const r=route(b.route)
 await sql`INSERT INTO ct_routes(campus,code,config) VALUES(${id},${r.code},${sql.json(r)}) ON CONFLICT(campus,code) DO UPDATE SET config=excluded.config,gps=null`
 break}
 case 'rotate':{
 const key=token()
 const row=await sql`UPDATE ct_routes SET driver_hash=${hash(key)},gps=null WHERE campus=${id} AND code=${field(b.code,5)} RETURNING code`
 check(row.length,'Route not found.')
 return send({key})}
 case 'remove':await sql`DELETE FROM ct_routes WHERE campus=${id} AND code=${field(b.code,5)}`;break
 case 'notice':await sql`UPDATE ct_campuses SET notice=${field(b.notice,300,0)} WHERE id=${id}`;break
 case 'issue':{
 const key=token(),pin=token(5).toUpperCase(),days=Number(b.days)
 check(Number.isInteger(days)&&days>=1&&days<=366,'Choose 1–366 days.')
 await sql`INSERT INTO ct_passes(campus,pin,secret_hash,label,expires) VALUES(${id},${pin},${hash(key)},${field(b.label,40)},${Date.now()+days*86400000})`
 return send({key,pin})}
 case 'revoke':{
 const rows=await sql`DELETE FROM ct_passes WHERE campus=${id} AND pin=${field(b.pin,12).toUpperCase()} RETURNING pin`
 check(rows.length,'Pass not found.');break}
 default:check(false,'Unknown action.')
 }
 send({ok:true})
 }catch(e){
 const status=Number.isInteger(e.status)&&e.status>=400&&e.status<=599?e.status:500
 res.status(status).json({error:status===500?'Could not reach the campus database. Check the deployment settings.':e.message})
 }
}
