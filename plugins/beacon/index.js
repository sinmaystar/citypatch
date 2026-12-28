import {start,count,trace,records} from './rules.js'
import {drawChart} from './chart.js'
import {install} from './lantern.js'

export function create(ctx){
  const {t,save,sound}=ctx
  let best=records(save.read()),round=null,ray,failed=false,frame,pressed
  const lamps=install(ctx)
  function light(){
    lamps.set(best.filter(Boolean).length)
  }
  light()
  function open(index){
    round=start(index,ctx.config.reflect)
    pressed=null
    ray=trace(round)
    failed=false
  }
  function commit(){
    const next=best.slice()
    const {turns,index}=round
    next[index]=Math.min(next[index]||turns,turns)
    failed=!save.write({best:next})
    if(failed)return
    best=next
    light()
    sound.pulse('sine',493,491,.35,.055)
    sound.pulse('sine',988,982,.5,.019)
  }
  function act(){
    if(failed)return commit()
    if(ray.won)return open((round.index+1)%count)
    round.mirrors[round.selected].slope*=-1
    round.turns++
    ray=trace(round)
    sound.pulse('noise',3700,680,.056,.045)
    if(ray.won)commit()
  }
  function update(dt,{taps}){
    if(taps.has('KeyJ')||taps.has('Space'))return act()
    if(failed)return
    if(taps.has('KeyR'))return open(round.index)
    if(ray.won)return
    const prev=taps.has('KeyA')||taps.has('ArrowLeft')
    if(prev||taps.has('KeyD')||taps.has('ArrowRight')){
      const size=round.mirrors.length
      round.selected=(round.selected+size+(prev?-1:1))%size
      sound.pulse('noise',1900,300,.046,.025)
    }
  }
  function pointer({phase,x,y,width,height,button}){
    if(phase==='cancel')pressed=null
    if((phase==='down'||phase==='up')&&button===0&&frame&&!ray.won){
      const a=(x*frame.w/width-frame.x)/frame.unit
      const b=(y*frame.h/height-frame.y)/frame.unit
      const hit=round.mirrors.findIndex(m=>Math.hypot(m.x-a,m.y-b)<.47)
      if(phase==='down'){pressed=hit;return true}
      const same=hit===pressed
      pressed=null
      if(same&&hit>=0){
        round.selected=hit
        act()
      }
    }
    return true
  }
  const log=()=>t('log',{scores:best.map(n=>n?t.number(n):'—').join(' / ')})
  function labels(){
    const last=round.index===count-1
    const title=t('title')
    const action=t(failed?'retry':!ray.won?'turn':last?'replay':'advance')
    const message=failed?t('unsaved'):ray.won?t(last?'complete':'clear'):t(ray.arrived?'unlit':'goal')
    const tip=ctx.touch?(ray.won?action:t('touch')):failed?t('retryKeys'):
      ray.won?t('finishedKeys',{action}):t('keyboard')
    const chart=t('chart',{index:round.index+1,total:count})
    const turns=t('turns',{count:round.turns})
    const progress=t('progress',{lit:ray.lit.size,total:round.buoys.length})
    return {title,action,message,tip,chart,turns,progress,log:log()}
  }
  function status(){
    if(!round)return
    const {title,message,tip,chart,turns,progress,log}=labels()
    const {x,y,slope}=round.mirrors[round.selected]
    const mirror=t('mirror',{index:round.selected+1,total:round.mirrors.length,x:x+1,y:y+1,slope:t(slope>0?'down':'up')})
    const ship=t('ship',{source:round.source+1,goal:round.goal+1})
    const buoys=round.buoys.map(({x,y},i)=>t(ray.lit.has(i)?'litBuoy':'darkBuoy',{x:x+1,y:y+1}))
    return [title,chart,message,progress,turns,log,...(ray.won?[]:[ship,mirror,...buoys]),tip].filter(Boolean).join(' · ')
  }
  return {
    look:false,steer:false,lockMenu:true,directPointer:true,backdrop:'still',
    enter(){open(Math.max(0,best.indexOf(0)))},
    exit(){round=null;frame=null},
    escape(){return ctx.focus.end()},
    dispose(){lamps.dispose()},
    update,pointer,status,
    get buttons(){
      if(!round)return {}
      return {KeyE:t('exit'),KeyJ:labels().action,KeyA:!ray.won&&t('previous'),
        KeyD:!ray.won&&t('next'),KeyR:!failed&&t('reset')}
    },
    draw(c,w,h){
      frame=drawChart(c,w,h,round,ray,labels(),ctx.touch,ctx.reducedMotion?0:ctx.time,failed)
    }
  }
}
