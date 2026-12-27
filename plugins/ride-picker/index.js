const styles=`
dialog.plugin-panel[open]#dispatch{display:grid;place-items:center}
#dispatch .summon{background:#101f29f7;color:#f2f7fb;max-height:92dvh;overflow:auto;padding:clamp(14px,3vw,32px);width:min(94vw,850px);border-radius:18px;box-shadow:0 24px 80px #03162480;border:1px solid #b7cfde29}
#dispatch .summon header{display:flex;gap:16px;align-items:center;justify-content:space-between;margin:0 0 20px}
#dispatch .summon h2{font-size:clamp(18px,3vw,25px);letter-spacing:.02em;flex:1;margin:0}
#dispatch .summon header button{color:#ffce3e;min-height:36px;padding:0 10px;font-weight:600}
#dispatch .summon header button:last-child{font:27px/1 system-ui;color:white}
#dispatch .summon>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
#dispatch .summon button[data-summon]{color:inherit;display:flex;flex-direction:column;align-items:flex-start;border:1px solid #c8dae42d;background:#3f516042;padding:12px 15px 16px;border-radius:12px;text-align:left;gap:11px}
#dispatch .summon button:hover,#dispatch .summon button:focus-visible{background:#4e65726e;border-color:#ffce3e}
#dispatch .summon span{display:grid;gap:3px}
#dispatch .summon img{width:100%;height:clamp(45px,14vh,110px);object-fit:contain}
#dispatch .summon small{color:#a7bdca;font-size:12px}
@media(max-width:650px) and (min-height:491px), (max-width:479px){
 #dispatch .summon>div{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-height:490px),(max-width:650px) and (max-height:740px){
 #dispatch .summon{padding:10px clamp(11px,2.5vw,16px);touch-action:pan-y}
 #dispatch .summon header{margin-bottom:6px;gap:8px}
 #dispatch .summon>div{gap:8px}
 #dispatch .summon button[data-summon]{gap:5px;padding:6px 10px 9px;font-size:14px}
 #dispatch .summon img{height:clamp(40px,11dvh,80px)}
}
`

function button(label,fn){
  const node=document.createElement('button')
  node.type='button'
  node.textContent=label
  node.onclick=fn
  return node
}

function panel(el,items,{open,close},msg){
  const sheet=document.createElement('section')
  sheet.className='summon'
  sheet.innerHTML='<header><h2></h2></header><div></div>'
  sheet.querySelector('h2').textContent=msg('title')
  const header=sheet.querySelector('header'),grid=sheet.querySelector('div')
  for(const row of items){
    const {code,label,detail,image,menu,menuLabel}=row
    const b=button('',event=>{
      close(event)
      row.run()
    })
    b.dataset.summon=code
    b.setAttribute('aria-label',msg('request',{vehicle:label})+(detail?' · '+detail:''))
    b.innerHTML='<img alt="" draggable="false"><span><strong></strong><small></small></span>'
    b.querySelector('strong').textContent=label
    b.querySelector('small').textContent=detail??''
    if(image)b.firstElementChild.src=image
    else b.firstElementChild.remove()
    grid.append(b)
    if(menu&&!header.querySelector('[data-menu="'+menu+'"]')){
      const entry=button(menuLabel??label,()=>open(menu))
      entry.dataset.menu=menu
      header.append(entry)
    }
  }
  const back=button('×',close)
  back.setAttribute('aria-label',msg('close'))
  header.append(back)
  el.append(sheet)
  grid.querySelector('button')?.focus()
}

export function create({t}){
  return {
    styles,
    menus({choices}){
      const cards=choices('vehicle-delivery')
      if(!cards.length)return []
      return [{
        id:'dispatch',touchGroup:'vehicle-delivery',order:400,label:t('title'),touch:t('button'),
        mount:(el,scope)=>panel(el,cards,scope,t)
      }]
    }
  }
}
