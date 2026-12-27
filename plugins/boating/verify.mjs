import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'

const button=code=>'[data-bind="'+code+'"]'

async function brake(ui){
  const {p,mobile,action}=ui
  const stop=()=>state(p,/(?:^|\s)0 km\/h/)
  if(!mobile){
    await action('hold boating brake',()=>p.keyboard.down('Space'))
    try{await stop()}
    finally{await action('release boating brake',()=>p.keyboard.up('Space'))}
    return
  }
  const box=await p.locator(button('Space')).boundingBox()
  assert(box,'Visible boating brake control')
  const session=await p.context().newCDPSession(p)
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  await action('hold boating brake control',()=>touch('touchStart',[{x:box.x+box.width/2,y:box.y+box.height/2}]),button('Space'))
  try{await stop()}
  finally{
    await action('release boating brake control',()=>touch('touchEnd',[]))
    await session.detach()
  }
}

async function outing(ui,useDispatch){
  const {p,mobile,press,click,show,hide,snap,report}=ui
  const interact=()=>mobile?click(button('KeyE')):press('e')
  await enter(ui)
  await goTo(ui,'boat-3','berth-atlas')
  await state(p,'驾驶快艇')
  if(useDispatch){
    if(mobile){
      await click(button('menu-dispatch'))
      await show('#dispatch')
      await click('#dispatch [data-summon="Digit0"]')
      await hide('#dispatch')
    }else await press('0')
    await state(p,'快艇 已到')
    await state(p,'驾驶快艇')
  }
  await snap('approach')
  await interact()
  await state(p,'离开快艇')
  await state(p,/(?:^|\s)0 km\/h/)
  await snap('helm')
  await walkTo(ui,/(?:^|\s)(?:1[3-9]|[2-9]\d) km\/h/)
  report.effects.boatingSpeed=await p.locator('#play-status').textContent()
  await snap('underway')
  await brake(ui)
  await snap('stopped')
  await interact()
  await p.waitForFunction(()=>!document.querySelector('#play-status').textContent.includes('km/h'))
  if(mobile)await hide(button('Space')+':text-is("制动")')
  await snap('dismounted')
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  berth:{needsPlugins:['swimming'],drive:ui=>outing(ui,false)},
  dispatch:{needsPlugins:['swimming'],drive:ui=>outing(ui,true)},
  touch:{needsPlugins:['ride-picker','swimming'],mobile:true,viewport:{width:845,height:390},drive:ui=>outing(ui,true)}
}}
