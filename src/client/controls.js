import {t as msg} from '../engine/messages.js'
import {actionDeck,pointerSample,touchLabels} from './action-deck.js'
import {labelSpace} from './hud-surface.js'
import {announceLocation} from '../engine/status.js'
import {routeInstruction,routeLevelHint,routeSummary} from '../engine/navigation.js'
import {menuHost} from './plugin-menus.js'
import {referenceMenus} from './field-guide.js'
import {settingsMenu} from './settings.js'
import {populateAtlas} from './atlas.js'

const $=sel=>document.querySelector(sel)
const text=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value}

export function controls(g,loop,input,{chart=populateAtlas,soundIcon,preferences}={}){
  const {plugins}=g
  const atlas=$('#atlas'),world=$('#world'),hud=$('#hud'),title=$('#title')
  const stick=$('#stick'),deck=$('#deck'),walk=$('#walk'),touch=$('#touch')
  const intermission=document.createElement('dialog')
  intermission.id='intermission'
  intermission.setAttribute('aria-labelledby','continue-activity')
  const proceed=$('#resume').cloneNode(true)
  proceed.id='continue-activity'
  intermission.append(proceed)
  document.body.append(intermission)
  const keys=input.keys,taps=input.taps
  const hold=key=>{if(!keys.has(key))taps.add(key);keys.add(key)}
  const release=key=>keys.delete(key)
  let drag,joystick,hidden=false,transfer

  function clear(){
    drag=joystick=null
    keys.clear()
    taps.clear()
    input.mx=input.mz=input.dx=input.dy=0
    stick.firstElementChild.style.transform=''
    for(const b of deck.children)b.classList.remove('held')
  }
  function run(){
    clear()
    if(!title.hidden)return
    g.active=true
    world.focus({preventScroll:true})
    loop.resume()
  }
  function closeAtlas(){
    if(intermission.open)intermission.close()
    transfer?.dispose()
    transfer=null
    if(atlas.open)atlas.close()
  }
  function resume(){
    closeAtlas()
    panel.dispose()
    run()
  }
  function suspend(){
    g.active=false
    plugins.flush()
    plugins.audio(false)
    if(document.pointerLockElement===world)document.exitPointerLock()
    clear()
    walk.hidden=touch.hidden=hud.hidden=g.hud.hidden=true
  }
  function pause(study){
    if(!title.hidden||atlas.open||intermission.open||plugins.menuLocked)return
    suspend()
    panel.populate(atlas.querySelector('nav'))
    const saved=$('#saved')
    const warning=g.volatile||g.pluginStorageError
    const rows=[g.pack.city.title,...plugins.summary(),msg('progress.coins',{count:g.save.coins})]
    if(warning)rows.unshift(msg('progress.warning'))
    text(saved,rows.join('  ·  '))
    saved.setAttribute('aria-label',msg('progress.label'))
    saved.tabIndex=0
    saved.classList.toggle('warning',!!warning)
    atlas.showModal()
    saved.scrollTop=0
    transfer=chart(g,resume,panel.open,study)
  }
  const panel=menuHost(plugins,{
    pause(){closeAtlas();suspend()},
    resume:run,atlas:pause,redraw:loop.render,system:[...referenceMenus(g),settingsMenu(g,{soundIcon,...preferences})]
  })

  function play(){
    if($('#city').disabled||title.hidden)return false
    title.hidden=true
    g.audio.start()
    if(!g.save.started){g.save.started=true;g.persist()}
    run()
    return true
  }
  for(const item of plugins.launches){
    const b=document.createElement('button')
    b.dataset.launch=item.id
    b.textContent=item.label
    b.onclick=()=>{if(play())item.run()}
    $('#city').parentNode.insertBefore(b,$('#how'))
  }
  $('#city').onclick=play
  $('#back').onclick=$('#resume').onclick=resume
  $('#map').onclick=()=>pause()
  $('#action').onclick=()=>taps.add('KeyE')
  $('#view').onclick=()=>plugins.current?taps.add('KeyV'):g.changeView()
  $('#sound').onclick=()=>{
    g.audio.active=g.save.sound=!g.audio.active
    if(g.audio.active)g.audio.start()
    g.audio.apply?.()
    soundIcon?.()
    g.persist()
  }
  for(const b of document.querySelectorAll('#title [data-page]'))b.onclick=()=>panel.open(b.dataset.page)
  atlas.oncancel=e=>{e.preventDefault();resume()}

  proceed.onclick=resume
  intermission.oncancel=e=>{e.preventDefault();resume()}
  const shortcut=e=>!plugins.menuLocked&&panel.shortcut(e)
  document.addEventListener('keydown',e=>{
    if(intermission.open||e.metaKey||e.ctrlKey||e.altKey||$('#cities')?.open||$('#sources')?.open||e.isComposing)return
    if(e.target.closest('select')||panel.key(e))return
    const k=e.code
    if(!title.hidden){
      if(k==='Enter'&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();play()}
      return
    }
    if(atlas.open){
      if(e.target.closest('input,textarea,select'))return
      if(!e.repeat&&(shortcut(e)||k==='KeyM'||k==='KeyP')){
        e.preventDefault()
        if(atlas.open)resume()
      }
      return
    }
    if(!g.active||k==='Tab')return
    if((k==='Enter'||k==='Space')&&e.target.closest('button'))return
    e.preventDefault()
    if(e.repeat||shortcut(e))return
    if(k==='Escape'&&plugins.current?.escape?.())return
    if(k==='KeyM'||k==='Escape'||k==='KeyP'){pause();return}
    if(k==='KeyH'){hidden=!hidden;return}
    hold(k)
  })
  document.addEventListener('keyup',e=>release(e.code))
  window.addEventListener('blur',clear)
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||!g.active)return
    if(!plugins.menuLocked)return pause()
    suspend()
    intermission.showModal()
  })
  world.oncontextmenu=e=>e.preventDefault()
  world.ondblclick=()=>{
    if(g.active&&!g.touch&&!plugins.directPointer&&!document.pointerLockElement)
      world.requestPointerLock?.()?.catch(()=>{})
  }
  world.onpointerdown=e=>{
    if(!g.active)return
    world.focus({preventScroll:true})
    if(!document.pointerLockElement)world.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,button:e.button}
    if(!plugins.menuLocked&&g.hud.chartHit?.(e.clientX,e.clientY)){drag.chart=true;return}
    if(pointerSample(plugins,e,'down')){drag.captured=true;return}
    if(plugins.directPointer&&e.pointerType!=='touch')hold('Mouse'+e.button)
  }
  world.onpointermove=e=>{
    if(!g.active)return
    if(document.pointerLockElement===world){
      input.dx+=e.movementX;input.dy+=e.movementY
      return
    }
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.chart||pointerSample(plugins,e,'move',dx,dy)||drag.captured)return
    input.dx+=dx;input.dy+=dy
  }
  world.onpointerup=world.onpointercancel=e=>{
    release('Mouse'+e.button)
    if(e.pointerId!==drag?.id)return
    if(drag.chart){
      if(e.type==='pointerup'&&g.hud.chartHit?.(e.clientX,e.clientY))pause()
    }else pointerSample(plugins,e,e.type==='pointerup'?'up':'cancel')
    drag=null
  }
  world.onwheel=e=>{
    if(g.active&&plugins.current?.scroll?.(e.deltaY))e.preventDefault()
  }
  function analog(e){
    if(joystick!==e.pointerId)return
    const r=stick.getBoundingClientRect()
    const x=e.clientX-r.left-r.width*.5,z=e.clientY-r.top-r.height*.5
    const full=r.width*.33,n=Math.max(full,Math.hypot(x,z))
    input.mx=x/n;input.mz=-z/n
    stick.firstElementChild.style.transform='translate('+x*full/n+'px,'+z*full/n+'px)'
  }
  stick.onpointerdown=e=>{
    if(!g.active)return
    stick.setPointerCapture(e.pointerId)
    joystick=e.pointerId
    analog(e)
  }
  stick.onpointermove=analog
  stick.onlostpointercapture=stick.onpointercancel=e=>{
    if(joystick!==e.pointerId)return
    joystick=null;input.mx=input.mz=0
    stick.firstElementChild.style.transform=''
  }
  function press(code,method){
    if(!g.active)return
    if(code.startsWith('menu-')){if(!plugins.menuLocked)panel.open(code.slice(5));return}
    if(!shortcut({code}))method(code)
  }
  const layout=actionDeck(deck,{hold:k=>press(k,hold),release,tap:k=>press(k,key=>taps.add(key))})

  function draw(){
    if(!title.hidden||!g.active)return
    const active=plugins.current,prompt=g.near()?.text,place=g.location()
    const detail=active?.status?.()||plugins.ambientStatus()
    const extra=detail||g.pack.city.title
    const note=g.notice&&!extra.includes(g.notice)?g.notice:''
    const caption=(!active||active.ambient===true)&&plugins.ambientAnnouncement()
    const directions=!active&&g.routeRequested&&g.waypoint?
      routeLevelHint(g.p,g.waypoint)||routeInstruction(g.guidance.next)||routeSummary(g.guidance.path,g.waypoint):''
    announceLocation($('#play-status'),place,prompt,[extra,note,caption,directions!==note&&directions].filter(Boolean).join(' · '))
    g.hud.hidden=hud.hidden=hidden
    const custom=!!active?.draw
    if(!hidden){
      const {ctx:c,w,h}=g.hud
      c.clearRect(0,0,w,h)
      g.hud.touchChart=null
      const labels=labelSpace(w,h)
      if(!custom||active.navigation===true)g.hud.draw?.(g,place,detail,labels.reserve)
      if(!custom||active.ambient===true)plugins.ambientDraw(c,w,h,labels.claim)
      if(custom){
        c.save()
        try{active.draw(c,w,h)}finally{c.restore()}
      }
    }
    if(active?.steer===false&&joystick!=null){
      joystick=null;input.mx=input.mz=0
      stick.firstElementChild.style.transform=''
    }
    stick.hidden=active?.steer===false
    touch.hidden=!g.active||!g.touch||hidden||!!g.down
    if(g.touch){
      const name=active?.layout??''
      if(touch.dataset.layout!==name)touch.dataset.layout=name
      layout(touchLabels(plugins,{KeyE:plugins.hasInteraction&&msg('action.use'),ShiftLeft:msg('action.run'),Space:msg('action.jump')}))
    }
    walk.hidden=hidden||!!g.down||plugins.menuLocked
    walk.classList.toggle('in-activity',custom)
    walk.classList.toggle('engaged',!!active)
    walk.classList.toggle('dashboard',!!active?.firstPerson)
    text($('#location'),place)
    text($('#stamps'),extra)
    const view=$('#view')
    view.hidden=!!active&&!active.view
    view.setAttribute('aria-pressed',String(active?!!active.firstPerson:g.save.firstPerson))
    if(!soundIcon)text($('#sound'),g.audio.active?msg('action.soundOn'):msg('action.soundOff'))
    $('#sound').setAttribute('aria-pressed',String(g.audio.active))
    $('#action').hidden=!prompt||custom&&g.touch
    if(prompt)text($('#action'),(g.touch?'':'E　')+prompt)
    $('#notice').hidden=!note||g.hud.drawsNotice===true&&!custom
    if(note)text($('#notice'),note)
    text($('#keys'),active?.keys??(plugins.hasInteraction?msg('action.keys'):msg('action.explore')))
  }
  return {draw,clear,dispose(){closeAtlas();intermission.remove();panel.dispose()},play,pause,resume,open:panel.open,push:hold,stop:release}
}
