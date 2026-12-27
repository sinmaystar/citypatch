import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,PerspectiveCamera} from 'three'
import {preparePlugins} from '../../src/client/plugins.js'
import {onFoot} from '../../src/client/on-foot.js'
import {Space} from '../../src/engine/space.js'
import {surveySurface} from '../../src/engine/survey/surface.js'

function fixture(){
 const hero=new Group(),scene=new Scene(),cues=[]
 scene.add(hero)
 const bounds={west:-30,east:30,north:-30,south:30}
 const slope=(_,z)=>Math.max(-1.2,Math.min(1.8,z))
 const map=surveySurface({},{
   bounds,land:slope,surface:slope,ground:slope,water:()=>0,push:()=>false
 })
 const g={hero,scene,pack:{city:{id:'coast'},map:{vehicles:[]}},p:new Vector3(0,1.3,1.3),
   camera:new PerspectiveCamera(),save:{},map,vehicles:[],space:new Space(map),
   vel:new Vector3(),face:0,yaw:0,t:0,step:0,casual:true,turn(){},notify(){},
   audio:{play:name=>cues.push(name)},fx:{plumes:{emit(){}}}}
 return {g,cues}
}

async function install(g,definitions){
 const links=[]
 const __catalog={en:{title:'Coast'}}
 g.pack.plugins=definitions.map(({id,requires,create})=>{
   links.push({id,load:async()=>({create,__catalog})})
   return {id,requires,config:{},sites:[]}
 })
 const mount=await preparePlugins(g.pack,links)
 return g.plugins=mount(g)
}

test('only the registering avatar capability can supply its locomotion pose',async()=>{
 const {g}=fixture()
 let token,seen,local,localResult,foreign=false
 const frame=()=>{}
 const sdk=await install(g,[
   {id:'local',requires:['avatar'],create({avatar}){
     assert.throws(()=>avatar.locomotion(null),/frame callback/)
     local=avatar
     token=avatar.locomotion(frame)
     localResult={locomotion:token}
     return {movement:()=>localResult}
   }},
   {id:'neighbor',requires:['avatar'],create(){
     return {movement:(p,intent)=>{
       seen=intent
       if(foreign)return {locomotion:token}
     }}
   }}
 ])
 const patch=sdk.movement({},1/60)
 assert.equal(patch.locomotion.frame,frame)
 assert.equal(seen.locomotion,undefined)
 localResult={locomotion:undefined}
 assert.deepEqual(sdk.movement({},1/60),{})
 localResult=Object.assign([],{locomotion:token})
 assert.throws(()=>sdk.movement({},1/60),/local.*invalid patch/)
 localResult=undefined
 foreign=true
 assert.throws(()=>sdk.movement({},1/60),/neighbor.*unregistered/)
 g.locomotionPose=patch.locomotion
 sdk.dispose()
 assert.equal(g.locomotionPose,undefined)
 assert.deepEqual(sdk.movement({},1/60),{})
 assert.throws(()=>local.locomotion(frame),/released/)
})

test('a coast without a water gait stops footsteps, sprint and jump travel at the bank',async()=>{
 const {g,cues}=fixture(),sdk=await install(g,[])
 const forward={keys:new Set(['KeyW']),taps:new Set()}
 const events=[]
 const emit=sdk.emit
 sdk.emit=(type,event)=>{events.push(event);emit(type,event)}
 for(let i=0;i<147;i++)onFoot(g,1/60,forward)
 assert(g.p.z>=-.32&&g.p.z<.15,'Only shallow steps are possible')
 assert(!g.swim)
 assert.equal(g.locomotionPose,undefined)
 assert(!cues.includes('swim-stroke'))
 const reached=g.p.clone()
 events.length=0
 forward.keys.add('ShiftLeft')
 for(let i=0;i<90;i++)onFoot(g,1/60,forward)
 assert(g.p.z>=-.32)
 assert(events.reduce((m,event)=>m+event.metres,0)<.1,'No deep travel counts as walking')
 forward.keys.add('Space')
 for(let i=0;i<67;i++)onFoot(g,1/60,forward)
 assert(g.p.distanceTo(reached)<.46,'Landing after a jump restores the bank')
 g.p.set(0,0,-15)
 g.swim=true
 events.length=0
 assert.equal(onFoot(g,1/60,forward),0,'Recovery after a dismount does not count as distance')
 assert.equal(events.length,0)
 assert(g.p.z>=-.32&&!g.swim)
 for(let i=0;i<172;i++)onFoot(g,1/60,{keys:new Set(['KeyS']),taps:new Set()})
 assert(g.p.z>.6&&g.p.y>.6,'Pedestrian recovered dry ground')
 for(const kind of ['ground','foot']){
   const vehicle=new Vector3(0,.12,.12)
   assert.equal(g.space.move(vehicle,0,-.4,.34,1,.26,kind),true)
   assert.equal(vehicle.z,.12)
 }
 sdk.dispose()
})

test('camera capability can adjust the subject height through the framing hook',async()=>{
 const {g}=fixture()
 let subjectHeight=.76
 const sdk=await install(g,[{id:'harbour-view',requires:['camera'],create(){
   return {framing:()=>({subjectHeight})}
 }}])
 assert.deepEqual(sdk.framing(),{subjectHeight:.76})
 subjectHeight=-1
 assert.throws(()=>sdk.framing(),/harbour-view.*subjectHeight/)
 sdk.dispose()
})
