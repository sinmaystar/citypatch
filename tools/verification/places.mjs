import {walkBudget,watchdog} from './pacing.mjs'
import assert from 'node:assert/strict'
export function state(p,pattern,timeout=20000){
  return observe(p,pattern,watchdog(p,timeout))
}

async function observe(p,pattern,timeout){
  // Observe the live status each frame. Backed-off polling can let a runner
  // pass the switch before key-up, even when its label was briefly visible.
  const match=pattern instanceof RegExp?{source:pattern.source,flags:pattern.flags}:{text:pattern}
  const result=await p.waitForFunction(({source,flags,text})=>{
    const value=document.querySelector('#play-status')?.textContent||''
    return source?new RegExp(source,flags).test(value):value.replace(/\s+/g,' ').includes(text.replace(/\s+/g,' '))
  },match,{polling:'raf',timeout})
  await result.dispose()
}

export async function goTo(ui,id,capture){
  if(ui.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#atlas')
  if(capture)await ui.snap(capture)
  const entry='[data-destination="'+id+'"]'
  await ui.click(await ui.p.locator(entry).count()?entry:'[data-stop="'+id+'"]')
  if(await ui.p.locator('#atlas #travel').isVisible())await ui.click('#travel')
  await ui.hide('#atlas')
}

// Send a real held key or a touch drag on the labelled movement stick.
// Coordinates here come from the stick's bounds, never from a video frame.
export function walkTo(ui,pattern,options){
  return forward(ui,()=>observe(ui.p,pattern,walkBudget(ui.p)),options)
}

export async function forward(ui,until,{stick=.32}={}){
  const {p,action,mobile}=ui
  if(!mobile){
    await action('hold W',()=>p.keyboard.down('w'))
    try{await until()}
    finally{await action('release W',()=>p.keyboard.up('w'))}
  }else{
    const session=await p.context().newCDPSession(p)
    const r=await p.locator('#stick').boundingBox()
    assert(r,'No movement stick')
    const touch=(type,dy=0)=>session.send('Input.dispatchTouchEvent',{type,
      touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width*.5,y:r.y+r.height*(.5+dy),id:1}]})
    await action('hold left stick forward',async()=>{await touch('touchStart');await touch('touchMove',-stick)},'#stick')
    try{await until()}
    finally{await action('release stick',()=>touch('touchEnd'));await session.detach()}
  }
}
