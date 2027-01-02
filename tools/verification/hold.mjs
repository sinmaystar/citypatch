import assert from 'node:assert/strict'
import {watchdog} from './pacing.mjs'
import {state} from './places.mjs'

function controlPoint(p,selector,cue,timeout){
  const match=cue instanceof RegExp?{source:cue.source,flags:cue.flags}:cue?{text:cue}:null
  return p.evaluate(({selector,match,timeout})=>new Promise((resolve,reject)=>{
    let handle
    const timer=setTimeout(()=>{
      cancelAnimationFrame(handle)
      reject(Error('No visible control for '+selector+(match?' during '+(match.text??match.source):'')))
    },timeout)
    function check(){
      if(match){
        const value=document.querySelector('#play-status')?.textContent||''
        const ok=match.source?new RegExp(match.source,match.flags).test(value):
          value.replace(/\s+/g,' ').includes(match.text.replace(/\s+/g,' '))
        if(!ok){handle=requestAnimationFrame(check);return}
      }
      const button=document.querySelector(selector)
      if(button?.matches('button:enabled')&&button.checkVisibility({opacityProperty:true,visibilityProperty:true})){
        const {left,top,width,height}=button.getBoundingClientRect()
        const x=left+width/2,y=top+height/2
        if(width>0&&height>0&&button.contains(document.elementFromPoint(x,y))){
          clearTimeout(timer)
          resolve({x,y})
          return
        }
      }
      handle=requestAnimationFrame(check)
    }
    check()
  }),{selector,match,timeout})
}

export async function hold(ui,keys,code,until,{cue,timeout=20000}={}){
  const {p,mobile,action}=ui
  if(!mobile){
    if(cue)await state(p,cue,timeout)
    for(const key of keys)await action('hold '+key,()=>p.keyboard.down(key))
    try{await until()}
    finally{for(const key of keys)await action('release '+key,()=>p.keyboard.up(key))}
    return
  }
  const target='#deck [data-bind="'+code+'"]'
  const session=await p.context().newCDPSession(p)
  let pressed=false
  try{
    const point=await controlPoint(p,target,cue,watchdog(p,timeout))
    assert(point,'No visible control for '+code)
    await action('hold '+code,()=>session.send('Input.dispatchTouchEvent',{
      type:'touchStart',touchPoints:[{x:point.x,y:point.y,id:1}]
    }),target)
    pressed=true
    await until()
  }finally{
    if(pressed)await action('release '+code,()=>session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}),target)
    await session.detach()
  }
}
