import {start,direction,viewpoint,board,cycle,select,advance,tick} from './ride.js'
import {observer,sit,turn} from './view.js'
import {cabin} from './cabin.js'
import {panel} from './panel.js'
import {motionSound} from './audio.js'

const {abs,hypot,PI,max,round}=Math

function gates(sites,line,names){
  const points=new Map(sites.map(site=>[site.id,site]))
  for(const {code} of line.outward){
    if(!names.has(code))throw new Error('Missing station name '+code)
    for(const k of ['a','b']){
      const key=code+'-'+k
      if(!points.has(key))throw new Error('Missing street exit '+key)
    }
  }
  return points
}

export function create(ctx){
  const t=ctx.t,line=ctx.layers.guideway
  const names=new Map(ctx.config.stations.map(q=>[q.id,q.name]))
  const street=gates(ctx.sites,line,names)
  const eyes=observer(ctx),info=panel(t,names),mix=motionSound(ctx.sound)
  const progress=ctx.save.read()
  let r,coach
  function frame(dt,input){
    const e=tick(r,dt)
    if(e.start||e.arrived)ctx.sound('liftBell')
    if(e.warning)ctx.sound('liftClose')
    if(e.metres>0)ctx.events.emit('travel.distance',{mode:'rail',metres:e.metres,station:r.current.code})
    if(e.alighted&&e.trip>1){
      const station=e.alighted
      ctx.events.emit('travel.ride',{mode:'rail',metres:e.trip,station})
      ctx.events.emit('travel.arrived',{mode:'rail',station})
      progress.trips=(progress.trips||0)+1
      progress.metres=round((progress.metres||0)+e.trip)
      ctx.save.write(progress)
    }
    ctx.stage.shelter(r.phase!=='platform')
    if(!coach&&(r.queued||r.phase!=='platform'))coach=cabin(ctx,names)
    coach?.draw(r)
    eyes.place(r,input,dt)
  }
  function enter(site){
    if(!street.has(site?.id))return false
    const [code,gate]=site.id.split('-')
    r=start(line,code,gate)
    r.flash=0
    r.still=ctx.reducedMotion
    ctx.avatar.settle()
    frame(0)
    ctx.sound('liftBell')
    return true
  }
  function exit(){
    if(!r)return true
    const site=street.get(r.current.code+'-'+r.gate)
    const yaw=site.yaw+PI
    line.release()
    coach?.draw(null)
    r=null
    ctx.stage.shelter(false)
    ctx.avatar.settle()
    ctx.avatar.pose({position:site,yaw,face:yaw,pitch:-.065,visible:true,invulnerableFor:1.81})
    ctx.stage.refresh()
    ctx.camera.cut()
    return true
  }
  function interaction(){
    if(r){
      if(r.phase==='platform')return {text:t('street')+' · '+r.gate.toUpperCase(),fn:()=>ctx.focus.end('street')}
      if(r.phase==='riding'&&!r.jump&&!r.leave&&r.next)return {text:info.leaving(r),fn:()=>advance(r,true)}
      return
    }
    if(!ctx.available)return
    const p=ctx.player
    for(const site of street.values()){
      if(abs(p.y-site.y)<=1.5&&hypot(p.x-site.x,p.z-site.z)<=site.radius){
        return {text:t('platform',{name:site.name}),fn:()=>ctx.focus.start(site)}
      }
    }
  }
  // Hidden controls leave the viewport clear for photographs. The
  // interaction remains available from the keyboard and touch deck.
  function near(){return r?.hidden?undefined:interaction()}
  function photo(ride){
    ctx.media.capture('window',src=>{
      if(!src||r!==ride)return
      progress.window={src}
      ctx.save.write(progress)
      r.flash=1.34
      ctx.sound('snap')
    })
  }
  function update(dt,input){
    if(!r)return
    const {taps}=input
    if(r.hidden&&taps.has('KeyE')){
      const action=interaction()
      if(action){action.fn();return}
    }
    r.flash=max(0,r.flash-dt)
    if(taps.has('KeyC'))r.hidden=!r.hidden
    if(!r.jump&&(r.phase==='riding'||r.phase==='platform')){
      const waiting=r.phase==='platform'
      if(taps.has('KeyQ')){
        if(waiting)direction(r)
        else cycle(r)
        ctx.sound('select')
      }
      if(taps.has('KeyF')){
        if(waiting)viewpoint(r)
        else turn(r)
      }
      if(taps.has('Space')){
        if(waiting){if(board(r))ctx.sound('board')}
        else sit(r)
      }
      if(taps.has('KeyG'))select(r)
      if(taps.has('KeyR')){
        if(waiting)cycle(r)
        else advance(r,false)
      }
      if(taps.has('KeyJ')||taps.has('Mouse0'))photo(r)
    }
    frame(dt,input)
  }
  function collection(parent){
    if(progress.window)ctx.media.mount(parent,'window',t('photo'),progress.window)
  }
  return {
    enter,near,exit,update,collection,
    eye:view=>r?eyes.camera(view):false,
    draw:(c,w,h)=>info.draw(r,c,w,h,ctx.touch),
    status:()=>r?info.status(r):'',
    location:()=>r?t('title')+' · '+info.name(r.current):'',
    audio:playing=>mix(playing,r),
    record:()=>({trips:progress.trips||0,metres:progress.metres||0,photographed:!!progress.window}),
    get buttons(){return info.buttons(r)},
    get state(){
      return r?{phase:r.phase,station:r.current.code,next:r.next?.code,forward:r.forward,gate:r.gate,
        seated:r.seated,speed:r.pose?.speed||0,metres:r.ride,doors:r.pose?.aperture||0}:null
    },
    dispose(){
      line.release()
      coach?.dispose()
    }
  }
}
