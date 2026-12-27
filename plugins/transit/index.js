import {Euler,MathUtils} from 'three'
import {shippingPlan} from './routes.js'
import {harbour} from './models.js'
import {crewOnDeck} from './passengers.js'

const {min,max,abs,sin,cos,atan2,hypot}=Math
const {smoothstep,clamp}=MathUtils
const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const reach={bumboat:1320,ferry:1800,launch:1320,buoy:880,tanker:4800,ship:4800}
const zero={x:0,y:0,z:0}

function afloat(v,water,time,distance,dt){
  const h=1-smoothstep(distance,29,106)
  const planing=v.kind==='launch'?smoothstep(v.speed,1.8,12):0
  let pitch=planing*.035,roll=0,y=planing*.09
  if(h>0){
    const a=min(11,v.length*.303),b=v.width*.388
    const {x,z,fx,fz,rx,rz}=v
    const bow=water.wave(x+fx*a,z+fz*a,time),stern=water.wave(x-fx*a,z-fz*a,time)
    const port=water.wave(x-rx*b,z-rz*b,time),star=water.wave(x+rx*b,z+rz*b,time)
    const buoy=v.kind==='buoy'
    pitch+=h*(bow-stern)/(a*2)*(buoy?.83:.59)
    roll+=h*(star-port)/(b*2)*(buoy?.92:.44)
    y+=h*(bow+stern+port+star)*.25
  }
  y+=water.level(v.x,v.z)
  if(v.line){
    const rate=v.prevYaw!=null&&dt?angle(v.prevYaw,v.yaw)/dt:0
    if(abs(rate)<.9)roll-=clamp(rate*v.speed*.024,-.093,.093)
    v.prevYaw=v.yaw
  }
  const f=v.ready?1-Math.exp(-dt*(v.kind==='buoy'?12:7.2)):1
  v.p.set(v.x,v.p.y+(y-v.p.y)*f,v.z)
  v.pitch+=(pitch-v.pitch)*f
  v.roll+=(roll-v.roll)*f
  v.ready=true
}

function appearance(v){
  const {id,kind,scale,length,width,line}=v
  const route=line&&{id:line.id,name:line.name,paint:line.paint,count:line.count}
  const visual=v.visual??={
    id,kind,scale,length,width,route,
    sampleWake:line?(offset,point)=>line.pos(v.s+offset,point):undefined
  }
  const {x,z,yaw,pitch,roll,d,speed,fx,fz,rx,rz}=v
  const age=v.docked?v.time-v.here.t:0
  const door=age>0?smoothstep(age,.12,1.11)*(1-smoothstep(age,line.wait-1.45,line.wait-.34)):0
  return Object.assign(visual,{x,y:v.p.y,z,yaw,pitch,roll,distance:d,speed,fx,fz,rx,rz,door})
}

