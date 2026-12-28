import {styles} from './styles.js'
import {catchWeight,measure,t as msg} from './messages.js'
import {fishes} from '../../src/models/angling/species.js'
import {advanceCast,click,lures,startCast} from './rules.js'
import {areaName,castPoint,deck,fishingGround,habitatNames,nearby} from './sites.js'
import {worldRig} from './models/landing.js'
import {releasedAt} from './models/landing-net.js'
import {createRodGesture} from './models/rod.js'
import {createView,display} from './view.js'
import {shoreScenery} from './shore-scene.js'
import {fieldWear} from '../../src/models/mounts/field-clothes.js'

const primary=keys=>keys.has('Mouse0')||keys.has('KeyJ')
const alternate=keys=>keys.has('Mouse2')||keys.has('KeyK')
const movement=({keys,taps,mx,mz})=>mx||mz||['KeyW','KeyA','KeyS','KeyD','Space'].some(k=>keys.has(k)||taps.has(k))

export function create(ctx){
  const shore=shoreScenery(ctx)
  const records=ctx.save.read()
  const species=records.species??={}
  let cast,landing,stage,rod,outfit,view,point,armed=false,openProbe,entryName=null
  const firstSite=()=>nearby(ctx.sites,ctx.player)
  const openAllowed=()=>ctx.config.openShore&&(armed||ctx.touch)

  function supported(player){
    return Math.abs(player.y-ctx.terrain.ground(player.x,player.z,player.y+.28))<=.46
  }

  function openWater(player){
    const {x,y,z,yaw}=player
    if(!openProbe||ctx.time-openProbe.at>.35||Math.hypot(x-openProbe.x,z-openProbe.z)>.33||
       Math.abs(y-openProbe.y)>.2||Math.abs(yaw-openProbe.yaw)>.23){
      openProbe={x,y,z,yaw,at:ctx.time,valid:supported(player)&&!!castPoint(ctx,player,deck(ctx))}
    }
    return openProbe.valid
  }

  const openAction=()=>openAllowed()&&(!ctx.touch||openWater(ctx.player))

  function showRod(dt){
    const pose=rod.pose(ctx.time,dt,ctx.player.seated,cast,landing)
    ctx.avatar.gesture({...pose,outfit:outfit.token})
  }

  function enter(site){
    const platform=deck(ctx),player=ctx.player
    if(platform&&Math.abs(platform.speed)>=1){
      ctx.notify(msg('tooFast'))
      return false
    }
    if(!platform&&!supported(player)){
      ctx.notify(msg('castSupport'))
      return false
    }
    if(site&&site.id!==firstSite()?.id)return false
    if(!site&&!platform&&!openAllowed())return false
    const caster=site?{...player,yaw:site.yaw??player.yaw}:player
    const target=castPoint(ctx,caster,platform)
    if(!target){
      ctx.notify(msg('castWater'))
      return false
    }
    const water=fishingGround(ctx,target,site)
    cast=startCast(target,caster,water,lures[records.lure]?records.lure:0)
    entryName=site?.name??water.area
    stage??=worldRig(ctx)
    const look=site?{yaw:caster.yaw,face:caster.yaw,pitch:site.pitch??-.23}:{face:caster.yaw}
    ctx.avatar.pose(look)
    ctx.avatar.settle()
    rod??=createRodGesture()
    outfit??=ctx.avatar.outfit(fieldWear)
    showRod(0)
    ctx.camera.cut()
    ctx.notify('')
    click(ctx.sound,true)
    return true
  }

  function exit(reason){
    if(reason==='leave'&&cast)ctx.notify(msg('stoppedAt',{place:entryName}))
    if(reason==='complete'&&landing)ctx.notify(msg('releasedAt',{area:landing.f.area}))
    stage?.clear(landing)
    rod?.reset()
    if(reason!=='leave'&&reason!=='complete'&&reason!=='miss')armed=false
    cast=landing=point=null
  }

  function start(site=firstSite()){
    return ctx.focus.start(site)
  }

  function near(){
    if(ctx.focus.owns)return {text:landing?msg('back'):msg(ctx.touch?'stopTouch':'stop'),fn:()=>ctx.focus.end()}
    if(!ctx.available)return
    const site=firstSite(),platform=deck(ctx)
    if(site||platform||openAllowed()&&openWater(ctx.player)){
      return {text:site?msg('castAt',{place:site.name}):msg('cast'),fallback:!site&&!platform,fn:()=>start(site)}
    }
  }

  function actions(){
    if(!ctx.available)return []
    const list=[]
    if(ctx.config.openShore&&!deck(ctx))list.push({
      code:'Digit5',label:armed?msg('stow'):msg('rod'),run(){
        armed=!armed
        ctx.notify(armed?msg('armed'):msg('stowed'))
      }
    })
    if(firstSite()||deck(ctx)||openAction()){
      for(const code of ['KeyJ','Mouse0'])list.push({code,label:msg('cast'),run:()=>start()})
    }
    return list
  }

  function saveCatch(f){
    const value=fishes[f.id][2]
    const key=String(f.id),prior=species[key]
    f.first=!prior
    f.amount=value+(f.first?65:0)
    f.record=!prior||f.cm>prior.best.cm
    const best=f.record?{cm:f.cm,kg:f.kg,location:f.location}:prior.best
    const next={...prior,count:(prior?.count??0)+1,best}
    f.unsaved=!ctx.save.award(f.amount,{...records,species:{...species,[key]:next}})
    if(f.unsaved){f.amount=0;f.first=f.record=false;return false}
    species[key]=next
    ctx.sound('coin')
    return true
  }

  function caught(f){
    saveCatch(f)
    ctx.avatar.heal(25+f.id*5)
    ctx.events.emit('player.restored')
    landing=stage.land(f)
    cast=null
    ctx.sound('splash',f.p)
  }

  function update(dt,input){
    shore?.update(dt)
    const {keys,taps}=input
    if(movement(input)||cast&&taps.has('KeyC')||Math.abs(deck(ctx)?.speed??0)>=1){
      ctx.focus.end()
      return
    }
    stage.idle(dt)
    if(landing){
      const {f}=landing
      if(alternate(taps))landing.releasing=true
      if(!landing.releasing&&!f.picture&&(primary(taps)||taps.has('KeyC')))f.requestPhoto=true
      stage.animate(landing,dt)
      if(landing.phase>=1){ctx.focus.end('complete');return}
    }else{
      const last=cast.lure
      const outcome=advanceCast(ctx,cast,dt,{
        pressed:primary(taps),held:primary(keys),swap:alternate(taps),pressDown:alternate(keys)
      },stage.splash)
      if(cast.lure!==last){
        records.lure=cast.lure
        ctx.save.write(records)
      }
      if(outcome==='landed')caught(cast)
      else if(outcome){
        stage.splash(cast.p,.54);click(ctx.sound,true);ctx.sound('splash')
        ctx.notify(msg(ctx.touch?'retryTouch':'retryKeys',{outcome:msg(outcome)}))
        ctx.focus.end('miss')
        return
      }
    }
    showRod(dt)
  }

  function composite(frame){
    const f=cast??landing?.f
    if(!f)return false
    stage.pixels(frame.height)
    stage.lineTo(cast,landing)
    if(cast&&cast.age<.126)return false
    view??=createView(ctx)
    point=view.render(frame,f,landing)
    if(landing&&f.requestPhoto&&landing.phase>.24&&landing.phase<.611){
      ctx.media.capture('catch-'+f.id,src=>{
        if(!src||f.unsaved&&!saveCatch(f))return
        const photo={src,location:f.location,kg:f.kg,cm:f.cm}
        const next={...species[f.id],photo}
        if(!ctx.save.write({...records,species:{...species,[f.id]:next}}))return
        species[f.id]=next
        f.picture=true
        ctx.sound('snap')
      },true)
      f.requestPhoto=false
    }
    return true
  }

  function draw(c,w,h){
    const f=cast??landing?.f
    if(f&&point)display(c,w,h,ctx.touch,f,point,landing)
  }

  function describe(row){
    if(row.plugin!=='fishing')return
    const site=ctx.sites.find(q=>q.id===row.site)
    if(!site)return
    const habitat=habitatNames[site.habitat]
    return {label:[habitat,site.depth&&measure(site.depth,'meter',1),ctx.touch?msg('siteTouch'):msg('siteKeys')].filter(Boolean).join(' · '),
      pitch:site.pitch??-.16}
  }

  function collection(parent){
    const entries=Object.entries(species)
    if(!entries.length)return
    const heading=parent.ownerDocument.createElement('h3')
    heading.textContent=msg('collection',{count:entries.length,total:fishes.length})
    parent.append(heading)
    for(const [id,{count,best,photo}] of entries){
      const [name]=fishes[id]
      const detail=[
        msg('catchCount',{count}),msg('longest',{length:measure(best.cm,'centimeter',1)}),
        photo&&msg('photoDetail',{area:areaName(ctx,photo.location),length:measure(photo.cm,'centimeter',1)})
      ].filter(Boolean).join(' · ')
      ctx.media.mount(parent,'catch-'+id,name,photo,detail).className='quay-print'
    }
  }

  return {
    record:()=>({species:Object.fromEntries(Object.entries(species).map(([key,{count}])=>[key,{count}]))}),
    styles,temporal:false,weatherEffects:false,near,actions,enter,exit,update,composite,draw,describe,collection,
    get directPointer(){return ctx.focus.owns||!!firstSite()||!!deck(ctx)||openAction()},
    get buttons(){
      if(landing)return landing.releasing?{KeyE:msg('back')}:{KeyE:msg('back'),Mouse0:msg('photo'),Mouse2:msg('release')}
      if(!cast)return {}
      const {stage}=cast
      return {KeyE:msg(ctx.touch?'stopTouch':'stop'),Mouse0:[msg('jig'),msg('hook'),msg('reel')][stage],Mouse2:stage===0?msg('swap'):msg('brace')}
    },
    get state(){
      if(landing)return Object.freeze({stage:'landing',phase:landing.phase,species:landing.f.id,area:landing.f.area,
        photographed:!!landing.f.picture,released:landing.phase>=releasedAt})
      if(cast)return Object.freeze({stage:['wait','bite','reel'][cast.stage],area:cast.area,habitat:cast.habitat,
        depth:cast.depth,lure:lures[cast.lure].id,tension:cast.tension,progress:cast.progress,warning:!!cast.warning})
      return Object.freeze({stage:'idle',armed})
    },
    status(){
      if(landing){
        const {f,phase}=landing
        const step=phase>=releasedAt?msg('released'):landing.releasing?msg('releasing'):f.picture?msg('photographed'):msg('netting')
        if(f.unsaved)return msg('missedSave')
        const [name,rarity]=fishes[f.id]
        const tag=f.first?msg('first'):f.record?msg('record'):rarity
        return msg('result',{step,tag,name,length:measure(f.cm,'centimeter',1),weight:catchWeight(f.kg),coins:f.amount})
      }
      if(!cast)return ''
      const {stage,lure,age,tension,progress,label}=cast
      if(age<1.083)return msg('splash',{lure:lures[lure].name})
      if(stage===1)return msg('bite')
      if(stage===2)return msg('reelStatus',{tension:Math.round(tension*100),progress:Math.round(progress*100),cue:label})
      return msg('waitStatus',{lure:lures[lure].name,cue:label})
    },
    idle(dt){shore?.update(dt);stage?.idle(dt)},
    background(dt){shore?.update(dt)},
    dispose(){outfit?.remove();shore?.dispose();view?.dispose();stage?.dispose();rod?.dispose()}
  }
}

export {cues} from './cues.js'
