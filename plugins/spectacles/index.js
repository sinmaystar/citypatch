import {phase,preset,sample} from './program.js'
import {sprayAudio} from './sound.js'
const {abs,atan2,cos,hypot,min,sin}=Math

function inAudience({audience,aim},player,quay){
  if(abs(player.y-audience.floor)>audience.tolerance)return false
  if('halfWidth' in audience){
    if(!quay)return false
    const {u,v}=quay.local(player.x,player.z)
    return abs(u)<=audience.halfWidth&&v>=quay.water(u)&&v<=quay.bank(u)+audience.bankMargin
  }
  const x=aim.x-player.x,z=player.z-aim.z,d=hypot(x,z)
  return d>=audience.inner&&d<=audience.outer&&x*sin(player.yaw)+z*cos(player.yaw)>=d*audience.facing
}

export function create(ctx){
  const {t}=ctx
  const {waits=[],desk}=ctx.config
  const playing=waits.filter(show=>show.rig)
  const rigs=ctx.layers?.['show-rigs']?.attach({rigs:playing.map(show=>show.rig),desk:!!desk})
  const sound=playing.filter(show=>show.sound).map(show=>[show,sprayAudio(ctx,show.sound)])
  const showtime=preset(ctx.config)
  if(showtime!=null)ctx.events.on('weather.presets',()=>[{id:'showtime',label:t('showtime'),hour:showtime}])
  let cue=0
  let lastFrame={}
  const photo=()=>ctx.events.query('photography.record',{summary:true})!=null
  const photoHint=()=>t(ctx.touch?'photoTouch':'photoKeyboard')

  function near(){
    const player=ctx.player
    if(!ctx.available||!player.grounded||player.seated)return
    if(desk&&rigs?.lights){
      const {position,radius,tolerance,cues}=desk
      if(abs(player.y-position.y)<=tolerance&&hypot(player.x-position.x,player.z-position.z)<=radius){
        const next=(cue+1)%cues.length
        const text=cue?t('deskNext',{cue:cues[next]}):t('deskStart')
        return {text,fn(){
          rigs.lights.setCue(next,ctx.time)
          cue=next
          ctx.sound('select')
          ctx.notify(cue&&photo()?t('rehearsalPhoto',{cue:cues[cue],hint:photoHint()}):t('rehearsal',{cue:cues[cue]}))
        }}
      }
    }
    if(!ctx.clock)return
    const {hour}=ctx.weather()
    for(const show of waits){
      if(!inAudience(show,player,rigs?.quay?.(show.rig))||phase(hour,show)>=0)continue
      const slot=show.slots.find(slot=>slot.hour>hour)??show.slots[0]
      return {text:show.prompt.replace('{time}',()=>slot.label),fn:()=>ctx.focus.start({show,slot})}
    }
  }

  function enter({show,slot}){
    const {leadIn,aim,notice,desktopHint,photoHint:mentionsPhoto}=show
    if(!ctx.clock.set({hour:slot.hour+leadIn/3600}))return false
    const {x,y,z}=ctx.player
    const dx=aim.x-x,dz=z-aim.z,yaw=atan2(dx,dz)
    const pitch=aim.pitch??min(aim.maxPitch,atan2(aim.y-y-1.65,hypot(dx,dz)))
    ctx.avatar.pose({yaw,face:yaw,pitch})
    const hint=mentionsPhoto&&photo()?photoHint():ctx.touch?'':desktopHint
    ctx.notify(hint?t('notice',{notice,hint}):notice)
  }

  function resetDesk(){
    if(!cue)return
    cue=0
    rigs?.lights?.setCue(0)
  }

  function idle(){
    if(!cue)return
    const {x,y,z}=ctx.player,p=desk.stage
    if(!rigs?.lights||hypot(x-p.x,y-p.y,z-p.z)>desk.resetRadius)resetDesk()
  }

  function beforeRender(){
    const {hour}=ctx.weather()
    const time=ctx.time
    const previous=lastFrame
    lastFrame=Object.fromEntries(playing.map(show=>{
      const frame=sample(hour,show),last=previous[show.rig]
      const jump=frame.elapsed-(last?.elapsed??0)
      // Real time keeps movement continuous with a frozen time-of-day.
      // A clock jump, wrap, or new slot restarts the authored choreography.
      const step=time-(last?.time??time)
      const seek=!last?.active||jump<0||jump>Math.max(.065,step*121)
      return [show.rig,{...frame,time,motion:seek?frame.elapsed:last.motion+step}]
    }))
    rigs?.frame(lastFrame,ctx.player,time)
  }

  function audio(playing){
    for(const [show,render] of sound)render(playing,lastFrame[show.rig])
  }

  function dispose(){
    resetDesk()
    for(const [,render] of sound)render(false)
  }

  function guide(parent){
    for(const site of ctx.sites){
      const p=parent.ownerDocument.createElement('p')
      const guide=t(ctx.touch?'guideTouch':'guideKeyboard',{place:site.name,label:site.label})
      const showPhoto=(desk?.site===site.id||waits.some(show=>show.site===site.id&&show.photoHint))&&photo()
      p.textContent=showPhoto?t('guidePhoto',{guide,hint:photoHint()}):guide
      parent.append(p)
    }
  }

  return {
    near,enter,idle,guide,beforeRender,audio,look:false,
    update(){ctx.focus.end()},
    reset:resetDesk,dispose,
    destinations:ctx.sites.map(site=>({...site,id:'plugin-spectacles-'+site.id,raw:true})),
    get state(){return {cue}}
  }
}
