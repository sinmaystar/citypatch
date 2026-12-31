import {standingHeight} from '../engine/arrivals.js'
import {Player} from './player.js'
import {withoutAvatar} from './scene-tools.js'
import {frameInterior} from '../engine/interior.js'
import * as T from 'three'
import {districtSpace} from '../engine/district.js'
import {surveyGuidance} from '../engine/survey/navigation.js'
import {dir,V,ease} from '../engine/math.js'
import {Effects} from '../models/effects.js'
import {loadPlaces} from '../models/places.js'
import {makeActor} from '../models/actors/actors.js'
import {poseWalker} from '../models/actors/walker.js'
import {drawCourtTile} from '../models/courts/model.js'
import {ready} from '../models/materials/stone.js'
import {daylight} from '../models/district/daylight.js'
import {landscape} from '../models/district/surfaces.js'
import {buildings} from '../models/district/buildings.js'
import {planting} from '../models/district/planting.js'
import {streets} from '../models/district/furniture.js'
import {StreetAudio} from './audio.js'

export class World extends Player{
  constructor(pack,renderer,touch,software=false,survey){
    super(pack,renderer,new StreetAudio())
    this.software=software
    this.touch=touch
    const scene=this.scene=new T.Scene()
    this.camera=new T.PerspectiveCamera(59,1,.049,1750)
    this.survey=survey
    this.space=survey?.space??districtSpace(pack.map,survey?.data)
    this.space.vehicles=this.vehicles
    this.map=this.space.map
    if(survey)this.guidance=surveyGuidance(survey.data)
    this.hero=makeActor()
    scene.add(this.hero)
    this.light=(survey?.lighting??daylight)(scene,renderer,this.map,touch,software)
    this.fx=new Effects(scene)
  }
  async load(){
    const {scene,map,light}=this
    if(this.survey){
      this.terrain=this.survey.create(scene,light,this.software,this.touch)
      this.camera.far=this.survey.far??(this.software?4300:9700)
      this.camera.near=.094
    }else{
      landscape(scene,map)
      buildings(scene,map)
    }
    streets(scene,map)
    const foliage=this.foliage=planting(scene,light.uniforms,map,this.touch||this.software)
    drawCourtTile(scene,{uniforms:light.uniforms,courts:map.courts},map.courts.all)
    this.places=await loadPlaces(this,this.pack)
    await this.install()
    try{
      await Promise.all([ready(),foliage.ready])
      light.environment()
      if(!this.arrive(map.spawn))throw Error('Blocked starting position in '+this.pack.city.id)
    }catch(error){this.plugins.dispose();throw error}
  }
  location(){
    const {x,z}=this.p
    const venue=this.places.inside(this.p)
    if(venue)return venue.name
    const label=this.plugins.current?.location?.()||this.plugins.at(this.p)
    if(label)return label
    const court=this.map.courts.at(x,z)
    if(court)return court.name
    return this.mapLocation()??this.map.street?.(x,z)??this.pack.city.title
  }
  resolveGroundLanding(point){
    const floor=standingHeight(this.space,point)
    const p=V(point.x,floor,point.z)
    if(this.clearLanding(p))return {...point,y:floor}
  }
  landAt(p){
    const {yaw=0,pitch=-.048}=p
    this.markRoute(null)
    this.air=false
    this.swim=p.medium==='water'
    this.noiseRadius=0
    this.hold=this.jumpWait=this.edgeGrace=this.touchdown=0
    this.p.copy(p)
    this.yaw=this.face=yaw
    this.pitch=pitch
    this.vel.set(0,0,0)
    this.lastLook=this.t
    this.glance=this.glancePitch=0
    this.lastGround=this.p.y
    this.camDistance=0
    poseWalker(this,0)
    this.present(0)
  }
  animate(dt){
    if(this.hero.visible||!this.plugins.current){
      poseWalker(this,dt)
      const foot=this.hero.userData.footfall
      if(foot&&!this.plugins.current)this.audio.play(this.places.inside(this.p)?'deck':'step',null,foot)
    }
    this.plugins.afterPose(dt)
  }
  positionCamera(dt){
    const cam=this.camera
    if(this.cameraCut){dt=0;this.cameraCut=false}
    if(this.plugins.eye(cam,dt))return
    const framing=this.plugins.framing()
    const room=frameInterior(this,dt,!this.plugins.current&&!this.swim&&framing.street!==false,!dt)
    const forward=dir(this.yaw+this.glance,this.pitch+this.glancePitch)
    const subject=this.p.clone()
    this.lastGround=dt?ease(this.lastGround,subject.y,15,dt):subject.y
    const height=this.mount?1.15:framing.subjectHeight??(this.swim?.76:1.56)
    this.subjectHeight=dt?ease(this.subjectHeight??height,height,13.5,dt):height
    subject.y=this.lastGround+this.subjectHeight
    const away=forward.clone().negate()
    away.y+=this.mount?.082:.13
    away.normalize()
    const close=!this.mount&&this.save.firstPerson
    const distance=this.mount?5.23:framing.distance??4.53
    const clearance=this.space.cameraClearance(subject,away,distance)
    const limit=close?0:Math.min(distance*(1-room),clearance)
    const next=dt?ease(this.camDistance,limit,9,dt):limit
    this.camDistance=Math.min(next,clearance)
    this.hero.visible=!!this.mount||this.camDistance>.94
    cam.position.copy(subject).addScaledVector(away,this.camDistance)
    cam.position.y=Math.max(cam.position.y,.28)
    const closeFov=this.camera.aspect<.83?78:71
    cam.fov=this.mount?65:framing.fov??60+(closeFov-60)*(1-T.MathUtils.smoothstep(this.camDistance,.18,3.93))
    cam.up.set(0,1,0)
    cam.lookAt(cam.position.clone().add(forward))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    this.plugins.ambientEye(cam,dt)
  }
  paint(){
    if(this.light.paint)this.light.paint(this.scene,this.camera)
    else this.renderer.render(this.scene,this.camera)
  }
  present(dt){
    if(!dt)this.positionCamera(0)
    this.terrain?.advance(this.p)
    this.light.update(this.t,this.camera,this.p)
    this.foliage.observer.value.copy(this.camera.position)
    this.foliage.wind.value=this.t
    const frame=()=>this.presentFrame(()=>this.paint())
    if(!this.active&&this.events?.atTitle?.())withoutAvatar(this,frame)
    else frame()
  }
}
