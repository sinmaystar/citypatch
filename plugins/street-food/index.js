import {placeSetting} from './serving.js'
import {menuCard} from './menu.js'

const {cos,sin,hypot,abs,min}=Math
const safeId=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(id)&&!['constructor','prototype'].includes(id)

function passport(record){
  const {orders={},stamps=[]}=record
  if(!Array.isArray(stamps)||!stamps.every(safeId)||!orders||typeof orders!=='object'||Array.isArray(orders)||
    !Object.entries(orders).every(([id,n])=>safeId(id)&&Number.isSafeInteger(n)&&n>=0))return
  return {stamps:[...new Set(stamps)],orders}
}

export function create(ctx){
  const {t,sites,config:{gift}}=ctx
  const people=ctx.layers['crowd-actors']
  let book=passport(ctx.save.read()),visit

  function seller(site){
    return people.nearby('vendors',site,3.6).find(actor=>actor.read().traits.counter===site.id)
  }
  function approaching(site){
    const p=ctx.player,x=p.x-site.x,z=p.z-site.z
    if(p.seated||p.airborne||p.swimming||p.down||hypot(x,z)>site.radius)return false
    const ahead=sin(site.yaw)*x-cos(site.yaw)*z
    const across=cos(site.yaw)*x+sin(site.yaw)*z
    return ahead>-.52&&abs(across)<1.03
  }
  function near(){
    if(visit)return {text:t('leave'),fn:()=>ctx.focus.end()}
    if(!ctx.available||ctx.focus.platform)return
    const site=sites.find(approaching)
    if(!site)return
    const actor=seller(site)
    if(!actor){
      const text=t('closed',{hours:site.hours})
      return {text,fn:()=>ctx.notify(text)}
    }
    if(abs(actor.read().y-ctx.player.y)>1.05)return
    return {text:t('order',{name:site.name}),fn(){
      if(ctx.available&&approaching(site))ctx.focus.start(site)
    }}
  }

  function enter(site){
    const actor=seller(site)
    if(!actor||!approaching(site)||abs(actor.read().y-ctx.player.y)>1.05)return false
    const {yaw,pitch,face}=ctx.player
    ctx.avatar.settle()
    ctx.avatar.pose({visible:false,yaw:site.yaw,face:site.yaw,pitch:-.19})
    visit={site,actor,original:{yaw,pitch,face},balance:ctx.balance,
      setting:placeSetting(ctx.stage,actor.read(),site.yaw,ctx.reducedMotion,ctx.weather)}
    select(0)
  }

  function exit(){
    if(!visit)return
    visit.setting.dispose()
    ctx.avatar.pose(visit.original)
    visit=undefined
  }

  function select(index){
    const v=visit
    v.index=index
    v.item=v.site.menu[index]
    v.phase='menu'
    v.sample=false
    v.error=book?'':'failed'
    v.age=0
    v.healed=0
    v.setting.show(v.item)
    v.actor.respond({kind:'speak',time:ctx.time,seconds:1.62})
    ctx.sound('select')
  }

  function eligible(){
    return !!book&&!book.stamps.includes(visit.site.id)
  }

  function order(sample){
    const v=visit
    if(!book||sample&&!eligible())return
    v.balance=ctx.balance
    if(!sample&&v.item.price>v.balance){
      v.error=eligible()?'try':'low'
      return
    }
    v.sample=sample
    v.phase='confirm'
    v.error=''
    v.age=0
    v.actor.respond({kind:'speak',time:ctx.time,seconds:1.03})
    ctx.sound('select')
  }

  // The plate can be sent back without a debit. The city wallet owns
  // the receipt for the stamp or meal and the matching balance change.
  function eat(){
    const v=visit,{site:{id},sample,item}=v
    if(!book||sample&&!eligible())return
    v.balance=ctx.balance
    if(!sample&&item.price>v.balance){
      v.phase='menu'
      v.error=eligible()?'try':'low'
      return
    }
    const n=book.orders[id]??0
    const next=sample?{...book,stamps:[...book.stamps,id]}:
      {...book,orders:{...book.orders,[id]:n+1}}
    if(!passport(next)||!(sample?ctx.save.award(gift,next):ctx.save.purchase(item.price,next))){
      v.error='failed'
      return
    }
    book=next
    v.balance=ctx.balance
    v.phase='finished'
    v.error=''
    v.age=0
    if(!sample){
      const {hp,maxHp}=ctx.player
      v.healed=min(item.hp,maxHp-hp)
      if(v.healed>0)ctx.avatar.heal(v.healed)
    }
    ctx.sound('coin')
  }

  function update(dt,{taps}){
    const v=visit
    if(seller(v.site)!==v.actor){
      ctx.notify(t('closed',{hours:v.site.hours}))
      ctx.focus.end()
      return
    }
    v.age+=dt
    const ok=taps.has('Mouse0')||taps.has('KeyJ')
    const more=taps.has('Space')||taps.has('KeyK')
    if(v.phase==='menu'){
      const left=taps.has('KeyA')||taps.has('KeyQ')
      const right=taps.has('KeyD')||taps.has('KeyF')
      const n=v.site.menu.length
      if(left||right)select((v.index+(left?n-1:1))%n)
      else if(ok||more)order(more)
    }else if(v.phase==='confirm'){
      if(more)select(v.index)
      else if(ok)eat()
    }else if(ok)select(v.index)
    v.setting.pose(v,dt)
  }

  function describe(){
    const v=visit,{site,item,phase,sample,error}=v
    const menu=phase==='menu',confirm=phase==='confirm'
    const info=error?t(error):menu?t(eligible()?'first':'stamped'):
      confirm?sample?t('free',{coins:gift}):t('bill',{price:item.price}):
        sample?t('earned',{coins:gift}):t('paid',{price:item.price})
    const action=ctx.touch?'':menu?t(eligible()?'keyboardFirst':'keyboard'):t(confirm?'confirm':'another')
    const visited=book?sites.filter(s=>book.stamps.includes(s.id)).length:0
    return {
      name:site.name,selected:t('position',{selected:v.index+1,total:site.menu.length}),
      dish:item.name,price:t('price',{price:item.price}),flavour:item.flavour,info,action,error:!!error,
      wallet:t('wallet',{coins:v.balance}),stamps:t('stamps',{visited,total:sites.length}),
      history:t('history',{orders:book?.orders[site.id]??0}),health:v.healed?t('healed',{hp:v.healed}):''
    }
  }

  return {
    near,enter,exit,update,steer:false,directPointer:true,lockMenu:true,
    eye(camera){return visit?.setting.eye(camera)??false},
    get buttons(){
      if(!visit)return {}
      const {phase,sample,error}=visit,menu=phase==='menu',confirm=phase==='confirm'
      return {
        KeyE:t('leave'),KeyF:menu?t('change'):null,
        Space:menu&&eligible()?t('sample'):confirm?t('back'):null,
        Mouse0:t(menu?'serve':!confirm?'again':error?'retry':sample?'taste':'buy')
      }
    },
    status(){
      if(!visit)return
      const d=describe()
      return [d.name,d.selected,d.dish,d.price,d.flavour,d.info,d.health,d.history,d.stamps,d.wallet,d.action]
        .filter(Boolean).join(' · ')
    },
    draw(c,w,h){if(visit)menuCard(c,w,h,describe())}
  }
}
