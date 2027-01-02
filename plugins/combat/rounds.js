import {Ray} from 'three'
import {V,dir,clamp,dist,rnd} from '../../src/engine/math.js'
import {blastScale} from '../../src/engine/damage.js'
import {position} from './equipment.js'
import {impact,hurt,weaponDamage} from './simulation.js'
import {makeRound} from './round-model.js'

const power={shell:{radius:10.75,damage:230,gravity:4,ttl:4.9},
  frag:{radius:8.7,damage:152,gravity:18.5,ttl:1.95},
  fuel:{radius:6.8,damage:158},relay:{radius:5,damage:104}}
const xyz=({x,y,z})=>({x,y,z})

function effects(sim,p,scale,water){
  const {ctx}=sim
  if(water){
    for(let i=0;i<36;i++){
      const v=dir(rnd(-Math.PI,Math.PI)).multiplyScalar(rnd(.5,6)*scale)
      v.y=rnd(3,15)*scale
      ctx.stage.plume(p,v,i%3?0xc5ddd8:0xffffff,rnd(.436,1.658)*scale,rnd(.511,1.3),0,.568)
    }
    ctx.stage.burst(p,0xc0e1e7,18,5,'water');ctx.sound('surface',p)
    return
  }
  ctx.events.emit('effects.skyburst',{position:xyz(p)})
  for(let i=0;i<9;i++){
    const a=Math.PI*2*i/9,o=p.clone().addScaledVector(dir(a),.45*scale)
    const v=dir(a,rnd(.025,.246)).multiplyScalar(rnd(5.7,12)*scale)
    ctx.stage.plume(o,v,0xa69881,rnd(1.02,2.56)*scale,rnd(.493,1.17),0,.386)
  }
  ctx.stage.burst(p,0xf6b564,16,10,'metal')
  sim.effects.blast(p,9.18*scale)
}

