const test=require('node:test'),assert=require('node:assert/strict')
const api=require('../api/campus')
test('two campuses, separate staff, simulated GPS, pass activation and revocation',{skip:process.env.CT_LOCAL_DB!=='1'},async()=>{
 async function call(op,fields={},status=200){
 let code,body
 await api({method:'POST',headers:{'content-type':'application/json'},body:{op,...fields}},{setHeader(){},status(s){code=s;return this},json(b){body=b}})
 assert.equal(code,status,op+' '+body?.error);return body
 }
 const a=await call('create',{name:'University A',zone:'Asia/Kolkata'}),b=await call('create',{name:'University B',zone:'UTC'})
 const route={name:'Route',code:'X',start:'07:00',end:'21:00',minutes:15,color:'#aabbff',stops:[{name:'Hostel',lat:12,lng:81},{name:'Science',lat:12.3,lng:81}]}
 await call('route',{...a,route})
 await call('route',{...a,key:b.key,route},403)
 const {key}=await call('rotate',{...a,code:'X'})
 const fields={id:a.id,key,code:'X'}
 await call('locate',{...fields,lat:12,lng:81,next:1,load:'Low'})
 const data=await call('read',{id:a.id})
 assert.equal(data.routes[0].gps.lat,12);assert.equal(data.admin_hash,undefined);assert.equal(data.routes[0].driver_hash,undefined)
 assert.deepEqual((await call('read',{id:b.id})).routes,[])
 await call('stop',fields)
 assert.equal((await call('read',{id:a.id})).routes[0].gps,null)
 const p=await call('issue',{...a,label:'Test',days:5})
 await call('pass',{id:b.id,key:p.key},404)
 await call('pass',{id:a.id,key:p.key})
 await call('verify',{...fields,pin:p.pin})
 await call('revoke',{...a,pin:p.pin})
 await call('verify',{...fields,pin:p.pin},404)
 await call('rotate',{...a,code:'X'})
 await call('driver',fields,403)
})