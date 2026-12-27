// The canopy bends north of the first two towers. Follow the four clear
// aisles in the built model, without cutting across the café tables or
// the two ramps up from the station.
import {MathUtils} from 'three'
import {occupied} from './people-clearance.js'
const {sin,cos,min,max,abs,hypot,atan2,PI}=Math
const {smoothstep:S,damp,clamp}=MathUtils
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const routes=[
 [[-2965.488,-2064.562],[-2939.245,-2109.454],[-2917.545,-2146.576],[-2894.98,-2183.194],[-2871.34,-2215.708],[-2850.48,-2233.559],[-2822.219,-2281.904],[-2814.764,-2292.676]],
 [[-2951.583,-2078.441],[-2929.019,-2115.059],[-2911.422,-2151.106],[-2892.907,-2182.113]],
 [[-2949.047,-2096.65],[-2920.729,-2146.122],[-2899.529,-2183.537]],
 [[-2980.6,-2089.833],[-2971.622,-2084.584],[-2964.693,-2080.448],[-2963.481,-2079.872],[-2962.488,-2079.742],[-2961.575,-2080.012],[-2960.736,-2080.681],[-2960.048,-2081.944],[-2942.692,-2111.466]]
]
export function aisle(points){
 const s=[0]
 for(let i=1;i<points.length;i++){
    const p=points[i],q=points[i-1]
    s.push(s[i-1]+hypot(p[0]-q[0],p[1]-q[1]))
 }
 const length=s.at(-1)
 function at(d,offset,v){
    d=clamp(d,0,length)
    let i=1
    while(d>s[i])i++
    const a=points[i-1],b=points[i],k=(d-s[i-1])/(s[i]-s[i-1])
    let yaw=atan2(b[0]-a[0],a[1]-b[1])
    const ease=min(.952,(s[i]-s[i-1])*.5)
    if(d-s[i-1]<ease&&i>1){
       const c=points[i-2],prev=atan2(a[0]-c[0],c[1]-a[1])
       yaw+=.5*(1-S(d-s[i-1],0,ease))*angle(yaw,prev)
    }else if(s[i]-d<ease&&i<s.length-1){
       const c=points[i+1],next=atan2(c[0]-b[0],b[1]-c[1])
       yaw+=.5*(1-S(s[i]-d,0,ease))*angle(yaw,next)
    }
    v.x=a[0]+k*(b[0]-a[0])+offset*cos(yaw)
    v.z=a[1]+k*(b[1]-a[1])+offset*sin(yaw)
    v.yaw=yaw
    return v
 }
 return {length,at}
}
export const avenueAisles=routes.map(aisle)
const deck=(sg,x,z)=>sg.ground(x,z,2.437)
const sample={},probe={},next={}
function open(sg,x,z,r=.365){
 const y=deck(sg,x,z)
 if(abs(y-2.124)>.178)return false
 probe.x=x;probe.z=z
 return !sg.push(probe,y,r,1.81,.319)
}
export function avenuePeople(g,sg,citizen,random,advance){
 const walkers=[],guests=[],visible=[]
 const rng=random(2971808)
 function base(style,weight){
   const w=citizen(style,rng)
   w.variation=rng();w.age=.081+.704*rng()
   w.fitted=style===1||style===3||style===11||style===25
   w.height=.947+.109*rng()-(w.fitted?.039:0)
   w.width=w.height*(.904+.155*rng())
   w.identity=154388+guests.length;w.weight=weight;w.locked=true
   w.tip=w.identity*11
   w.speak=0;w.listen=0;w.smile=.061
   guests.push(w)
   return w
 }
 function walk(lane,direction,style,start,pace,weight){
    const route=avenueAisles[lane]
    const w=base(style,weight)
    w.role=style===11||style===12?'shopper':'visitor'
    w.route=route;w.lane=lane;w.flip=direction;w.s=route.length*start
    w.pace=pace;w.speed=pace;w.turn=0;w.offset=-direction*.413
    route.at(w.s,w.offset,w)
    if(direction<0)w.yaw+=PI
    w.y=deck(sg,w.x,w.z)
    walkers.push(w)
 }
 function chat(lane,s,offset,a,b,weight){
    const route=avenueAisles[lane],point=route.at(s,offset,{})
    const cue=rng()*2*PI
    const yaw=point.yaw+(.157+.381*rng())*Math.sign(offset)
    for(const side of [-1,1]){
       const x=point.x+.588*side*sin(yaw),z=point.z-.588*side*cos(yaw)
       const w=base(side>0?a:b,weight)
       Object.assign(w,{x,z,y:deck(sg,x,z),yaw:yaw+(side<0?0:PI)-side*.236,
          activity:'chat',anchor:cue,gesture:0,greeting:0,bias:side,raised:0})
    }
 }
 function firstVisit(){
    // A mix of hotel guests, office wear, day visitors with paper bags
    // and a commuter checking their phone. Only a few arrive after 22:00.
    walk(0,1,11,.031,1.021,.319)
    walk(0,-1,0,.128,1.419,.856)
    walk(0,1,3,.189,1.232,.576)
    walk(0,-1,12,.281,1.177,.261)
    walk(0,1,24,.369,1.199,.677)
    walk(0,-1,1,.496,1.372,.959)
    walk(0,1,11,.626,.988,.29)
    walk(0,-1,29,.728,1.126,.441)
    walk(0,1,3,.856,1.115,.596)
    walk(0,-1,4,.936,1.317,.84)
    walk(1,-1,25,.053,1.194,.544)
    walk(1,1,4,.317,1.256,.341)
    walk(1,-1,0,.583,1.436,.712)
    walk(1,1,3,.796,1.28,.47)
    walk(2,-1,1,.133,1.277,.31)
    walk(2,1,24,.521,1.273,.92)
    walk(2,-1,11,.91,1.012,.114)
    walk(3,-1,3,.042,1.201,.941)
    walk(3,1,12,.167,1.128,.267)
    walk(3,-1,25,.472,1.037,.745)
    walk(3,1,0,.829,1.473,.372)
    chat(0,29.8,-1.973,18,19,.858)
    chat(1,70.2,1.812,20,0,.246)
    chat(0,164.6,-2.073,19,18,.707)
 }
 function check(w,dt){
    const x=g.p.x-w.x,z=g.p.z-w.z,d=hypot(x,z)
    const look=angle(w.yaw,atan2(x,-z))
    const attentive=w.speak>0||d<2.861&&abs(look)<.963&&abs(w.y-g.p.y)<1.557
    w.attention=damp(w.attention,attentive?1:0,5.539,dt)
    w.glance=clamp(-look,-.89,.89)
    w.speak=max(0,w.speak-dt)
    if(w.route){
       w.check=w.style===1||w.style===4?.84*S(sin(.497*g.t+w.rhythm),.536,.938)*(1-w.attention):0
       w.chat=+(w.speak>0)
       w.smile=.074+.34*w.attention
    }else{
       const line=w.bias*sin(w.anchor+g.t*.94+.211*sin(g.t*1.8+w.anchor))
       w.chat=w.speak>0?1:S(line,.244,.642)
       w.smile=.073+.461*S(-line,.348,.891)
    }
    if(d<77&&w.occupancy>.001)visible.push(w)
 }
 function move(w,dt,parked){
    const {route,flip}=w
    const left=flip<0?w.s:route.length-w.s
    if(left<.014&&w.turn<=0){
       w.flip=-flip;w.turn=1.945+.591*w.variation
    }
    w.turn=max(0,w.turn-dt)
    const p=route.at(w.s,w.offset,sample)
    const target=p.yaw+(w.flip<0?PI:0)
    const steering=angle(w.yaw,target)
    if(w.turn<1.028)w.yaw+=clamp(steering,-dt*3.213,dt*3.213)
    const s=sin(target),c=cos(target)
    let speed=w.turn||w.speak?0:w.pace*(1-S(abs(steering),.244,1.16))*min(1,.18+left*1.135)
    let shift=-.413
    let clear=left
    function yieldTo(q,player=false){
       if(q===w||abs(w.y-q.y)>1.455)return
       const x=q.x-w.x,z=q.z-w.z
       if(abs(x)>3||abs(z)>3)return
       const across=x*c+z*s,forward=x*s-z*c
       if(q.route===w.route){
          const ds=(q.s-w.s)*w.flip
          if(ds<=0||ds>2.769)return
          // Close to a terminal, reserve room for the turning person
          // until their bag and trailing leg have cleared the line.
          if(q.flip!==w.flip&&!q.turn&&!w.turn)return
          const margin=q.turn||w.turn?.921:.797
          clear=min(clear,max(0,ds-margin))
          speed=min(speed,w.pace*S(ds,margin,1.873))
          return
       }
       if(forward<-.147||forward>2.541||abs(across)>.909)return
       const headOn=q.route&&cos(target-q.yaw)<-.624
       const passing=headOn||!q.route
       const margin=player?.822:q.role==='shopper'||w.role==='shopper'?.744:.646
       if(passing&&abs(across)<margin)shift=headOn?-.547:across<-.083?.58:-.637
       if(abs(across)<margin)speed=min(speed,w.pace*S(forward,margin*.887,passing?1.277:1.726))
    }
    yieldTo(g.p,true)
    for(const q of guests)if(q.occupancy>.12)yieldTo(q)
    for(const q of sg.peopleAnchors||[])yieldTo(q)
    w.speed=damp(w.speed,speed,speed>w.speed?4.427:9.196,dt)
    const off=damp(w.offset,w.turn>1.118?w.offset:w.flip*shift,3.107,dt)
    const travel=clamp(w.s+w.flip*min(clear,w.speed*dt),0,route.length)
    route.at(travel,off,next)
    const x=next.x,z=next.z
    const ok=open(sg,x,z)&&!occupied(parked,x,z,w.y)
    if(ok){w.s=travel;w.offset=off}
    else{w.speed=0;w.flip=-w.flip;w.turn=1.091}
    w.groundSpeed=ok?min(2.781,hypot(x-w.x,z-w.z)/dt):0
    if(ok){w.x=x;w.z=z;w.y=deck(sg,x,z)}
    advance(w,dt)
 }
 function update(dt,parked){
    visible.length=0
    const {x,y,z}=g.p
    if(abs(x+2896)>191||abs(z+2178)>196||abs(y-2.1)>28)return
    if(!guests.length)firstVisit()
    const h=sg.weather?.hour??14,night=sg.weather?.night||0
    const quiet=1-S(h,5.14,8.143)+S(h,21.756,23.946)
    const threshold=.036+night*(.495+.45*quiet)
    for(const w of guests){
       w.occupancy=S(w.weight-threshold,-.029,.029)
       if(w.occupancy<=.001)continue
       if(dt&&w.route)move(w,dt,parked)
       check(w,dt)
    }
 }
 return {visible,guests,walkers,update}
}
