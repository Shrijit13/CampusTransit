"use strict";
function campusDrawing(){
 let seed=72;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const path=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const box=(x,y,w,h,c,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>';
 let g=box(-1600,-1600,4400,4000,'#e9eee7');
 const blocks=[[-180,-160,185,295],[51,-180,247,241],[350,-141,153,218],[549,-158,178,244],[825,-125,173,198],[-158,210,251,92],[-175,395,260,215],[126,492,139,121],[151,675,144,180],[339,672,214,196],[628,668,212,250],[177,221,111,112],[353,165,141,118],[579,9,90,83],[662,180,121,100],[859,141,123,95],[810,391,84,133],[426,498,69,53],[279,455,68,102],[578,430,74,75]];
 for(const [x,y,w,h] of blocks){
 g+=box(x-5,y-5,w+10,h+10,'#f2f2ed');
 for(let i=x;i<x+w-18;i+=45)for(let j=y;j<y+h-14;j+=35){
 let a=Math.min(w+x-i,22+rand()*17),b=13+rand()*14;
 g+=box(i,j+2,a,b,'#d6dad5',2)+box(i,j,a,b,'#e2e3e0',2);
 }}
 g+='<path fill="#cde7c9" d="M-220 170L261 53L325 112L93 196L-90 335ZM329 309H505V332L358 400H286ZM-185 656L122 498L146 864H-74ZM637 359L802 365L986 523L932 670L803 626L780 435ZM390 561L421 465L368 428L296 465L350 623ZM493 633L636 611L780 641L832 880L530 823Z"/>';
 g+=box(530,448,216,122,'#c2e4be',21)+box(191,348,113,55,'#c2e4be')+box(356,175,129,97,'#d5eace',9);
 for(const [cx,cy,rx,ry] of [[340,354,49,24],[34,105,100,54],[58,727,91,102],[906,467,70,125],[242,376,52,22],[589,719,76,84],[425,223,55,42],[967,50,160,47],[738,367,43,12],[-80,331,135,39],[640,631,81,18]]){
 for(let i=0;i<45;i++){
 const a=rand()*6.283,r=Math.sqrt(rand()),x=cx+Math.cos(a)*r*rx,y=cy+Math.sin(a)*r*ry;
 g+='<circle cx="'+x+'" cy="'+y+'" r="'+(3+rand()*6)+'" fill="'+['#b7dcb4','#abd6ac','#c4e3bf','#9dcea2'][i%4]+'"/>';
 }}
 const water='M1136 -260 C732 -65 1082 217 942 306 S1091 493 920 613 S760 763 939 985';
 g+=path(water,'#c1e4d5',130)+path(water,'#9ed4ea',91)+path(water,'#afe0f2',87);
 const roads=['M-400 365H145L219 420H373L531 337H775L831 262V-400','M145 365V195L334 130H531V337H613V208L670 138H831L1292 52','M-400 604L145 420V365M373 420V586H761V443L678 402L516 480L373 420','M-400 170H145M334 130V-300M531 130L670 138M613 270L531 337M775 337L761 443M145 195L93 -250M831 262L1350 421','M173 1111L219 420M373 586L280 1080M564 586L590 1160M761 586L1111 768M531 337L516 480M-200 670L186 642L747 642L1140 556','M-220 53L218 53L334 130M531 -250V130M-330 285L145 265H304L373 420M304 265L334 130M613 270H831M775 337L1120 337M-120 486L373 513M678 402L670 138','M0 934L46 447L-180 -210M426 130V-220M145 337H531M72 858L145 420M302 417V568L187 606M831 262V426L865 573M761 509L1092 499M482 586V835M760 955V586'];
 for(const d of roads)g+=path(d,'#d7dfd9',15)+path(d,'white',12);
 for(const d of ['M-140 11L136 11L360 86H883L1220 20','M-310 799L88 640L182 562L307 560L352 605H751L1088 799','M-90 -102L97 192V357L164 434L117 899']){
 g+=path(d,'#d2dbd6',23)+path(d,'#fff',20)+path(d,'#e3e5df',3)}
 for(const d of ['M379 190H472V256H379ZM376 184L477 260M376 260L477 184','M164 299H276M229 270V395M380 310H474L330 380','M168 465L330 465L340 430M565 153V287L606 232M688 288H812M805 176V318','M398 526H501V572M633 438V574M476 375L617 377L647 349'])g+=path(d,'#fff',4);
 g+='<g transform="translate(641 508)"><rect x="-92" y="-48" width="184" height="96" rx="48" stroke="#f5fbf5" stroke-width="5" fill="#dcafa0"/><rect x="-86" y="-42" width="172" height="84" rx="42" fill="none" stroke="#f5d9cc" stroke-width="2"/><rect x="-80" y="-36" width="160" height="72" rx="36" fill="#96cd99"/><g stroke="#f4fff4" fill="none" opacity=".95"><rect x="-55" y="-30" width="110" height="60"/><path d="M0 -30V30M-55 -16H-39V16H-55M55 -16H39V16H55"/><circle r="10"/></g></g>';
 for(const [x,y,a,b] of [[470,296,81,26],[177,159,68,40],[386,286,54,27],[354,387,45,20],[551,178,32,70],[695,211,78,31],[253,584,79,26],[462,520,42,29],[724,403,60,25],[408,537,37,29],[634,68,95,29],[200,397,39,15]]){
 g+=box(x,y+3,a,b,'#c9cecd')+box(x,y,a,b,'#dddeda')+box(x+5,y+5,a-10,b-10,'#e9e9e5');
 }
 for(const [x,y,t,a] of [[409,80,'University Road',0],[83,307,'West Avenue',-90],[340,658,'Lakeview Road',0],[855,195,'East Road',-11],[210,549,'College Road',6],[983,401,'Willow River',69],[760,69,'University Road',0],[610,324,'Library Road',0],[263,318,'Garden Walk',0]]){
 g+='<text fill="#8e9d9b" text-anchor="middle" font-size="12" letter-spacing="1" transform="translate('+x+' '+y+') rotate('+a+')">'+t+'</text>';
 }
 return g;
}
const mapArt=campusDrawing();
function project(p){return {x:(p.lng+180)/360,y:(1-Math.asinh(Math.tan(Math.max(-85,Math.min(85,p.lat))*Math.PI/180))/Math.PI)/2}}
let zoom=0,dx=0,dy=0,drag=null;
function fit(){zoom=0;dx=dy=0;drawMap()}
function drawMap(){
 const w=$('map').clientWidth,h=$('map').clientHeight;
 if(!w||!h)return;
 const small=w<570, routes=camp.routes, sample=camp.id==='demo';
 const points=routes.flatMap(r=>r.stops.map(s=>sample?s:project(s)));
 const bounds=k=>points.length?[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))]:[0,1];
 const [l,r]=bounds('x'),[t,b]=bounds('y');
 const z=Math.min(19,Math.max(1,Math.floor(Math.log2(Math.min((w-96)/(r-l||1e-6),(h-132)/(b-t||1e-6))/256))+zoom));
 const sc=sample?Math.min((w-30)/958,(h-34)/697)*Math.pow(1.32,zoom):256*2**z;
 const ox=w/2+dx-(sample?490:(l+r)/2)*sc,oy=h/2+dy-(sample?354:(t+b)/2)*sc;
 const pos=p=>{const q=sample?p:project(p);return [ox+q.x*sc,oy+q.y*sc]};
 let base='',paths='',marks='',labels='',seen=new Set();
 if(sample)base='<svg class="art" width="100%" height="100%"><g transform="translate('+ox+' '+oy+') scale('+sc+')">'+mapArt+'</g></svg>';
 else if(points.length){
 for(let x=Math.floor(-ox/256);x<Math.ceil((w-ox)/256);x++)
 for(let y=Math.floor(-oy/256);y<Math.ceil((h-oy)/256);y++)
 if(y>=0&&y<2**z&&x>=0&&x<2**z)base+='<img alt="" width="256" height="256" style="position:absolute;left:'+Math.floor(ox+x*256)+'px;top:'+Math.floor(oy+y*256)+'px" src="https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png">';
 }else base='<div class="blank">Add a route in campus tools to map your first stops.</div>';
 $('attr').innerHTML=sample||!points.length?'':'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · Stops connected in order';
 const sorted=routes.map((v,i)=>i).sort((i,j)=>Number(j===selected)-Number(i===selected));
 let occupied=[];
 for(const i of sorted){
 const route=routes[i],dim=(selected!==null&&selected!==i)||route.paused||($('accessible').checked&&!route.accessible),pts=route.stops.map(pos);
 const line=pts.map(p=>p.join(',')).join(' ')+' '+pts[0].join(',');
 const width=small?3.5:5;
 paths='<g opacity="'+(dim?.2:1)+'"><polyline points="'+line+'" stroke="white" stroke-width="'+(width+4)+'"/><polyline points="'+line+'" stroke="'+route.color+'" stroke-width="'+width+'"/></g>'+paths;
 pts.forEach(([x,y],j)=>{
 const name=route.stops[j].name,loc=x.toFixed(1)+','+y.toFixed(1);
 if(seen.has(loc))return;seen.add(loc);
 const v='left:'+x+'px;top:'+y+'px;--c:'+route.color;
 marks+='<button title="'+esc(name)+'" aria-label="'+esc(name)+'" class="stop '+(dim?'dim':'')+'" data-stop="'+i+','+j+'" style="'+v+'"></button>';
 if(dim||(small&&selected===null&&j%3!==0&&zoom<2))return;
 const yShift=sample?([[-29,-28,-29,-29,29,-30,28],[-29,29,29,-28,-29,-30,-27],[-30,29,29,29,-29,-29,28]][i][j]):(j%2?24:-24);
 const cy=y+yShift,cw=Math.min(168,name.length*7.8+18),cx=Math.max(cw/2+4,Math.min(w-cw/2-4,x));
 if(occupied.some(([u,v,a])=>Math.abs(v-cy)<24&&Math.abs(u-cx)<(cw+a)/2)||cy<12||cy>h-12)return;
 occupied.push([cx,cy,cw]);labels+='<span class="place" style="left:'+cx+'px;top:'+cy+'px">'+esc(name)+'</span>';
 });
 }
 $('scene').innerHTML=base+'<svg class="art" width="100%" height="100%" fill="none" stroke-linejoin="round" stroke-linecap="round">'+paths+'</svg>'+labels+marks+'<div id="vehicles"></div>';
 positionBuses=()=>{$('vehicles').innerHTML=routes.map((r,i)=>{
 const s=statusOf(i);if(!s||($('accessible').checked&&!r.accessible))return '';
 const [x,y]=pos(s.point);
 return '<button data-route="'+i+'" aria-label="'+esc(r.name)+' shuttle" class="marker '+(selected!==null&&selected!==i?'dim':'')+'" style="left:'+x+'px;top:'+y+'px;--c:'+r.color+'">'+icon('bus')+'</button>';
 }).join('')};
 positionBuses();
}
let positionBuses=()=>{};
function bindMap(){
 const el=$('map');
 el.onpointerdown=e=>{if(e.target.closest('button,a,#pop'))return;drag=[e.clientX-dx,e.clientY-dy,dx,dy];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag)return;dx=e.clientX-drag[0];dy=e.clientY-drag[1];$('scene').style.translate=(dx-drag[2])+'px '+(dy-drag[3])+'px'};
 el.onpointerup=el.onpointercancel=()=>{if(!drag)return;drag=null;$('scene').style.translate='';drawMap()};
 new ResizeObserver(drawMap).observe(el);
}