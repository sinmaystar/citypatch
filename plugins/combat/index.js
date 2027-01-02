import {t as msg} from './messages.js'
import {MathUtils} from 'three'
import {dir,dist,V} from '../../src/engine/math.js'
import {heroGear} from './rig/index.js'
import {arms,magazine,newLoadout,position,weaponClock} from './equipment.js'
import {damaged,impact,reload,simulate,weaponDamage} from './simulation.js'
import {animation,beginRoll,loadout,resolveAttack,select,updateStance} from './stance.js'
import {combatEye} from './camera.js'
import {drawCombat} from './hud.js'
import {strikeEffects} from './effects.js'
import {Rounds} from './rounds.js'
import {Station} from './station.js'

const seconds=n=>msg.number(n,{minimumFractionDigits:1,maximumFractionDigits:1})
const xyz=({x,y,z})=>({x,y,z})

function progressFrom(saved){
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
  return {kills:count(saved.kills),runs:count(saved.runs),
    bestTime:Number.isFinite(saved.bestTime)&&saved.bestTime>=0?saved.bestTime:null}
}

function installChannels(sim,rounds){
  const {ctx}=sim
  function targets(){
    const enemies=sim.enemies.filter(enemy=>enemy.hp>0).map(enemy=>({
      id:enemy.id,position:xyz(enemy.p),aim:xyz(enemy.p.clone().add(V(0,enemy.kind==='drone'?0:enemy.h*.62,0))),
      health:enemy.hp,maxHealth:enemy.max,kind:enemy.kind,radius:enemy.r
    }))
    const station=sim.station
    if(station?.active)for(const target of station.targets){
      if(target.hp>0)enemies.push({id:target.id,position:xyz(target.p),aim:xyz(target.p),health:target.hp,
        maxHealth:target.max,kind:target.relay?'relay':'fuel',radius:target.r})
    }
    return enemies
  }
  ctx.events.on('spectator.disturbance',()=>sim.disturbance?.until>ctx.time?sim.disturbance:undefined)
  ctx.events.on('combat.status',()=>{
    const {hitmark,killmark=false,critical=false}=sim.weapon
    const {x,y,z,w}=sim.effects.light
    const station=sim.station
    return {hitmark,killmark,critical,spark:{x,y,z,w},
      station:station?{active:station.active,count:station.count,total:station.total}:null}
  })
  ctx.events.on('combat.optic',()=>({
    active:ctx.focus.owns,aiming:ctx.focus.owns&&sim.weapon.aim,scoped:ctx.focus.owns&&sim.weapon.scope
  }))
  ctx.events.on('combat.targets',({origin,range}={})=>targets().filter(target=>
    !origin||!(range>=0)||position(target.position).distanceTo(position(origin))<=range))
  ctx.events.on('combat.hit',payload=>{
    const {id,damage,force=0,position:at,style}=payload??{}
    if(!Number.isFinite(damage)||damage<=0)return
    const enemy=sim.enemies.find(enemy=>enemy.id===id)
    if(enemy)impact(sim,enemy,weaponDamage(ctx,damage),force,false,at?position(at):null,style)
    else if(sim.station?.active){
      const target=sim.station.targets.find(target=>target.id===id)
      if(target)sim.station.damage(target,damage)
    }
  })
  ctx.events.on('combat.range',({origin,direction,range}={})=>origin&&direction&&range>=0?
    rounds.nearest(position(origin),position(direction).normalize(),range):undefined)
  ctx.events.on('combat.shell',payload=>rounds.shot(payload))
}

