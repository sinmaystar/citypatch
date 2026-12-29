import {t as msg} from './messages.js'
import {color as tint,connected,departures,directionService} from './network.js'
import {planner} from './journey.js'
import {heading,platformGuide} from './wayfinding.js'
const {min,max,abs,round,ceil}=Math
const white='#f0f6fa',teal='#81edd6',amber='#ffda85',blue='#102435'

function segment(line,a,b,f){
 if(a>b)[a,b]=[b,a]
 const count=max(1,ceil((b-a)/45))
 const point={}
 for(let k=0;k<=count;k++)f(line.at(a+(b-a)*k/count,0,point),!k)
}
function track(c,route,a,b,x,z,s,width=4){
 c.beginPath()
 segment(route,a,b,({x:px,z:pz},first)=>{
    const u=(px-x)*s,v=(pz-z)*s
    if(first)c.moveTo(u,v);else c.lineTo(u,v)
 })
 c.lineWidth=width+2.8;c.strokeStyle='#0a1b2aef';c.stroke()
 c.strokeStyle=tint(route);c.lineWidth=width;c.stroke()
}
function stop(c,u,v,size,color){
 c.beginPath();c.arc(u,v,size,0,Math.PI*2)
 c.fillStyle=white;c.fill()
 c.strokeStyle=color;c.lineWidth=size>3?2.3:1.41;c.stroke()
}
function tracks(c,rail,plan,x,z,s,w,h){
 c.save()
 c.lineCap='round';c.lineJoin='round'
 c.fillStyle=plan?.count?'#08182888':'#10233474'
 c.fillRect(-w/2,-h/2,w,h)
 c.globalAlpha=plan?.count?.51:.92
 for(const route of rail.lines)track(c,route,0,route.length,x,z,s,3)
 c.globalAlpha=1
 if(plan?.count)for(const step of plan.steps){
   const {q,next,trip}=step
   const edge=trip.wrap?[q.route.stations.at(-1).d,q.route.loopEnd]:[q.d,next.d]
   track(c,q.route,...edge,x,z,s,5.8)
 }
 for(const q of rail.stations){
   const u=(q.x-x)*s,v=(q.z-z)*s
   if(abs(u)>w/2||abs(v)>h/2)continue
   if(s<.014&&!q.other)continue
   stop(c,u,v,q.other?4.2:2.42,q.other?blue:tint(q.route))
 }
 for(const leg of plan?.legs??[])for(const q of [leg.from,leg.to])stop(c,(q.x-x)*s,(q.z-z)*s,6.6,tint(q.route))
 c.restore()
}
function summary(container,plan){
 container.replaceChildren()
 if(!plan?.count){container.textContent=msg('nearbyDestination');return}
 for(const {from,to,train} of plan.legs){
    const leg=document.createElement('div'),code=document.createElement('b')
    code.style.background=tint(from.route);code.textContent=from.code
    if(lightInk(from.route))code.style.color='#071c24'
    leg.append(code,document.createTextNode(msg(train.loop?'loopLeg':'leg',{from:from.zh,to:to.zh})))
    container.append(leg)
 }
}
const lightInk=line=>{
  const {color}=line
  return ((color>>16)&255)*.299+((color>>8)&255)*.587+(color&255)*.114>145
}

export function atlasOf(ctx,rail,journey,view){
  const routes=new WeakMap()
  return {
    id:'rail',title:msg('atlasTitle'),primaryLabel:msg('rideMetro'),
    rows:rail.stations.map(q=>({
      id:'rail-'+q.code.toLowerCase(),code:q.code,name:msg('stationName',{station:q.zh}),en:q.name+' MRT '+q.code,aliases:q.aliases,
      label:msg('waypointLabel',{code:q.code}),tag:msg('waypointLabel',{code:q.code}),tint:tint(q.route),
      x:q.entrance.x,y:q.entrance.y,z:q.entrance.z,yaw:q.entrance.yaw,pitch:-.09,
      mapX:q.x,mapZ:q.z,featured:!!q.other,raw:true
    })),
    get current(){return journey.plan?.dest},
    get active(){return !!view()},
    plan(site){
      const player=ctx.player,trip=planner(rail,view()?.station??player)(site)
      if(!trip)return
      const point=({x,z})=>({x,z})
      const route={count:trip.count,end:point(trip.end),
        scope:[site,player,...trip.steps.map(s=>s.q),trip.end].map(point),
        label:trip.count?msg('rideStops',{count:trip.count}):msg('rideMetro')}
      routes.set(route,trip)
      return route
    },
    draw(c,{x,z,scale,w,h,route}){tracks(c,rail,routes.get(route),x,z,scale,w,h)},
    preview(info,route){summary(info,routes.get(route))},
    start(site,route){
      const trip=routes.get(route)
      if(trip?.count)journey.begin(trip,view())
    },
    clear(){journey.drop()}
  }
}

