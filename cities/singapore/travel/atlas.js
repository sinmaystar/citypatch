import {arrival,identifyPin} from '../../../src/client/arrival.js'
import {atlasCaption,atlasPlanner,atlasSearchKeys,collectAtlas,findMapRow,mapLandmarks,navigateTo} from '../../../src/client/atlas-content.js'
import {dot,drawAtlasFootprints,drawAtlasMarkers,drawAtlasRoute,drawRouteTrace} from '../../../src/client/atlas-drawing.js'
import {X,Z,W,H,toGeo,limits,project} from '../map/data.js'
import {clamp,dist} from '../../../src/engine/math.js'
import {featured} from './landmarks.js'
import {distance as format,t} from './messages.js'
import {t as msg} from '../../../src/engine/messages.js'
import atlasUrl from '../geo/atlas.jpg'

const atlas=new Image()
atlas.src=atlasUrl
const {min,max,abs,floor,hypot}=Math
const aqua='#68e9d0',gold='#ffe09b',white='#f4f8fc',ink='#071e2a'
const formatCoordinate=n=>t.number(n,{minimumFractionDigits:5,maximumFractionDigits:5,useGrouping:false})
const point=(x,z,name)=>({x,z,yaw:0,name,label:t('atlas.custom'),custom:true})
function feature(c,f,ox,oz,scale,fill=false){
 const pts=f.pts
 c.beginPath()
 for(let j=0;j<pts.length;j+=2)c.lineTo((pts[j]-ox)*scale,(pts[j+1]-oz)*scale)
 if(fill)c.fill();else c.stroke()
}
function ground(c,g,x,z,scale,w,h,mini=false,covered){
 c.fillStyle='#133346';c.fillRect(-w/2,-h/2,w,h)
 if(atlas.complete&&atlas.naturalWidth&&scale<.22)c.drawImage(atlas,(X-x)*scale,(Z-z)*scale,W*8*scale,H*8*scale)
 if(scale<.085)return
 const {sg}=g,r=w/scale/2,t=h/scale/2
 if(scale>=.22){
  const cover=['#13384b','#425957','#526069','#306e5b','#255641','#997f5c','#455862']
  const px=8*scale
  for(let j=floor((z-t)/8)*8;j<z+t+8;j+=8){
    let old=-1,start=0
    for(let i=floor((x-r)/8)*8;i<x+r+16;i+=8){
     const n=i>=x+r+8?-2:sg.cover(i,j)
     if(old===n)continue
     if(old>=0){
      c.fillStyle=cover[old]
      c.fillRect(floor((start-x-4)*scale),floor((j-z-4)*scale),Math.ceil((i-start)*scale)+1,Math.ceil(px)+1)
     }
     old=n;start=i
    }
  }
 }
 const tiles=[]
 for(let i=floor((x-r)/256)-1;i<=floor((x+r)/256)+1;i++)
 for(let j=floor((z-t)/256)-1;j<=floor((z+t)/256)+1;j++){
  const b=sg.blocks.get(i+4096*j);if(b)tiles.push(b)
 }
 const visible=f=>f.right>=x-r&&f.left<=x+r&&f.top<=z+t&&f.bottom>=z-t
 c.lineJoin='round';c.lineCap='round'
 if(scale>.21){
  c.fillStyle=mini?'#899697':'#809194'
  for(const tile of tiles)for(const f of tile.buildings)if(visible(f)&&!(f.flags&2))feature(c,f,x,z,scale,true)
 }
 const annotated=[]
 for(const tile of tiles)for(const f of tile.ways){
   if(!visible(f)||f.flags&2||f.type===20&&scale<.48||scale<.21&&f.type>18)continue
   c.lineWidth=max(f.type<=17?1.68:.75,f.h*scale*.84)
   c.strokeStyle=f.type<=17?'#d2c392':f.type===20?'#aec5bd72':f.type===22?'#ed818f':'#a4b3b3'
   feature(c,f,x,z,scale)
   if(!mini&&f.name&&f.type<=18)annotated.push(f)
 }
 if(!mini){
   const labels=[]
   c.font='600 11px "Avenir Next",sans-serif';c.textBaseline='middle';c.textAlign='center'
   c.strokeStyle='#122a34';c.lineWidth=3;c.fillStyle='#d6e3e3'
   for(const f of annotated){
    const u=(f.x-x)*scale,v=(f.z-z)*scale
    if(f.name.length>28||abs(u)>w/2-55||abs(v)>h/2-20||labels.some(q=>q.name===f.name||abs(q.u-u)<128&&abs(q.v-v)<32))continue
    const width=c.measureText(f.name).width
    if(covered?.(u-width/2,v-7,width,14))continue
    labels.push({name:f.name,u,v});c.strokeText(f.name,u,v);c.fillText(f.name,u,v)
    if(labels.length>=22)break
   }
 }
}
function player(c,g,x,z){
 c.save();c.translate(x,z);c.rotate(g.yaw)
 c.beginPath();c.moveTo(0,-12);c.lineTo(7.8,8.7);c.lineTo(0,5);c.lineTo(-7.8,8.7);c.closePath()
 c.lineWidth=3;c.strokeStyle=ink;c.stroke();c.fillStyle=white;c.fill();c.restore()
}
export function cityMini(g,c,cx,cy,size){
 const {p,city}=g,r=size*.5,scale=size/(g.mount?310:g.air?230:159)
 const layers=g.plugins.atlas
 c.save();c.translate(cx,cy);c.beginPath();c.arc(0,0,r,0,6.284);c.clip()
 let grid=city.mini
 if(!grid||grid.scale!==scale||dist(grid,p)*scale>r*.45){
  const a=document.createElement('canvas'),n=a.width=a.height=Math.ceil(size*3.15),ctx=a.getContext('2d')
  ctx.translate(n*.5,n*.5);ctx.scale(2,2);ground(ctx,g,p.x,p.z,scale,n/2,n/2,true)
  grid=city.mini={x:p.x,z:p.z,a,n:n/2,scale}
 }
 c.drawImage(grid.a,(grid.x-p.x)*scale-grid.n/2,(grid.z-p.z)*scale-grid.n/2,grid.n,grid.n)
 const view={x:p.x,z:p.z,scale,w:size,h:size}
 drawAtlasFootprints(c,layers,view)
 drawRouteTrace(c,g,p.x,p.z,scale,true)
 for(const {p:pos} of g.vehicles){
   const d=dist(p,pos)*scale
   if(d<1||d>r)continue
   const u=(pos.x-p.x)*scale,v=(pos.z-p.z)*scale
   dot(c,u,v,4,ink);dot(c,u,v,2.6,white)
 }
 const q=g.waypoint
 if(q){const s=min(scale,(r-8)/max(.01,dist(q,p))),x=(q.x-p.x)*s,y=(q.z-p.z)*s;dot(c,x,y,6,ink);dot(c,x,y,4,gold)}
 player(c,g,0,0)
 drawAtlasMarkers(c,layers,view)
 c.restore()
}

