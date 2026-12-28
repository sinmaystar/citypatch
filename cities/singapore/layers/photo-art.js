import {translator} from '../../../src/engine/locale.js'
import en from '../locales/photo-art/en.json' with {type:'json'}
import cn from '../locales/photo-art/zh-CN.json' with {type:'json'}
import tw from '../locales/photo-art/zh-TW.json' with {type:'json'}
import {Vector3} from 'three'
import {catalog,origin} from '../art/sg-resort/beach.js'
import portraitArt from '../people/portrait-art.json' with {type:'json'}

const t=translator('city:singapore:photo-art',{en,'zh-CN':cn,'zh-TW':tw})
const {max,sin,cos}=Math

function portraitRig(spot){
 const {id,x,y,z,yaw}=spot
 return {
   id,x,y,z,yaw,
   get subjects(){
     return spot.pair.map(({x,y,z,height,visible})=>({x,y,z,height,visible,group:id}))
   },
   arrange({awake,posing}){
     spot.awake=awake
     spot.posing=posing
   },
   gesture(index,duration){spot.pair[index].speak=duration}
 }
}

const beachOrigin=new Vector3(...origin)
const labels=['library','river','gates','models']
const plates=Object.freeze(catalog.map(([id,xyz,a,w,h])=>Object.freeze({
  title:t('gallery.plate.'+labels[id]),
  centre:Object.freeze(new Vector3(...xyz).add(beachOrigin)),
  right:Object.freeze(new Vector3(cos(a),0,sin(a))),
  normal:Object.freeze(new Vector3(sin(a),0,-cos(a))),w,h
})))

export function layer(scene,{onDispose}){
 const spots=portraitArt.map(s=>({...s,pair:[]}))
 const {actor,dye,remove}=scene.extras
 scene.photoSpots=spots
 onDispose(()=>{
   for(const s of spots)for(const p of s.pair)remove(p)
   delete scene.photoSpots
 })
 for(const s of spots){
   s.y=max(scene.surface(s.x,s.z,4),s.ground)
   for(let j=0;j<2;j++){
     const side=j?1:-1,u=side*.314
     const x=s.x+cos(s.yaw)*u,z=s.z+sin(s.yaw)*u
     const style=s.styles[j],woman=style===20
     const p=actor(x,z,s.yaw,style,'portrait',{bias:side,spot:s,
       identity:s.seed+j*19673,stance:s.stance,height:woman?.957:1.048,width:woman?.938:1.077,
       top:s.tops[j],pants:woman?s.evening?0x37434d:0x51657c:0x464953,y:s.y})
     p.age=s.ages[j]
     dye(p,1,s.skin[j])
     dye(p,2,s.hair[j])
     s.pair.push(p)
   }
 }
 return {
   rigs:spots.map(portraitRig),
   plates,
   bystanders(x,z,radius){
     return scene.streetGroups.flatMap(people=>people.filter(person=>
       !person.dead&&!person.responding&&(person.x-x)**2+(person.z-z)**2<=radius*radius).map(person=>({
       x:person.x,y:person.y,z:person.z,height:person.height,width:person.width,
       visible:person.visible,occupancy:person.occupancy,cast:person.cast,
       seatHeight:person.seatHeight,group:person.spot?.id
     })))
   },
   get light(){return {...scene.subjectLighting}}
 }
}
