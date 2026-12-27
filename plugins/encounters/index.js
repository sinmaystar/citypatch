import {MathUtils} from 'three'
import {t as msg} from './messages.js'
import {speechCard} from './speech.js'
const {abs,atan2,cos,hypot,min,round,sin}=Math
const angle=(a,b)=>abs(atan2(sin(b-a),cos(b-a)))

function inRegion({x,y,z},r){
  if(!r)return true
  if(x<r.minX||x>r.maxX||y<r.minY||y>r.maxY||z<r.minZ||z>r.maxZ)return false
  if(r.outside?.some(c=>hypot(x-c.x,z-c.z)<c.radius))return false
  const p=r.halfPlane
  return !p||-(x-p.x)*sin(p.yaw)+(z-p.z)*cos(p.yaw)<=p.maxLateral
}

function candidate(person,rule,group,player){
  const {x,y,z,yaw}=person
  if(person.busy||person.occupancy<(rule.occupancy??0)||!inRegion(player,rule.region))return
  if(abs(player.y-y)>=group.vertical)return
  const dx=player.x-x,dz=player.z-z,distance=hypot(dx,dz)
  if(distance>=min(rule.range??Infinity,person.reach??Infinity,group.range))return
  if(rule.minFront!=null&&dx*sin(yaw)-dz*cos(yaw)<=rule.minFront)return
  if(rule.playerFacing!=null&&angle(player.yaw,atan2(-dx,dz))>rule.playerFacing)return
  if(rule.actorFacing!=null&&angle(yaw,atan2(dx,-dz))>rule.actorFacing)return
  return distance
}
function variant(rules,person){
  return rules.find(rule=>inRegion(person,rule.actorRegion)&&
    Object.entries(rule.match).every(([trait,value])=>Object.is(person.traits[trait],value)))
}
const withPrice=(text,hp,price)=>{
  const values={hp,price}
  return text.replace(/\{(hp|price)\}/g,(_,key)=>msg.number(values[key]))
}

export function create(ctx){
  const groups=ctx.config.groups.map(g=>({...g,rules:Object.values(g.rules)})).sort((a,b)=>(b.priority??0)-(a.priority??0))
  const byId=new Map(groups.map(group=>[group.id,group]))
  const people=ctx.layers['crowd-actors']
  for(const {id,source} of groups){
    if(!people.collections.includes(source))throw Error(msg('error.unknownSource',{group:id,source}))
  }
  const conversations=new WeakMap()
  const card=speechCard(msg.locale)
  let speech,offered
  function nearest(group,player){
    if(!inRegion(player,group.region))return
    let best
    for(const rig of people.nearby(group.source,player,group.range)){
      const person=rig.read()
      const rule=variant(group.rules,person)
      if(!rule)continue
      const distance=candidate(person,rule,group,player)
      if(distance!=null&&(!best||distance<best.distance))best={rig,person,rule,distance}
    }
    return best
  }
  function onFoot(player){
    return ctx.available&&!ctx.focus.platform&&!player.seated&&!player.swimming&&!player.down
  }
  function speaker(match){
    const {rule,person,rig,group}=match
    const first=person.line??0
    const count=conversations.get(rig)??0
    if(rule.cycle!==false)conversations.set(rig,count+1)
    let reply=rule.lines[(first+(rule.cycle===false?0:count))%rule.lines.length]
    if(rule.streetOpening&&count===0){
      const street=person.street||ctx.roads.nearest(person.x,person.z,38,{paths:false})?.name
      if(street)reply=rule.streetOpening.replaceAll('{street}',()=>street)
    }
    rig.respond({kind:'speak',seconds:rule.duration,time:ctx.time})
    ctx.sound('select')
    const text=msg('dialogue',{name:rule.name,reply})
    speech=Number.isFinite(person.speechHeight)?{rig,group,rule,reply,text,until:ctx.time+rule.duration,frame:speech?.frame}:undefined
    if(!speech)ctx.notify(text)
  }
  function buy(match,offer,player){
    const gain=min(offer.hp,player.maxHp-player.hp)
    if(gain<=0)return
    if(!ctx.spend(offer.price)){
      ctx.notify(offer.insufficient)
      return
    }
    ctx.avatar.heal(gain)
    match.rig.respond({kind:'speak',seconds:match.rule.duration,time:ctx.time})
    ctx.sound('coin')
    ctx.notify(withPrice(offer.success,round(gain),offer.price))
  }
  function choose(player){
    for(const group of groups){
      const match=nearest(group,player)
      if(!match)continue
      const other=group.closerThan&&byId.get(group.closerThan)
      if(other&&match.distance>=(nearest(other,player)?.distance??Infinity))continue
      return {...match,group}
    }
  }
  function near(){
    const player=ctx.player
    offered=undefined
    if(!onFoot(player))return
    const match=choose(player)
    if(!match)return
    if(Number.isFinite(match.person.speechHeight))offered=match
    const {rule,rig,group}=match
    const offer=rule.purchase&&player.hp<player.maxHp?rule.purchase:null
    return {
      text:offer?withPrice(offer.label,offer.hp,offer.price):rule.label,
      fn(){
        const current=ctx.player
        if(!onFoot(current)||!people.nearby(group.source,current,group.range).includes(rig))return
        const person=rig.read()
        if(!inRegion(current,group.region)||variant(group.rules,person)!==rule||candidate(person,rule,group,current)==null)return
        if(offer){speech=undefined;buy(match,offer,current)}
        else speaker({...match,person})
      }
    }
  }
  function idle(){
    if(!speech)return
    const player=ctx.player
    const {group,rig,until}=speech
    // Releasing the prompt by looking away should not cut the reply short.
    // Leaving the conversation's space or entering another activity should.
    if(ctx.time>=until||!onFoot(player)||abs(player.y-rig.read().y)>=group.vertical||
      !people.nearby(group.source,player,group.range+.4).includes(rig))speech=undefined
  }
  return {
    near,idle,reset(){speech=offered=undefined},
    ambientAnnouncement:()=>speech?.text,
    framing(){
      if(!speech||ctx.reducedMotion)return
      if(!speech.frame){
        const player=ctx.player,eye=ctx.camera.view.position
        speech.frame={begin:ctx.time,distance:hypot(eye.x-player.x,eye.z-player.z)}
      }
      const {begin,distance}=speech.frame
      if(distance>.82){
        const approach=MathUtils.smoothstep(ctx.time-begin,0,.57)
        return {distance:MathUtils.lerp(distance,.72,approach)}
      }
    },
    ambientDraw(c,w,h){
      if(speech)return card(c,w,h,ctx.camera.view,speech.rig.read(),speech.rule.name,speech.reply)
      if(offered&&onFoot(ctx.player))return card(c,w,h,ctx.camera.view,offered.person,offered.rule.name)
    }
  }
}
