import {t as msg} from '../engine/messages.js'
export function panel(title,mount){
  return (node,scope)=>{
    node.classList.add('reference')
    node.innerHTML='<article><header><h2></h2><button>×</button></header><section class="reference-body"></section></article>'
    node.querySelector('h2').textContent=title
    node.querySelector('button').setAttribute('aria-label',msg('guide.close'))
    node.querySelector('button').onclick=scope.close
    const content=node.querySelector('.reference-body')
    mount(content,scope)
  }
}

export function referenceMenus(g){
  const {plugins}=g
  const entries=[{
    id:'guide',label:msg('guide.title'),shortcut:{code:'F1'},order:300,
    mount:panel(msg('guide.title'),(content,scope)=>{
      const intro=document.createElement('section')
      intro.innerHTML='<h3></h3><p></p>'
      intro.querySelector('h3').textContent=msg('guide.intro')
      intro.querySelector('p').textContent=plugins.hasInteraction?
        (g.touch?msg('guide.touch'):msg('guide.keys')):
        (g.touch?msg('guide.exploreTouch'):msg('guide.exploreKeys'))
      for(const item of plugins.menus){
        const row=document.createElement('p')
        const key=item.shortcut
        const binding=key?.code.replace(/^(Key|Digit)/,'')
        row.textContent=binding&&!g.touch?msg(key.shift?'guide.shiftShortcut':'guide.shortcut',{label:item.label,key:binding}):item.label
        intro.append(row)
      }
      const actions=plugins.actions().filter(item=>item.label&&!item.code.startsWith('Mouse'))
      if(actions.length){
        const row=document.createElement('p')
        row.textContent=actions.map(({label,code})=>g.touch?label:code.replace(/^(Key|Digit)/,'')+' '+label).join('　')
        intro.append(row)
      }
      content.append(intro)
      plugins.guide(content,scope)
    })
  }]
  if(plugins.hasCollection)entries.push({
    id:'book',label:msg('guide.album'),shortcut:{code:'KeyI'},order:70,
    mount:panel(msg('guide.collection'),(content,scope)=>{
      plugins.collection(content,scope)
      if(!content.hasChildNodes()){
        const empty=document.createElement('p')
        empty.className='empty-collection'
        empty.textContent=msg('guide.empty')
        content.append(empty)
      }
    })
  })
  return entries
}
