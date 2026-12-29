import * as T from 'three'
import {bearing,clamp,dir,V} from '../../src/engine/math.js'
import {mountPlugins} from '../../src/engine/plugins.js'
import {openProgress,pluginSave} from '../../src/engine/progress.js'
import {channels} from '../../src/engine/plugin-events.js'
import {damageWorld} from '../../src/engine/damage.js'
import {Space} from '../../src/engine/space.js'
import {create} from './index.js'
import {vehicleTools} from '../../src/client/world-queries.js'
import {avatar} from '../../src/client/avatar.js'
import {makeActor} from '../../src/models/actors/actors.js'
import {poseWalker} from '../../src/models/actors/walker.js'

export const baseConfig={
  base:{name:'Flight deck',x:0,y:4.5,z:184,yaw:-Math.PI/2,halfLength:70,halfWidth:19.6,centerOffset:7.4},
  home:[
    {x:44,y:4.5,z:184,model:'runway',name:'Lead'},
    {x:36,y:4.5,z:202,model:'interceptor',name:'Interceptor'},
    {x:13,y:4.5,z:202,model:'vtol',name:'VTOL'}
  ],
  approachHazards:[{x:-36,z:201,y:30,r:6}],
  flatApproach:[{x:0,z:-184,halfLength:320,halfWidth:320}],
  patrol:true,dispatch:true,ordnance:true,
  airfieldCenter:{x:0,z:0}
}
const start={x:41.54,y:4.5,z:178.31,yaw:2.69,pitch:-.19}
export const flightSite={id:'deck',name:'Flight deck',...start}

export function memory(){
 const store=new Map()
 return {getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)}
}

function testRange(){
 const land=(x,z)=>x>2500&&x<2900&&z>1200&&z<1400?2:-12
 return {land,ground:land,surface:land,bounds:{west:-40000,east:40000,north:-40000,south:40000},
  water:()=>0,cover:()=>0,inside:()=>null,occluded:(x,y,z)=>y<land(x,z)}
}

