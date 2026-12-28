import {structure,targetVolume,volume} from './volumes.js'
import {t as msg} from './messages.js'
import {Box3,Group,Ray,Sphere} from 'three'
import {V,dir,dist} from '../../src/engine/math.js'
import {position} from './equipment.js'
import {antenna,pallet,consoleModel} from './station-models.js'
import {spawn} from './simulation.js'

function removeModels(root){
  const geometry=new Set(),materials=new Set()
  root.traverse(object=>{
    if(object.geometry)geometry.add(object.geometry)
    if(object.material)materials.add(object.material)
  })
  for(const item of geometry)item.dispose()
  for(const item of materials)item.dispose()
}

export class Station{
  constructor(sim,config,art){
    this.sim=sim
    this.config=config
    this.origin=V(...config.origin)
    const root=this.root=new Group()
    root.name=config.name
    sim.ctx.stage.shelter?.()
    sim.ctx.stage.add(root)
    this.layers=[]
    this.disposed=false
    if(art)this.ready=art.models().then(layers=>{
      for(const {object} of layers)object.position.copy(this.origin)
      root.add(...layers.map(q=>q.object))
      if(this.disposed){removeModels(root);root.clear()}
      else this.layers=layers
    })
    structure(config,(...row)=>this.block(...row))
    this.targets=config.targets.map(({id,x,z,relay})=>{
      const model=relay?antenna():pallet()
      model.body.position.copy(this.at(x,z));root.add(model.body)
      const p=this.at(x,z,relay?1.76:.632),r=relay?1.67:.762
      const footprint=targetVolume({x,z,relay}),[,,width,length,bottom,top]=footprint
      const collider=this.block(...footprint)
      const bounds=new Box3(this.at(x-width/2,z-length/2,bottom),this.at(x+width/2,z+length/2,top))
      const max=relay?130:21
      return {...model,id:'objective:'+id,relay,p,r,max,hp:max,collider,bounds,fuse:0}
    })
    this.terminalModel=consoleModel()
    this.terminal=this.terminalModel.position.copy(this.at(...config.console))
    root.add(this.terminalModel)
    this.guards=[]
    this.active=this.done=this.close=false
    this.count=0
    this.total=this.targets.filter(target=>target.relay).length
    this.show(position(sim.ctx.player))
  }
  at(x,z,y=0){return this.origin.clone().add(V(x,y,z))}
  block(x,z,width,length,bottom,top){
    return this.sim.ctx.physics.block(...volume(this.config.origin,x,z,width,length,bottom,top))
  }
  show(p){
    const range=p.distanceTo(this.origin)
    this.root.visible=range<4200
    this.close=range<this.config.activation
    for(const {object,range:r} of this.layers)object.visible=range<r
    for(const target of this.targets)target.body.visible=target.hp>0&&range<720
  }
  launch(){
    this.active=true;this.done=false;this.count=0;this.time=this.sim.ctx.time
    this.resetObjects()
    this.reinforced=false
    for(const [index,guard] of this.config.guards.entries()){
      const enemy=spawn(this.sim,guard.kind,this.at(guard.x,guard.z,guard.y),this.origin,'guard:'+index)
      enemy.a=guard.yaw??Math.PI;enemy.model.rotation.y=-enemy.a
      this.guards.push(enemy)
    }
    this.sim.ctx.notify(msg('drillStart',{place:this.config.name}))
  }
  resetObjects(){
    for(const target of this.targets){
      target.hp=target.max;target.collider.setEnabled(true)
      target.body.visible=true;target.fuse=0
    }
  }
  clear(){
    for(const guard of this.guards)if(this.sim.enemies.includes(guard)){
      guard.hp=0;guard.model.visible=false;guard.model.userData.falling=false
    }
    this.guards.length=0;this.active=false;this.count=0
  }
  near(){
    if(!this.close)return
    const {ctx,progress}=this.sim,p=position(ctx.player)
    if(this.terminal.distanceTo(p)<3.87){
      if(this.done)return {text:msg('restart'),fn:()=>this.launch(),priority:20}
      if(this.count===this.total)return {text:msg('retrieve'),priority:20,fn:()=>{
        const time=ctx.time-this.time
        const next={...progress,runs:progress.runs+1,bestTime:Math.min(progress.bestTime??Infinity,time)}
        const pay=400+Math.max(0,Math.round(220-time))
        if(!ctx.save.award(pay,next)){ctx.notify(msg('retrySave'));return}
        Object.assign(progress,next)
        this.clear();this.done=true
        ctx.sound('vault');ctx.notify(msg('missionComplete',{time:msg.number(time,{minimumFractionDigits:1,maximumFractionDigits:1}),reward:pay}))
      }}
    }
    if(!this.active)return
    const target=this.targets.find(target=>target.relay&&target.hp>0&&target.p.distanceTo(p)<3.862)
    if(target)return {text:msg('disableRelay',{relay:target.relay}),priority:20,fn:()=>this.damage(target,target.hp,true)}
  }
  ray(origin,direction,range){
    if(!this.active)return
    const ray=new Ray(origin,direction),sphere=new Sphere(),point=V()
    let found
    for(const target of this.targets){
      if(target.hp<=0)continue
      sphere.center.copy(target.p);sphere.radius=target.r
      if(!ray.intersectSphere(sphere,point))continue
      const distance=origin.distanceTo(point)
      if(distance<range){range=distance;found={distance,target}}
    }
    return found
  }
  damage(target,damage,silent=false){
    if(!this.active||target.hp<=0||!Number.isFinite(damage)||damage<=0)return
    const {ctx,weapon}=this.sim
    target.hp=Math.max(0,target.hp-damage)
    weapon.hitmark=.189;weapon.killmark=target.hp<=0;weapon.critical=false
    if(!target.hp){
      target.collider.setEnabled(false)
      target.body.visible=false
      if(!silent)target.fuse=.044+Math.random()*.129
      else ctx.sound('counter')
      if(target.relay){
        this.count++
        ctx.notify(this.count===this.total?msg('relaysOffline'):
          msg('relayOffline',{relay:target.relay,count:this.count,total:this.total}))
      }
    }
  }
  step(dt,rounds){
    const {ctx,freeFlight,flightMode}=this.sim,player=ctx.player,p=position(player)
    this.show(p)
    if(this.active&&!this.close&&dist(p,this.origin)>this.config.activation*5.306&&!freeFlight&&flightMode!=='fly'){
      this.clear();this.resetObjects()
    }
    if(!this.close&&!this.active)return
    if(!this.active&&!this.done&&this.close&&!freeFlight)this.launch()
    if(!this.active)return
    for(const t of this.targets){
      if(t.fuse>0&&(t.fuse-=dt)<=0)rounds.detonate(t.p,t.relay?'relay':'fuel')
      if(t.dish&&t.hp>0)t.dish.rotation.y+=dt*.831
    }
    if(this.config.reinforcements&&this.count>=Math.max(1,this.total-1)&&!this.reinforced&&
       !freeFlight&&!player.seated&&dist(p,this.origin)<83){
      this.reinforced=true
      for(const side of [-1,1]){
        const point=p.clone().addScaledVector(dir(player.yaw+side*1.25),21).add(V(0,6,0))
        this.guards.push(spawn(this.sim,'drone',point,this.origin))
      }
    }
  }
  get status(){
    if(!this.active||!this.close)return
    return this.count===this.total?msg('towerLog'):msg('relayCount',{count:this.count,total:this.total})
  }
  get atlas(){
    const [width,length]=this.config.deck??[0,0]
    const {x,z}=this.origin
    return {footprints:[
      ...(width&&length?[{x,z,width,length,tint:'#5d6769'}]:[]),
      ...(this.config.obstacles??[]).filter(row=>!row[4]).map(([a,b,width,length])=>
        ({x:x+a,z:z+b,width,length,tint:'#acada6'}))
    ]}
  }
  dispose(){
    this.disposed=true
    this.sim.ctx.stage.remove(this.root)
    removeModels(this.root)
    this.root.clear()
  }
}
