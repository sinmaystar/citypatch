import {air,tether,kiteShow,reelHeight} from './model.js'
import {mix} from '../../src/models/structures/kit.js'
const {abs,min,max,sin,cos,hypot,exp,atan2,PI}=Math
const bound=(v,a,b)=>max(a,min(b,v))
const approach=(v,to,rate,dt)=>to+(v-to)*exp(-rate*dt)
const aims=[43,29,57]
function trim(v,A,t,dt,input){
 const press=k=>!!input?.keys?.has(k)
 const haul=bound(+press('KeyW')-press('KeyS')+(input?.mz||0),-1,1)
 const lean=bound(+press('KeyD')-press('KeyA')+(input?.mx||0),-1,1)
 const wind=air(A,t)
 // The drum has inertia. Paying line out drops bridle tension, then
 // the sail lifts into the gust. A hard bank trades height for a turn.
 v.reel=approach(v.reel,haul*(haul>0?7.56:9.17),7.45,dt)
 v.length=bound(v.length+v.reel*dt,13.7,84)
 if(v.length===13.7||v.length===84)v.reel=0
 v.offset=bound(v.offset+lean*.821*dt,-.978,.978)
 v.bank=approach(v.bank,-lean*.754+.157*cos(t+v.i),4.7,dt)
 const tension=bound(.367+.067*wind.wind-v.reel*.036-.104*abs(v.bank),.18,1)
 const high=wind.pitch-.126*v.offset*v.offset+.327*(tension-.714)
 v.vp+=((high-v.pitch)*9.817-v.vp*3.477)*dt
 v.vs+=((wind.side+v.offset-v.side)*11.413-v.vs*4.382)*dt
 v.pitch=bound(v.pitch+v.vp*dt,.373,1.241)
 v.side+=v.vs*dt
 v.tension=tension;v.wind=wind.wind
 v.height=1.548+sin(v.pitch)*v.length
 v.age+=dt
 if(v.stage<aims.length){
    if(abs(v.height-aims[v.stage])<=3.6)v.hold+=dt
    else v.hold=max(0,v.hold-dt*1.863)
    if(v.hold>=2.61){
       v.stage++;v.hold=0;v.spark=1
       return true
    }
 }
 v.spark=max(0,v.spark-dt)
 return false
}
export function create(ctx){
 const {t}=ctx
 const site=ctx.layers['lawn-kites']
 const {frame:P,anchors,height}=site
 const show=kiteShow(ctx.stage,site)
 const guests=site.mount(ctx.stage)
 let active,flight
 function enter(i){
   const A=anchors[i],w=air(A,ctx.time)
   const v=flight?.i===i?flight:{...w,i,length:A[2],bank:0}
   const {x,y,z,yaw,pitch}=ctx.player
   active=flight=Object.assign(v,{
      vp:0,vs:0,offset:v.side-w.side,reel:0,stage:0,hold:0,age:0,spark:0,return:0,
      follow:0,view:0,wind:w.wind,tension:.76,height:1.548+sin(v.pitch)*v.length,
      anchor:P(A[0],height+reelHeight,A[1]),saved:{x,y,z},yaw,pitch0:pitch
   })
   ctx.avatar.settle()
   ctx.avatar.pose({visible:false,shake:0})
   ctx.sound('select')
 }
 function exit(){
   ctx.avatar.pose({position:active.saved,yaw:active.yaw,face:active.yaw,pitch:active.pitch0})
   active=null
 }
 function near(){
   if(active)return {text:t('returnKite'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const p=ctx.player
   if(abs(p.y-height)>.723||abs(p.x-P.x)>155||abs(p.z-P.z)>165)return
   for(let i=0;i<anchors.length;i++){
      const [x,,z]=P(anchors[i][0],height,anchors[i][1])
      if(hypot(x-p.x,z-p.z)<3.946)return {text:t('start'),fn:()=>ctx.focus.start(i)}
   }
 }
 function renderSails(){
   if(!anchors.length)return
   const player=ctx.player
   guests(player)
   show(player,ctx.time,ctx.weather().night,flight)
 }
 function idle(dt){
   const v=flight
   if(v){
      const A=anchors[v.i],wind=air(A,ctx.time)
      v.return+=dt
      v.length=approach(v.length,A[2],1.924,dt)
      v.side=approach(v.side,wind.side,2.461,dt)
      v.pitch=approach(v.pitch,wind.pitch,2.461,dt)
      v.bank=approach(v.bank,.234*cos(.822*ctx.time+A[3]),2.711,dt)
      if(v.return>4){
         const q=bound((v.return-4)*dt*11.6,0,1)
         v.side=mix(v.side,wind.side,q);v.pitch=mix(v.pitch,wind.pitch,q)
         if(v.return>5.4)flight=null
      }
   }
   renderSails()
 }
 function update(dt,input){
   const v=active
   if(input.taps?.has('Space')&&v.age>.154)v.follow=1-v.follow
   v.view=bound(v.view+dt*(v.follow?1:-1)*.421,0,1)
   if(trim(v,anchors[v.i],ctx.time,dt,input))ctx.sound('select')
   const yaw=P.angle+PI*.5+v.side
   ctx.avatar.pose({yaw,face:yaw,pitch:v.pitch*.537})
   renderSails()
 }
 function eye(camera){
   const v=active
   if(!v)return false
   const A=anchors[v.i],q=tether(A,ctx.time,v,height+reelHeight)
   const [x,h,z]=P(...q),[a,b,c]=v.anchor
   const yaw=P.angle+PI*.5+v.side,fx=sin(yaw),fz=-cos(yaw)
   const d=hypot(x-a,z-c)
   const r=v.view*v.view*(3-2*v.view)
   const elevation=atan2(h-b-.776,d+12.381)
   const ahead=mix(-12.381,d-8.847,r),offset=mix(.856,1.09,r)
   const y=mix(b+.776,h+2.248,r)+2.72*r*(1-r)
   camera.position.set(a+fx*ahead-fz*offset,y,c+fz*ahead+fx*offset)
   const at=atan2(h-y,max(.91,d-ahead))
   const angle=at-(1-r)*(elevation*.462+.044)-r*.083
   camera.rotation.set(angle,-yaw+.039+r*.051,-v.bank*.046*r,'YXZ')
   camera.fov=mix(73.2,63.426,r);camera.near=.08
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 function draw(c,w,h){if(active)drawFlight(c,w,h,active,ctx.touch,t)}
 return {lockMenu:true,
    get buttons(){return active?{KeyE:t('return'),Space:t(active.follow?'lawn':'follow')}:{}},
    update,idle,near,enter,exit,eye,draw,
    status:()=>t(active.follow?'follow':'lawn')+' · '+t('line',{value:t.number(Math.round(active.length))}),
    get state(){
      if(!active)return {flying:false}
      const {i,length,height,tension,stage,hold,follow}=active
      return {flying:true,i,length,height,tension,stage,hold,follow}
    }
 }
}
function drawFlight(c,w,h,v,touch,t){
 const narrow=w<650,space=min(w-28,narrow?362:466),x=(w-space)*.5,y=touch?61:21
 const cream='#f5f2df',mint='#86edd5',pine='rgba(10,34,42,.84)',gold='#ffd279'
 const box=(x,y,w,h,color,r=8)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 const text=(x,y,caption,size=13,tint=cream,anchor='left',limit=space-32)=>{
    c.fillStyle=tint;c.textAlign=anchor;c.textBaseline='middle'
    c.font='600 '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText(caption,x,y,limit)
 }
 c.save()
 const target=aims[v.stage],left=v.stage<aims.length
 const cue=t(left?(abs(v.height-target)<3.6?'hold':v.height>target?'reelIn':'letOut'):'free')
 const s=narrow?12:14
 const decimal=value=>t.number(value,{minimumFractionDigits:1,maximumFractionDigits:1})
 box(x,y,space,73,pine,14)
 text(x+16,y+19,t('height',{value:decimal(v.height)}),s+1,mint,'left',space/3-16)
 text(w*.5,y+19,t('wind',{value:decimal(v.wind)}),s,cream,'center',space/3-8)
 text(x+space-16,y+19,t('line',{value:decimal(v.length)}),s,cream,'right',space/3-16)
 text(x+16,y+42,left?t('stage',{stage:v.stage+1,total:aims.length,cue,target,seconds:2.6}):cue,s,left?gold:mint,'left',space-(left?78:32))
 const width=space-32
 box(x+16,y+55,width,5,'rgba(255,255,255,.24)',2)
 if(left&&v.hold>.001||!left)box(x+16,y+55,width*(left?v.hold/2.61:1),5,mint,2)
 if(left)text(x+space-16,y+42,t('holdTimer',{value:decimal(v.hold)}),s,mint,'right')
 const guide=t(touch?'guideTouch':narrow?'guideKeyboardNarrow':v.follow?'guideKeyboardLawn':'guideKeyboardFollow')
 const b=touch?y+94:h-37
 c.font='600 '+s+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
 const a=min(w-28,c.measureText(guide).width+34)
 const centre=touch||narrow?w*.5:25+a*.5
 box(centre-a*.5,b-15,a,30,pine,15)
 text(centre,b,guide,s,cream,'center',a-28)
 c.restore()
}
