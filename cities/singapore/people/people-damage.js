import {Vector3,MathUtils} from 'three'
import {trafficBodies,trafficOccupied} from './people-clearance.js'
import {woundAt} from './people-pose.js'

const {abs,atan2,cos,hypot,max,min,sin}=Math
const {clamp,damp,smoothstep}=MathUtils
const angle=(x,z)=>atan2(x,-z)
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const active=w=>w.visible!==false&&(w.occupancy??1)>=.523

const standing=[
 ['head',0,1.656,-.023,.199,.282,.247],
 ['torso',0,1.137,-.012,.366,.764,.281],
 ['left-arm',-.237,1.132,0,.134,.508,.173],
 ['right-arm',.237,1.132,0,.134,.508,.173],
 ['left-leg',-.088,.395,-.036,.173,.78,.249],
 ['right-leg',.088,.395,-.036,.173,.78,.249]
]
const prone=[
 ['head',0,.222,-1.46,.376,.39,.369],
 ['torso',0,.208,-.936,.569,.404,.732],
 ['legs',0,.148,-.282,.541,.29,.752]
]
const boxes=row=>row.map(([part,x,y,z,width,height,length])=>({part,x,y,z,width,height,length}))
const shelters=new Set(['driver','captain'])

export function pedestrianReactions(g,sg,layers,advance){
 if(!g.damage)return
 const states=new Map(),shapes=new WeakMap(),visible=[],nearby=[]
 const candidate=new Vector3(),slide=new Vector3()
 let soundAt=-Infinity,landAt=-Infinity

 function parts(w){
   if(shapes.has(w))return shapes.get(w)
   const height=w.height,width=w.width,depth=(height+width)*.5
   const seated=w.seatHeight
   const drop=seated==null?0:max(0,.846-seated/height)
   const rows=standing.map(([part,x,y,z,a,b,c])=>{
      if(drop&&part.endsWith('-leg'))return [part,x*width,(.23+.23*seated)*height,-.28*depth,a*width,.49*height,.678*depth]
      return [part,x*width,(y-drop)*height,z*depth,a*width,b*height,c*depth]
   })
   const shape=boxes(rows)
   shapes.set(w,shape)
   return shape
 }
 function targets(visit){
   for(const layer of layers)for(const actor of layer){
     if(actor.dead||actor.responding||!active(actor)||shelters.has(actor.role))continue
     visit(actor,actor,actor.yaw,parts(actor),'pedestrian')
   }
   for(const [actor,state] of states){
     const p=state.body
     if(!p.visible||p.dead)continue
     const fallen=p.response.fall>.7
     visit(actor,p,fallen?state.pitchYaw:p.yaw,
       fallen?proneParts(state):p.response.sitting>.5?parts(actor):parts(p),fallen?undefined:'pedestrian')
   }
 }
 function proneParts(state){
   const {height,width}=state.body
   return state.prone??=boxes(prone.map(([part,x,y,z,w,h,l])=>[part,x,y,z*height,w*width,h,l*height]))
 }
 function start(actor){
   let state=states.get(actor)
   if(state)return state
   const {style,height,width,x,y,z,yaw,rhythm,phase,fitted,age,wardrobe}=actor
   const body={style,height,width,x,y,z,yaw,rhythm,phase,fitted,age,wardrobe,visible:true,occupancy:1,
     palette:actor.palette.slice(),speed:actor.speed??0,panic:0,attention:0,glance:0,check:0,slopeX:0,slopeZ:0,
     wound:actor.wound,response:{flinch:0,front:1,side:1,high:0,fall:0,fallAngle:0,rise:0,sitting:actor.seatHeight!=null?1:0}}
   state={body,phase:'startle',elapsed:0,timer:0,delay:0,threatX:x,threatZ:z,
     vx:0,vy:0,vz:0,rise:0,pace:0,pitchYaw:yaw,strength:0,trail:[{x,z}]}
   actor.responding=true
   states.set(actor,state);visible.push(body)
   return state
 }
 function eventThreat(state,position,seconds){
   state.threatX=position.x;state.threatZ=position.z
   state.timer=max(state.timer,seconds)
   if(state.phase==='return')state.phase='flee'
 }
 function alarm({kind,position,radius}){
   if(!radius)return
   const trigger=(actor,p)=>{
     if(abs(p.y-position.y)>(kind==='collision'?2.2:5))return
     const d=hypot(p.x-position.x,p.z-position.z)
     if(d>=radius)return
     const state=start(actor)
     if(state.phase==='startle'&&state.timer===0)state.delay=.12+.31*d/radius+.15*sin(p.rhythm)**2
     eventThreat(state,position,2.15+1.85*(1-d/radius)+1.22*sin(p.rhythm*.92)**2)
   }
   for(const [actor,state] of states)if(!state.body.dead&&state.body.visible)trigger(actor,state.body)
   for(const layer of layers)for(const actor of layer){
     if(!actor.responding&&!actor.dead&&active(actor)&&!shelters.has(actor.role))trigger(actor,actor)
   }
 }
 function receive(actor,event){
   if(actor.dead)return false
   const {part,kind,force,position,direction,blast}=event
   const head=part==='head',legs=part.endsWith('leg')||part==='legs'
   const shot=kind==='bullet'||kind==='rifle'||kind==='cannon'
   const amount=event.damage*(blast||kind==='collision'?1:head?1.85:legs?.62:part.endsWith('arm')?.72:1)
   actor.health=max(0,(actor.health??100)-amount)
   const killed=actor.dead=actor.health<=0
   const prior=states.get(actor)?.body??actor
   if(!actor.wound||amount>actor.wound.damage){
     actor.wound=woundAt(prior,event,g.t,g.camera.position,min(.149,.046+.0014*amount),amount)
   }
   const state=start(actor),p=state.body,pose=p.response
   p.wound=actor.wound;p.dead=killed
   const push=clamp(force*(blast?.67:.38)+amount*.016,.4,8)
   const travel=hypot(direction.x,direction.z)
   const dx=travel>.01?direction.x/travel:sin(p.yaw),dz=travel>.01?direction.z/travel:-cos(p.yaw)
   const offset=turn(p.yaw,angle(dx,dz))
   pose.front=cos(offset);pose.side=sin(offset);pose.high=head?1:legs?-1:0
   pose.flinch=min(1,.32+amount*.018)
   state.strength=pose.flinch
   state.vx=dx*push;state.vz=dz*push
   state.vehicleImpact=kind==='collision'
   p.speed*=.34
   const knocked=killed||force>8.5||legs&&amount>33||blast&&amount>35
   const recovering=state.phase==='fall'||state.phase==='down'
   if(!recovering||knocked&&pose.fall<1){
     state.pitchYaw=angle(dx,dz)
     state.phase=knocked?'fall':'stagger'
     state.elapsed=0
     if(knocked){
       state.vy=max(state.vy,clamp((force-6)*.105+max(0,direction.y)*push*.24,0,2.5))
       state.fallFrom=pose.fall
     }
   }
   if(!blast)alarm({kind,position,radius:kind==='melee'?7:kind==='collision'?16:19})
   eventThreat(state,{x:p.x-dx*3,z:p.z-dz*3},3.4)
   if(!blast&&g.t>soundAt&&hypot(position.x-g.p.x,position.z-g.p.z)<44){
     g.audio?.play('hit',position);soundAt=g.t+.08
   }
   if(shot&&g.fx?.particle){
     for(let i=0;i<(killed?6:4);i++)g.fx.particle(position,
       new Vector3(dx*(.6+i*.29)+sin(i*2.73)*.92,.48+sin(i*1.76)*1.03,dz*(.6+i*.29)+cos(i*2.73)*.92),
       i%2?0x721c19:0x932a24,.21+i*.022,.021+i*.004,10)
   }
   return {killed,effect:killed?'fatal':'wounded'}
 }
 const unregister=g.damage.register({each:targets,receive,alarm})
 function ground(x,z,ceiling){
   return g.space?.ground(x,z,ceiling)??sg.surface(x,z,ceiling)
 }
 function clear(p,x,z){
   const y=ground(x,z,p.y+.33)
   return Number.isFinite(y)&&y>=(sg.water?.(x,z)??-Infinity)+.08&&abs(y-p.y)<.34
 }
 function move(p,dx,dz,fallen,vehicleImpact=false){
   if(!clear(p,p.x+dx,p.z+dz))return false
   const previousX=p.x,previousZ=p.z
   candidate.set(p.x,p.y,p.z)
   const bump=g.space?.move(candidate,dx,dz,fallen?.35:.26,fallen?.51:1.72,.33)
   if(!g.space?.move){candidate.x+=dx;candidate.z+=dz}
   if(!clear(p,candidate.x,candidate.z))return false
   if(bump&&hypot(candidate.x-p.x,candidate.z-p.z)>hypot(dx,dz)+(vehicleImpact?.69:.16))return false
   p.x=candidate.x;p.z=candidate.z
   const y=ground(p.x,p.z,p.y+.33)
   p.slopeX=clamp(ground(p.x+.4,p.z,y+.43)-ground(p.x-.4,p.z,y+.43),-.42,.42)
   p.slopeZ=clamp(ground(p.x,p.z+.4,y+.43)-ground(p.x,p.z-.4,y+.43),-.42,.42)
   p.y=y
   return hypot(p.x-previousX,p.z-previousZ)>hypot(dx,dz)*.31
 }
 function escape(state,p,dt,cars){
   const returning=state.phase==='return'
   const end=state.trail.at(-1)
   const limp=p.wound?.part.endsWith('leg')?.72:1
   const pace=(returning?1.63:3.75+.91*sin(p.rhythm)**2)*limp
   const probe=.91,lookahead=probe/pace
   nearby.length=0
   for(const v of cars){
     const reach=(v.width+v.length)*.5+2*probe+abs(v.speed)*lookahead
     if(abs(p.x-v.position.x)<reach&&abs(p.z-v.position.z)<reach)nearby.push(v)
   }
   if(returning&&(hypot(end.x-p.x,end.z-p.z)<.28||
       state.trail.length>1&&trafficOccupied(nearby,end.x,end.z,p.y,lookahead))){
     state.trail.pop()
     return state.trail.length===0
   }
   let desired=returning?angle(end.x-p.x,end.z-p.z):angle(p.x-state.threatX,p.z-state.threatZ)+.32*sin(p.rhythm)
   const speed=state.pace=damp(state.pace,pace,6,dt)
   const distance=speed*dt
   const sign=(returning&&nearby.length?turn(desired,p.yaw):sin(p.rhythm))>0?1:-1
   let moved=false
   for(const offset of [0,.65*sign,-.65*sign,1.29*sign,-1.29*sign,1.87*sign,-1.87*sign]){
     const yaw=desired+offset,dx=sin(yaw),dz=-cos(yaw)
     const x=p.x+dx*probe,z=p.z+dz*probe
     if(trafficOccupied(nearby,x,z,p.y,lookahead,p)||!clear(p,x,z))continue
     slide.set(p.x,p.y,p.z)
     if(g.space?.move(slide,dx*probe,dz*probe,.3,1.71,.31))continue
     let crowded=false
     for(const {body:q} of states.values()){
       if(q===p||q.dead||abs(q.y-p.y)>1)continue
       const gap=(q.x-p.x)**2+(q.z-p.z)**2
       if((q.x-x)**2+(q.z-z)**2<min(.67,gap)) {crowded=true;break}
     }
     if(crowded||!move(p,dx*distance,dz*distance,false))continue
     desired=yaw;moved=true;break
   }
   p.yaw+=clamp(turn(p.yaw,desired),-8.6*dt,8.6*dt)
   p.speed=damp(p.speed,moved?speed:0,12,dt)
   if(!returning&&hypot(end.x-p.x,end.z-p.z)>1.4)state.trail.push({x:p.x,z:p.z})
   return false
 }
 function finish(actor,state){
   actor.responding=false
   visible.splice(visible.indexOf(state.body),1)
   states.delete(actor)
 }
 function update(dt,cars=trafficBodies(g)){
   if(!(dt>0))return
   for(const [actor,state] of states){
     const p=state.body,pose=p.response
     const gap=hypot(p.x-g.p.x,p.z-g.p.z)
     if(gap>131){finish(actor,state);continue}
     if(state.phase==='down'&&p.dead)continue
     state.elapsed+=dt;state.timer-=dt
     pose.sitting=max(0,pose.sitting-dt*3.9)
     const phase=state.phase
     const fearful=phase==='startle'||phase==='stagger'||phase==='flee'
     p.panic=damp(p.panic,fearful?1:0,8,dt)
     const point=angle(state.threatX-p.x,state.threatZ-p.z)
     pose.flinch=phase==='stagger'?state.strength*(1-smoothstep(state.elapsed,.08,.47)):
       phase==='startle'?.43*sin(Math.PI*clamp(state.elapsed/state.delay,0,1)):damp(pose.flinch,0,10,dt)
     pose.side=phase==='startle'?sin(turn(p.yaw,point)):pose.side
     if(phase==='startle'){
       p.yaw+=clamp(turn(p.yaw,point),-3.2*dt,3.2*dt)
       p.speed=damp(p.speed,0,12,dt)
       if(state.elapsed>=state.delay)state.phase='flee'
     }else if(phase==='stagger'&&state.elapsed>.48||phase==='flee'&&state.timer<0){
       state.phase=phase==='stagger'?'flee':'return';state.elapsed=0
     }else if(phase==='fall'){
       const end=state.vy>0?.62:.71
       const progress=clamp(state.elapsed/end,0,1)
       pose.fall=state.fallFrom+(1-state.fallFrom)*progress**1.48
       if(pose.fall>=1&&state.rise<=.001){
         state.phase='down';state.elapsed=0
         if(p.dead)pose.settledAt=g.t
         if(gap<48&&g.t>landAt){g.audio?.play('land',p);landAt=g.t+.105}
       }
     }else if(phase==='down'&&!p.dead&&state.elapsed>1.15){
       pose.fall=1-smoothstep(state.elapsed,1.15,2.22)
       if(pose.fall<=0){state.phase='flee';state.elapsed=0;state.timer=max(1.5,state.timer)}
     }else if(phase==='flee'||phase==='return'){
       if(escape(state,p,dt,cars)&&!p.dead){
         if(hypot(p.x-actor.x,p.z-actor.z)<.82||gap>32){finish(actor,state);continue}
         state.trail.push({x:actor.x,z:actor.z})
       }
     }
     if(phase==='fall'||phase==='stagger'||phase==='down'&&state.elapsed<.33){
       const drag=Math.exp(-(phase==='fall'?2.2:7.8)*dt)
       if(hypot(state.vx,state.vz)>.09&&!move(p,state.vx*dt,state.vz*dt,pose.fall>.42,state.vehicleImpact)){
         state.vx*=.22;state.vz*=.22
       }
       state.vx*=drag;state.vz*=drag
       state.vy-=9.81*dt
       state.rise=max(0,state.rise+state.vy*dt)
       pose.rise=state.rise
       p.speed=damp(p.speed,0,8,dt)
     }
     pose.fallAngle=turn(p.yaw,state.pitchYaw)
     const injured=p.wound&&p.wound.part.endsWith('leg')
     p.forwardLean=injured?.107:.041
     advance(p,dt)
   }
 }
 function dispose(){
   unregister()
   for(const [actor,state] of states)finish(actor,state)
 }
 return {visible,update,dispose}
}
