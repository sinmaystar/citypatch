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