export function create(ctx){
  const gear=heroGear(),detach=gear.mount(ctx.avatar)
  const saved=ctx.save.read()
  const progress=progressFrom(saved)
  const damage=[]
  const sim={ctx,articulation:gear.articulation,progress,damage,enemies:[],shots:[],nextEnemy:0,weapon:newLoadout(),effects:strikeEffects(ctx),
    reportDamage(point,number,critical,enemy){
      damage.push({position:point,number,critical,radius:enemy.r,end:ctx.time+.56})
    }
  }
  const rounds=new Rounds(sim)
  sim.reportHit=effect=>{
    if(effect)sim.weapon.feedback={effect,until:ctx.time+2}
  }
  const stopDamage=ctx.physics.damage?.register({onBlast(blast){
    if(blast.kind==='vehicle'&&blast.position.distanceTo(ctx.player)<35)sim.reportHit('wreck')
    rounds.applyBlast(blast)
  }})
  if(ctx.config.station)sim.station=new Station(sim,ctx.config.station,ctx.layers?.['offshore-training'])
  const station=sim.station
  const footprints=station?.atlas.footprints??[]
  installChannels(sim,rounds)
  let queued=null,lastDamage=-Infinity,freezeFrame=false
  function noteDamage(hit){
    if(lastDamage===ctx.time)return
    lastDamage=ctx.time;damaged(sim,hit)
  }
  sim.noteDamage=noteDamage
  function scenery(dt){
    const aircraft=ctx.events.query('aircraft.telemetry',{})
    sim.freeFlight=aircraft?.armed===false
    sim.flightMode=aircraft?.mode
    station?.step(dt,rounds)
    rounds.step(dt)
    sim.effects.step(sim.weapon,dt)
    while(damage.length&&damage[0].end<=ctx.time)damage.shift()
  }
  function status(){
    const i=sim.weapon.selected,ammo=i<2?' · '+(sim.weapon.reload?msg('reloading'):msg('ammo',{rounds:sim.weapon.ammo[i],capacity:magazine[i]})):''
    const feedback=sim.weapon.feedback
    const effect=feedback?.until>ctx.time?msg(feedback.effect):''
    return [station?.status,arms[i]+ammo,msg('health',{hp:Math.ceil(ctx.player.hp)}),effect].filter(Boolean).join(' · ')
  }
  return {
    ready:station?.ready,
    get directPointer(){return ctx.focus.owns},
    look:false,
    get buttons(){
      const w=sim.weapon,gun=w.selected<2
      const top={KeyE:station?.near()?msg('use'):msg('stow'),Kit:w.kit?msg('back'):msg('kit'),Space:msg('jump')}
      if(w.kit)return {...top,
        Digit1:msg('smg'),Digit2:msg('sniper'),Digit3:msg('sword'),Digit4:msg('unarmed'),
        KeyF:msg('kick'),KeyG:rounds.frag?msg('grenadeTimer',{time:seconds(rounds.frag)}):msg('grenade')}
      return {...top,ShiftLeft:w.aim&&w.selected===1?msg('holdBreath'):msg('sprint'),KeyQ:msg('roll'),KeyZ:msg('crouch'),
        KeyJ:gun?msg('shoot'):w.selected===2?msg('slash'):msg('punch'),
        ...(gun?{Sight:w.locked?msg('lower'):msg('aim'),KeyR:msg('reload')}:{KeyK:msg('parry'),KeyF:msg('kick')})}
    },
    get keys(){return msg('keys')},
    actions(){
      if(!ctx.available||ctx.focus.active||ctx.player.swimming)return []
      return [{code:'KeyB',label:msg('gear'),touch:true,run:()=>ctx.focus.start({})},
        ...loadout.map((code,index)=>({code,label:arms[index],touch:false,run:()=>ctx.focus.start({index})})),
        ...[['KeyG',msg('throwGrenade')],['KeyQ',msg('roll')],['KeyF',msg('kick')],['KeyJ',msg('attack')],['KeyK',msg('aimParry')],['KeyR',msg('load')]].map(([code,label])=>
          ({code,label,touch:false,run:()=>ctx.focus.start({initial:code})}))]
    },
    near(){
      const prompt=station?.near()
      if(prompt)return prompt
      if(ctx.focus.owns)return {text:msg('stow'),fn:()=>ctx.focus.end()}
      if(ctx.available&&station?.close&&!ctx.player.swimming)return {
        text:msg('gear'),fallback:true,fn:()=>ctx.focus.start({})
      }
    },
    enter({index,initial}={}){
      if(ctx.player.swimming||ctx.player.seated)return false
      select(sim,index??sim.weapon.selected)
      ctx.camera.cut()
      if(initial==='KeyG')rounds.grenade()
      if(initial==='KeyQ'&&beginRoll(sim.weapon,ctx.player,position(ctx.player.velocity).setY(0))){
        const flight=sim.weapon.rollDirection
        ctx.avatar.pose({face:Math.atan2(flight.x,-flight.z)})
        ctx.sound('roll')
      }
      if(initial==='KeyR')reload(sim)
      if(initial==='KeyF'||initial==='KeyJ')queued={kick:initial==='KeyF',press:true}
      if(initial==='KeyK'&&sim.weapon.selected>=2&&ctx.player.grounded){
        sim.weapon.deflect=.345;sim.weapon.deflectCd=.625
        ctx.sound('guardUp')
      }
      animation(sim)
      return true
    },
    exit(){
      const {selected,ammo}=sim.weapon
      sim.weapon=newLoadout()
      sim.weapon.selected=selected;sim.weapon.ammo=ammo
      queued=null
      ctx.avatar.pose({visible:true})
      ctx.avatar.motion({casual:true})
      ctx.avatar.settle()
      ctx.sound('select')
    },
    scroll(delta){
      if(!delta)return false
      queued=null
      select(sim,(sim.weapon.selected+Math.sign(delta)+loadout.length)%loadout.length)
      return true
    },
    update(dt,input){
      if(input.taps.has('KeyB')){ctx.focus.end();return}
      scenery(dt)
      const frame=updateStance(sim,dt,input,()=>rounds.grenade())
      freezeFrame=frame.paused
      if(frame.attack)queued=frame.attack
      if(ctx.focus.owns)animation(sim)
    },
    afterCamera(dt){
      if(ctx.focus.owns&&queued){
        resolveAttack(sim,queued)
        queued=null
      }
      if(!freezeFrame&&dt>0)simulate(sim,dt)
      freezeFrame=false
      if(ctx.focus.owns)animation(sim)
    },
    idle(dt){
      scenery(dt)
      weaponClock(sim.weapon,ctx,dt)
      sim.weapon.freeze=0
    },
    background(dt){scenery(dt)},
    damaged:noteDamage,
    eye:(camera,dt)=>freezeFrame||combatEye(sim,camera,dt),
    draw:(c,w,h)=>drawCombat(sim,c,w,h),
    ambientDraw:(c,w,h,claim)=>drawCombat(sim,c,w,h,false,claim),
    status,
    ambientStatus:()=>station?.status,
    get destinations(){
      return ctx.sites.map(site=>({...site,site:site.id,id:'plugin-combat-'+site.id,
        y:site.y,label:site.label??msg('training')}))
    },
    atlas:{footprints,get markers(){
      const markers=sim.enemies.filter(enemy=>enemy.hp>0).map(({p})=>({x:p.x,z:p.z,radius:3.1,color:'#ff604c'}))
      if(station?.active&&station.close){
        for(const {p,relay,hp} of station.targets)if(relay&&hp>0)markers.push({x:p.x,z:p.z,radius:3.5,color:'#ffe09b',outline:'#071e2a'})
        if(station.count===station.total){
          const {x,z}=station.terminal
          markers.push({x,z,radius:4,color:'#68e9d0'})
        }
      }
      return markers
    }},
    at:p=>station&&dist(station.origin,p)<Math.min(station.config.activation,112)&&p.y>=station.origin.y-1?station.config.name:undefined,
    lens(){
      const {lens,focusTime,breath}=sim.weapon,o=lens.active??lens.exit
      const glass=o&&ctx.time-o.last<.127&&ctx.focus.owns?{x:o.enter,y:o.focus,z:breath?1:0,w:0}:{x:0,y:0,z:0,w:0}
      const {x,y,z,w}=sim.effects.light
      return {glass,rush:MathUtils.smoothstep(focusTime,0,.28),spark:{x,y,z,w}}
    },
    contact(body){
      if(body.type!=='vehicle'||Math.abs(body.speed)<=5)return
      const speed=Math.abs(body.speed),p=position(body.position)
      const forward=dir(body.yaw),side=dir(body.yaw+Math.PI/2)
      let mitigated=false
      for(const enemy of sim.enemies){
        if(enemy.hp<=0||ctx.time-enemy.struck<=.65||Math.abs(enemy.p.y-p.y)>1.95)continue
        const d=enemy.p.clone().sub(p)
        if(Math.abs(d.dot(side))>body.width*.5+enemy.r||Math.abs(d.dot(forward))>body.length*.5+enemy.r)continue
        enemy.struck=ctx.time
        impact(sim,enemy,speed*(7+(ctx.settings.bonus?.boost??0)*2),28)
        mitigated=true
      }
      if(mitigated)return {speed:body.speed*.77,shake:.19}
    },
    record:()=>({...progress}),
    summary(){
      return progress.runs?msg('summary',{count:progress.runs,time:seconds(progress.bestTime)}):undefined
    },
    guide(parent){
      const title=document.createElement('h3'),copy=document.createElement('p')
      title.textContent=msg('title')
      copy.textContent=msg(ctx.touch?'guideTouch':'guide')
      parent.append(title,copy)
    },
    get state(){return {weapon:sim.weapon.selected,ammo:[...sim.weapon.ammo],scope:sim.weapon.scope===true,
      roll:sim.weapon.roll,focusTime:sim.weapon.focusTime,counter:sim.weapon.counter,deflect:sim.weapon.deflect,
      station:station?{active:station.active,done:station.done,count:station.count,total:station.total}:null,
      shots:sim.shots.length,rounds:rounds.count,history:rounds.history.map(item=>structuredClone(item)),...progress}},
    reset(reason){
      rounds.reset();sim.effects.reset();sim.shots.length=damage.length=0
      if(reason!=='arrival'){station?.clear();station?.resetObjects()}
      sim.weapon=newLoadout()
      sim.disturbance=null
    },
    dispose(){
      stopDamage?.()
      detach()
      gear.dispose();rounds.dispose();sim.effects.dispose();station?.dispose()
      for(const {model} of sim.enemies)ctx.stage.remove(model)
    }
  }
}

export {cues} from './cues.js'