export function metroHUD(ctx,v,journey,notice,hint,c,w,h){
 const box=(x,y,w,h,col,r=4)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const line=(x,y,a,b,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 const circle=(x,y,r,fill,stroke,width=1)=>{
   c.beginPath();c.arc(x,y,r,0,Math.PI*2)
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 const text=(s,x,y,size=14,col=white,align='left',weight=700,maxWidth=w-32)=>{
   c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
   c.fillStyle=col;c.fillText(s,x,y,maxWidth)
 }
 const chip=(s,x,y,sz=14,col=white)=>{
   c.font='700 '+sz+'px "Avenir Next","PingFang SC",sans-serif'
   const l=min(w-54,c.measureText(s).width)
   box(x-l/2-13,y-sz*.5-8,l+26,sz+16,'#071d30d9',5)
   text(s,x,y+.5,sz,col,'center')
 }
 const q=v.station,train=v.train,service=directionService(q,v.dir,v.loop)
 const color=tint(q.route),riding=v.phase==='aboard',target=journey.hint(v)
 const compact=w<772,touch=ctx.touch,m=w/2
 const short=touch&&h<520
 const width=min(w-30,620),left=m-width/2,top=touch?10:22
 const next=riding?train.ahead:connected(q,v.dir,v.loop)
 const destination=heading(service,q)
 const guide=!riding&&platformGuide(service,q)
 const when=riding?train.docked?msg('atStation'):msg('speed',{speed:round(Math.abs(train.speed)*3.6)}):guide?.arrival||msg('platform')
 const status=when+'   /   '+(v.seat?msg('seated'):riding?msg('car',{number:v.car+1}):q.terminals?msg('gate',{ref:v.terminal.ref}):q.route.name)
 box(left,top,width,touch?94:106,'#051724e8',8)
 box(left+14,top+12,55,26,color,6)
 text(q.code,left+41,top+25,14,lightInk(q.route)?blue:white,'center',900)
 const statusWidth=Math.min(width*.42,218)
 text(q.zh,left+81,top+25,w<410?15:18,white,'left',700,width-statusWidth-111)
 text(w<410?when:status,m+width/2-16,top+25,w<410?12:14,teal,'right',700,statusWidth)
 const n=w<356?2:compact?3:4,calls=[q]
 for(let i=1;i<n;i++){
   const s=connected(calls.at(-1),v.dir,v.loop)
   if(!s)break
   calls.push(s)
 }
 const dx=(width-114)/(n-1),l=left+55,y=top+(touch?53:61)
 if(calls.length>1){
    line(l,y,l+dx*(calls.length-1),y,color,5)
    if(next&&riding&&!train.docked){
      const frac=train.trip.leg?.sample(train.time-train.trip.start)||0
      const length=train.trip.leg?.sample(train.trip.leg.length)||1
      line(l,y,l+dx*min(1,frac/length),y,white,4)
      circle(l+dx*min(1,frac/length),y,4,amber)
    }
 }
 for(let i=0;i<calls.length;i++){
   const u=l+i*dx
   const active=i===(riding&&!train.docked?1:0)
   circle(u,y,active?7.7:5,active?amber:white,color,3)
   const name=calls[i].zh
   // Keep centred names inside the rounded panel at either end.
   const half=min(dx/2-5,u-left-8,left+width-u-8)
   text(name,u,y+23,14,active?amber:white,'center',700,2*half)
 }
 const foot=target?destination+'     '+target:riding?msg('hudNext',{direction:destination,next:next?.zh??msg('endOfLine')}):destination
 const note=notice.until>ctx.time&&notice.text
 const tag=(s,y,size,col)=>{
   c.font='700 '+size+'px "Avenir Next","PingFang SC",sans-serif'
   const length=c.measureText(s).width
   const reserve=touch&&compact&&y<159?85:0
   chip(s,m-reserve/2,y,min(size,Math.floor((w-reserve-45)*size/max(length,1))),col)
 }
 tag(foot,top+129,compact?13:15,white)
 if(note)tag(note,top+(short?164:172),14,teal)
 if(touch&&hint)tag(msg('hintTouch',{hint}),short?min(h-77,top+202):max(top+216,min(h-208,h*.64)),short?14:16,amber)
 if(!touch){
    const fork=departures(q,v.dir).length>1
    const controls=riding?msg('rideKeys',{pose:msg(v.seat?'stand':'sit')}):q.terminals?msg('terminalKeys',{ref:v.terminal.ref}):[msg('reverseKey'),q.other&&msg('transferKey',{code:q.other.code}),fork&&msg('serviceKey'),msg('exitKey')].filter(Boolean).join('    ')
    chip(msg('mapAndHideKeys',{controls}),m,h-29,13)
 }
}
