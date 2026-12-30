import {callAt,rates} from './ride.js'

const {max,min,round}=Math
const key={KeyC:'C',KeyQ:'Q',KeyR:'R',KeyG:'G',KeyE:'E',KeyF:'F',Mouse0:'J'}
const tone='#eab764',paper='#f7fbfb',fog='#aec7ce'
function box(c,x,y,w,h,r,colour){
  c.fillStyle=colour
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fill()
}

export function panel(t,names){
  const name=call=>names.get(call.code)
  function leaving(r){
    const stop=callAt(r)
    if(stop&&r.second<stop.depart-1.8||!r.next)return t('leave')
    return t('skipOff',{name:name(r.calls[r.selected])})
  }
  function destination(r){return t('to',{name:name(r.calls.at(-1))})}
  function gate(r){return t('gate',{name:r.gate.toUpperCase()})}
  function status(r){
    if(r.flash>0)return t('saved')
    if(r.phase==='platform')return [t(r.queued?'queued':'waiting'),destination(r),gate(r)].join(' · ')
    if(r.phase!=='riding')return t(r.phase)
    const here=callAt(r)||!r.next
    const phase=t(here?'stopped':'moving',{name:name(here?r.current:r.next)})
    if(!r.next)return phase
    return phase+' · '+t('selected',{name:name(r.calls[r.selected])})+
      (here?'':' · '+round(r.pose.speed*3.6)+' km/h')
  }
  function buttons(r){
    if(!r)return {}
    if(r.phase==='platform'){
      const actions={}
      if(!r.queued){
        actions.Space=t('board')
        if(r.i>0)actions.KeyQ=t('reverse')
        if(r.current.view)actions.KeyF=t(r.lens?'back':'lens')
        actions.KeyR=t('change')
      }
      return {...actions,Mouse0:t('snap'),KeyC:t('hud'),KeyE:t('street')}
    }
    if(r.phase!=='riding'||r.jump||!r.next||r.leave)return {}
    return {
      Space:t(r.seated?'stand':'sit'),KeyQ:t('speed'),KeyF:t('view'),Mouse0:t('snap'),
      ...(r.i+2<r.calls.length?{KeyG:t('target')}:{}),
      KeyR:t('skip'),KeyC:t('hud'),KeyE:t('exit')
    }
  }
  function draw(r,c,w,h,touch){
    if(!r)return
    if(r.fade>0){
      c.fillStyle='rgba(9,18,25,'+r.fade+')'
      c.fillRect(0,0,w,h)
    }
    const small=w<560
    function text(str,x,y,size,colour,width,weight=550,align='left'){
      c.font=weight+' '+size+'px "Avenir Next","PingFang SC",sans-serif'
      c.textAlign=align
      c.textBaseline='middle'
      c.fillStyle=colour
      c.fillText(str,x,y,width)
    }
    if(r.flash>0){
      const mid=h*.28
      box(c,w*.5-118,mid-18,236,36,9,'rgba(15,29,37,.88)')
      text(t('saved'),w*.5,mid,14,paper,217,600,'center')
    }
    if(r.hidden)return
    const width=min(w-32,small?291:361)
    const x=small?(w-width)*.5:22,y=small?12:21
    const platform=r.phase==='platform'
    const here=platform||callAt(r)||!r.next
    const q=here?r.current:r.next
    const speed=round((r.pose?.speed||0)*3.6)
    const caption=platform?destination(r):r.phase==='riding'&&r.next?
      t('selected',{name:name(r.calls[r.selected])}):t(r.phase==='riding'?'leave':r.phase)
    box(c,x,y,width,81,13,'rgba(12,31,41,.88)')
    box(c,x+13,y+12,62,23,6,'#16617e')
    text(t(here?'now':'next'),x+44,y+24,13,paper,53,630,'center')
    text(name(q),x+85,y+24,small?17:19,paper,width-98,660)
    text(r.queued?t('queued'):caption,x+15,y+51,13,fog,width-126)
    text(platform?gate(r):speed+' km/h   ×'+rates[r.rate],x+width-15,y+51,13,tone,101,650,'right')
    const span=width-31
    const s=i=>x+15+span*i/(r.calls.length-1)
    const at=r.next&&!here?(r.pose.distance-r.current.distance)/max(1,r.next.distance-r.current.distance):0
    box(c,x+15,y+67,span,2,1,'#597680')
    box(c,x+15,y+67,max(1,s(r.i+at)-s(0)),2,1,'#80cde5')
    r.calls.forEach((_,i)=>{
      const centre=s(i),highlight=i===r.i&&here
      const rad=highlight?4:i===r.selected&&!platform?3.5:2
      box(c,centre-rad,y+68-rad,rad*2,rad*2,rad,highlight?paper:
        i===r.selected&&!platform?tone:i<=r.i?'#80cde5':'#87a2aa')
    })
    if(!here)box(c,s(r.i+at)-3,y+65,6,6,3,paper)
    if(touch)return
    // Desktop already has a persistent E prompt. Keep the other
    // shortcuts above it even on a shallow landscape screen.
    const actions=Object.entries(buttons(r)).filter(([code])=>code!=='KeyE')
    if(!actions.length)return
    const hints=actions.map(([code,label])=>(code==='Space'?t('space'):key[code])+' '+label).join('    ')
    c.font='550 13px "Avenir Next","PingFang SC",sans-serif'
    const cw=min(w-32,c.measureText(hints).width+32)
    const bottom=h*.94-56
    box(c,(w-cw)*.5,bottom-16,cw,31,8,'rgba(12,31,41,.86)')
    text(hints,w*.5,bottom,13,paper,cw-22,550,'center')
  }
  return {leaving,status,draw,buttons,name}
}