export class Rounds{
  constructor(sim){
    this.sim=sim;this.shell=0;this.frag=0;this.count=0
    this.rounds=[];this.pool=[];this.history=[]
  }
  reset(){
    for(const round of this.rounds)round.mesh.visible=false
    this.rounds.length=this.history.length=0
    this.frag=this.shell=0
  }
  launch(kind,p,v){
    let mesh=this.pool.find(object=>!object.visible&&object.name===kind)
    if(!mesh){
      mesh=makeRound(kind);mesh.name=kind
      this.sim.ctx.stage.add(mesh);this.pool.push(mesh)
    }
    mesh.visible=true;mesh.position.copy(p)
    if(kind!=='frag')mesh.quaternion.setFromUnitVectors(V(0,0,-1),v.clone().normalize())
    this.rounds.push({kind,mesh,v,age:0})
    this.count++
  }
  nearest(origin,direction,range){
    const {ctx,station,enemies}=this.sim
    let limit=ctx.physics.trace(origin,direction,range)
    if(direction.y<0&&origin.y>0)limit=Math.min(limit,-origin.y/direction.y)
    const objective=station?.ray(origin,direction,limit)
    if(objective)limit=objective.distance
    for(const enemy of enemies){
      if(enemy.hp<=0)continue
      const center=enemy.p.clone().add(V(0,enemy.kind==='drone'?0:enemy.h*.55,0)).sub(origin)
      const t=center.dot(direction)
      if(t<=0||t>limit)continue
      center.addScaledVector(direction,-t)
      if(enemy.kind!=='drone')center.y*=.56
      if(center.length()<enemy.r+.168)limit=t
    }
    return ctx.physics.damage?.trace(origin,direction,limit,.168)?.distance??limit
  }
  detonate(p,kind){
    const {ctx,weapon}=this.sim,player=position(ctx.player)
    const {radius,damage:base}=power[kind]
    this.history.push({position:xyz(p),kind,time:ctx.time})
    if(this.history.length>28)this.history.shift()
    const distance=p.distanceTo(player)
    if(distance<980){
      effects(this.sim,p,clamp(radius*.107,.589,1.872),ctx.physics.impact(p)?.kind==='water')
      ctx.sound('boom',p)
      weapon.shake=Math.max(weapon.shake,.25*clamp(1-distance/48,0,1))
    }
    const damage=kind==='shell'||kind==='frag'?weaponDamage(ctx,base):base
    const blast={kind,position:p,radius,damage,selfDamage:base}
    if(ctx.physics.damage)ctx.physics.damage.blast(blast)
    else this.applyBlast(blast)
  }
  applyBlast({kind,position:at,radius,damage,selfDamage=damage,force=13,sourceAt}){
    const {ctx,station,enemies}=this.sim,origin=position(at),player=position(ctx.player)
    const enemyDamage=kind==='bomb'?weaponDamage(ctx,damage):damage
    for(const enemy of enemies){
      const p=sourceAt?.(enemy.p)??origin
      if(enemy.hp<=0||dist(enemy.p,p)>radius)continue
      const point=enemy.p.clone().add(V(0,enemy.kind==='drone'?0:enemy.h*.5,0)),k=intensity(p,point)
      if(k>0){
        impact(this.sim,enemy,k*enemyDamage,force*k,false,point,'shock')
        enemy.knock.copy(point).sub(p).setY(0).normalize().multiplyScalar(force*k*14/13)
      }
    }
    if(station?.active)for(const target of station.targets){
      if(!target.hp)continue
      const p=sourceAt?.(target.p)??origin
      const direction=target.p.clone().sub(p).normalize()
      const point=target.bounds.containsPoint(p)?p:new Ray(p,direction).intersectBox(target.bounds,V())
      const k=intensity(p,point)
      if(k>0)station.damage(target,k*damage)
    }
    const p=sourceAt?.(player)??origin
    if(p.distanceTo(player)<radius*.81&&kind!=='relay'){
      const aircraft=ctx.events.query('aircraft.telemetry',{})
      if(aircraft?.armed===false||kind!=='vehicle'&&aircraft?.mode==='fly')return
      const k=intensity(p,player.add(V(0,1.084,0)))
      if(k>0)hurt(this.sim,(ctx.player.seated?.176:.36)*k*selfDamage,p)
    }
    function intensity(p,point){return blastScale(ctx.physics.trace,p,point,radius)}
  }
  grenade(){
    const {ctx,weapon}=this.sim,player=ctx.player
    if(this.frag||weapon.roll>.02||player.swimming||player.seated||player.down)return
    const origin=position(player).add(V(0,1.51-.38*weapon.low,0))
    const forward=dir(player.yaw,clamp(player.pitch+.257,-.822,1.206)),side=dir(player.yaw+Math.PI*.5)
    if(ctx.physics.trace(origin,side,.309)>=.304)origin.addScaledVector(side,.301)
    this.launch('frag',origin,forward.multiplyScalar(17.91).addScaledVector(position(player.velocity),.358))
    this.frag=2.76;ctx.sound('unseat');weapon.shake=Math.max(weapon.shake,.014)
    ctx.avatar.pose({face:player.yaw})
  }
  shot(payload){
    const {ctx,weapon}=this.sim
    if(this.shell||!payload?.origin||!payload.direction)return {reload:this.shell,ready:!this.shell,launched:false}
    const origin=position(payload.origin),direction=position(payload.direction).normalize()
    if(!Number.isFinite(origin.lengthSq())||!(direction.lengthSq()>.99))return
    this.launch('shell',origin,direction.clone().multiplyScalar(181))
    this.shell=1.416
    weapon.shake=.178
    ctx.physics.damage?.alert({kind:'shell',position:origin,radius:56})
    ctx.sound('howitzer',origin)
    for(let i=0;i<8;i++){
      const v=direction.clone().multiplyScalar(rnd(6,15)).add(V(rnd(-3,3),rnd(-2,4),rnd(-3,3)))
      ctx.stage.plume(origin,v,i<3?0xffde9d:0x9f998d,i<3?.96:1.06,i<3?.093:.572,i<3?4:0,i<3?.417:.368)
    }
    const side=V(-direction.z,0,direction.x).normalize()
    for(const sign of [-1,1]){
      const spread=side.clone().multiplyScalar(sign)
      for(let i=0;i<2;i++){
        const gas=spread.clone().multiplyScalar(.815+i*.737).addScaledVector(direction,.714+1.12*i)
        gas.y+=.738-.276*i
        ctx.stage.plume(origin,gas,i?0x82776c:0xb3aba0,1.11+.41*i,.859+.256*i,0,i?.244:.215)
      }
    }
    for(const track of payload.tracks??[]){
      ctx.stage.plume(position(track.position),position(track.velocity),0xb9ab94,1.451,.842,0,.222)
    }
    this.sim.effects.cannon(origin,direction)
    return {reload:this.shell,ready:false,launched:true}
  }
  step(dt){
    const {ctx}=this.sim
    const remaining=this.shell
    this.shell=Math.max(0,this.shell-dt);this.frag=Math.max(0,this.frag-dt)
    if(remaining&&!this.shell&&ctx.player.seated)ctx.sound('rack')
    const step=V(),forward=V(),previous=V()
    for(let i=this.rounds.length-1;i>=0;i--){
      const shot=this.rounds[i],{kind,mesh,v}=shot,p=mesh.position,{gravity,ttl}=power[kind]
      previous.copy(p);shot.age+=dt
      step.copy(v).multiplyScalar(dt);step.y-=.5*gravity*dt*dt
      v.y-=gravity*dt
      const n=step.length()
      forward.copy(step).normalize()
      const range=this.nearest(p,forward,n)
      p.addScaledVector(forward,range)
      if(kind==='frag'){mesh.rotation.x+=dt*7;mesh.rotation.z+=dt*5}
      else mesh.quaternion.setFromUnitVectors(V(0,0,-1),forward)
      if(kind==='shell')ctx.stage.tracer(previous,p,0xffeac2,.048,.108)
      if(kind==='frag'&&shot.age<.346)ctx.stage.tracer(previous,p,0xefcb8f,.018,.069)
      if(range<n-.00001||shot.age>=ttl){
        if(range<n-.00001||kind==='frag')this.detonate(p.clone().addScaledVector(forward,-.055),kind)
        mesh.visible=false;this.rounds.splice(i,1)
      }
    }
  }
  dispose(){
    for(const mesh of this.pool){
      const materials=new Set()
      this.sim.ctx.stage.remove(mesh)
      mesh.traverse(object=>{
        if(object.geometry)object.geometry.dispose()
        if(object.material)materials.add(object.material)
      })
      for(const material of materials)material.dispose()
    }
    this.pool.length=0
  }
}
