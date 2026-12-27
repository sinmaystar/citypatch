import {PerspectiveCamera,Scene} from 'three'
import {Space} from '../../../src/engine/space.js'
import {channels} from '../../../src/engine/plugin-events.js'
import {avatar} from '../../../src/client/avatar.js'
import {dir,V} from '../../../src/engine/math.js'
import {makeActor} from '../../../src/models/actors/actors.js'
import {heroGear} from '../rig/index.js'
import {newLoadout,weaponClock} from '../equipment.js'
import {damaged,simulate} from '../simulation.js'
import {animation,combatMotion,resolveAttack,updateStance} from '../stance.js'

const silent=()=>{}
const xyz=({x,y,z})=>({x,y,z})

export function range({height=3.5,point=V(23,height,-11),motion=false,save={},config={},sites=[],mountGear=true}={}){
  const surface=()=>height
  const map={land:surface,ground:surface,surface,water:()=>0,occluded:(_x,y)=>y<height,bounds:{west:-400,east:400,north:-400,south:400}}
  const space=new Space(map)
  const scene=new Scene(),hero=makeActor(),gear=heroGear()
  scene.add(hero)
  const camera=new PerspectiveCamera(61,16/9,.1,1000)
  const pilot={p:point,velocity:V(),time:0,yaw:0,pitch:0,face:0,hp:100,maxHp:100,
    down:false,grounded:true,seated:false,swimming:false,invul:0}
  const sounds=[],tracers=[],impactLog=[],notes=[]
  const focus={owns:true,active:true},effects={report:silent,strike:silent,clash:silent,dent:silent}
  const economy={coins:0,writes:0,data:structuredClone(save)}
  let pose={}
  const events=channels()(silent)
  const rig=avatar({hero,p:pilot.p,get face(){return pilot.face}},focus,silent)
  const detach=mountGear?gear.mount(rig):silent
  const ctx={
    config,focus,sites,events,touch:false,settings:{shake:false,sensitivity:1,bonus:{}},
    get available(){return !focus.active},
    get player(){const {p,velocity,invul,time,...player}=pilot;return {...player,...xyz(p),velocity:xyz(velocity)}},
    get time(){return pilot.time},
    notify:message=>notes.push(message),
    sound:(id,p)=>sounds.push({id,point:p,t:pilot.time}),
    stage:{add:object=>scene.add(object),remove:object=>scene.remove(object),burst:silent,plume:silent,
      particle:silent,tracer:(a,b)=>tracers.push([a.clone(),b.clone()])},
    physics:{
      trace:(p,d,l)=>space.trace(p,d,l,false),
      impact:p=>space.impact(p),
      move(...args){return space.move(...args)},
      block(...args){
        const obj=space.block(...args),top=obj.max.y,bottom=obj.min.y
        return {setEnabled(enabled){obj.max.y=enabled?top:-1000;obj.min.y=enabled?bottom:1000}}
      },
      clearance:(...args)=>space.cameraClearance(...args)
    },
    terrain:{ground:(x,z,y)=>space.ground(x,z,y)},
    camera:{view:camera,cut:silent},
    avatar:{
      anchor:rig.anchor,repose:rig.repose,attach:rig.attach,articulation:rig.articulation,outfit:rig.outfit,
      pose(patch){
        for(const field of ['yaw','pitch','face'])if(patch[field]!=null)pilot[field]=patch[field]
        if(patch.visible!=null)hero.visible=patch.visible
      },
      settle(){pilot.velocity.set(0,0,0)},
      motion(state){pose=state},
      walk(dt,input,options){
        if(!motion)return
        const scale=Number.isFinite(options.heading)?options.speed:0
        if(options.face!=null)pilot.face=options.face
        if(options.motion){
          space.move(pilot.p,options.motion.x,options.motion.z,.34,1.77,.45)
          pilot.velocity.x*=options.motion.velocityScale
          pilot.velocity.z*=options.motion.velocityScale
        }else if(scale){
          pilot.velocity.copy(dir(options.heading)).multiplyScalar(scale)
          space.move(pilot.p,pilot.velocity.x*dt,pilot.velocity.z*dt,.34,options.height,.45)
        }else pilot.velocity.set(0,0,0)
      },
      heal(n){pilot.hp=Math.min(pilot.maxHp,pilot.hp+n)},
      damage(n,{invulnerableFor}={}){
        if(pilot.invul>0||pilot.down)return false
        pilot.hp=Math.max(0,pilot.hp-n);pilot.down=pilot.hp<=0;pilot.invul=invulnerableFor??0
        return true
      }
    },
    save:{read:()=>structuredClone(economy.data),write(data){
      economy.data=structuredClone(data);economy.writes++;return true
    },award(amount,data){
      economy.coins+=amount
      return this.write(data)
    }}
  }
  const sim={ctx,articulation:gear.articulation,effects,enemies:[],shots:[],nextEnemy:0,weapon:newLoadout(),progress:{kills:0,runs:0},
    reportDamage:(point,dmg,crit)=>impactLog.push({point,dmg,crit}),
    noteDamage:hit=>damaged(sim,hit)
  }
  function clock(dt){
    pilot.time+=dt
    pilot.invul=Math.max(0,pilot.invul-dt)
  }
  function paint(dt){
    hero.position.copy(pilot.p);hero.rotation.y=-pilot.face
    hero.userData.pose({t:pilot.time,dt,pitch:pilot.pitch,...pose,
      animation:pose.animation?.({}),speed:pilot.velocity.length(),
      moveX:pilot.velocity.dot(dir(pilot.face+Math.PI/2)),moveZ:-pilot.velocity.dot(dir(pilot.face)),
      floorAt:(x,z)=>space.ground(x,z,pilot.p.y+.34)})
    hero.updateWorldMatrix(true,true)
  }
  function step(dt=1/60,advanceWeapon=true){
    clock(dt)
    if(advanceWeapon)weaponClock(sim.weapon,ctx,dt)
    simulate(sim,dt)
  }
  let held=new Set()
  function frame(dt,buttons=[]){
    clock(dt)
    const keys=new Set(buttons),taps=new Set(buttons.filter(key=>!held.has(key)))
    const input={keys,taps,mx:0,mz:0,dx:0,dy:0}
    held=keys
    const {paused,attack}=updateStance(sim,dt,input)
    if(paused)return
    animation(sim);paint(dt)
    if(attack)resolveAttack(sim,attack)
    simulate(sim,dt)
  }
  function aimAt(target,h=.88){
    const p=target.p.clone();p.y+=h*target.h
    camera.position.copy(pilot.p).add(V(0,1.65,.15))
    camera.lookAt(p);camera.updateMatrixWorld()
    ctx.avatar.motion(combatMotion(sim.weapon))
    paint(0)
  }
  function dispose(){detach();gear.dispose()}
  return {ctx,sim,space,scene,camera,hero,pilot,economy,clock,paint,step,frame,aimAt,dispose,
    sounds,tracers,impactLog,notes}
}
