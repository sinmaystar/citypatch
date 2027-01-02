function add(parent,tag,text,className){
 const node=document.createElement(tag)
 if(text)node.textContent=text
 if(className)node.className=className
 parent.append(node)
 return node
}

function cards(parent){
 return add(parent,'div',null,'album waterPrints cityPrints')
}

function entry(ctx,grid,section,row,record,{close}){
 const {t}=ctx
 const {id,name,detail,start}=row,pic=record[id]
 const cell=add(grid,'div',null,'printCell')
 const time=pic?.time
 const description=time?t('stamp',{time:time.clock,weather:t('weather.'+time.conditions)}):detail
 ctx.media.mount(cell,section+'-'+id,pic?t('photoPoints',{name,score:pic.score}):name,pic,description)
 const actions=add(cell,'div')
 function button(key,action){
   const button=add(actions,'button',t(key))
   button.type='button'
   button.dataset.print=id
   button.dataset.printAction=key
   button.title=t('photoPlace',{name,detail})
   button.onclick=action
 }
 button('navigate',()=>{
   ctx.navigation.cancelPlan()
   ctx.navigation.mark(start)
   ctx.notify(t('marked',{name}))
   close()
 })
 button('visit',event=>ctx.navigation.visit(start,event.currentTarget,()=>{
   ctx.notify(detail)
   close()
 }))
}

export function gallery(ctx,parent,scope,subjects,pairs,progress,prints){
 const {t}=ctx
 const page=document.createElement('section')
 page.className='prints cityBook'
 parent.prepend(page)
 const header=add(page,'div',null,'row')
 add(header,'h2',ctx.config.title??t('album'))
 if(subjects.length)add(header,'span',t('landmarkProgress',{count:subjects.length,collected:subjects.filter(p=>progress.landmarks[p.id]).length}))
 add(page,'p',t(ctx.touch?'galleryTouch':'galleryKeyboard'))
 if(subjects.length)add(page,'p',t('galleryReward'))
 add(page,'p',t('download'))
 if(subjects.length){
   const grid=cards(page)
   for(const item of subjects)entry(ctx,grid,'landmark',item,progress.landmarks,scope)
 }
 if(pairs.length){
   add(page,'h3',t('portraitProgress',{count:pairs.filter(s=>progress.portraits[s.id]).length,total:pairs.length}))
   add(page,'p',t(ctx.touch?'portraitGalleryTouch':'portraitGalleryKeyboard'))
   const grid=cards(page)
   for(const item of pairs)entry(ctx,grid,'portrait',item,progress.portraits,scope)
 }
 const wildlife=ctx.events.query('wildlife.subjects')??[]
 add(page,'h3',t(wildlife.length?'sceneryAndWildlife':'scenery'))
 const grid=cards(page)
 ctx.media.mount(grid,'free',t('latestScenery'),prints.free)
 for(const {id,name} of wildlife)ctx.media.mount(grid,'wildlife-'+id,name,prints[id])
}