export function atlasPage(g,el,resume,change,study){
 const {sg,plugins}=g
 const content=collectAtlas(g,[...mapLandmarks(g.pack.map,[],g.pack.labels?.tables),...featured])
 const {sites,layers}=content
 const details=content.details.sort((a,b)=>dist(a,g.p)-dist(b,g.p))
 const all=[...content.rows,...Object.entries(sg.dest).map(([name,[x,z]])=>point(x,z,name))]
 el.innerHTML=`<div class="explorer"><div class="plan">
 <canvas id="islandMap"></canvas>
 <div class="atlasLayers"></div>
 <div class="zooms"><button data-zoom="in">+</button>
 <button data-zoom="out">−</button>
 <button data-zoom="player">◎</button>
 <button data-zoom="island"></button></div>
 <button class="legend" data-sources></button>
 </div><div id="finder" class="finder">
 <div class="mapsearch"><input id="streetQuery" type="search" spellcheck="false" autocomplete="off"></div>
 <div id="results" class="browse"></div>
 <div class="choice"><small></small><strong></strong><span></span></div>
 <div class="itinerary" hidden></div>
 <div class="arrivalFeedback" role="status" hidden></div>
 <div class="actions"><button class="atlasAction" hidden></button><button id="route"></button><button id="travel"></button><button id="unmark"></button></div>
 </div></div>`
 const $=s=>el.querySelector(s),a=$('#islandMap'),c=a.getContext('2d'),q=$('#streetQuery')
 const status=$('.arrivalFeedback'),feedback=message=>{
   status.textContent=message
   status.hidden=!message
 }
 const transfer=arrival(g,point=>{
   g.notify(t('route.transferred',{name:point.name}))
   resume()
 },feedback)
 const action=$('.atlasAction'),travel=$('#travel'),unmark=$('#unmark'),info=$('.itinerary'),list=$('#results')
 a.setAttribute('aria-label',t(g.touch?'atlas.canvas.touch':'atlas.canvas'))
 for(const button of el.querySelectorAll('.zooms [data-zoom]')){
   button.title=t('atlas.zoom.'+button.dataset.zoom)
   button.setAttribute('aria-label',button.title)
 }
 $('[data-zoom="island"]').textContent=t('atlas.zoom.overview')
 $('[data-sources]').textContent=t('atlas.sources')
 q.placeholder=t('atlas.search')
 q.setAttribute('aria-label',q.placeholder)
 $('#route').textContent=t('atlas.route')
 travel.textContent=t('atlas.travel')
 unmark.textContent=t('atlas.clear')
 const box=a.getBoundingClientRect(),w=max(280,box.width),h=max(220,box.height)
 a.width=w*2;a.height=h*2;c.setTransform(2,0,0,2,w,h)
 let x=g.p.x,z=g.p.z,scale=clamp(w/2400,.1,.66),drag=null,hit=[]
 const available=()=>!g.down&&plugins.canTravel
 const planner=atlasPlanner(content,{tools:$('.atlasLayers'),info,action,
   choose(){browse();select(current)},open:change,available,resume,cancel:transfer.cancel})
 let current=findMapRow(all,study)??study??planner.current??g.waypoint??sites[0]
 const reset=()=>{x=X+W*4+1200;z=Z+H*4-1500;scale=min(w/58500,h/39800)}
 const bounds=a.getBoundingClientRect(),offsetX=bounds.left+w/2,offsetY=bounds.top+h/2
 const mapControls=[...el.querySelectorAll('.atlasLayers button,.zooms,.legend')].map(control=>{
   const rect=control.getBoundingClientRect()
   return {left:rect.left-offsetX,right:rect.right-offsetX,top:rect.top-offsetY,bottom:rect.bottom-offsetY}
 })
 const pinFont='650 12px "Avenir Next","PingFang SC",sans-serif'
 function draw(){
  c.save()
  c.font=pinFont
  const rulerX=-w/2+16,rulerY=-h/2+18
  const length=[10,20,50,100,200,500,1000,2000,5000,10000].filter(k=>k*scale<106).at(-1)??10
  const north=t('atlas.north',{distance:format(length)})
  const rulerWidth=max(length*scale,c.measureText(north).width)+16
  const blockers=[...mapControls,{left:rulerX-8,right:rulerX-8+rulerWidth,top:rulerY-10,bottom:rulerY+25}]
  const covered=(u,v,width,height)=>blockers.some(b=>u<b.right+3&&u+width>b.left-3&&v<b.bottom+3&&v+height>b.top-3)
  const view={x,z,scale,w,h},layer=planner.active
  ground(c,g,x,z,scale,w,h,false,covered)
  drawAtlasFootprints(c,layers,view)
  drawAtlasRoute(c,g,planner,view)
  hit=[]
  c.font=pinFont;c.textBaseline='middle';c.textAlign='left'
  const rows=planner.rows
  const visible=rows?[...rows.filter(site=>site.featured),...rows.filter(site=>!site.featured)]:
    [...sites,...details.filter(pin=>scale>=pin.minScale)]
  for(const site of [current,...visible]){
   const u=((layer?site.mapX??site.x:site.x)-x)*scale,v=((layer?site.mapZ??site.z:site.z)-z)*scale
   if(abs(u)>w/2||abs(v)>h/2)continue
   const label=site.shortLabel&&site!==current?site.shortLabel:site.code?site.code+' '+site.name:site.name
   if(abs(v)>h/2-12)continue
   const wide=min(w*.58,c.measureText(label).width+24)
   const left=u-7+wide<=w/2
   const edge=clamp(left?u-7:u-wide+7,-w/2+1,w/2-wide-1),marker=left?edge+9:edge+wide-9
   if(hit.some(t=>abs(t.v-v)<26&&t.x+t.wide>edge-4&&edge+wide>t.x-4))continue
   if(covered(edge,v-12,wide,24)){
     if(site===current&&!covered(u-4,v-4,8,8))dot(c,u,v,4,gold)
     continue
   }
   hit.push({x:edge,v,wide,site})
   const focus=site===current
   c.fillStyle=focus?gold:'#071d2cdd';c.beginPath();c.roundRect(edge,v-12,wide,24,6);c.fill()
   dot(c,marker,v,4,focus?ink:site.tint??aqua)
   c.fillStyle=focus?ink:white;c.fillText(label,left?edge+18:edge+6,v,wide-24)
  }
  player(c,g,(g.p.x-x)*scale,(g.p.z-z)*scale)
  drawAtlasMarkers(c,layers,view)
  c.fillStyle='#061b28be';c.beginPath();c.roundRect(rulerX-8,rulerY-10,rulerWidth,35,4);c.fill()
  c.fillStyle=white;c.fillText(north,rulerX,rulerY);c.fillRect(rulerX,rulerY+12,length*scale,2)
  c.restore()
 }
 function select(site,recenter=true){
  transfer.cancel()
  current=site
  planner.select(site)
  const journey=planner.journey
  if(recenter){
    x=site.x;z=site.z;scale=max(.33,scale)
    if(journey?.count){
       const dx=journey.scope.map(p=>p.x),dz=journey.scope.map(p=>p.z)
       x=(min(...dx)+max(...dx))*.5;z=(min(...dz)+max(...dz))*.5
       scale=clamp(min(w*.78/(max(...dx)-min(...dx)+300),h*.72/(max(...dz)-min(...dz)+340)),.0045,.6)
    }
  }
  $('.choice small').textContent=t('atlas.detail',{caption:atlasCaption(site)??t('atlas.waypoint'),distance:format(dist(site,g.p))})
  $('.choice strong').textContent=site.name
  $('.choice strong').title=site.name
  const [la,lo]=toGeo(site.x,site.z)
  $('.choice span').textContent=t('atlas.coords',{latitude:formatCoordinate(la),longitude:formatCoordinate(lo)})
  travel.disabled=!available()
  feedback(travel.disabled?msg('atlas.end'):'')
  unmark.disabled=!g.waypoint&&!planner.current
  draw()
 }
 function browse(){
   const value=q.value.trim().toLocaleLowerCase()
   let entries=planner.rows??sites
   if(value){
     const pair=value.match(/^([\d.]+)[,，\s]+([\d.]+)$/)
     const match=e=>{
       const keys=atlasSearchKeys(e)
       return keys.includes(value)?2:keys.some(s=>s.startsWith(value))?1:0
     }
     entries=all.filter(p=>atlasSearchKeys(p).some(s=>s.includes(value)))
       .sort((a,b)=>match(b)-match(a)||Number(Boolean(b.id))-Number(Boolean(a.id))||
         (a.minScale&&b.minScale?dist(a,g.p)-dist(b,g.p):a.name.length-b.name.length))
       .slice(0,65)
     if(pair){
       const {x,z}=project(+pair[2],+pair[1])
       if(x>limits.west&&x<limits.east&&z>limits.north&&z<limits.south)entries.unshift(point(x,z,value))
     }
   }
   list.replaceChildren()
   if(!entries.length)list.textContent=t('atlas.noResults')
   for(const site of entries){
     const row=document.createElement('button'),name=document.createElement('span'),tag=document.createElement('small')
     name.textContent=site.name
     tag.textContent=atlasCaption(site)??format(dist(site,g.p))
     if(site.tint)tag.style.setProperty('--rail',site.tint)
     identifyPin(row,site)
     row.append(name,tag)
     row.classList.toggle('on',site===current)
   row.onclick=()=>{list.querySelector('.on')?.classList.remove('on');row.classList.add('on');select(site)}
     list.append(row)
   }
   if(value&&entries.length){select(entries[0]);list.firstChild.classList.add('on')}
   list.scrollTop=0
 }
 function zoom(f,u=0,v=0){
  const s=clamp(scale*f,.0045,4)
  x+=u*(1/scale-1/s);z+=v*(1/scale-1/s);scale=s;draw()
 }
 a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,sx:x,sz:z}}
 a.onpointermove=e=>{
   if(!drag)return
   x=clamp(drag.sx-(e.clientX-drag.x)/scale,limits.west,limits.east)
   z=clamp(drag.sz-(e.clientY-drag.y)/scale,limits.north,limits.south)
   if(!drag.raf)drag.raf=requestAnimationFrame(()=>{draw();if(drag)drag.raf=0})
 }
 a.onpointerup=e=>{
  if(!drag)return
  const moved=hypot(drag.x-e.clientX,drag.y-e.clientY);drag=null
  if(moved>6)return
  const rect=a.getBoundingClientRect(),u=e.clientX-rect.left-w/2,v=e.clientY-rect.top-h/2
  const target=hit.find(t=>u>=t.x&&u<=t.x+t.wide&&abs(t.v-v)<16)
  const px=clamp(x+u/scale,limits.west,limits.east),pz=clamp(z+v/scale,limits.north,limits.south)
  const location=sg.road(px,pz,22,true)?.f.name||sg.inside(px,pz)?.name||t('atlas.pointer')
  select(target?.site||point(px,pz,location),false)
 }
 a.onpointercancel=()=>{drag=null}
 a.onwheel=e=>{e.preventDefault();const b=a.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.003),e.clientX-b.left-w/2,e.clientY-b.top-h/2)}
 const buttons=$('.zooms').children
 buttons[0].onclick=()=>zoom(1.75);buttons[1].onclick=()=>zoom(1/1.75)
 buttons[2].onclick=()=>{x=g.p.x;z=g.p.z;scale=max(.32,scale);draw()}
 buttons[3].onclick=()=>{reset();draw()}
 q.oninput=browse;q.onkeydown=e=>{if(e.key==='Enter'){list.querySelector('button')?.click();q.blur()}}
 $('#route').onclick=()=>{
  transfer.cancel()
  navigateTo(g,current,planner)
  resume()
 }
 travel.onclick=()=>{
  if(!available())return
  const point=current.custom&&sg.land(current.x,current.z)<-.4&&sg.surface(current.x,current.z)<0?
    {...current,raw:true,y:0}:current
  transfer.visit(travel,point)
 }
 unmark.onclick=()=>{
   planner.clear()
   g.markRoute(null)
   select(current,false)
 }
 browse();select(current,!!study)
 return {dispose:transfer.cancel}
}