export function runFlight({hz=60,config=baseConfig,layers,city='test-flight',storage=memory(),map=testRange(),scenery,
  spawn=start,touch=false,sites=[flightSite],articulated=false}={}){
 const space=new Space(map),dt=1/hz
 const damage=damageWorld((...args)=>space.trace(...args),scenery)
 if(map.cover(0,184)===0&&config.base.x===0&&!layers){
  for(const [x,z,w,d] of [[0,184,140,24],[18,203.5,80,15],[-35,201,26,10]])space.block(x,z,w/2,d/2,-2,4.5)
 }
 const camera=new T.PerspectiveCamera(61,16/9,.05,730)
 const scene=new T.Scene(),hero=articulated?makeActor():new T.Group()
 if(!articulated){
  hero.userData.attach=()=>()=>{}
  hero.userData.outfit=()=>({token:Symbol(),remove(){}})
 }
 scene.add(hero)
 const actor={scene,hero,space,p:V().copy(spawn),vel:V(),face:spawn.yaw}
 const progress=pluginSave(city,'flight',{storage,earned:n=>{coins+=n},
   progress:openProgress(city,{storage,defaults:()=>({coins:0})})})
 const player={...spawn,face:spawn.yaw,hp:100,maxHp:100,down:false,velocity:{x:0,y:0,z:0}}
 const sounds=[],notices=[],effects=[],hits=[]
 let time=0,coins=0,last=new Set(),waypoint,invulnerability=0,death=0,walking=0,suspended=0
 const connect=channels(),cleanup=()=>{}
 const observers=connect(cleanup)
 let targetQueries=0
 observers.on('combat.targets',()=>{targetQueries++;return []})
 observers.on('aircraft.blast',blast=>effects.push(['blast',blast]))
 observers.on('combat.hit',hit=>hits.push(hit))
 const sound=(cue,...args)=>{sounds.push([cue,...args])}
 sound.pulse=(...cue)=>sounds.push(cue)
 const game={
  player:()=>({...player}),
  look(_,input){
   player.yaw+=(+(input.keys.has('ArrowRight'))-input.keys.has('ArrowLeft'))*dt*1.98
   player.pitch=clamp(player.pitch+(+(input.keys.has('ArrowUp'))-input.keys.has('ArrowDown'))*dt*1.98,-1.26,1.12)
  },
  allowed:()=>!player.down,
  acquire(){
   const previous=camera.clone(false)
   return reason=>{
    scene.add(hero);hero.position.copy(player)
    actor.mount?.anchor.removeFromParent()
    camera.copy(previous,false)
    if(reason!=='eject')player.velocity={x:0,y:0,z:0}
    actor.mount=null
   }
  }
 }
 const runtime=mountPlugins([{id:'flight',title:'Flight',sites,priority:20}],(plugin,focus,available)=>{
  const mount=avatar(actor,focus,cleanup)
  const instance=create({
   config,sites,layers,focus,touch,reducedMotion:false,get available(){return available()},
   get player(){return {...player}},
   get time(){return time},
   assets:{},events:connect(cleanup),sound,
   notify:message=>notices.push(message),save:progress,
   settings:{quality:false,shake:true},
   navigation:{get waypoint(){return waypoint},mark(value){waypoint=value},clear(){waypoint=null}},
   stage:{add(mesh){scene.add(mesh);return mesh},quality:false,
    plume(){},particle(){},tracer(a,b){effects.push(['tracer',a.clone(),b.clone()])},
    burst(p,color){effects.push(['burst',p.clone(),color])},refresh(){},lightLayer(){}},
   camera:{get view(){return camera.clone(false)}},
   physics:{
    damage,
    block(...args){
      const box=space.block(...args),min=box.min.y,max=box.max.y
      return {
       setRoof(roof){box.roof=roof},
       setEnabled(on){box.min.y=on?min:2200;box.max.y=on?max:2201}
      }
    },
    trace:(...args)=>space.trace(...args),
    impact:p=>space.impact(p)
   },
   terrain:{...map,ground:(...args)=>space.ground(...args),
     footprints(x,z,radius){
      const result=new Set()
      for(let i=Math.floor((x-radius)/64);i<=Math.floor((x+radius)/64);i++){
       for(let j=Math.floor((z-radius)/64);j<=Math.floor((z+radius)/64);j++){
        for(const f of map.walls?.get(i+j*4096)??[])result.add(f)
       }
      }
      return [...result].map(({left,right,top,bottom,h,...f})=>
        ({left,right,top,bottom,height:h,base:map.base?.({...f,left,right,top,bottom,h})??map.land(x,z)}))
     }},
   water:{level:(...args)=>map.water(...args)},vehicles:vehicleTools({space,vehicles:space.vehicles},[],cleanup,focus),
   avatar:{
    settle(){player.velocity={x:0,y:0,z:0}},
    attach:mount.attach,outfit:mount.outfit,
    seat(parent,pose){mount.seat(parent,pose);player.seated=true},
    unseat(){mount.unseat();player.seated=false},
    heal(amount){player.hp=Math.min(100,player.hp+amount)},
    pose({position,velocity,yaw,face,pitch,airborne,invulnerableFor,...modelPose}){
     if(position)Object.assign(player,{x:position.x,y:position.y,z:position.z})
     if(velocity)player.velocity={...velocity}
     for(const [key,value] of Object.entries({yaw,face,pitch,airborne}))if(value!==undefined)player[key]=value
     mount.pose({position,velocity,yaw,face,pitch,airborne,...modelPose})
     if(invulnerableFor>0)invulnerability=time+invulnerableFor
    },
    damage(amount){
     if(time<invulnerability)return
     player.hp=Math.max(0,player.hp-amount)
     if(!player.hp){player.down=true;death=time+3;runtime.reset('death')}
    }
   }
  })
  return {api:instance,close(){}}
 },game)
 function step(...codes){
  const keys=new Set(codes.filter(Boolean)),taps=new Set([...keys].filter(key=>!last.has(key)))
  return frame({keys,taps})
 }
 function frame(input){
  time+=dt
  damage.step(dt)
  if(player.down&&time>=death){player.hp=100;player.down=false;Object.assign(player,spawn)}
  runtime.tick(dt,input,(_dt,{keys})=>{
    walking++
    if(keys.has('KeyW')){
      const offset=dir(player.yaw).multiplyScalar(dt*5)
      player.x+=offset.x;player.z+=offset.z
    }
  })
  if(runtime.id)++suspended
  if(!runtime.eye(camera,dt)){
    const aim=V().copy(player).add(V(0,1.6,0))
    camera.position.copy(aim).addScaledVector(dir(player.yaw,.2),-5)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
  }
  if(articulated){
    actor.p.copy(player);actor.vel.copy(player.velocity)
    Object.assign(actor,{t:time,face:player.face,pitch:player.pitch??0,air:player.airborne})
    poseWalker(actor,dt)
    runtime.afterPose(dt)
    scene.updateMatrixWorld(true)
  }
  last=input.keys
  return runtime.states.flight
 }
 function move(seconds,...codes){for(let i=0;i<Math.ceil(seconds*hz);i++)step(...codes)}
 function face(position){player.yaw=player.face=bearing(player,position)}
 return {runtime,scene,camera,hero,player,space,frame,step,move,face,progress,effects,sounds,notices,hits,damage,
  get targetQueries(){return targetQueries},get time(){return time},get coins(){return coins},get walking(){return walking},get seat(){return actor.mount?.seat},
  get waypoint(){return waypoint},get activeFrames(){return suspended},get flight(){return runtime.states.flight}}
}
