import {existsSync,readFileSync} from 'node:fs'
import {languages} from '../../src/engine/locale.js'
import {Group,PerspectiveCamera,Scene} from 'three'
import {preparePlugins} from '../../src/client/plugins.js'
import {onFoot} from '../../src/client/on-foot.js'
import {V} from '../../src/engine/math.js'
import {trainingSpace} from './range.mjs'

const nothing=()=>{}
export const sample=({keys=[],taps=[],mx=0,mz=0}={})=>({
  keys:new Set(keys),taps:new Set(taps),mx,mz,dx:0,dy:0
})

export async function vehicleWorld({rows,plugin,api,also=[],touch=false,school='training-coast'}){
  const scene=new Scene(),hero=new Group(),space=trainingSpace()
  scene.add(hero)
  const sounds=[],wakes=[],messages=[]
  const pack={city:{id:school,name:school},map:{vehicles:rows},plugins:[plugin,...also.map(q=>q.plugin)]}
  const world={
    pack,space,map:space.map,scene,hero,touch,t:0,p:V(),vel:V(),mount:null,casual:false,
    yaw:0,pitch:0,face:0,hp:100,maxHp:100,
    camera:new PerspectiveCamera(61,1.77,.08,700),turn:nothing,
    save:{follow:true,quality:false},audio:{play:(...cue)=>sounds.push(cue)},
    vehicles:space.vehicles,fx:{plumes:{emit:nothing,wake:(...wake)=>wakes.push(wake)},burst:nothing},
    notify:text=>messages.push(text)
  }
  const links=[{plugin,api},...also].map(({plugin:{id},api})=>{
    const installed=existsSync('plugins/'+id+'/plugin.json')
    const __catalog=Object.fromEntries(languages.map(code=>[code,
      installed?JSON.parse(readFileSync('plugins/'+id+'/locales/'+code+'.json')):{title:id}
    ]))
    return {id,load:()=>({...api,__catalog})}
  })
  world.plugins=(await preparePlugins(pack,links))(world)

  function place(p,yaw=0){
    world.p.copy(p)
    world.vel.set(0,0,0)
    world.yaw=world.face=yaw
    world.air=world.swim=false
    world.hold=0
  }
  function step(dt,controls){
    world.t+=dt
    world.plugins.tick(dt,sample(controls),(dt,input)=>onFoot(world,dt,input))
  }
  return {world, space, place, step, sounds, wakes, messages,
    get current(){return world.plugins.current},
    get near(){return world.plugins.near()},
    get destinations(){return world.plugins.destinations},
    dispose:()=>world.plugins.dispose()}
}
