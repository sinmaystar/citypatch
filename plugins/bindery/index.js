import {MathUtils} from 'three'
import {bookView,drawTabs} from './view.js'

const {abs,cos,sin,sign}=Math
const {clamp}=MathUtils
const forward=['KeyD','ArrowRight','Space','Mouse0','KeyJ','PageDown']
const backward=['KeyA','ArrowLeft','Mouse2','PageUp']

export function create(ctx){
 const {t}=ctx
 const art=ctx.layers['book-art']
 const {origin:[x,y,z],heading,title,counter}=ctx.config
 const c=cos(heading),s=sin(heading)
 let reader=null,view=null
 function near(){
    if(reader)return reader.closing?undefined:{text:t('close'),fn:close}
    if(!ctx.available)return
    const p=ctx.player,dx=p.x-x,dz=p.z-z
    if(abs(p.y-y)>counter.heightTolerance)return
    const side=abs(c*dx+s*dz),depth=c*dz-s*dx
    if(side>counter.halfWidth||depth<counter.minDepth||depth>counter.maxDepth)return
    const page=side<counter.centerHalfWidth?0:1+counter.pageBreaks.filter(limit=>depth>=limit).length
    return {text:t('read',{title}),priority:depth>counter.greetingDepth?-1:undefined,
       fn:()=>ctx.focus.start(Math.min(page,art.pages.length-1))}
 }
 function rustle(level){
    ctx.sound.pulse('noise',1145,5810,.243,.063*level)
    ctx.sound.pulse('noise',4351,741,.194,.035*level,.154)
 }
 function enter(page){
    if(!art.pages[page])return false
    reader={page,rise:0,turn:0,direction:0,queued:0,closing:false,gesture:null,
       illustration:false,single:false,spread:0,scrolledAt:-Infinity}
    ctx.avatar.settle()
    rustle(.682)
 }
 function close(){
    if(reader&&!reader.closing){
       reader.closing=true;reader.queued=0
       rustle(.726)
    }
 }
 function flip(direction){
    if(!reader||reader.closing||!direction)return
    if(reader.direction){reader.queued=sign(direction);return}
    reader.direction=sign(direction)
    reader.turn=0
    rustle(1)
 }
 function update(dt,input){
    const pressed=k=>input.taps.has(k)
    if(pressed('KeyE')||pressed('Escape')||pressed('Backspace'))close()
    if(pressed('KeyI'))reader.illustration=!reader.illustration
    reader.spread=clamp(reader.spread+dt*(reader.illustration?3.48:-3.48),0,1)
    if(forward.some(pressed))flip(1)
    else if(backward.some(pressed))flip(-1)
    reader.rise=clamp(reader.rise+(reader.closing?-dt*4.8:dt*3.35),0,1)
    if(reader.direction){
       reader.turn+=dt*1.812
       if(reader.turn>=1){
          const pages=art.pages.length
          reader.page=(reader.page+reader.direction+pages)%pages
          const queued=reader.queued
          reader.direction=reader.turn=reader.queued=0
          if(queued)flip(queued)
       }
    }
    if(reader.closing&&reader.rise<=0)ctx.focus.end()
 }
 function pointer({phase,x,y,width,height,button}){
    if(!reader)return false
    if(phase==='down'){
       if(button===2)flip(-1)
       else reader.gesture={x,y,width,height}
    }
    if(phase==='cancel')reader.gesture=null
    if(phase==='up'&&reader.gesture){
       const {x:startX,y:startY,width:w,height:h}=reader.gesture
       reader.gesture=null
       const dx=x-startX,dy=y-startY
       if(abs(dx)>24&&abs(dx)>abs(dy)*.71)flip(dx<0?1:-1)
       else if(dy>43)close()
       else if(ctx.touch)return true
       else if(w/h<1.04&&y<h*.139&&abs(x-w*.5)<w*.261)reader.illustration=!reader.illustration
       else if(y>h*.833&&abs(x-w*.5)<w*.159)close()
       else flip(x<w*.5?-1:1)
    }
    return true
 }
 function exit(){
    reader=null
    view?.dispose()
    view=null
 }
 return {
    near,enter,update,exit,pointer,dispose:exit,
    scroll(delta){
       if(!reader)return false
       if(abs(delta)>6&&ctx.time-reader.scrolledAt>.41){
          flip(sign(delta))
          reader.scrolledAt=ctx.time
       }
       return true
    },
    escape(){close();return true},
    get directPointer(){return !!reader},
    get lockMenu(){return !!reader},
    steer:false,
    get buttons(){
       if(!reader||reader.closing)return {}
       return {KeyE:t('close'),ArrowLeft:t('prevTouch'),ArrowRight:t('nextTouch'),
          KeyI:reader.single?t(reader.illustration?'showTextTouch':'showArtTouch'):null}
    },
    status(){
       if(!reader)return
       const {heading,title,lines}=art.pages[reader.page]
       const count={page:reader.page+1,pages:art.pages.length}
       return [t('pagePosition',count),reader.illustration?t('plate'):'',heading,title,...lines].filter(Boolean).join(' ')
    },
    afterComposite(frame){
       if(!reader)return
       view??=bookView(art)
       view.render(frame,reader.page,reader.direction,reader.turn,reader.rise,reader.spread)
    },
    draw(canvas,w,h){
       if(!reader)return
       reader.single=w/h<1.04
       drawTabs(canvas,w,h,reader.page,art.pages.length,reader.rise,ctx.touch,reader.illustration)
    },
    get state(){
       return reader?{active:true,page:reader.page,progress:reader.rise,turning:reader.turn,
          illustration:reader.illustration}:{active:false}
    }
 }
}