export function create(ctx){
  const {t}=ctx
  const decor=ctx.layers?.harbour
  const structures=ctx.piers
  const plan=shippingPlan(ctx.config.routes,ctx.config.moorings)
  const {lines,objects,destinations}=plan
  const boarding=lines.flatMap(line=>line.stops.map(stop=>({line,stop})))
  const render=decor?.models?.(ctx.stage)??harbour(ctx.stage,structures,ctx.city.name)
  const drawCrew=decor?.guest&&crewOnDeck(decor)
  const rotation=new Euler()
  const vessels=[],visible=[]
  let crossing=ctx.save.read(),passage=null,debounce=-1,warning=-1,lastBoat

  function onDeck(q){
    const {x,y,z}=ctx.player
    const dx=x-q.ax,dz=z-q.az
    if(dx*dx+dz*dz>=q.near*q.near){
      const pier=structures.find(p=>p.id===q.id&&p.x===q.ax&&p.z===q.az)
      if(!pier||abs(dx*pier.uz-dz*pier.ux)>pier.width+.03)return false
      const along=dx*pier.ux+dz*pier.uz
      if(along<0||along>pier.length)return false
    }
    return y>=ctx.water.level(q.ax,q.az)-.03&&abs(y-ctx.terrain.ground(x,z,y+.25))<1.45
  }

  function sample(dt){
    vessels.length=visible.length=0
    const observer=ctx.player,time=ctx.time
    for(const v of objects){
      v.line?.frame(v)
      const d2=distance2(observer,v)
      if(d2>reach[v.kind]**2)continue
      v.d=Math.sqrt(d2)
      afloat(v,ctx.water,time,v.d,dt)
      vessels.push(v)
      visible.push(appearance(v))
      drawCrew?.(v)
    }
    const boat=lastBoat&&time-lastBoat.time<.1&&distance2(observer,lastBoat)<4?lastBoat:undefined
    render(visible,{observer,time,boat})
  }

  function advance(v,time){
    const line=v.line
    line.time=time-v.phase
    for(const o of objects)if(o.line===line){
      o.prevYaw=null
      o.ready=false
    }
    line.frame(v)
    v.p.set(v.x,ctx.water.level(v.x,v.z),v.z)
  }

  function enter(v){
    if(!v.docked||!onDeck(v.here.dock))return false
    advance(v,v.here.t+v.line.wait-1.72)
    const yaw=v.yaw-(v.kind==='bumboat'?.558:.149),pitch=-.019
    passage={phase:'aboard',boat:v,from:v.here.dock,prior:v.here,yaw,pitch,turn:v.yaw}
    debounce=ctx.time+.47
    ctx.avatar.settle()
    ctx.avatar.pose({position:v.p,velocity:zero,visible:false,shake:0,face:v.yaw,yaw,pitch})
    ctx.camera.cut()
    ctx.sound('board')
    ctx.notify(t('boardingNotice',{line:v.line.name,pier:v.here.next.name}))
  }

  function exit(reason){
    if(passage?.phase!=='aboard'){passage=null;return}
    const {boat:v,from}=passage
    const leaving=reason==='leave'
    if(leaving&&ctx.time<=debounce)return false
    const express=leaving&&!v.docked
    const q=express?v.here.next:v.here.dock
    const far=distance2(ctx.player,{x:q.ax,z:q.az})>178**2
    if(express)advance(v,v.here.t+v.here.duration+.14)
    passage=null
    const position={x:q.ax,y:ctx.terrain.ground(q.ax,q.az),z:q.az}
    const {yaw}=q,pitch=-.079
    ctx.avatar.settle()
    ctx.avatar.pose({position,velocity:zero,visible:true,yaw,face:yaw,pitch})
    ctx.avatar.checkpoint({...position,yaw,pitch,name:q.name,raw:true})
    ctx.camera.cut()
    debounce=ctx.time+.388
    if(far)ctx.stage.refresh()
    if(leaving){
      if(q!==from){
        const total=Number.isSafeInteger(crossing.total)&&crossing.total>=0?crossing.total+1:1
        crossing={total,line:v.line.id,from:from.id,to:q.id,express}
        ctx.save.write(crossing)
      }
      ctx.sound('disembark')
      ctx.notify(t('arrived',{pier:q.name}))
    }
  }

  function call(line,stop){
    let boat,soon=Infinity
    for(const v of objects)if(v.line===line){
      const left=stop.t-v.time,gap=left<0?left+line.duration:left
      if(gap<soon){soon=gap;boat=v}
    }
    if(!boat)return
    passage={phase:'waiting',boat,stop}
    if(soon>7.776)advance(boat,stop.t-7.776)
    ctx.notify(t('approaching',{pier:stop.dock.name}))
    ctx.sound('select')
  }

  function near(){
    if(passage?.phase==='aboard'){
      const v=passage.boat
      const text=v.docked?t('disembarkAt',{pier:v.here.dock.name}):t('expressTo',{pier:v.here.next.name})
      return {text,fn:()=>ctx.focus.end()}
    }
    if(!ctx.available||ctx.time<debounce)return
    if(passage?.phase==='waiting')return {text:t('cancelWaiting'),fn:()=>{passage=null}}
    for(const {line,stop} of boarding){
      if(!onDeck(stop.dock))continue
      const v=vessels.find(o=>o.line===line&&o.here===stop&&o.docked)
      if(v)return {text:t('board',{line:line.name}),fn:()=>ctx.focus.start(v)}
      return {text:t('wait',{line:line.name}),fn:()=>call(line,stop)}
    }
  }

  function advanceFleet(dt){
    for(const line of lines)line.time+=dt
    sample(dt)
  }

  function idle(dt){
    advanceFleet(dt)
    if(passage?.phase!=='waiting')return
    const {boat,stop}=passage
    if(!ctx.available||!onDeck(stop.dock))passage=null
    else if(boat.here===stop&&boat.docked)ctx.focus.start(boat)
  }

  function update(dt){
    advanceFleet(dt)
    if(passage?.phase!=='aboard')return
    const {boat:v,turn}=passage
    passage.yaw=ctx.player.yaw+angle(turn,v.yaw)
    passage.pitch=clamp(ctx.player.pitch,-1.05,.93)
    passage.turn=v.yaw
    ctx.avatar.pose({position:v.p,yaw:passage.yaw,pitch:passage.pitch,face:v.yaw,visible:false})
    if(v.here!==passage.prior){
      ctx.notify(t('canDisembark',{pier:v.here.dock.name}))
      passage.prior=v.here
    }
  }

  function eye(camera){
    if(passage?.phase!=='aboard')return false
    const {boat:v,yaw,pitch}=passage,upper=v.kind==='ferry'
    const lean=angle(v.yaw,yaw)
    camera.position.set(upper?-1.603:-.748,upper?5.013:1.812,upper?-5.613:-4.252)
    rotation.set(v.pitch,-v.yaw,v.roll,'YXZ')
    camera.position.applyEuler(rotation).add(v.p)
    camera.rotation.set(pitch+(v.pitch*cos(lean)+v.roll*sin(lean))*.73,-yaw,(v.roll*cos(lean)-v.pitch*sin(lean))*.61,'YXZ')
    camera.fov=73.11
    camera.near=.04
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    return true
  }

  function contact(body){
    if(body.type!=='vehicle'||!body.waterborne)return
    const p={...body.position},sa=sin(body.yaw),ca=cos(body.yaw)
    lastBoat={x:p.x,z:p.z,yaw:body.yaw,speed:body.speed,time:ctx.time}
    const halfWidth=body.width*.5
    const extraReach=max(0,body.length*.5-halfWidth)
    let speed=body.speed,shake,hitHull=false
    for(const v of vessels){
      if(distance2(v,p)>(v.length*.5+4)**2||p.y>v.height+ctx.water.level(v.x,v.z))continue
      const x=p.x-v.x,z=p.z-v.z,u=x*v.rx+z*v.rz,w=x*v.fx+z*v.fz
      const axis=clamp(w,-v.length*.5+v.width*.5,v.length*.5-v.width*.5)
      const d=hypot(u,w-axis)
      const nx=d?(u*v.rx+(w-axis)*v.fx)/d:v.rx,nz=d?(u*v.rz+(w-axis)*v.fz)/d:v.rz
      const alignment=abs(nx*sa-nz*ca)
      const pad=halfWidth+extraReach*alignment
      const gap=v.width*.5+pad-d
      if(gap<=0)continue
      hitHull=true
      const X=p.x+nx*gap,Z=p.z+nz*gap
      if(ctx.terrain.land(X,Z)<ctx.water.level(X,Z)){p.x=X;p.z=Z}
      const hit=v.speed*(nx*v.fx+nz*v.fz)-speed*(nx*sa-nz*ca)
      if(hit>.24){
        speed*=alignment>.56?-.131:.64
        if(hit>3.42&&ctx.time>warning){
          ctx.sound('hit')
          shake=clamp(hit/99,.05,.194)
          warning=ctx.time+.94
          ctx.stage.burst(p,0xd0f4f5,5)
        }
      }
    }
    if(hitHull)return {position:p,speed,shake}
  }

  return {
    destinations,near,enter,idle,update,eye,exit,contact,
    get keys(){return passage?.phase==='aboard'?t('controls'):''},
    get buttons(){
      if(passage?.phase!=='aboard')return {}
      return {KeyE:passage.boat.docked?t('disembark'):t('express')}
    },
    status(){
      if(passage?.phase==='waiting')return t('approaching',{pier:passage.stop.dock.name})
      if(passage?.phase!=='aboard')return ''
      const v=passage.boat,at=v.docked?v.here.dock.name:t('nextStop',{pier:v.here.next.name})
      return t('status',{line:v.line.name,stop:at,speed:Math.round(v.speed*3.6)})
    },
    summary(){return crossing.total?t('crossings',{count:crossing.total}):''},
    record(){return {...crossing}},
    get state(){
      const nearby=vessels.map(({id,kind,x,z,p,yaw,length,height,speed})=>({
        id,kind,position:{x,y:p.y,z},yaw,length,height,speed
      }))
      if(passage?.phase==='waiting')return {phase:'waiting',pier:passage.stop.dock.name,vessels:nearby}
      if(passage?.phase!=='aboard')return {phase:'ashore',vessels:nearby}
      const {boat:v}=passage
      return {phase:'aboard',vessels:nearby,kind:v.kind,line:v.line.name,pier:v.here.dock.name,
        destination:v.here.next.name,docked:v.docked,speed:v.speed,remaining:v.remaining}
    },
    reset(){passage=null;debounce=-1},
    dispose(){passage=null;render.dispose?.()}
  }
}
