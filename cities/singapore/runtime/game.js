import * as T from 'three'
import {Player} from '../../../src/client/player.js'
import {Space} from '../../../src/engine/space.js'
import {makeActor} from '../../../src/models/actors/actors.js'
import {Effects} from '../../../src/models/effects.js'
import {singaporeSurface} from '../surface.js'
import {atmosphere} from '../render/horizon.js'
import {contacts} from './contact.js'
import {singaporeGuidance} from '../transit/roadnet.js'
import {exitClearance} from '../driving/kerb.js'
import {animateHero,cameraStep} from './movement.js'

export class Game extends Player{
 constructor(pack,renderer,camera,audio,events,sg){
   super(pack,renderer,audio)
   this.sg=this.map=sg
   this.guidance=singaporeGuidance(sg)
   this.camera=camera
   this.events=events
   this.spawn=pack.map.spawn
   this.scene=new T.Scene()
   this.scene.matrixAutoUpdate=false
   this.space=new Space(singaporeSurface(sg))
   this.space.vehicles=this.vehicles
   this.sky=atmosphere(this.scene,renderer,sg)
   sg.clock={
     read:()=>sg.weather.read(),
     write:patch=>{
       sg.weather.set(patch)
       this.updateLight()
       return true
     }
   }
   this.hero=makeActor()
   this.scene.add(this.hero)
   this.fx=new Effects(this.scene)
   this.contact=contacts(this)
   this.place(this.spawn)
   this.updateLight()
 }
 get zone(){return this.location()}
 location(){
   const place=this.city.locate()
   return this.plugins.current?.location?.()||this.plugins.at(this.p)||this.mapLocation()||place
 }
 place({x,y,z,yaw=2.04,pitch=-.126}){
   this.p.set(x,y??this.space.height(x,z),z)
   this.vel.set(0,0,0)
   this.face=this.yaw=yaw
   this.pitch=pitch
   this.lastLook=this.t
   this.camDist=this.glance=this.glancePitch=0
   this.air=this.swim=false
   this.noiseRadius=0
   this.hold=this.step=this.jumpWait=this.edgeGrace=this.touchdown=this.low=this.shake=0
   this.waterBlend=0
   this.invul=2
   this.casual=true
   this.markRoute(null)
   this.footwork=null
   this.cameraCut=true
 }
 resolveGroundLanding(point){
   const {sg,space}=this
   const candidate=(x,z)=>{
     const level=point.y??sg.jewelFloor?.(x,z,4.28)??space.height(x,z)
     const inside=sg.inJewel?.(x,z)||sg.inT4Tunnel?.(x,z,level)
     const y=inside?level:Math.max(level,sg.water(x,z))
     const result={...point,x,y,z}
     if(this.clearLanding(result)&&exitClearance(this,result)>.34)return result
   }
   return point.raw||point.y!==undefined?candidate(point.x,point.z):this.city.safe(point.x,point.z,candidate)
 }
 landAt(point){
   const {x,y,z}=point,{sg,space}=this
   this.place(point)
   this.swim=point.medium==='water'
   if(y>sg.water(x,z)+.1&&Math.abs(space.height(x,z)-y)<1.41||
      Math.abs((sg.jewelFloor?.(x,z,y+.15)??Infinity)-y)<.17){
     this.checkpoint={x,y,z,raw:true,yaw:this.yaw,pitch:this.pitch,name:point.name}
   }
   this.city.lastName=-100
   this.needsRefresh=true
   this.city.people(0)
   this.animate(0)
   this.positionCamera(0)
   this.updateLight()
 }
 beforePose(dt){this.city.update(dt)}
 animate(dt){
   animateHero(this,dt)
   this.contact()
 }
 positionCamera(dt){cameraStep(this,dt,!dt)}
 updateLight(){this.sky(this.t,this.camera,this.p)}
 present(paint){
   this.city.graphics.update(this.needsRefresh)
   this.needsRefresh=false
   this.presentFrame(()=>paint(this))
 }
}
