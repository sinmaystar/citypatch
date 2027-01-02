import {V,clamp,dir,rnd} from '../../engine/math.js'
import {panelMarks} from './panel-marks.js'

const layouts=new WeakMap()
const wheels=['frontLeft','frontRight','rearLeft','rearRight','middleLeft','middleRight']
const allTyres=spec=>spec.axles?.length===3?63:15
const windows=['windshield','leftPane','rightPane','rearPane']
const phases=['damaged','smoking','burning','wreck']

// Packed in the existing per-instance paint stream. Values <= 1 retain their
// original clearcoat strength. The fleet shader reads six tyre and four pane bits.
export function wear(v){
  const d=v.damage
  return d?1024*(1+phases.indexOf(d.phase))+64*d.glass+d.tyres:1
}

function parts(spec,glass=0){
  let variants=layouts.get(spec)
  if(!variants){variants=[];layouts.set(spec,variants)}
  if(variants[glass])return variants[glass]
  const {width:w,length:l,height:h,radius:r=Math.min(.51,h*.21)}=spec
  const coach=spec.kind==='bus',axles=spec.axles??[spec.frontZ??-l*.308,spec.rearZ??l*.308]
  const {belt=h*(coach?.39:.59),roof=h*.935,height=h,front=coach?-.49*l:-.254*l,
    back=coach?.49*l:.332*l,open,cargoHeight,paneZ=front+.05,paneWidth=w*.88,paneDepth=.11}=spec.cab??{}
  const result=[]
  function box(part,x,y,z,width,height,length){
    result.push({part,x,y,z,width,height,length})
  }
  for(const [i,z] of axles.entries()){
    const axle=i===0?0:i===axles.length-1?2:4
    for(const side of [0,1])box(wheels[axle+side],(side?1:-1)*(spec.track??w*.84)*.5,r,z,w*.202,r*1.96,r*1.93)
  }
  const cy=(belt+roof)*.5
  if(!(glass&1))box(windows[0],0,cy,paneZ,paneWidth,roof-belt,paneDepth)
  if(!open){
    const span=back-front,center=(back+front)*.5
    for(const sign of [-1,1]){
      const side=sign<0?1:2
      if(!(glass&(1<<side)))box(windows[side],w*.434*sign,cy,center,w*.092,roof-belt,span)
    }
    if(cargoHeight){
      const length=l*.5-back
      box('body',0,(belt+cargoHeight)*.5,back+length*.5,w,cargoHeight-belt,length)
    }else if(!(glass&8))box(windows[3],0,cy,back-.05,w*.88,roof-belt,.11)
    box('roof',0,(height+roof)*.5,center,w*.83,height-roof,span*.87)
  }
  box('engine',0,belt*.55,-l*.382,w*.91,belt*.88,l*.236)
  box('body',0,(belt+.15)*.5,0,w*.976,belt-.15,l*.993)
  variants[glass]=result
  return result
}

function handling(d){
  let flats=0,bias=0
  for(let i=0;i<wheels.length;i++)if(d.tyres&(1<<i)){
    flats++
    bias+=(i%2?1:-1)*(i<2?.14:.065)
  }
  d.power=d.phase==='burning'||d.phase==='wreck'?0:clamp(1-d.engine/118,.12,1)*(1-.13*flats)
  d.grip=Math.max(.34,1-.23*flats)
  d.pull=bias
}

function hitEffects(ctx,at,glass,tyre){
  if(glass){
    ctx.sound('shatter',at)
    for(let i=0;i<13;i++)ctx.stage.particle(at,V(rnd(-2,2),rnd(.1,3.5),rnd(-2,2)),
      i%2?0xccf7ff:0x86b4c2,.45,rnd(.017,.044),12,true)
  }else if(tyre){
    ctx.sound('puncture',at)
    ctx.stage.plume(at,V(0,.76,0),0x83847c,.48,.53,0,.47)
    ctx.stage.burst(at,0x26292e,6,2)
  }else{
    ctx.sound('panel',at)
    ctx.stage.burst(at,0xffbf59,5,3,'metal')
  }
}

