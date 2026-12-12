'use strict'
const postgres=require('postgres')
const {randomBytes,createHash,randomInt,timingSafeEqual}=require('node:crypto')
const {check,field,coords,route}=require('../lib/validate')
const token=(n=24)=>randomBytes(n).toString('hex')
const hash=s=>createHash('sha256').update(String(s)).digest('hex')
let db,ready
async function init(db){
 await db.begin(async sql=>{
 await sql`SELECT pg_advisory_xact_lock(59862118)`
 await sql`CREATE TABLE IF NOT EXISTS ct_campuses(id text PRIMARY KEY,name text NOT NULL,zone text NOT NULL,admin_hash text NOT NULL,notice text NOT NULL DEFAULT '')`
 await sql`CREATE TABLE IF NOT EXISTS ct_routes(campus text REFERENCES ct_campuses(id), code text, config jsonb NOT NULL, driver_hash text, gps jsonb, PRIMARY KEY(campus,code))`
 await sql`CREATE TABLE IF NOT EXISTS ct_passes(campus text REFERENCES ct_campuses(id), pin text, secret_hash text NOT NULL, label text NOT NULL, expires bigint NOT NULL, PRIMARY KEY(campus,pin))`
 await sql`CREATE INDEX IF NOT EXISTS ct_pass_keys ON ct_passes(campus,secret_hash)`
 await sql`CREATE TABLE IF NOT EXISTS ct_boarding(campus text, pin text, proof text NOT NULL, until_ms bigint NOT NULL, PRIMARY KEY(campus,pin), UNIQUE(campus,proof), FOREIGN KEY(campus,pin) REFERENCES ct_passes(campus,pin) ON DELETE CASCADE)`
 await sql`CREATE TABLE IF NOT EXISTS ct_runs(campus text,code text,session_hash text NOT NULL,updated bigint NOT NULL, PRIMARY KEY(campus,code), FOREIGN KEY(campus,code) REFERENCES ct_routes(campus,code) ON DELETE CASCADE)`
 })
}
function ensureSetup(password){
 const secret=process.env.CAMPUS_SETUP_KEY
 check(secret&&secret.length>=32,'The deployment owner must set CAMPUS_SETUP_KEY to at least 32 characters.',503)
 check(typeof password==='string'&&timingSafeEqual(Buffer.from(hash(password)),Buffer.from(hash(secret))),'Campus setup key required.',403)
}
async function service(sql,id,code,auth,b,op){
 return sql.begin(async tx=>{
 const [r]=await tx`SELECT config FROM ct_routes WHERE campus=${id} AND code=${code} AND driver_hash=${auth} FOR UPDATE`
 check(r,'Invalid route or driver key.',403)
 const now=Date.now()
 if(op==='driver')return {ok:true}
 const [run]=await tx`SELECT * FROM ct_runs WHERE campus=${id} AND code=${code}`
 if(op==='begin'){
 check(!r.config.paused,'Service is paused by the office.',409)
 check(!run||now-Number(run.updated)>90000,'Another trip is active. End it or wait 90 seconds for GPS to expire.',409)
 const session=token()
 await tx`INSERT INTO ct_runs(campus,code,session_hash,updated) VALUES(${id},${code},${hash(session)},${now}) ON CONFLICT(campus,code) DO UPDATE SET session_hash=excluded.session_hash,updated=excluded.updated`
 await tx`UPDATE ct_routes SET gps=null WHERE campus=${id} AND code=${code}`
 return {session}
 }
 check(run&&run.session_hash===hash(b.session),'Trip ended or replaced. Start a new trip.',409)
 if(op==='stop'){
 await tx`DELETE FROM ct_runs WHERE campus=${id} AND code=${code}`
 await tx`UPDATE ct_routes SET gps=null WHERE campus=${id} AND code=${code}`
 }else{
 check(!r.config.paused,'Service is paused.',409)
 check(Number.isInteger(b.next)&&b.next>=0&&b.next<r.config.stops.length)
 check(['Low','Moderate','Full'].includes(b.load))
 const gps={...coords(b),next:b.next,load:b.load,at:now}
 await tx`UPDATE ct_runs SET updated=${now} WHERE campus=${id} AND code=${code}`
 await tx`UPDATE ct_routes SET gps=${tx.json(gps)} WHERE campus=${id} AND code=${code}`
 }
 return {ok:true}
 })
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 const send=data=>res.status(200).json(data)
 try{
 check(req.method==='POST'&&req.headers['content-type']?.startsWith('application/json'),'Use a JSON POST.',405)
 check(!req.headers['sec-fetch-site']||['same-origin','none'].includes(req.headers['sec-fetch-site']),'Origin denied.',403)
 const b=req.body
 check(b&&JSON.stringify(b).length<18000,'Request too large.')
 const op=b.op,id=b.id,auth=hash(b.key)
 if(op==='create'||op==='recover')ensureSetup(b.setup)
 const url=process.env.DATABASE_URL||process.env.POSTGRES_URL
 check(url,'Connect a Postgres database to this deployment to enable shared campuses.',503)
 if(!db)db=postgres(url,{max:2,idle_timeout:15,connect_timeout:8,prepare:false,ssl:process.env.CT_LOCAL_DB==='1'&&!process.env.VERCEL?false:'require'})
 const sql=db
 await (ready ||=init(sql).catch(e=>{ready=null;throw e}))
 if(op==='health'){
 await sql`SELECT 1`
 return send({ready:(process.env.CAMPUS_SETUP_KEY||'').length>=32})
 }
 if(op==='create'){
 const name=field(b.name,65,3),zone=field(b.zone,60),key=token(),code=token(8)
 try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{check(false,'Unknown time zone.')}
 await sql`INSERT INTO ct_campuses(id,name,zone,admin_hash) VALUES(${code},${name},${zone},${hash(key)})`
 return send({id:code,key})
 }
 check(typeof id==='string'&&/^[a-f0-9]{16}$/.test(id),'Check your campus code.')
 const [campus]=await sql`SELECT id,name,zone,notice,admin_hash FROM ct_campuses WHERE id=${id}`
 check(campus,'Campus not found.',404)
 if(op==='recover'){
 const key=token()
 await sql`UPDATE ct_campuses SET admin_hash=${hash(key)} WHERE id=${id}`
 return send({key})
 }
 const admin=campus.admin_hash===auth
 if(op==='read'){
 const rows=await sql`SELECT config,gps FROM ct_routes WHERE campus=${id} ORDER BY code`
 delete campus.admin_hash
 return send({...campus,routes:rows.map(({config,gps})=>({...config,gps:gps&&Date.now()-gps.at<=90000?gps:null}))})
 }
 if(op==='pass'){
 const [pass]=await sql`SELECT pin,label,expires FROM ct_passes WHERE campus=${id} AND secret_hash=${auth} AND expires>${Date.now()}`
 check(pass,'Pass not found, expired or revoked.',404)
 const boarding=String(randomInt(10000000,100000000))
 const until=Math.min(Date.now()+60000,Number(pass.expires))
 await sql`INSERT INTO ct_boarding(campus,pin,proof,until_ms) VALUES(${id},${pass.pin},${hash(boarding)},${until}) ON CONFLICT(campus,pin) DO UPDATE SET proof=excluded.proof,until_ms=excluded.until_ms`
 return send({label:pass.label,expires:pass.expires,boarding,until,remaining:Math.max(0,until-Date.now())})
 }
 if(op==='verify'){
 if(!admin){
 const [match]=await sql`SELECT code FROM ct_routes WHERE campus=${id} AND driver_hash=${auth}`
 check(match,'Staff key required.',403)
 }
 const proof=hash(field(b.boarding,8,8))
 const [pass]=await sql`DELETE FROM ct_boarding c USING ct_passes p WHERE c.campus=${id} AND c.proof=${proof} AND c.until_ms>${Date.now()} AND p.campus=c.campus AND p.pin=c.pin AND p.expires>${Date.now()} RETURNING p.label,p.expires`
 check(pass,'Code has expired, was used, or is invalid. Ask for a new code.',404)
 return send(pass)
 }
 if(['locate','stop','begin','driver'].includes(op))return send(await service(sql,id,field(b.code,5),auth,b,op))
 check(admin,'Invalid campus administrator key.',403)
 switch(op){
 case 'admin':return send({ok:true})
 case 'passes':{
 const q=field(b.query||'',40,0).toLowerCase()
 const passes=await sql`SELECT pin,label,expires FROM ct_passes WHERE campus=${id} AND (strpos(lower(label),${q})>0 OR strpos(lower(pin),${q})>0) ORDER BY expires DESC LIMIT 100`
 return send({passes})
 }
 case 'pause':{
 check(typeof b.paused==='boolean')
 const code=field(b.code,5)
 await sql.begin(async tx=>{
 const updated=await tx`UPDATE ct_routes SET gps=null,config=jsonb_set(config,'{paused}',to_jsonb(${b.paused}::boolean)) WHERE campus=${id} AND code=${code} RETURNING code`
 check(updated.length,'Route not found.',404)
 await tx`DELETE FROM ct_runs WHERE campus=${id} AND code=${code}`
 })
 break}
 case 'route':{
 const r=route(b.route)
 await sql.begin(async tx=>{
 await tx`INSERT INTO ct_routes(campus,code,config) VALUES(${id},${r.code},${tx.json(r)}) ON CONFLICT(campus,code) DO UPDATE SET config=excluded.config,gps=null`
 await tx`DELETE FROM ct_runs WHERE campus=${id} AND code=${r.code}`
 })
 break}
 case 'rotate':{
 const key=token()
 await sql.begin(async tx=>{
 const row=await tx`UPDATE ct_routes SET driver_hash=${hash(key)},gps=null WHERE campus=${id} AND code=${field(b.code,5)} RETURNING code`
 check(row.length,'Route not found.')
 await tx`DELETE FROM ct_runs WHERE campus=${id} AND code=${field(b.code,5)}`
 })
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
