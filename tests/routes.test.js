const test=require('node:test'),assert=require('node:assert/strict')
const {demo,distance,gpsStatus,simulate,trips,times,etaAt}=require('../public/logic')
const {route,coords}=require('../lib/validate')
const r={name:'Bus',code:'A1',stops:[{name:'A',lat:12,lng:80},{name:'B',lat:12.01,lng:80}],color:'#1144aa',start:'07:30',end:'08:10',minutes:20}
test('direct, transfer and disconnected trips',()=>{
 assert.equal(trips(demo.routes,'Hostel A','Main Gate')[0].length,2)
 assert.equal(trips(demo.routes,'Main Gate','Central Library')[0].length,1)
 assert.deepEqual(trips(demo.routes,'Missing','Main Gate'),[])
 assert.deepEqual(trips(demo.routes,'Main Gate','Main Gate'),[])
})
test('schedule respects daily window and stop offsets',()=>{
 assert.deepEqual(times(r),['07:30','07:50','08:10'])
 assert.deepEqual(times(r,1),['07:40','08:00'])
})
test('fresh GPS yields estimates and old positions disappear',()=>{
 const bus={...r,gps:{...r.stops[0],at:1,next:1,load:'Low'}}
 assert.ok(distance(...r.stops)>1100)
 const s=gpsStatus(bus,500)
 assert.equal(s.eta,10)
 assert.equal(etaAt(r,s,0),20)
 assert.equal(gpsStatus(bus,90002),null)
 assert.equal(gpsStatus(r,500),null)
})
test('route input checks',()=>{
 assert.deepEqual(route(r),r)
 for(const patch of [{code:'no lower'},{start:'10:00'},{minutes:0},{stops:[]},{stops:[r.stops[0],r.stops[0]]},{color:'red'}])assert.throws(()=>route({...r,...patch}))
 assert.throws(()=>coords({lat:200,lng:55}))
})
test('demo stays on a route over multiple laps',()=>{
 demo.routes.forEach((r,i)=>{for(let t=0;t<8000;t+=7){
 const s=simulate(r,i,t);assert.ok(r.stops[s.next]);assert.ok(Number.isFinite(s.point.x)&&Number.isFinite(s.point.y))
 }})
})
test('safe timetable sharing excludes GPS and staff keys',()=>{
 const {timetablePayload,fromTimetable,nextScheduled}=require('../public/logic')
 const data={name:'Campus',zone:'Asia/Kolkata',routes:[{...r,gps:{lat:23},key:'private'}],notice:'Hello'}
 const encoded=timetablePayload(data)
 assert.equal(encoded.includes('private'),false)
 const copy=fromTimetable(encoded)
 assert.equal(copy.routes[0].gps,undefined)
 assert.equal(copy.routes[0].stops[0].name,'A')
 assert.throws(()=>fromTimetable(encoded.replace('A1','<b>')))
 assert.equal(nextScheduled(r,'Asia/Kolkata',new Date('2026-01-02T02:01:00Z')),'07:50')
})

test('weekends, timezone boundaries, service pause and accessible snapshots',()=>{
 const {nextScheduled,fromTimetable,timetablePayload}=require('../public/logic')
 const bus={...r,days:[1,2,3,4,5],accessible:true}
 assert.equal(nextScheduled(bus,'Asia/Kolkata',new Date('2026-01-02T18:32:00Z')),'Mon 07:30')
 assert.equal(nextScheduled({...bus,paused:true},'UTC'),'Paused')
 assert.deepEqual(trips([{...bus,paused:true}],'A','B'),[])
 const copy=fromTimetable(timetablePayload({name:'School',zone:'UTC',notice:'',routes:[bus]}))
 assert.deepEqual(copy.routes[0].days,bus.days)
 assert.equal(copy.routes[0].accessible,true)
 assert.throws(()=>route({...bus,days:[]}))
 assert.throws(()=>route({...bus,days:[8]}))
})
