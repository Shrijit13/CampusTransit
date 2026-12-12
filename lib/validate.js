'use strict'
function check(ok,msg='Check your entries.',status=400){
 if(!ok)throw Object.assign(new Error(msg),{status})
}
function field(v,max=70,min=1){
 check(typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max,'Check the length of your entry.')
 return v.trim()
}
function coords(p){
 check(p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=85&&Math.abs(p.lng)<=180,'Invalid stop coordinates.')
 return {lat:p.lat,lng:p.lng}
}
function route(r){
 check(r&&/^[A-Z0-9]{1,5}$/.test(field(r.code,5)),'Use a short uppercase route code.')
 check(/^#[0-9a-f]{6}$/i.test(r.color),'Invalid route colour.')
 check(Number.isInteger(r.minutes)&&r.minutes>=4&&r.minutes<=240,'Loop time must be 4–240 minutes.')
 check([r.start,r.end].every(t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t))&&r.start<r.end,'Enter a same-day service window.')
 check(Array.isArray(r.stops)&&r.stops.length>=2&&r.stops.length<=50,'Enter 2–50 stops.')
 const stops=r.stops.map(p=>({...coords(p),name:field(p.name,45)}))
 check(new Set(stops.map(p=>p.name.toLowerCase())).size===stops.length,'Use a unique name for each stop.')
 check(new Set(stops.map(p=>p.lat+','+p.lng)).size===stops.length,'Each stop needs a different location.')
 return {code:r.code,name:field(r.name,45),minutes:r.minutes,color:r.color,start:r.start,end:r.end,stops}
}
module.exports={check,field,coords,route}
