import {Group} from 'three'
import {makeActor} from '../../../src/models/actors/actors.js'
import {flightMaterial} from '../../../src/models/actors/rig-surfaces.js'
import {weaponArticulation} from './animation.js'
import {knockdown} from './knockdown.js'
import {cutter,fieldTool,movingParts} from './gear-field.js'
import {bladeTrail,warning} from './actors-accessories.js'
import {guardBody,guardArm,guardLeg,guardFinish} from './guard-shell.js'
import {marineLow} from './gear-marine.js'
import {drone} from './gear-drone.js'
import {p,sides} from '../../../src/models/actors/actors-model.js'
import {fieldWear} from '../../../src/models/mounts/field-clothes.js'

export function heroGear(){
 const material=flightMaterial(),root=new Group()
 const models=[fieldTool(root,material,0),fieldTool(root,material,1),cutter(root,material)]
 const parts=models.slice(0,2).map((model,index)=>movingParts(model,material,index))
 const trail=bladeTrail()
 const articulation=weaponArticulation('hero',{models,parts,trail})
 return {
   articulation,
   mount(actor){
     const outfit=actor.outfit(fieldWear)
     const unmount=[outfit.remove,actor.articulation((state,pose)=>{
       const frame=articulation.frame(state,pose)
       return frame&&{...frame,outfit:pose.foreground&&(!pose.casual||frame.busy)?outfit.token:undefined}
     }),
       ...models.map(model=>actor.attach('tool-frame',model)),actor.attach('root',trail.object)]
     for(const model of models)model.visible=false
     return ()=>{for(const undo of unmount)undo()}
   },
   dispose(){trail.dispose();material.dispose()}
 }
}

function bossDistant(parts){
 const {box}=parts,color=0x783925
 box(p.ink,0,1.173,0,.546,.724,.369)
 box(color,0,1.34,-.062,.618,.327,.444)
 box(p.night,0,1.68,0,.423,.374,.401)
 box(color,0,1.827,0,.436,.111,.406)
 box(p.hot,0,1.699,-.209,.336,.049,.033)
 box(p.red,0,1.38,.21,.202,.044,.023)
 for(const s of sides) {
   box(p.night,s*.151,.503,s*.068,.205,.834,.226)
   box(p.ink,s*.151,.102,s*.068-.048,.222,.196,.336)
   box(color,s*.343,1.37,0,.215,.259,.319,.0)
   box(p.blue,s*.344,1.166,-.151,.185,.221,.456,.0,.09)
   box(p.honey,s*.327,1.583,.069,.161,.296,.183,0,0,0,-s*.32)
 }
 box(p.ink,.191,1.29,-.517,.121,.169,.692)
}

const profiles={
 gunner:{scale:[1,1,1],hipOffset:.099,shoulderOffset:.218,range:34,flashIntensity:.254,shoulderDepth:.159},
 brute:{scale:[1.183*1.18,1.183,1.183],hipOffset:.115,shoulderOffset:.262,range:42,flashIntensity:.254,shoulderDepth:.194},
 boss:{scale:[1.76*1.18,1.76,1.76],hipOffset:.141,shoulderOffset:.348,range:74,flashIntensity:.155,shoulderDepth:.194}
}

function opponentAppearance(kind,profile){
 const {scale,hipOffset,shoulderOffset,range,flashIntensity}=profile
 return {
   name:kind,scale,hipOffset,shoulderOffset,flashIntensity,headHeight:.805,
   body:(body,head,material)=>guardBody(body,head,material,kind),
   arm:(arm,material)=>guardArm(arm,material,kind),
   leg(leg,material){
     guardLeg(leg,material,kind)
     return leg.boot.children[0]
   },
   finish:guardFinish,
   distant:{
     build:kind==='boss'?bossDistant:parts=>marineLow(parts,kind),
     range,keepDetail:root=>root.userData.falling
   }
 }
}

export function makeOpponent(kind){
 if(kind==='drone')return drone()
 const profile=profiles[kind]
 const model=makeActor(opponentAppearance(kind,profile)),actor=model.userData
 const collapse=knockdown({
   headMesh:model.getObjectByName(kind+'-mask'),torsoMesh:model.getObjectByName(kind+'-harness'),
   soleMesh:model.getObjectByName(kind+'-foot'),shoulderDepth:profile.shoulderDepth
 })
 const marker=new Group(),material=flightMaterial()
 actor.attach('tool-tip',marker)
 actor.muzzle=marker
 const gear={models:[fieldTool(new Group(),material,0,true)]}
 actor.attach('tool-frame',gear.models[0],{material})
 material.dispose()
 actor.articulation(weaponArticulation(kind,gear,collapse).frame)
 const pose=actor.pose,signal=warning(model,kind)
 actor.pose=state=>{
   signal(state.t??0,state.wind??0,state.shield,state.danger)
   pose({...state,animation:state})
 }
 actor.pose({})
 return model
}
