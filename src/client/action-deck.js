import {t as msg} from '../engine/messages.js'
// Reuse buttons while a gesture is held. Release pointer capture and its
// keyboard equivalent as soon as an action leaves the current layout.
export function actionDeck(element,{hold,release,tap}){
  const buttons=new Map()
  function create(code){
    const button=document.createElement('button')
    button.type='button'
    button.dataset.bind=code
    buttons.set(code,button)
    element.append(button)
    // Opening a dialog on pointerdown retargets the trailing click to a
    // newly exposed choice. Let the native click finish the gesture first.
    if(code.startsWith('menu-')){
      button.onclick=()=>tap(code)
      return button
    }
    // The action can replace the layout before touchend. Suppress the
    // browser's follow-up click on whatever has moved under the finger.
    button.addEventListener('touchstart',event=>event.preventDefault(),{passive:false})
    button.onpointerdown=e=>{
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      button.classList.add('held')
      hold(code)
    }
    const up=()=>{
      if(!button.classList.contains('held'))return
      button.classList.remove('held')
      release(code)
    }
    button.onlostpointercapture=button.onpointerup=button.onpointercancel=up
    button.onclick=e=>{if(!e.detail)tap(code)}
    return button
  }
  return labels=>{
    for(const [key,button] of buttons){
      if(labels[key])continue
      button.onpointercancel?.()
      button.remove()
      buttons.delete(key)
    }
    let order=0
    for(const [code,label] of Object.entries(labels)){
      if(!label)continue
      const button=buttons.get(code)??create(code)
      // Retained elements can come from a different layout. Reparenting
      // them here would cancel a second finger's pointer capture.
      const slot=String(++order)
      if(button.style.order!==slot)button.style.order=slot
      if(button.textContent!==label)button.textContent=label
    }
  }
}

export function touchLabels(plugins,base){
  const active=plugins.current
  const layout={...active?.buttons??(active?{KeyE:msg('action.exit')}:base)}
  const menus=plugins.menus
  const grouped=new Set(menus.filter(menu=>menu.touch&&menu.touchGroup).map(menu=>menu.touchGroup))
  for(const {code,label,touch,group} of plugins.actions()){
    if(touch===false||layout[code]||grouped.has(group))continue
    if(touch)layout[code]=touch===true?label:touch
    else if(!active&&label&&!/^(?:Digit|Mouse)/.test(code))layout[code]=label
  }
  if(!active)Object.assign(layout,plugins.movementButtons)
  for(const {id,touch} of menus)if(touch)layout['menu-'+id]=touch
  return layout
}

export function pointerSample(plugins,event,phase,dx=0,dy=0){
  return plugins.current?.pointer?.({phase,dx,dy,button:event.button,buttons:event.buttons,
    x:event.clientX,y:event.clientY,width:innerWidth,height:innerHeight})===true
}

const mouseButtons=[['Mouse0',1],['Mouse2',2],['Mouse1',4],['Mouse3',8],['Mouse4',16]]
const mouseMask={0:1,2:2,1:4,3:8,4:16}

export function worldPointer(world,{
  win=window,doc=document,active,directPointer,menuLocked,chartHit,sample,pause,input,hold,release,signal
}){
  const held=new Set()
  let drag=null
  const holdMouse=key=>{held.add(key);hold(key)}
  const dropMouse=key=>{if(held.delete(key))release(key)}
  function syncButtons(mask=0){
    for(const [key,bit] of mouseButtons){
      if(!(mask&bit)&&held.has(key))dropMouse(key)
    }
  }
  function cancelDrag(event){
    const current=drag
    drag=null
    if(current&&!current.chart){
      sample(event??{button:-1,buttons:0,clientX:0,clientY:0},'cancel')
    }
  }
  function clear(event){
    syncButtons(0)
    cancelDrag(event)
  }
  function finish(event,cancel=false){
    if(event.pointerType!=='touch'){
      if(cancel)syncButtons(0)
      else{
        dropMouse('Mouse'+event.button)
        if(typeof event.buttons==='number')syncButtons(event.buttons)
      }
    }
    if(event.pointerId!==drag?.id)return
    const current=drag
    drag=null
    if(current.chart){
      if(!cancel&&event.target===world&&event.type==='pointerup'&&chartHit?.(event.clientX,event.clientY))pause()
    }else sample(event,cancel?'cancel':'up')
  }
  world.onpointerdown=e=>{
    if(!active())return
    world.focus?.({preventScroll:true})
    if(!doc.pointerLockElement){
      try{world.setPointerCapture?.(e.pointerId)}catch{}
    }
    const buttons=typeof e.buttons==='number'?e.buttons:0
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,button:e.button,buttons}
    if(!menuLocked()&&chartHit?.(e.clientX,e.clientY)){drag.chart=true;return}
    if(sample(e,'down')){drag.captured=true;return}
    if(directPointer()&&e.pointerType!=='touch'){
      syncButtons(buttons&~(mouseMask[e.button]??0))
      holdMouse('Mouse'+e.button)
    }
  }
  world.onpointermove=e=>{
    if(!active())return
    if(e.pointerType!=='touch'&&typeof e.buttons==='number'){
      syncButtons(e.buttons)
      if(drag?.id===e.pointerId){
        const previous=drag.buttons
        drag.buttons=e.buttons
        if(e.buttons===0)cancelDrag(e)
        else if(directPointer()&&!drag.chart&&!drag.captured){
          for(const [key,bit] of mouseButtons){
            if((e.buttons&bit)&&!(previous&bit))holdMouse(key)
          }
        }
      }
    }
    if(doc.pointerLockElement===world){
      if(e.pointerType!=='touch'&&drag&&!drag.chart&&sample(e,'move',e.movementX,e.movementY))return
      input.dx+=e.movementX;input.dy+=e.movementY
      return
    }
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.chart||sample(e,'move',dx,dy)||drag.captured)return
    input.dx+=dx;input.dy+=dy
  }
  world.onpointerup=e=>finish(e,false)
  world.onpointercancel=e=>finish(e,true)
  world.onlostpointercapture=e=>finish(e,true)
  win.addEventListener('pointermove',e=>{
    if(e.target===world||e.pointerType==='touch'||typeof e.buttons!=='number')return
    if(held.size)syncButtons(e.buttons)
    if(drag&&drag.id===e.pointerId&&e.buttons===0)cancelDrag(e)
  },{signal})
  win.addEventListener('pointerup',e=>{if(e.target!==world)finish(e,false)},{signal})
  win.addEventListener('pointercancel',e=>{if(e.target!==world)finish(e,true)},{signal})
  doc.addEventListener('pointerlockchange',()=>clear(),{signal})
  return {clear}
}