export function fleetDamage(ctx,each,skin){
  const world=ctx.physics.damage,marks=panelMarks(ctx.stage,skin)
  function receive(v,event){
    const d=v.damage??={phase:'damaged',tyres:0,glass:0,engine:0,loss:0,smoke:0,marks:[]}
    if(d.phase==='wreck')return false
    const {kind,position,part,blast}=event
    const tyre=wheels.indexOf(part),pane=windows.indexOf(part)
    const broke=pane>=0&&!(d.glass&(1<<pane))
    const flat=tyre>=0&&!(d.tyres&(1<<tyre))&&kind!=='melee'
    if(broke)d.glass|=1<<pane
    if(flat)d.tyres|=1<<tyre
    const impact=kind==='collision'
    const load=event.damage*(kind==='melee'?.29:1)
    if(!blast&&!impact){
      hitEffects(ctx,position,broke,flat)
      if(pane<0&&tyre<0&&kind!=='melee')marks.add(v,event)
    }
    if(blast||impact){
      if(load>72)d.glass=15
      if(load>123)d.tyres=allTyres(v.spec??v.model)
      d.engine+=load*(part==='engine'?.86:.52)
      d.loss+=load
    }else{
      d.engine+=load*(part==='engine'?1:.068)
      d.loss+=load*(part==='engine'?1.32:pane>=0||tyre>=0?.43:1)
    }
    if(d.phase==='burning'){
      if(blast)d.fuse=Math.min(d.fuse,.36)
    }else if(d.loss>=162||d.engine>=121){
      d.phase='burning'
      d.fuse=blast?.87:2.65
      d.smoke=0
      world?.alert({kind:'fire',position:v.p,radius:16})
    }else if(d.loss>=83||d.engine>=48)d.phase='smoking'
    handling(d)
    return {killed:false,effect:d.phase==='burning'?'ignition':flat?'puncture':broke?'shatter':'panel'}
  }

  const remove=world?.register({
    each(visit){each(v=>visit(v,v.p,v.yaw,parts(v.spec??v.model,v.damage?.glass),'vehicle'))},
    receive
  })

  function crash(v,speed,position){
    if(speed<4.8||v.damage?.lastCrash>ctx.time-.42)return
    const at=V().copy(position??v.p)
    receive(v,{position:at,kind:'collision',damage:(speed-4.8)*6.6})
    v.damage.lastCrash=ctx.time
    if(speed>9)world?.alert({kind:'collision',position:at,radius:22})
  }

  function fire(v,spec,d,dt){
    if(d.phase==='burning'&&(d.fuse-=dt)<=0){
      d.phase='wreck'
      d.tyres=allTyres(spec)
      d.glass=15
      d.embers=7
      d.marks.length=0
      v.speed=0
      const at=V().copy(v.p)
      at.y+=spec.height*.54
      ctx.stage.burst(at,0xffbd54,21,10,'blast')
      ctx.sound('boom',at)
      world.blast({kind:'vehicle',position:at,radius:8.4,damage:245,force:18})
    }
    const burning=d.phase==='burning',wreck=d.phase==='wreck'
    if(wreck&&(d.embers-=dt)<=0)return
    if((d.smoke-=dt)>0)return
    d.smoke=burning?.057:.14
    const at=dir(v.yaw).multiplyScalar(spec.length*.33).add(v.p)
    at.y+=spec.height*.57
    const drift=dir(v.yaw).multiplyScalar((v.speed||0)*.27)
    drift.y=rnd(1.45,2.6)
    ctx.stage.plume(at,drift,burning?0x2b2726:0x5d6165,burning?1.04:.63,1.46,0,burning?.68:.39)
    if(burning){
      at.x+=rnd(-.48,.48);at.z+=rnd(-.48,.48)
      ctx.stage.plume(at,V(.2,2.76,.22),0xff620e,.64,.43,3,.89)
      ctx.stage.plume(at,V(0,1.3,0),0xffcf61,.72,.29,4,.96)
    }
  }

  return {crash,
    step(dt){
      if(!world)return
      marks.begin()
      each(v=>{
        const spec=v.spec??v.model,d=v.damage
        if(Math.abs(v.speed)>=2.8)world.ram({position:v.p,yaw:v.yaw,width:spec.width,length:spec.length,
          height:spec.height,speed:v.speed,mass:spec.mass??Math.round(spec.width*spec.length*spec.height*135)},dt)
        if(!d)return
        if(d.phase!=='damaged'&&dt>0)fire(v,spec,d,dt)
        if(d.marks.length)marks.draw(v)
      })
      marks.end()
    },
    dispose(){remove?.();marks.dispose()}
  }
}
