function button(label,fn){
  const node=document.createElement('button')
  node.type='button'
  node.textContent=label
  node.onclick=fn
  return node
}

export function menuHost(plugins,{pause,resume,atlas,redraw,system=[]}){
  let active
  function menus(){
    const entries=[...plugins.menus,...system]
    const seen=new Set(['atlas'])
    for(const {id,label,mount} of entries){
      if(!/^[a-z][a-z\d-]*$/.test(id)||seen.has(id)||!label||typeof mount!=='function')throw Error('Invalid or duplicate menu '+id)
      seen.add(id)
    }
    return entries.sort((a,b)=>(a.order??0)-(b.order??0))
  }
  function dispose(){
    if(!active)return
    const {node,handle,frame}=active
    if(frame)cancelAnimationFrame(frame)
    active=null
    try{handle?.dispose?.()}finally{node.remove()}
  }
  function close(event){
    if(!active)return
    event?.preventDefault?.()
    dispose()
    resume()
  }
  function open(id,study){
    if(id==='atlas'){
      dispose()
      atlas(study)
      return true
    }
    const item=menus().find(row=>row.id===id)
    if(!item)return false
    if(!active)pause()
    dispose()
    const node=document.createElement('dialog')
    node.className='plugin-panel'
    node.id=id
    node.setAttribute('aria-label',item.label)
    node.addEventListener('cancel',event=>{event.preventDefault();close()})
    document.body.append(node)
    active={node,item}
    try{
      node.showModal()
      const e=active
      const scope={open,close,requestFrame(){
        if(!redraw||e!==active||e.frame)return
        e.frame=requestAnimationFrame(()=>{e.frame=0;if(active===e)redraw()})
      }}
      e.handle=item.mount(node,scope)
      return true
    }catch(error){
      close()
      throw error
    }
  }
  function key(event){
    if(!active)return false
    const {item,handle}=active
    handle?.key?.(event)
    if(event.defaultPrevented||event.repeat)return true
    if(event.code==='Escape'||(matches(item?.shortcut,event)&&!event.target.closest?.('input,textarea,select')))close(event)
    return true
  }
  const matches=(s,e)=>s&&s.code===e.code&&!!s.shift===!!e.shiftKey
  function shortcut(event){
    const entry=menus().find(row=>matches(row.shortcut,event))
    if(entry)return open(entry.id)
    return false
  }
  function populate(nav){
    nav.querySelectorAll('[data-menu]').forEach(el=>el.remove())
    for(const {label,id} of menus()){
      const b=button(label,()=>open(id))
      b.dataset.menu=id
      nav.append(b)
    }
  }
  return {populate,open,shortcut,key,dispose,close,get active(){return !!active}}
}
