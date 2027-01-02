import {damageWorld} from '../engine/damage.js'
import {waterArrival} from '../engine/arrivals.js'
import {t as msg} from '../engine/messages.js'
import {V,clamp} from '../engine/math.js'
import {takeLook} from '../engine/interior.js'
import {RoadGuidance,sameWaypointLevel,waypointReached} from '../engine/navigation.js'
import {installDestruction} from './destruction.js'
import {profile} from './profile.js'
import {onFoot} from './on-foot.js'
import {preparePlugins} from './plugins.js'

export class Player{
  t=0
  clock=0
  casual=true
  active=false
  p=V()
  vel=V()
  lastLook=0
  vehicles=[]
  damage=damageWorld((origin,direction,range)=>this.space.trace(origin,direction,range),
    event=>this.destruction?.hit(event))
  guidance=new RoadGuidance({})
  waypoint=null
  routeRequested=false
  hp=100
  noiseRadius=0
  step=0
  down=0
  hurt=0
  shake=0
  invul=0
  safe=0
  glance=0
  glancePitch=0
  get maxHp(){return 100+(this.plugins?.bonus.health??0)}
  constructor(pack,renderer,audio){
    this.pack=pack
    this.renderer=renderer
    this.audio=audio
    this.reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false
    this.progress=profile(pack.city.id)
    this.save=this.progress.data
    this.volatile=!!this.progress.error
    this.audio.active=this.save.sound
    this.audio.score=this.save.music
  }
  async install(){
    this.destruction=installDestruction(this)
    const mount=await preparePlugins(this.pack)
    this.plugins=mount(this)
    try{await this.plugins.ready}
    catch(error){this.plugins.dispose();throw error}
    this.hp=this.maxHp
  }
  persist(){this.volatile=!this.progress.persist()}
  notify(text){
    const owner=this.plugins?.id
    if(this.notedAt===this.t&&owner===this.notedBy){
      if(text!==this.message)this.deferred={text,owner,due:this.t+1.65}
      return
    }
    this.deferred=null
    this.notedAt=this.t
    this.notedBy=owner
    this.message=text
    this.until=this.t+3.7
    this.events?.note?.(text)
  }
  get notice(){
    const current=this.plugins?.id
    return this.until>this.t&&(!current||current===this.notedBy)?this.message:''
  }
  near(){return this.plugins.near()}
  changeView(){
    this.save.firstPerson=!this.save.firstPerson
    this.notify(this.save.firstPerson?msg('action.first'):msg('action.follow'))
    this.cameraCut=true
    this.persist()
  }
  look(dx,dy){
    if(this.plugins.current?.look===false)return
    takeLook(this)
    this.yaw+=dx
    this.pitch=clamp(this.pitch-dy,-1.26,1.12)
  }
  turn(dt,input){
    const down=k=>input.keys.has(k)||input.taps.has(k)
    const horizontal=+down('ArrowRight')-down('ArrowLeft'),vertical=+down('ArrowDown')-down('ArrowUp')
    const factor=this.touch?.0052:.0037
    const dx=horizontal*dt*1.98+(input.dx||0)*factor,dy=vertical*dt*1.38+(input.dy||0)*factor
    if(dx||dy)this.look(dx*this.save.sensitivity,dy*this.save.sensitivity)
  }
  walk(dt,input,options){
    if(!this.plugins.current&&input.taps.has('KeyT')){
      this.strolling=!this.strolling
      this.notify(this.strolling?msg('action.walk'):msg('action.jog'))
    }
    return onFoot(this,dt,input,options)
  }
  die(){
    if(this.down)return
    this.down=2.35
    this.audio.play('boom')
    this.notify(msg('status.rescue'))
  }
  retry(){
    this.plugins.reset()
    this.down=this.hurt=this.safe=0
    this.invul=2
    this.hp=this.maxHp
    const target=this.checkpoint??this.pack.map.spawn
    if(!this.arrive(target))this.arrive(this.pack.map.spawn)
    this.notify(msg('status.safe',{place:target.name||msg('status.checkpoint')}))
  }
  arrive(point,onReject=message=>this.notify(message)){
    const refuse=key=>{onReject(msg(key));return false}
    if(this.down||!this.plugins.canTravel)return refuse('atlas.end')
    const {x,z}=point
    const {west,east,north,south}=this.space.map.bounds
    if(!Number.isFinite(x)||!Number.isFinite(z)||x<west||x>east||z<north||z>south)return refuse('atlas.blocked')
    const landing=this.resolveLanding(point)
    if(!landing)return refuse('atlas.blocked')
    if(!this.plugins.leave('travel'))return refuse('atlas.end')
    this.damage?.clear()
    this.plugins.reset('arrival',point)
    this.landAt(landing)
    return true
  }
  resolveLanding(point){
    if(point.medium!=='water')return this.resolveGroundLanding(point)
    const p=waterArrival(this.space,point)
    if(p&&this.plugins.canFloat(p.x,p.z))return {...point,...p}
  }
  clearLanding(point){
    const data=this.space.map.data
    if(data?.destruction?.structures?.encloses(data.inside(point.x,point.z),point.y))return false
    return Number.isFinite(point.y)&&!this.space.move(V(point.x,point.y,point.z),0,0,.34,1.8,.19)
  }
  mapLocation(){
    const {spawn,stops=[]}=this.pack.map
    const at=(point,r)=>Math.hypot(point.x-this.p.x,point.z-this.p.z)<r&&
      sameWaypointLevel(this.p,this.mapFloor(point))
    return stops.find(point=>at(point,3.3))?.name??(at(spawn,18)?spawn.name:undefined)
  }
  mapFloor(point){
    return {...point,y:point.y??Math.max(0,this.space.height(point.x,point.z))}
  }
  markRoute(point,{route=true}={}){
    this.waypoint=point?this.mapFloor(point):null
    this.routeRequested=route&&!!point
    this.updateGuidance()
  }
  updateGuidance(){
    const goal=this.routeRequested?this.waypoint:null
    if(!goal){this.guidance.clear();return}
    const active=this.plugins.current,seated=!!this.mount,road=this.plugins.roadTravel(seated)
    const mode=active?.navigation===false||this.swim||seated&&!road?'unavailable':seated?'road':'walk'
    this.guidance.update({goal,origin:this.p,mode,road,time:this.t,airborne:this.air,reroute:active?.reroute!==false})
  }
  tick(dt,input){
    this.t+=dt
    this.clock=this.t
    if(this.deferred?.due<=this.t){
      const {text,owner}=this.deferred
      this.deferred=null
      if(this.plugins.id===owner)this.notify(text)
    }
    if(this.down>0){
      if((this.down-=dt)<=0)this.retry()
      return
    }
    this.step=Math.max(0,this.step-dt)
    this.shake=Math.max(0,this.shake-dt*.72)
    this.hurt=Math.max(0,this.hurt-dt*3)
    this.invul=Math.max(0,this.invul-dt)
    this.safe+=dt
    if(this.safe>6)this.hp=Math.min(this.maxHp,this.hp+dt*4.5)
    this.map.beginFrame?.()
    this.noiseRadius=0
    this.damage.step(dt)
    this.plugins.tick(dt,input,(delta,actions)=>this.walk(delta,actions))
    this.destruction?.advance(dt,this.p)
    if(this.waypoint&&waypointReached(this.p,this.waypoint))this.markRoute(null)
    else if(this.routeRequested)this.updateGuidance()
    this.beforePose?.(dt)
    this.animate(dt)
    this.positionCamera(dt)
    if(this.save.shake&&!this.reducedMotion)this.destruction?.tremor(this.camera)
    this.plugins.afterCamera(dt)
    this.fx.update(this.camera,dt)
    this.updateLight?.()
  }
  presentFrame(paint){
    this.destruction?.present(this.p)
    this.places.update(this.p)
    this.plugins.beforeRender()
    const {current,capturing}=this.plugins
    // A stationary puzzle draws its own animated canvas. On slow renderers
    // keep the last composited world behind it without copying the pixels.
    // The simulation, controls and accessible HUD still update every frame.
    const still=(this.software||this.compact)&&current?.backdrop==='still'&&
      current.draw&&!current.composite&&!current.afterComposite&&!capturing&&!this.hud?.hidden
    const canvas=this.renderer.domElement,previous=this.backdrop
    if(!still||previous?.owner!==current||previous.width!==canvas.width||previous.height!==canvas.height){
      if(!this.plugins.composite())paint()
      this.backdrop=still?{owner:current,width:canvas.width,height:canvas.height}:null
    }
    this.plugins.presented()
    const {ambience}=this.plugins.audio(this.active)
    this.audio.update?.(this,this.active,ambience)
  }
}
