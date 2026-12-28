import * as T from 'three'
import {promenadeY} from '../places/bay/spectra-plan.js'
const {atan2,abs,cos,sin,hypot,min,max,PI}=Math
const {smoothstep,damp,clamp}=T.MathUtils
const heading=(x,z)=>atan2(x,-z)
const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
const seed=(x,z)=>((Math.imul(x*103,52986731)^Math.imul(z*103,19579283))>>>0)
const tint=new T.Color()
function dye(w,slot,color){
 tint.setHex(color).toArray(w.palette,slot*4)
}
function inRange(a,p,r){return abs(p.x-a.x)<r&&abs(p.z-a.z)<r}
export function streetLife(g,sg,citizen,generator,guest){
 const list=[],visible=[],scenes=new Set(),seated=new Set()
 const stationMap=new Map(),seats=new Map()
 function actor(x,z,yaw,style,activity,options={}){
    const identity=options.identity??seed(x,z)
    const rand=generator(identity)
    const w=citizen(style,rand)
    const fitted=style===1||style===3||style===16||style===18||style===20||style===22
    Object.assign(w,{x,z,yaw,activity,fitted,homeX:x,homeZ:z,heading:yaw,identity,
       variation:rand(),anchor:rand()*PI*2,gesture:0,raised:0,greeting:0,smile:0,
       bias:rand()>.5?1:-1,day:rand(),speak:0,visible:false,linger:0},options)
    if(!options.height)w.height=(fitted?.905:.955)+rand()*.117
    if(!options.width)w.width=w.height*(.89+rand()*.196)
    w.y=options.y??Math.max(sg.surface(x,z,7),hypot(x+4066.125,z+1694)<15.7?2.087:-1)
    if(options.y==null)w.y=promenadeY(sg,x,z,w.y)
    if(options.top)dye(w,3,options.top)
    if(options.pants)dye(w,4,options.pants)
    list.push(w)
    return w
 }
 function chat(x,z,yaw,styleA,styleB,gap=1.17,opts={}){
   for(const side of [-1,1]){
     const u=side*gap/2
     actor(x+cos(yaw)*u,z+sin(yaw)*u,yaw-side*1.226,side>0?styleA:styleB,'chat',
        {bias:side,anchor:seed(x,z)%503*.017,...opts})
   }
 }
 function snap(x,z,tx,tz,style,opts={}){
   return actor(x,z,heading(tx-x,tz-z),style,'camera',opts)
 }
 // Merlion Park. Keep the circular foot of the sculpture, both parked
 // vehicles, the café entrance and the ferry queue free of fixtures.
 snap(-3072.17,-1306.26,-3060,-1303,18,{elevation:.324})
 snap(-3066.26,-1297.87,-3060,-1303,19,{elevation:.503})
 snap(-3066.71,-1311.82,-3060,-1303,18,{elevation:.312})
 snap(-3057.65,-1293.17,-2371,-967,19,{elevation:.175})
 snap(-3056.63,-1317.09,-3060,-1303,19,{elevation:.226})
 snap(-3078.72,-1307.83,-3082.7,-1304.5,19,{elevation:.128})
 chat(-3079.58,-1298.47,.872,16,0)
 chat(-3063.73,-1295.82,2.05,20,16)
 chat(-3068.37,-1313.04,-1.91,21,3)
 chat(-3055.98,-1289.43,.19,3,0)
 chat(-3059.86,-1316.27,2.314,16,21)
 actor(-3053.43,-1285.72,1.838,21,'look')
 actor(-3064.23,-1319.12,1.971,0,'look')
 // Clarke Quay. Stand on the dry side of the oculus jets.
 snap(-4072.047,-1690.31,-4066.125,-1694,19)
 snap(-4059.77,-1695.2,-4066.125,-1694,18,{elevation:.04})
 chat(-4074.27,-1693.71,2.74,20,21,1.31,{evening:true})
 chat(-4063.28,-1685.45,-1.18,16,0,1.17,{evening:true})
 chat(-4068.04,-1701.29,.15,3,21,1.31,{evening:true})
 chat(-4080.03,-1673.41,.168,0,3,1.174,{evening:true})
 chat(-4065.84,-1674.14,2.77,16,3,1.22,{evening:true})
 actor(-4077.84,-1688.07,1.579,21,'look',{evening:true})
 // Pause at the restaurant windows rather than blocking the river side.
 for(const [x,z,a] of [[-3631.13,-1445.84,-1.39],[-3624.74,-1429.7,-1.28],[-3621.54,-1411.82,1.42],[-3629.19,-1469.4,1.646]])
   chat(x,z,a,0,16,1.26,{evening:true})
 snap(-3624.28,-1446.24,-3556,-1461,18)
 // The western promenade at the Shoppes has two distinct walks, a
 // public waterfront and a shaded row of glazing on the inland side.
 for(const [x,z] of [[-2671.9,-916.4],[-2655.46,-948.16],[-2646.49,-1001.44],
    [-2639.17,-1017.22],[-2613.73,-1045.93],[-2699.8,-889.04]])
    snap(x,z,-3060,-1303,x< -2664?18:19,{elevation:.089})
 chat(-2665.73,-942.51,1.657,0,16)
 chat(-2664.6,-918.13,.753,21,20,1.235)
 chat(-2646.51,-971.28,1.334,0,3)
 chat(-2643.17,-1003.22,-.215,16,20,1.48)
 chat(-2635.43,-956.13,1.56,16,21)
 chat(-2675.57,-902.17,.61,3,0,1.347)
 chat(-2702.27,-871.18,1.343,16,0)
 snap(-4104.92,-1568.22,-4141,-1580,19,{elevation:.117})
 // Other travellers use the same calibrated cameras, without offering
 // another mission. They and their friend coordinate at the shutter.
 const group=(x,z,tx,tz)=>{
   const w=snap(x,z,tx,tz,18,{elevation:-.022})
   actor(tx,tz,heading(x-tx,z-tz),21,'model',{camera:w})
 }
 group(-3071.64,-1309.65,-3068.86,-1308.68)
 group(-4077.811,-1696.72,-4075.624,-1696.14)
 group(-3073.392,-1292.713,-3071.09,-1293.736)

 function benches(){
   if(!sg.bankSeats)return
   // Tile rebuilds replace a seat descriptor in place. Key the guest
   // by the seat itself, so a reload never populates the same seat twice.
   if(seats.size>212)for(const [id,{s}] of seats)if(!inRange(s,g.p,126))seats.delete(id)
   for(const [id,s] of sg.bankSeats){
     if(!inRange(s,g.p,52)||seats.has(id)||seats.size>284)continue
     const n=seed(s.x,s.z)
     if(n%100>=59&&s.x< -3110)continue
     const people=[]
     const single=s.single
     const pair=!single&&n%3===2
     const sign=(n%2?1:-1)
     for(let j=0;j<(pair?2:1);j++){
        const u=single?0:(j?-1:1)*sign*(pair?.347:.146)
        const w=guest(j?3:n%4,n+j*17)
        w.x=s.x+cos(s.yaw)*u;w.z=s.z+sin(s.yaw)*u;w.y=s.y;w.yaw=s.yaw
        w.seatHeight=s.height??.483;w.bench=true;w.identity=n+j
        w.day=(n%619)/619;w.lookSide=j?-sign:sign;w.companion=pair
        people.push(w)
     }
     seats.set(id,{s,people})
   }
 }
 // The Esplanade audience uses the same sit rig as the river benches.
 // The artist keeps her stage mark at the microphone throughout each cue.
 const theatre=[]
 for(const [X,Y,Z,yaw,style,activity,seatHeight] of sg.durians?.patrons||[]){
   const x=X-2921,y=Y+2,z=Z-1610
   const id=seed(x,z)
   if(activity==='seat'||activity==='meal'){
     const w=guest(style,id)
     Object.assign(w,{x,y,z,yaw,seatHeight,bench:true,identity:id,day:(id%619)/619,
       lookSide:id%2?-1:1,companion:id%3===2,cafe:activity==='meal'})
     theatre.push(w)
   }else if(activity==='chat')chat(x,z,yaw,style,style===20?21:20,1.174,{y})
   else if(activity!=='rehearsal')actor(x,z,yaw,style,activity,{y,evening:activity==='host'})
 }
 function stations(){
   const q=sg.rail?.nearestGate?.(g.p.x,g.p.z,41)
   if(!q||abs(q.y-g.p.y)>3.1)return
   if(stationMap.has(q))return
   stationMap.set(q,true)
   const yaw=q.yaw
   for(const [u,v,style,activity] of [[-1.637,-2.617,0,'look'],[1.636,-2.652,3,'look'],[-2.157,-4.331,18,'camera']]){
     const x=q.x+u*cos(yaw)+v*sin(yaw),z=q.z+u*sin(yaw)-v*cos(yaw)
     const y=sg.surface(x,z,q.y+1)
     if(sg.inside(x,z)||abs(y-q.y)>.484)continue
     const r=sg.road(x,z,9)
     if(r&&r.d<r.f.h*.5+.33&&!(r.f.flags&1))continue
     actor(x,z,yaw-(style===18?-.681:.015),style,activity,{y,station:true,elevation:-.38})
   }
 }
 function update(dt,level=g.p.y){
    visible.length=0
    if(level>92)return
    benches();stations()
    for(const scene of scenes)scene(dt,visible,g.p,g.t)
    const night=sg.weather?.night||0
    for(const w of list){
       if(w.waterfront)continue
       const {spot}=w
       if(!inRange(w,g.p,73)||abs(w.y-level)>23){w.visible=false;continue}
       const bias=spot?spot.evening?.954:.471:w.evening?.814:w.station?.589:.362
       const q=spot?(spot.evening?.833:.126):w.day
       w.occupancy=spot?.awake?1:1-smoothstep(night*(1-bias)-q-.052,-.052,.023)
       w.visible=w.occupancy>.001
       if(!w.visible)continue
       const dx=g.p.x-w.x,dz=g.p.z-w.z,d=hypot(dx,dz)
       const player=heading(dx,dz)
       const t=g.t,turn=delta(w.heading,player)
       const interested=d<4.53&&abs(turn)<1.26&&abs(g.p.y-w.y)<1.56
       const away=d<.774&&abs(g.p.y-w.y)<1.32&&!w.performance
       const far=w.spot||w.station||w.activity==='camera'||w.activity==='model'
       const escape=away?(far?.31:.51)*(dx*cos(w.heading)+dz*sin(w.heading)>0?-1:1):0
       let evade=escape
       if(spot){
          // From the flank the pair yields together. Split only if
          // the player is really coming down the gap between them.
          const u=g.p.x-spot.x,v=g.p.z-spot.z
          const side=u*cos(spot.yaw)+v*sin(spot.yaw)
          const ahead=u*sin(spot.yaw)-v*cos(spot.yaw)
          const sidePass=smoothstep(abs(side),.151,.331)
          const step=1-smoothstep(abs(side),.601,1.293)
          const distance=1-smoothstep(abs(ahead),.481,1.688)
          const split=(.399+abs(side)*.481)*w.bias
          const move=-Math.sign(side)*.312
          evade=abs(g.p.y-w.y)<1.32?(split+(move-split)*sidePass)*step*distance:0
       }
       w.avoid=damp(w.avoid,evade,7.31,dt)
       w.x=w.homeX+cos(w.heading)*w.avoid;w.z=w.homeZ+sin(w.heading)*w.avoid
       const pose=spot?.posing||w.activity==='model'&&w.camera.raised>.38
       const talking=sin(w.anchor+t*.94+.211*sin(t*1.8+w.anchor))*w.bias
       w.speak=max(0,w.speak-dt)
       w.chat=w.speak>0||w.activity==='chat'&&talking>.296?1:0
       w.gesture=damp(w.gesture,pose?1:0,5.75,dt)
       w.smile=damp(w.smile,pose?.911+.036*sin(t*1.97+w.anchor):w.chat?.36:spot&&d<14?.563+.177*sin(t*1.593+w.rhythm)+.039*cos(t*4.27+w.anchor):.131,5.13,dt)
       w.greeting=damp(w.greeting,spot&&!pose&&d<14?1:0,5.31,dt)
       const ride=spot?(pose?clamp(turn,-.57,.57):-.387*w.bias*(1-w.greeting)):0
       w.yaw+=clamp(delta(w.yaw,w.heading+ride),-2.49*dt,2.49*dt)
       w.attention=damp(w.attention,pose||interested||w.speak>0?1:0,5,dt)
       w.glance=clamp(-delta(w.yaw,player),-.695,.695)
       if(w.activity==='camera')w.raised=w.station?0:smoothstep(sin(t*.792+w.rhythm),-.917,-.21)
       visible.push(w)
    }
    for(const w of theatre)if(inRange(w,g.p,68)&&abs(w.y-level)<19){
       const audience=w.bench&&!w.cafe&&w.z>-1555&&w.x>-2930
       const cue=audience?sg.durians.lighting?.active??0:0
       const dawn=sg.weather?.hour<6?1:0
       w.occupancy=1-smoothstep(night*(dawn?.69:audience?.064:.431)-w.day-.036-.722*cue,-.042,.037)
       if(w.occupancy>.001){
         if(w.cafe){
            const q=sin(.896*g.t+w.rhythm)
            w.chat=smoothstep(q,.293,.827)
            w.listen=smoothstep(-q,.239,.762)
         }
         visible.push(w)
       }
    }
    const motions=[]
    for(const begin of seated){
       const animate=begin(dt)
       if(animate)motions.push(animate)
    }
    for(const {s,people} of seats.values())if(inRange(s,g.p,52)&&abs(level-s.y)<14)
       for(const w of people){
          const previous=w.seatMotion
          w.seatMotion=undefined
          for(const animate of motions)if(animate(w))break
          if(previous&&!w.seatMotion)previous.end(w)
          w.occupancy=1-smoothstep(night*.618-w.day-.048,-.048,.037)
          w.visible=w.occupancy>.001
          if(w.visible)visible.push(w)
       }
 }
 function remove(actor){
   for(const group of [list,visible]){
     const index=group.indexOf(actor)
     if(index!==-1)group.splice(index,1)
   }
 }
 function register(update){
   scenes.add(update)
   return ()=>scenes.delete(update)
 }
 function seatMotion(begin){
   seated.add(begin)
   return ()=>seated.delete(begin)
 }
 return {list,visible,update,extras:Object.freeze({actor,dye,remove,register,seatMotion})}
}
