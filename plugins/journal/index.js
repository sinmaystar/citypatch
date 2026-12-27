import {readProgress} from './progress.js'
import {hint,journal} from './journal.js'

export function create(ctx){
  const {t}=ctx
  const {walks,label=ctx.city.title,postcard=ctx.city.name}=ctx.config
  const {state,review,flush,persist}=readProgress(ctx,walks)
  const byId=new Map(walks.map(walk=>[walk.id,walk]))
  const covers=new Map()
  let selection,pending,card,note,check=0,restore=!!state.trip

  function resolve(walk,stop){
    const point=stop.point??ctx.events.query('photography.destination',{id:stop.photo})
    if(point)return {...point,id:'journal-'+walk.id+'-'+stop.key,name:stop.name,
      tag:t('routeTag',{kind:stop.kind}),leg:stop.key,journal:walk.id,casual:true}
  }
  function cancel(){
    if(state.trip&&ctx.navigation.waypoint?.journal===state.trip.id)ctx.navigation.clear()
    pending=note=undefined
    restore=false
    if(!state.trip)return
    delete state.trip
    persist()
  }
  function select(page,row,kind){
    const {walk,next,sealed}=page
    const point=resolve(walk,row.stop)
    if(!point||!row.available||ctx.player.down)return false
    if(kind==='visit'&&!ctx.navigation.visit(point))return false
    selection={walk:walk.id}
    if(sealed)cancel()
    else if(next){
      state.trip={id:walk.id,focus:(row.done?next:row).stop.key}
      persist()
    }
    pending=undefined
    restore=false
    check=0
    if(kind==='guide'){
      ctx.navigation.cancelPlan()
      ctx.navigation.mark(point)
    }
    ctx.notify(t('chosen',{name:point.name,hint:hint(row.stop,ctx.touch,t)}))
    return true
  }
  function labelFor(row){
    const {stop,done}=row
    const {type,mode,metres}=stop.progress
    if(type==='distance'&&!done)return t('distance',{current:Math.floor(state.distances[mode]??0),target:metres})
    return stop.kind
  }
  function idle(){
    const walk=byId.get(state.trip?.id)
    if(!walk){note=undefined;return}
    if(ctx.time<check)return
    check=ctx.time+.238
    const {sealed,next,count}=review(walk)
    if(sealed){
      const earned=new Set(state.postmarks[walk.id]??[])
      for(const stop of walk.stops)earned.add(stop.key)
      state.postmarks[walk.id]=[...earned]
      cancel()
      card={walk,until:ctx.time+7}
      ctx.notify(t('sealed',{walk:walk.name}))
      return
    }
    if(!next){note=undefined;return}
    const {stop}=next
    const point=resolve(walk,stop)
    if(stop.key!==state.trip.focus){
      pending??=state.trip.focus
      state.trip.focus=stop.key
      persist()
    }
    if(point&&ctx.available&&(pending||restore)){
      const waypoint=ctx.navigation.waypoint
      const stillFollowing=waypoint?.journal===walk.id&&waypoint.leg===pending
      if(stillFollowing||!waypoint&&!ctx.navigation.plan){
        if(Math.hypot(point.x-ctx.player.x,point.z-ctx.player.z)>19)ctx.navigation.mark(point)
        else if(stillFollowing)ctx.navigation.clear()
      }
      if(pending)ctx.notify(t('nextStop',{walk:walk.name,current:count,total:walk.stops.length,kind:stop.kind,name:point.name}))
      pending=undefined
      restore=false
    }
    const params={current:count,total:walk.stops.length,kind:stop.kind}
    note=stop.progress.type==='distance'
      ?t('distanceProgress',{...params,metres:Math.floor(state.distances[stop.progress.mode]??0),target:stop.progress.metres})
      :t('stopProgress',{...params,name:stop.name})
  }
  function drawCard(c,w,h){
    if(!card||ctx.time>=card.until||!ctx.available)return
    const {walk}=card
    const text=t(ctx.touch?'sealedCardTouch':'sealedCardKeyboard',{walk:walk.name})
    c.save()
    c.font='700 14px system-ui'
    c.textBaseline='middle'
    c.textAlign='center'
    const width=Math.min(w-16,c.measureText(text).width+32)
    const y=w<745?Math.min(140,h*.25):79
    c.fillStyle='#061c31ed'
    c.beginPath();c.roundRect((w-width)/2,y-14,width,28,7);c.fill()
    c.fillStyle=walk.ink;c.fillText(text,w/2,y,width-24)
    c.restore()
  }
  function menu(parent,scope){
    const shared=new Map()
    const pages=walks.map(walk=>review(walk,shared))
    const selected=pages.find(page=>page.walk.id===selection?.walk)??pages.find(page=>page.active)??pages.find(page=>!page.sealed)??pages[0]
    return journal(parent,scope,{
      pages,selected,label,postcard,t,touch:ctx.touch,disabled:ctx.player.down,
      resolve,labelFor,select,lastStop:selection?.walk===selected.walk.id?selection.stop:undefined,
      remember:(walk,stop)=>{selection={walk,stop}},
      cancel(page){
        cancel()
        page.active=false
      },
      covers,urls:ctx.assets.covers,
      thumbnails:()=>ctx.events.query('photography.record')?.landmarks??{}
    })
  }
  function link(parent,{open},guide){
    const section=parent.ownerDocument.createElement('section')
    section.className=guide?'cityGuide jrLink':'jrLink'
    if(guide){
      const heading=parent.ownerDocument.createElement('h3')
      heading.textContent=t('title')
      const text=parent.ownerDocument.createElement('p')
      text.textContent=t('guideIntro')
      section.append(heading,text)
    }
    const button=parent.ownerDocument.createElement('button')
    button.type='button'
    button.dataset.journalOpen=''
    button.textContent=t('journalLink')
    button.onclick=()=>open('journal')
    section.append(button)
    if(guide)parent.append(section)
    else parent.prepend(section)
  }
  return {
    idle,flush,reset:flush,dispose:flush,
    menus:()=>[{
      id:'journal',label:t('tab'),order:10,shortcut:{code:'KeyM',shift:true},
      atlasLabel:byId.get(state.trip?.id)?.name??t('journalLink'),mount:menu
    }],
    collection:(parent,scope)=>link(parent,scope,false),
    guide:(parent,scope)=>link(parent,scope,true),
    ambientStatus:()=>note,
    ambientDraw:drawCard,
    record:()=>structuredClone(state)
  }
}
