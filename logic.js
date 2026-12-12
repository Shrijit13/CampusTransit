"use strict";
const palette=['#1761ea','#8549df','#e97020','#008878','#bd376f','#425980'];
const demoRoutes=[
 ['A1','Campus Loop',18,[['Main Gate',145,365],['Admin Block',145,195],['North Gate',334,130],['Science Hall',531,130],['Central Library',531,337],['Student Centre',373,420],['Auditorium',219,420]]],
 ['B2','Hostel Express',24,[['Central Library',531,337],['East Gate',775,337],['Hostel A',831,262],['Hostel B',831,138],['North Hall',670,138],['Tech Park',613,208],['Café Square',613,270]]],
 ['C3','Sports Shuttle',21,[['Student Centre',373,420],['South Halls',373,586],['Sports Complex',564,586],['Stadium',761,586],['Medical Centre',761,443],['Dining Hall',678,402],['Arts Block',516,480]]]
].map(([code,name,minutes,points],i)=>({code,name,minutes,start:'07:00',end:'22:00',color:palette[i],stops:points.map(([name,x,y])=>({name,x,y}))}));
const demo={id:'demo',name:'Lakeside University',routes:demoRoutes,zone:'Asia/Kolkata',notice:'All three example routes run daily from 7 am to 10 pm. Shuttle movement is simulated around the clock so you can explore the map.'};
function distance(a,b){
 const rad=Math.PI/180;
 return 6371000*2*Math.asin(Math.min(1,Math.sqrt(Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lng-b.lng)*rad/2)**2)));
}
function gpsStatus(r,now){
 if(!r.gps||now-r.gps.at>90000)return null;
 const n=r.stops.length, i=r.gps.next%n;
 const d=distance(r.gps,r.stops[i]), leg=distance(r.stops[(i+n-1)%n],r.stops[i]);
 return {next:i,eta:Math.max(0,Math.ceil(d/Math.max(1,leg)*r.minutes/n)),point:r.gps,load:r.gps.load};
}
function simulate(r,i,seconds){
 const n=r.stops.length,step=r.minutes*60/n, progress=([1.18,2.6,1.32][i]+seconds/step)%n;
 const a=Math.floor(progress),b=(a+1)%n,t=progress-a,u=r.stops[a],v=r.stops[b];
 return {next:b,eta:Math.ceil((1-t)*step/60),point:{x:u.x+(v.x-u.x)*t,y:u.y+(v.y-u.y)*t},load:['Low','Moderate','Low'][i]};
}
function etaAt(r,s,i){return s?Math.ceil(s.eta+((i-s.next+r.stops.length)%r.stops.length)*r.minutes/r.stops.length):null}
function plan(routes,from,to){
 const hits=[];
 for(const r of routes){
 const a=r.stops.findIndex(s=>s.name===from),b=r.stops.findIndex(s=>s.name===to);
 if(a<0||b<0||a===b)continue;
 hits.push({r,a,b,duration:Math.ceil(r.minutes*((b-a+r.stops.length)%r.stops.length)/r.stops.length)});
 }
 return hits.sort((a,b)=>a.duration-b.duration);
}
function trips(routes,from,to){
 if(from===to)return [];
 const direct=plan(routes,from,to).map(p=>[p]);
 if(direct.length)return direct;
 const results=[];
 for(const stop of new Set(routes.flatMap(r=>r.stops.map(s=>s.name)))){
 for(const a of plan(routes,from,stop))for(const b of plan(routes,stop,to))results.push([a,b]);
 }
 return results.sort((a,b)=>a[0].duration+a[1].duration-b[0].duration-b[1].duration);
}
function times(r,i=0){
 const mins=t=>+t.slice(0,2)*60 + +t.slice(-2),out=[];
 for(let m=mins(r.start)+Math.round(i*r.minutes/r.stops.length);m<=mins(r.end);m+=r.minutes)
 out.push(String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
 return out;
}
if(typeof module!=='undefined')module.exports={demo,distance,gpsStatus,simulate,trips,times,etaAt};