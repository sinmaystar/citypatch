import {t as msg} from './messages.js'
import {draw} from './hud.js'
import {conveyance} from './conveyance.js'

const {abs,hypot}=Math
const range=(p,q)=>hypot(p.x-q.x,p.z-q.z)

export function create(ctx){
 const {layer}=ctx.config
 const scenery=ctx.layers?.['lift-landings']
 const surveyed=(layer?scenery?.banks??[]:[]).map(({name,landings})=>({
    name,venue:layer.venue,
    stops:landings.map(landing=>({...landing,short:name,
       name:layer.labels[landing.level]??msg.number(landing.level),pitch:layer.pitch}))
 }))
 const banks=[...ctx.config.banks,...surveyed]
 let trip=null,picked=null,index=0,arrived=-Infinity

 function choices(){
    if(trip||!ctx.available||ctx.time<arrived)return
    const p=ctx.player
    for(const bank of banks)for(const stop of bank.stops){
       const authored=!!stop.door
       if(abs(stop.y-p.y)>(authored?1.14:.72))continue
       if(authored){
          const distances=[range(stop,p),...([stop.door,stop.opposite].filter(Boolean)
             .map(([x,z])=>hypot(p.x-x,p.z-z)))]
          if(Math.min(...distances)>=3.6)continue
       }else if(range(stop,p)>2.416)continue

       const levels=bank.stops.filter(other=>other!==stop).sort((a,b)=>a.level-b.level)
       if(stop.level<levels[0].level)levels.reverse()
       if(picked!==stop){picked=stop;index=0}
       return {bank,stop,levels}
    }
 }
 function near(){
    const selection=choices()
    if(!selection)return
    const {bank,stop,levels}=selection
    const to=levels[index%levels.length]
    const prompt=levels.length>1&&!ctx.touch?'prompt.cycle':'prompt.destination'
    return {text:stop.button??msg(prompt,{bank:bank.name,level:to.level,name:to.name}),
       fn:()=>ctx.focus.start({from:stop,to,venue:bank.venue})}
 }
 function actions(){
    const selection=choices()
    if(!selection||selection.levels.length<2)return []
    return [{code:'KeyR',label:msg('input.cycle'),run(){
       index=(index+1)%selection.levels.length
       ctx.sound('select')
    }}]
 }
 function enter({from,to,venue}){
    ctx.avatar.settle()
    trip={start:ctx.time,from,to,venue,moved:false,bell:false}
    ctx.sound.pulse('noise',637,497,.21,.13,.024)
    ctx.sound.pulse('sine',83,52,1.46,.09)
    ctx.sound.pulse('noise',263,163,.35,.05,.31)
 }
 function update(){
    const time=ctx.time-trip.start
    const {to}=trip
    if(time>.88&&!trip.moved){
       trip.moved=true
       ctx.avatar.pose({position:{x:to.x,y:to.y,z:to.z},yaw:to.yaw,face:to.yaw,pitch:to.pitch})
       ctx.camera.cut()
    }
    if(time>1.43&&!trip.bell){
       trip.bell=true
       ctx.sound.pulse('sine',833,831,.49,.064)
       ctx.sound.pulse('sine',1666,1665,.29,.014)
       ctx.sound.pulse('sine',661,658,.58,.052,.163)
       ctx.sound.pulse('noise',472,347,.29,.047,.164)
    }
    if(time>2.04){
       arrived=ctx.time+.3
       ctx.notify(msg('arrived',{name:to.name,level:to.level}))
       ctx.focus.end()
    }
 }
 function exit(reason){
    if(trip&&reason==='leave'&&ctx.time-trip.start<=2.04)return false
    trip=null
 }
 function reset(){picked=null;index=0;arrived=-Infinity}
 return {
    ...conveyance(ctx,scenery),
    near,actions,enter,update,exit,reset,
    status:()=>trip?msg('travelling',{name:trip.to.name,level:trip.to.level}):'',
    get lockMenu(){return !!trip},
    steer:false,
    get buttons(){return {}},
    escape:()=>true,
    draw(c,w,h){if(trip)draw(c,w,h,trip,ctx.time)},
    get state(){return trip?{active:true,from:trip.from.level,to:trip.to.level,moved:trip.moved}:{active:false}}
 }
}
