'use strict';
const $=id=>document.getElementById(id),dlg=document.querySelector('dialog');
const shapes={
 map:'M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21',
 calendar:'M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M8 14H10M14 14H16M8 17H10',
 ticket:'M3 5H21V10A2 2 0 0 0 21 14V19H3V14A2 2 0 0 0 3 10ZM15 5V8M15 11V13M15 16V19',
 college:'M2 9L12 4L22 9L12 14ZM6 11V17Q12 21 18 17V11M22 9V16',
 down:'M6 9L12 15L18 9',user:'M8 8A4 4 0 1 0 16 8A4 4 0 1 0 8 8M4 21C4 12 20 12 20 21',
 bell:'M4 17H20L18 14V10C18 1 6 1 6 10V14ZM10 20Q12 23 14 20M12 2V3',
 search:'M3 10A7 7 0 1 0 17 10A7 7 0 1 0 3 10M15 15L21 21',
 star:'M12 2L15 8.5L22 9.5L17 14.5L18 21.5L12 18L6 21.5L7 14.5L2 9.5L9 8.5Z',
 way:'M4 17A3 3 0 1 0 10 17A3 3 0 1 0 4 17M14 6A3 3 0 1 0 20 6A3 3 0 1 0 14 6M14 6H6A3 3 0 0 0 6 12H18A3 3 0 0 1 18 18H10',
 focus:'M5 12A7 7 0 1 0 19 12A7 7 0 1 0 5 12M12 2V6M12 18V22M2 12H6M18 12H22M11 12H13',
 bus:'M4 17V6Q4 3 7 3H17Q20 3 20 6V17Q20 19 18 19H6Q4 19 4 17ZM4 7H20M4 13H20M7 16H8M16 16H17M7 19V21M17 19V21',
 x:'M6 6L18 18M18 6L6 18',clock:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M12 6V12L16 14',
 users:'M5 8A3 3 0 1 0 11 8A3 3 0 1 0 5 8M2 20V18C2 12 14 12 14 18V20M16 5Q21 8 16 11M17 15Q22 15 22 20'
};
function icon(n){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const get=k=>{try{return localStorage.getItem('ct:'+k)||''}catch{return ''}};
function save(k,v){try{localStorage.setItem('ct:'+k,v)}catch{showError('Storage is unavailable in this browser.')}}
let camp=demo,selected=null,saved=false,timer,admin='',driver='',trip=null,offline=false;
const start=Date.now();
const sample=()=>camp.id==='demo',snapshot=()=>camp.id==='snapshot',local=()=>camp.id==='local'||snapshot();
const preview=location.hostname.endsWith('.githack.com')||location.hostname.endsWith('.github.io')||location.protocol==='file:';
const statusOf=i=>sample()?simulate(camp.routes[i],i,(Date.now()-start)/1000):gpsStatus(camp.routes[i],Date.now());
const btn=(go,t,cls='secondary')=>'<button type="button" class="'+cls+'" data-go="'+go+'">'+t+'</button>';
const input=(n,t,v='',extra='')=>'<label>'+t+'<input name="'+n+'" required value="'+esc(v)+'" '+extra+'></label>';
const choose=(n,t,arr)=>'<label>'+t+'<select required name="'+n+'">'+arr.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('')+'</select></label>';
const form=(n,inner,t)=>'<form data-form="'+n+'">'+inner+'<button class="primary">'+t+'</button></form>';
const note=t=>'<p>'+t+'</p>';
const tag=r=>'<span class="badge" style="--c:'+r.color+'">'+esc(r.code)+'</span>';
const ticket=(label,pin,sub)=>'<div class="ticket">'+icon('bus')+' '+esc(camp.name)+'<h2>'+esc(label)+'</h2>'+esc(sub)+'<hr><b>'+esc(pin)+'</b></div>';
const eta=t=>t==null?'No GPS':t<1?'Due now':t+' min';
const info=(t,s)=>'<div class="soft"><strong>'+esc(t)+'</strong><br>'+esc(s)+'</div>';
function toast(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,4000)}
function showError(msg){if(dlg.open)$('err').textContent=msg;else toast(msg)}
function panel(title,html){
 $('pop').hidden=true;dlg.querySelector('h2').textContent=title;$('panel').innerHTML=html;$('err').textContent='';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function fav(r){return get(camp.id+'-'+r.code)==='1'}
function render(){
 $('school').textContent=camp.name;document.querySelector('.campus').title='Switch campus · '+camp.name;
 $('connect').hidden=!sample()||preview;
 $('serviceNote').hidden=sample()||!camp.notice;
 $('serviceNote').textContent=camp.notice?'Service notice · '+camp.notice:'';
 $('demo').hidden=!sample()&&!local()&&!offline;
 $('demo').textContent=offline?'Offline · Retrying':sample()?'Demo campus · Simulated GPS':snapshot()?'Shared schedule · View only':'Draft campus · This device only';
 document.querySelector('.bell').classList.toggle('new',!!camp.notice&&get('notice'+camp.id)!==camp.notice);
 const q=$('query').value.trim().toLowerCase();
 let count=0;
 const html=camp.routes.map((r,i)=>{
 const s=statusOf(i);if(s)count++;
 const j=q?r.stops.findIndex(p=>p.name.toLowerCase().includes(q)):-1;
 if(($('accessible').checked&&!r.accessible)||(saved&&!fav(r))||(q&&j<0&&!(r.name+' '+r.code).toLowerCase().includes(q)))return '';
 const index=j>=0?j:s?.next??0;
 return '<article class="card '+(i===selected?'on':'')+'" style="--c:'+r.color+'"><button class="body" data-route="'+i+'"><span class="line">'+tag(r)+'<strong>'+esc(r.name)+'</strong></span><span class="arrival"><span><small>'+(j>=0?'Matching stop':s?'Next stop':'Next departure from')+'</small>'+esc(r.stops[index].name)+'</span><span class="eta">'+(s?eta(etaAt(r,s,index)):nextScheduled(r,camp.zone,new Date(),index))+'</span></span><span class="meta">'+icon('clock')+'Every '+r.minutes+' min<em></em>'+(s?icon('users')+esc(s.load)+(s.load==='Full'?'':' crowd'):r.stops.length+' stops')+(r.accessible?' · Step-free':'')+'</span></button><button class="circle save '+(fav(r)?'yes':'')+'" data-save="'+i+'" aria-label="Save '+esc(r.name)+'" aria-pressed="'+fav(r)+'">'+icon('star')+'</button></article>';
 }).join('');
 if(trip){$('demo').hidden=false;$('demo').textContent='Sharing GPS · Manage trip'}
 $('live').textContent=count+' active';
 const output=html||'<div class="blank">'+(q?'No routes or stops match your search.':saved?'Tap the star on a route to save it here.':'No routes to show. Check filters or ask the transport office.')+'</div>';
 if($('list').dataset.output!==output&&!$('list').contains(document.activeElement)){ $('list').innerHTML=output; $('list').dataset.output=output }
}
function refresh(){render();drawMap()}
function detail(i){
 const r=camp.routes[i];if(!r)return;
 selected=i;refresh();
 const s=statusOf(i);
 panel(r.name,'<div class="line">'+tag(r)+'<b>'+r.minutes+' min loop · '+r.stops.length+' stops</b></div>'+note(dayLabel(r)+(r.accessible?' · Step-free boarding':'')+(r.paused?' · Service paused':''))+note(s?(sample()?'Simulated arrivals':('GPS updated '+Math.max(0,Math.round((Date.now()-s.point.at)/1000))+' seconds ago'))+' · '+esc(s.load)+' occupancy. Times are estimates at opening.':'No recent GPS update. Check the daily schedule.')+'<div>'+r.stops.map((p,j)=>'<button class="entry" data-stop="'+i+','+j+'" style="--c:'+r.color+'"><span>'+esc(p.name)+'</span><span class="eta">'+(s?eta(etaAt(r,s,j)):nextScheduled(r,camp.zone,new Date(),j))+'</span></button>').join('')+'</div>'+btn('focus','Show on map','primary')+btn('times:'+i,'View schedule')+btn('all','Show all routes'));
}
function stop(i,j){
 const p=camp.routes[i].stops[j];dlg.close();
 $('pop').innerHTML='<div class="row"><h3>'+esc(p.name)+'</h3>'+btn('dismiss',icon('x'),'circle')+'</div>'+camp.routes.map((r,k)=>{
 const n=r.stops.findIndex(v=>v.name===p.name);if(n<0)return '';
 return '<button class="entry" data-route="'+k+'">'+tag(r)+esc(r.name)+'<span>'+(statusOf(k)?eta(etaAt(r,statusOf(k),n)):nextScheduled(r,camp.zone,new Date(),n))+'</span></button>'
 }).join('')+btn('plan:'+i+','+j,'Plan from here','secondary wide');
 $('pop').hidden=false;
}
function schedule(i=0,j=0){
 if(!camp.routes.length)return panel('Daily schedule',note('This campus has no scheduled routes yet.'));
 const r=camp.routes[i];
 panel('Daily schedule',choose('routeTime','Route',camp.routes.map(v=>v.code+' · '+v.name))+choose('stopTime','Stop',r.stops.map(p=>p.name))+note((r.paused?'Service paused · ':'')+dayLabel(r)+' · '+esc(camp.zone)+' · Every '+r.minutes+' min')+'<div class="schedule">'+(times(r,j).map(t=>'<span>'+t+'</span>').join('')||'No departures')+'</div>');
 const a=dlg.querySelector('[name=routeTime]'),b=dlg.querySelector('[name=stopTime]');a.value=i;b.value=j;a.onchange=()=>schedule(+a.value);b.onchange=()=>schedule(i,+b.value);
}
function stops(){return [...new Set(camp.routes.flatMap(r=>r.stops.map(p=>p.name)))].sort()}
function planner(origin){
 const names=stops();if(!names.length)return panel('Plan a trip',note('Add a campus route to plan a trip.'));
 panel('Plan a trip',(!sample()?btn('nearest','Find nearest stop'):'')+form('plan',choose('from','Board at',names)+choose('to','Get off at',names),'Find a ride')+'<div class="stack" id="results"></div>');
 const a=dlg.querySelector('[name=from]'),b=dlg.querySelector('[name=to]');
 a.value=origin?names.indexOf(origin):0;b.value=(+a.value+1)%names.length;
}
function planResult(f){
 const names=stops(),from=names[f.from],to=names[f.to];
 if(from===to)throw Error('Choose two different stops.');
 const path=trips(camp.routes.filter(r=>!$('accessible').checked||r.accessible),from,to)[0];
 $('results').innerHTML=!path?note('No direct or one-transfer ride connects these stops.'):info((path.length===1?'Direct ride':'One transfer')+' · '+path.reduce((sum,l)=>sum+l.duration,0)+' min on board','Travel time excludes waiting. Check the schedule before boarding.')+path.map(({r,a,b})=>'<button class="entry" data-route="'+camp.routes.indexOf(r)+'">'+tag(r)+'<span>'+esc(r.name)+'<small>'+esc(r.stops[a].name)+' to '+esc(r.stops[b].name)+'</small></span></button>').join('');
}
async function api(op,fields={}){
 if(preview)throw Error('Shared campus tools need the Vercel deployment. Try a local draft here.');
 const response=await fetch('/api/campus',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:camp.id,op,...fields}),signal:AbortSignal.timeout(12000)});
 const data=await response.json().catch(()=>({error:'Campus server unavailable.'}));
 if(!response.ok||data.error)throw Object.assign(Error(data.error||'Request failed.'),{status:response.status});return data;
}
async function switchTo(next){
 if(trip)throw Error('End GPS sharing before switching campuses.');
 camp=next;selected=null;offline=false;admin=driver='';saved=false;$('accessible').checked=false;$('query').value='';
 if(!snapshot()){save('active',camp.id);history.replaceState(null,'',location.pathname+(sample()||local()?'':'?campus='+camp.id))}dlg.close();$('pop').hidden=true;
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.classList.toggle('chosen',i===0));fit();render()
}
function campusMenu(){
 panel('Choose a campus',info(camp.name,sample()?'Example service with simulated shuttles.':snapshot()?'Shared copy. Check the date and routes with your transport office.':local()?'Draft saved in this browser.':'Campus code · '+camp.id)+
 (!sample()?btn('demo','Explore the demo campus'):'')+
 (!preview?form('join',input('id','Campus code','','maxlength="16" placeholder="From your transport office"'),'Join campus')+btn('create','Set up a shared campus')+btn('recover','Reset administrator access','textBtn'):'<div class="soft">Create a timetable and share it by link. Live GPS and individual passes require the <a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FShrijit13%2FCampusTransit&project-name=campustransit&repository-name=campustransit-app&products=%5B%7B%22type%22%3A%22integration%22%2C%22group%22%3A%22postgres%22%7D%5D&env=CAMPUS_SETUP_KEY&env-description=Use%20a%20random%20secret%20of%20at%20least%2032%20characters%20to%20authorize%20campus%20setup">Vercel deployment</a>.</div>')+
 (get('draft')?btn('draft','Open saved draft'):btn('makeDraft','Create campus timetable','primary'))+
 (!sample()?btn('account','Campus tools','primary'):''));
}
function account(){
 panel('Campus tools',info(camp.name,sample()?'Choose your campus to access staff and student tools.':snapshot()?'This is a read-only timetable. Ask your office for an updated link if service changes.':local()?'Share a snapshot of your timetable with students.':'Use only a campus code supplied by your college.')+
 (trip?btn('driving','Manage GPS sharing','danger'):'')+btn('campus','Switch or set up campus','primary')+
 (snapshot()?btn('snapshot','Share timetable'):!sample()?btn('admin',local()?'Manage draft routes':'Transport office'):'')+
 (!local()&&!sample()?btn('driver','Driver console')+btn('verify','Verify student pass')+btn('share','Share campus link')+btn('logout','Forget access on this device','danger'):'')+btn('notice','Service notices')+btn('about','About and privacy'));
}
function keyField(label='Access key'){return input('key',label,'','type="password" autocomplete="off" maxlength="64"')}
function office(){
 panel(local()?'Draft routes':'Transport office',(!local()?'<div class="stats"><div><b>'+camp.routes.length+'</b>Routes</div><div><b>'+camp.routes.filter((r,i)=>statusOf(i)).length+'</b>Live</div><div><b>'+camp.routes.filter(r=>r.paused).length+'</b>Paused</div></div>'+btn('share','Invite riders')+btn('passes','Manage passes')+btn('issue','Issue a pass'):'')+btn('add','Add route','primary')+(local()&&camp.routes.length?btn('snapshot','Share timetable'):'')+camp.routes.map((r,i)=>'<div class="soft stack"><div class="line">'+tag(r)+'<b>'+esc(r.name)+'</b></div>'+note(dayLabel(r)+' · '+r.start+' – '+r.end+(r.paused?' · Paused':''))+btn('edit:'+i,'Edit stops and schedule')+btn('pause:'+i,r.paused?'Resume service':'Pause service')+(!local()?btn('rotate:'+i,'Create or replace driver key'):'')+btn('remove:'+i,'Remove route','danger')+'</div>').join('')+form('notice','<label>Service notice<textarea name="text" maxlength="300">'+esc(camp.notice)+'</textarea></label>','Update notice')+
 (!local()?btn('lock','Lock staff tools'):''));
}
function editor(i){
 const r=camp.routes[i];
 panel(r?'Edit route':'New route',form('route',input('name','Route name',r?.name||'','maxlength="45"')+
 '<div class="row">'+input('code','Route code',r?.code||'','pattern="[A-Za-z0-9]{1,5}" maxlength="5" '+(r?'readonly':''))+input('minutes','Loop minutes',r?.minutes||20,'type="number" min="4" max="240"')+'</div><div class="row">'+input('start','Service starts',r?.start||'07:00','type="time"')+input('end','Service ends',r?.end||'22:00','type="time"')+'</div>'+
 '<fieldset><legend>Service days</legend><div class="days">'+[1,2,3,4,5,6,0].map(i=>'<label><input type="checkbox" name="day'+i+'" '+(!r?.days||r.days.includes(i)?'checked':'')+'><span>'+weekdays[i]+'</span></label>').join('')+'</div></fieldset><label class="check"><input type="checkbox" name="accessible" '+(r?.accessible?'checked':'')+'>Step-free boarding on this route</label>'+
 '<label>Stops in travel order<textarea name="points" rows="5" required placeholder="Main Gate, 12.971, 79.158&#10;Library, 12.974, 79.160">'+esc(r?r.stops.map(p=>[p.name,p.lat,p.lng].join(', ')).join('\n'):'')+'</textarea></label>'+btn('locateStop','Use my location for a stop')+note('Enter one stop per line with its name, latitude and longitude. The last stop loops back to the first. Use identical names for transfers.')+
 '<input type="hidden" name="idx" value="'+i+'">','Save route'));
}
function getRoute(f){
 const code=f.code.trim().toUpperCase(),old=camp.routes[+f.idx],points=f.points.trim().split(/\n/).map(row=>row.split(',').map(x=>x.trim()));
 if(!f.name.trim())throw Error('Enter a route name.');
 if(!old&&camp.routes.some(r=>r.code===code))throw Error('That route code is already in use.');
 if(f.start>=f.end)throw Error('End time must be after start time.');
 if(points.some(p=>p[0].length>45))throw Error('Stop names can be up to 45 characters.');
 if(points.length<2||points.length>50||points.some(p=>p.length!==3||p.some(s=>!s)||!Number.isFinite(+p[1])||!Number.isFinite(+p[2])||Math.abs(+p[1])>85||Math.abs(+p[2])>180))throw Error('Enter 2–50 stops with valid coordinates.');
 if(new Set(points.map(p=>p[0].toLowerCase())).size!==points.length)throw Error('Stop names must be unique.');
 const days=[0,1,2,3,4,5,6].filter(i=>f['day'+i])
 if(!days.length)throw Error('Select at least one service day.')
 if(new Set(points.map(p=>Number(p[1])+','+Number(p[2]))).size!==points.length)throw Error('Each stop needs its own location.')
 return {name:f.name.trim(),days,accessible:!!f.accessible,paused:!!old?.paused,code,color:old?.color||palette[camp.routes.length%palette.length],minutes:+f.minutes,start:f.start,end:f.end,stops:points.map(([name,lat,lng])=>({name,lat:+lat,lng:+lng}))}
}
async function update(op,fields){
 if(local()){
 if(op==='route'){camp.routes=camp.routes.filter(r=>r.code!==fields.route.code);camp.routes.push(fields.route)}
 if(op==='pause')camp.routes.find(r=>r.code===fields.code).paused=fields.paused;
 if(op==='notice')camp.notice=fields.notice;
 if(op==='remove')camp.routes=camp.routes.filter(r=>r.code!==fields.code);
 save('draft',JSON.stringify(camp));
 }else{await api(op,{...fields,key:admin});camp=await api('read')}
 selected=null;fit();render();office()
}
function reveal(title,key,description){
 panel(title,note(description)+'<label>Private key<input id="secret" readonly value="'+esc(key)+'"></label>'+btn('copy','Copy key','primary')+note('Save this in a password manager. You cannot retrieve the key after closing this window.'));
}
async function myPass(key=get('pass-'+camp.id)){
 if(sample())return panel('My pass',ticket('Sample student','DEMO ONLY','Example pass · Not valid for travel')+note('Your college can issue an individual pass after setup.')+btn('campus','Choose campus','primary'));
 if(local())return panel('My pass',note('A shared campus is required to verify and revoke passes.'));
 if(!key)return panel('My pass',form('pass',keyField('Private pass key')+note('Get this key from the transport office. Activate only on your own device.'),'Activate pass'));
 try{
 const p=await api('pass',{key});save('pass-'+camp.id,key);validPass(p,false)
 }catch(e){panel('My pass',note(esc(e.message))+btn('forget','Enter another key'))}
}
function validPass(p,verify){
 if(verify)return panel('Pass verified','<div class="confirmed">Boarding code accepted</div>'+info(p.label,'Valid until '+new Date(+p.expires).toLocaleString())+note('Match the reference with the student’s campus ID. This code has been used.')+btn('verify','Check next pass','primary')+(trip?btn('driving','Return to trip'):''));
 const end=Date.now()+p.remaining
 panel('My pass',ticket(p.label,p.boarding,'Valid until '+new Date(+p.expires).toLocaleString())+'<div class="confirmed" id="expiry"></div>'+note('Show the code once with your college ID. Getting a new code replaces this one.')+btn('pass','Get new code','primary')+btn('forget','Remove from device'))
 const el=$('expiry'),code=dlg.querySelector('.ticket b')
 const tick=()=>{
 if(!el.isConnected||!dlg.open){clearInterval(interval);return}
 const remaining=Math.ceil((end-Date.now())/1000)
 el.textContent=remaining>0?'Single use · Expires in '+remaining+' s':'Code expired. Get a new code.'
 if(remaining<=0){code.textContent='Expired';clearInterval(interval)}
 }
 const interval=setInterval(tick,500);tick()
}
async function passes(query=''){
 const data=await api('passes',{key:admin,query})
 panel('Student passes',form('lookup',input('query','Search by student reference or pass number',query,'maxlength="40"'),'Search')+btn('passes','Show latest')+btn('issue','Issue pass','primary')+note('Up to 100 matches, sorted by expiry. Pass numbers are for office records only.')+
 (data.passes.map(p=>'<div class="soft stack">'+info(p.label,p.pin+' · '+(+p.expires>Date.now()?'Valid until ':'Expired ')+new Date(+p.expires).toLocaleDateString())+btn('revoke:'+p.pin,'Revoke','danger')+'</div>').join('')||note('No matching passes.'))+btn('admin','Back to office'))
}
function driving(){
 if(!trip)return;
 panel('GPS sharing active',info(trip.route.name,'Keep this tab open. Location updates pause if the device stops reporting.')+'<p id="signal">'+esc(trip.signal)+'</p>'+choose('next','Next stop',trip.route.stops.map(p=>p.name))+choose('load','Passenger load',['Low','Moderate','Full'])+btn('end','End trip and stop sharing','danger')+btn('verify','Verify a pass'));
 for(const k of ['next','load']){
 const el=dlg.querySelector('[name='+k+']');el.value=trip[k];el.onchange=()=>{if(trip)trip[k]=+el.value}
 }
}
dlg.addEventListener('close',()=>{if(!dlg.open)$('panel').replaceChildren()});
function signal(t,msg){t.signal=msg;if($('signal'))$('signal').textContent=msg}
async function begin(r,next){
 if(trip||!navigator.geolocation)throw Error('Use a device with GPS and a secure browser connection.');
 const {session}=await api('begin',{code:r.code,key:driver});
 const t=trip={session,route:r,next,load:0,signal:'Waiting for GPS permission…',last:0,key:driver,code:r.code};
 const tick=async()=>{
 if(trip!==t||t.pending||!t.position||Date.now()-t.position.timestamp>30000)return;
 const lat=t.position.coords.latitude,lng=t.position.coords.longitude;
 const d=distance({lat,lng},r.stops[t.next]);
 if(d<35&&Date.now()-t.last>30000){
 t.last=Date.now();t.next=(t.next+1)%r.stops.length;
 const el=dlg.querySelector('[name=next]');if(el)el.value=t.next;
 }
 try{
 t.pending=api('locate',{code:t.code,key:t.key,session:t.session,next:t.next,load:['Low','Moderate','Full'][t.load],lat,lng});
 await t.pending;signal(t,'Position sent at '+new Date().toLocaleTimeString())
 }catch(e){
 signal(t,e.message)
 if(trip===t&&[403,409].includes(e.status)){
 navigator.geolocation.clearWatch(t.watch);clearInterval(t.interval);trip=null;render()
 panel('Trip stopped',note(esc(e.message)))
 }
 }finally{t.pending=null}
 };
 t.watch=navigator.geolocation.watchPosition(p=>{t.position=p;if(!t.sent){t.sent=true;tick()}},e=>{
 signal(t,'GPS unavailable. '+e.message);
 if(e.code===1&&trip===t){endTrip().catch(()=>{});panel('Location blocked',note('Allow location in the browser and start the trip again.'))}
 },{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
 t.interval=setInterval(()=>{if(!t.position||Date.now()-t.position.timestamp>30000)signal(t,'Waiting for a fresh GPS position…');tick()},12000);
 $('demo').hidden=false;$('demo').textContent='Sharing GPS · Manage trip';driving();
}
async function endTrip(){
 if(!trip)return;
 const t=trip;trip=null;clearInterval(t.interval);navigator.geolocation.clearWatch(t.watch);
 if(t.pending)await t.pending.catch(()=>{});
 dlg.close();render();
 try{await api('stop',{key:t.key,code:t.code,session:t.session});toast('GPS sharing stopped.');await sync()}
 catch{toast('GPS stopped locally. The last report expires within 90 seconds.')}
}
async function sync(){
 if(sample()||local())return;
 const id=camp.id;
 try{const data=await api('read');if(id!==camp.id)return;camp=data;offline=false;if(!camp.routes[selected])selected=null;refresh()}
 catch{if(id===camp.id){offline=true;render()}}
}
async function act(action){
 const [op,arg]=action.split(':'),i=+arg,r=camp.routes[i];
 switch(op){
 case 'close':return dlg.close();
 case 'focus':dlg.close();fit();return;
 case 'home':case 'all':case 'saved':
 dlg.close();$('pop').hidden=true;selected=null;saved=op==='saved';$('query').value='';
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('chosen',b.dataset.go===(saved?'saved':'all')));
 if(op==='home'){$('accessible').checked=false;fit()}return refresh();
 case 'dismiss':$('pop').hidden=true;return;
 case 'plus':case 'minus':zoom=Math.max(-2,Math.min(6,zoom+(op==='plus'?1:-1)));dx=dy=0;return drawMap();
 case 'fit':return fit();
 case 'nearest':{
 if(!navigator.geolocation)throw Error('Location is unavailable.');
 $('err').textContent='Finding your position…';
 const p=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{timeout:15000}));
 const point={lat:p.coords.latitude,lng:p.coords.longitude};
 const nearest=camp.routes.flatMap(r=>r.stops).sort((a,b)=>distance(point,a)-distance(point,b))[0];
 planner(nearest.name);$('results').textContent='Nearest stop · '+nearest.name+' · '+Math.round(distance(point,nearest))+' m in a straight line.';return}
 case 'schedule':return schedule();
 case 'times':return schedule(i);
 case 'plan':{
 const [a,b]=arg?arg.split(','):[];
 return planner(arg?camp.routes[a].stops[b].name:'')}
 case 'pass':return myPass();
 case 'forget':save('pass-'+camp.id,'');return myPass('');
 case 'account':return account();
 case 'campus':if(trip)return driving();return campusMenu();
 case 'demo':return switchTo(demo);
 case 'draft':return switchTo(JSON.parse(get('draft')));
 case 'recover':return panel('Reset administrator access',form('recover',input('id','Campus code')+input('key','Deployment setup key','','type="password" autocomplete="off" maxlength="512"')+note('This replaces the administrator key for the selected campus. Use only to recover access or rotate a key.'),'Replace administrator key'));
 case 'makeDraft':case 'create':
 if(op==='create'){const status=await api('health');if(!status.ready)throw Error('The deployment owner must configure CAMPUS_SETUP_KEY before campus setup.')}
 
 return panel(op==='create'?'Set up a campus':'Create a local draft',form(op,(op==='create'?input('setup','Deployment setup key','','type="password" autocomplete="off" minlength="32" maxlength="512"'):'')+input('name','College name','','minlength="3" maxlength="65"')+input('zone','Time zone',Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata')+note(op==='create'?'Only set up a campus you manage. Anyone with the campus code can see routes and active shuttle positions.':'Design routes and schedules in this browser. GPS sharing and real passes are disabled.'),'Create campus'));
 case 'admin':if(local()||admin)return office();return panel('Transport office',form('admin',keyField('Campus administrator key'),'Open dashboard'));
 case 'locateStop':{
 const area=dlg.querySelector('textarea[name=points]');
 if(!navigator.geolocation)throw Error('Location is unavailable.');
 $('err').textContent='Finding your position…';
 const p=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,timeout:15000}));
 const label='Stop '+(area.value.trim()?area.value.trim().split('\n').length+1:1);
 area.value=(area.value.trim()?area.value.trim()+'\n':'')+label+', '+p.coords.latitude.toFixed(6)+', '+p.coords.longitude.toFixed(6);
 $('err').textContent='Rename the new stop and check the coordinates before saving.';
 area.focus();return}
 case 'snapshot':{
 const raw=timetablePayload(camp);
 fromTimetable(raw);
 const link=location.origin+location.pathname+'#t='+encodeURIComponent(raw);
 if(link.length>16000)throw Error('This schedule is too long for a link. Use a smaller set of routes or the shared campus service.');
 return panel('Share timetable',note('Anyone with the link can read this copy of your routes and notice. Only include public stops. Send a new link after each change.')+'<input readonly id="secret" aria-label="Timetable link" value="'+esc(link)+'">'+btn('copy','Copy link','primary')+(navigator.share?btn('nativeShare','Share with another app'):''))
 }
 case 'nativeShare':return navigator.share({title:camp.name+' timetable',url:$('secret').value});
 case 'share':return panel('Share campus',info('Campus code',camp.id)+'<input aria-label="Campus link" readonly id="secret" value="'+esc(location.origin+location.pathname+'?campus='+camp.id)+'">'+btn('copy','Copy campus link','primary')+note('Anyone with the link can see routes and active shuttle positions.'));
 case 'copy':$('secret').select();try{await navigator.clipboard.writeText($('secret').value);$('err').textContent='Copied.'}catch{$('err').textContent='Select and copy this value.'}return;
 case 'notice':save('notice'+camp.id,camp.notice);render();return panel('Service notices',info(camp.name,camp.notice||'No service notices right now.'));
 case 'about':return panel('About CampusTransit',note('The demo uses a fictional campus. Each real college runs its own workspace. Confirm its code with the transport office.')+note('Map lines connect stops in sequence. Estimates assume an equal travel time per leg. Actual wait times may vary.')+note('The browser remembers your saved routes, selected campus and activated pass key. Driver GPS is sent only during an active trip. Real campus maps load tiles from OpenStreetMap. The server retains the last report until replaced or cleared. Reports older than 90 seconds are hidden.'));
 case 'add':return editor(-1);
 case 'edit':return editor(i);
 case 'lock':if(trip)return driving();admin=driver='';dlg.close();return toast('Staff tools locked.');
 case 'passes':return passes();
 case 'pause':return panel(r.paused?'Resume service?':'Pause service?',note(esc(r.name)+(r.paused?' will appear in trip plans again.':' will stop sharing GPS and disappear from trip plans.'))+btn('toggle:'+i,r.paused?'Resume service':'Pause service','primary')+btn('admin','Cancel'));
 case 'toggle':return update('pause',{code:r.code,paused:!r.paused});
 case 'remove':return panel('Remove '+r.name+'?',note('This also disables its driver key.')+btn('delete:'+i,'Confirm removal','danger')+btn('admin','Keep route'));
 case 'delete':return update('remove',{code:r.code});
 case 'rotate':return panel('New driver key',note('This immediately replaces any previous driver key for '+esc(r.name)+' and clears its position.')+btn('generate:'+i,'Generate key','primary')+btn('admin','Cancel'));
 case 'generate':return reveal('Driver key',(await api('rotate',{code:r.code,key:admin})).key,'Share privately with the assigned driver for '+esc(r.name)+'.');
 case 'driver':
 if(trip)return driving();
 if(!camp.routes.length)return panel('Driver console',note('Ask the office to set up a route first.'));
 return panel('Driver console',form('driver',choose('route','Assigned route',camp.routes.map(v=>v.name))+keyField('Driver key'),'Continue'));
 case 'driving':return driving();
 case 'end':return endTrip();
 case 'issue':return panel('Issue a bus pass',form('issue',input('label','College ID reference','','maxlength="40"')+input('days','Valid for days',30,'type="number" min="1" max="366"')+note('Use a short reference you can match against campus ID. Avoid full names.'),'Issue pass'));
 case 'revoke':return panel('Revoke a pass',form('revoke',input('pin','Pass number',arg||'','readonly')+note('This permanently invalidates the pass.'),'Revoke pass'));
 case 'verify':return panel('Check a pass',form('verify',(!(driver||admin)?keyField('Driver or administrator key'):'')+input('boarding','Single-use boarding code','','inputmode="numeric" pattern="[0-9]{8}" maxlength="8"'),'Verify pass'));
 case 'logout':if(trip)return driving();save('pass-'+camp.id,'');admin=driver='';return switchTo(demo);
 }
}
async function submit(kind,f){
 switch(kind){
 case 'plan':return planResult(f);
 case 'join':return switchTo(await api('read',{id:f.id.trim().toLowerCase()}));
 case 'makeDraft':{
 new Intl.DateTimeFormat('en',{timeZone:f.zone});const draft={name:f.name,id:'local',zone:f.zone,notice:'',routes:[]};
 save('draft',JSON.stringify(draft));await switchTo(draft);return office()}
 case 'create':{
 const data=await api('create',{name:f.name,zone:f.zone,setup:f.setup});
 await switchTo({name:f.name,id:data.id,zone:f.zone,routes:[],notice:''});admin=data.key;
 return reveal('Save your administrator key',admin,'Campus code <b>'+esc(data.id)+'</b>. Keep the key private. Open Campus tools, then Transport office to add routes.')}
 case 'recover':{
 const id=f.id.trim().toLowerCase(),data=await api('recover',{id,setup:f.key})
 return reveal('New administrator key',data.key,'Save this replacement key for campus '+esc(id)+'. The old key is disabled.')}
 case 'lookup':return passes(f.query);
 case 'admin':await api('admin',{key:f.key.trim()});admin=f.key.trim();return office();
 case 'route':return update('route',{route:getRoute(f)});
 case 'notice':return update('notice',{notice:f.text.trim()});
 case 'driver':{
 const r=camp.routes[f.route];await api('driver',{code:r.code,key:f.key.trim()});driver=f.key.trim();
 return panel('Start trip',form('start',input('code','Route',r.code,'readonly')+choose('next','Next stop',r.stops.map(p=>p.name))+note('Starting shares this phone’s precise position with everyone who has the campus link. Keep the app open. Only adjust controls when parked. End sharing after the trip.'),'Start sharing GPS'))}
 case 'start':return begin(camp.routes.find(v=>v.code===f.code),+f.next);
 case 'issue':{
 const p=await api('issue',{key:admin,days:+f.days,label:f.label});
 return reveal('Pass issued',p.key,'Record pass number <b>'+esc(p.pin)+'</b> for revocation. Send this private key only to the student.')}
 case 'revoke':await api('revoke',{key:admin,pin:f.pin});return panel('Pass revoked',btn('passes','Return to passes'));
 case 'verify':return validPass(await api('verify',{key:f.key?.trim()||admin||driver,boarding:f.boarding}),true);
 case 'pass':return myPass(f.key.trim());
 }
}
document.addEventListener('submit',async e=>{
 e.preventDefault();$('err').textContent='';const b=e.target.querySelector('button');b.disabled=true;
 try{await submit(e.target.dataset.form,Object.fromEntries(new FormData(e.target)))}
 catch(x){showError(x.message)}finally{b.disabled=false}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
 if(b.dataset.go){b.blur();b.disabled=true;try{await act(b.dataset.go)}finally{b.disabled=false}}
 else if(b.dataset.save!=null){const r=camp.routes[+b.dataset.save];save(camp.id+'-'+r.code,fav(r)?'':'1');b.blur();render()}
 else if(b.dataset.route!=null){b.blur();detail(+b.dataset.route)}
 else if(b.dataset.stop){const [i,j]=b.dataset.stop.split(',').map(Number);stop(i,j)}
 }catch(x){showError(x.message)}
});
$('query').oninput=render;
$('accessible').onchange=refresh;
let lastUse=Date.now();
for(const name of ['pointerdown','keydown'])document.addEventListener(name,()=>{lastUse=Date.now()});
setInterval(()=>{
 if(!trip&&(admin||driver)&&Date.now()-lastUse>15*60000){
 admin=driver='';dlg.close();$('panel').replaceChildren();toast('Staff tools locked after inactivity.')
 }
},15000);
window.addEventListener('pagehide',()=>{
 if(trip){navigator.geolocation.clearWatch(trip.watch);clearInterval(trip.interval);fetch('/api/campus',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'stop',id:camp.id,key:trip.key,code:trip.code,session:trip.session})});trip=null}
});
async function startApp(){
 bindMap();refresh();
 const id=new URLSearchParams(location.search).get('campus')||get('active');
 try{
 if(location.hash.startsWith('#t=')){await switchTo(fromTimetable(decodeURIComponent(location.hash.slice(3))))}
 else if(id==='local'&&get('draft'))await switchTo(JSON.parse(get('draft')));
 else if(id&&id!=='demo'&&!preview)await switchTo(await api('read',{id}));
 }catch(e){toast(e.message+' Showing demo.')}
 setInterval(()=>{if(!document.hidden){render();positionBuses()}},3000);
 setInterval(()=>{if(!document.hidden)sync()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
}
window.addEventListener('hashchange',()=>{if(!trip&&location.hash.startsWith('#t='))location.reload()});
startApp();
