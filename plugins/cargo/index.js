import {marks,operate,scores,select,start,undo} from './yard.js'
import {install} from './cabinet.js'
import {drawYard,hitBay} from './panel.js'

export function create(ctx){
  const {t,config:{shift},save,sound}=ctx
  const cabinets=install(ctx)
  let best=scores(shift,save.read()),yard,failed,frame,pressed,travel
  cabinets.display(best)

  function open(index){
    yard=start(shift,index)
    failed=false
    pressed=null
    travel=null
  }
  function commit(){
    const next=best.slice()
    const {index,history}=yard
    next[index]=Math.min(next[index]||Infinity,history.length)
    failed=!save.write({shift,best:next})
    if(failed)return
    best=next
    cabinets.display(best)
    sound.pulse('sine',660,660,.32,.04)
  }
  function act(){
    if(failed)return commit()
    if(yard.won)return open((yard.index+1)%best.length)
    const event=operate(yard)
    if(event==='lift'||event==='drop'){
      const height=yard.bays[yard.selected].length
      travel={up:event==='lift',level:event==='lift'?height:height-1,elapsed:0}
      sound.pulse('noise',event==='lift'?500:1700,event==='lift'?2400:180,.14,.04)
    }else{
      travel=null
      sound.pulse('sine',220,140,.1,.024)
    }
    if(yard.won)commit()
  }
  function update(dt,{taps}){
    if(travel){
      travel.elapsed+=dt
      if(travel.elapsed>=.2)travel=null
    }
    if(taps.has('KeyJ')||taps.has('Space'))return act()
    if(failed)return
    if(taps.has('KeyR'))return open(yard.index)
    if(yard.won)return
    if(taps.has('KeyK')){
      travel=null
      return undo(yard)
    }
    const left=taps.has('KeyA')||taps.has('ArrowLeft')
    if(left||taps.has('KeyD')||taps.has('ArrowRight')){
      travel=null
      select(yard,(yard.selected+(left?3:1))%4)
    }
  }
  function pointer(event){
    if(event.phase==='cancel')pressed=null
    if(!frame||yard.won||event.button!==0)return true
    if(event.phase==='down')pressed=hitBay(frame,event)
    if(event.phase==='up'){
      const bay=hitBay(frame,event)
      if(bay!==null&&bay===pressed){
        select(yard,bay)
        act()
      }
      pressed=null
    }
    return true
  }

  const log=()=>t('log',{scores:best.map(n=>n?t.number(n):'—').join(' / ')})
  function instruction(last){
    if(failed)return t('failed')
    if(yard.won){
      if(last)return t('complete')
      return t(yard.par===yard.history.length?'perfect':'clear')
    }
    if(yard.feedbackKey)return t(yard.feedbackKey)
    return yard.load?t('carrying',{mark:t(yard.load.mark)}):t('goal')
  }
  function labels(){
    const last=yard.index===best.length-1
    const action=t(failed?'retry':yard.won?last?'replay':'advance':yard.load?'drop':'lift')
    const controls=ctx.touch?(yard.won?action:t('touch')):
      failed?t('retryKeys'):yard.won?t('after',{action}):t('keyboard')
    return {
      title:t('title'),action,message:instruction(last),controls,buffer:t('buffer'),
      round:t('round',{shift:t(shift),number:yard.index+1,total:best.length}),
      moves:t('moves',{count:yard.history.length}),par:t('par',{value:yard.par}),log:log()
    }
  }
  function status(){
    if(!yard)return
    const {title,round,message,moves,par,log,controls}=labels()
    const bays=yard.bays.map((stack,i)=>t('bay',{
      bay:i+1,target:i<3?t(marks[i]):t('buffer'),
      stack:stack.length?t.list(stack.map(mark=>t(mark))):t('vacant')
    }))
    const load=yard.load&&yard.feedbackKey?t('carrying',{mark:t(yard.load.mark)}):null
    return [title,round,message,load,moves,par,log,t('selected',{bay:yard.selected+1}),...bays,controls].filter(Boolean).join(' · ')
  }
  return {
    look:false,steer:false,lockMenu:true,directPointer:true,backdrop:'still',
    enter(){open(Math.max(0,best.indexOf(0)))},
    exit(){yard=frame=pressed=travel=null},
    escape(){return ctx.focus.end()},
    dispose(){cabinets.dispose()},
    pointer,update,status,
    summary(){if(best.some(Boolean))return t('title')+' · '+log()},
    get buttons(){
      if(!yard)return {}
      return {
        KeyE:t('exit'),KeyJ:labels().action,
        KeyD:!yard.won&&t('right'),KeyA:!yard.won&&t('left'),
        KeyR:!failed&&t('reset'),KeyK:!yard.won&&t('undo')
      }
    },
    draw(c,w,h){
      frame=drawYard(c,w,h,ctx.touch,shift,yard,labels(),failed,
        ctx.reducedMotion?null:travel,ctx.reducedMotion?0:ctx.time)
    }
  }
}
