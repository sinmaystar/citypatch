import assert from 'node:assert/strict'
import {verifyDisabled} from '../../tools/verification/disabled.mjs'
import {forward,goTo,state} from '../../tools/verification/places.mjs'
import {approach,pagoda} from './verify.mjs'

async function stepOntoPorch({p,mobile,action}){
  // Wait for a real loss of interaction range. Software WebGL can advance
  // only a few steps during the old wall-clock hold, even on desktop.
  const outside=()=>state(p,/^新加坡(?!.*花间茶集 · 包装茶礼)/)
  if(!mobile){
    await action('hold S to back through the threshold',()=>p.keyboard.down('s'))
    try{await outside()}
    finally{await action('release S',()=>p.keyboard.up('s'))}
    return
  }
  const box=await p.locator('#stick').boundingBox()
  assert(box)
  const session=await p.context().newCDPSession(p)
  const touch=(type,dy=0)=>session.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width*.5,y:box.y+box.height*(.5+dy),id:1}]})
  try{
    await action('pull the stick back through the threshold',async()=>{await touch('touchStart');await touch('touchMove',.32)},'#stick')
    await outside()
  }finally{
    await action('release stick',()=>touch('touchEnd'))
    await session.detach()
  }
}

await verifyDisabled({
  city:'singapore',
  disabled:['encounters'],
  expected:['plugins/encounters/speech.js','cities/singapore/layers/crowd-actors.js'],
  removed:/fruit-seller|produce-stall|水果[摊攤]主/,
  async drive(ui){
    const {p,mobile,action,click,press,snap}=ui
    const interact=()=>mobile?click('#deck [data-bind="KeyE"]'):press('e')
    await approach(ui,()=>action('walk along the same market frontage',()=>p.waitForTimeout(1530)))
    const status=p.locator('#play-status')
    assert.doesNotMatch(await status.textContent(),/水果摊主|果蒂/)
    await interact()
    assert.doesNotMatch(await status.textContent(),/水果摊主|果蒂/)
    await snap('fruit-stall-without-conversations')

    await goTo(ui,'plugin-print-shop-tea-gifts')
    await state(p,'花间茶集 · 包装茶礼')
    await stepOntoPorch(ui)
    assert.doesNotMatch(await status.textContent(),/花间茶集 · 包装茶礼/)
    await snap('print-shop-porch-and-threshold')
    await forward(ui,()=>state(p,'花间茶集 · 包装茶礼'))
    await snap('reentered-print-shop')

    await goTo(ui,'plugin-print-shop-letterpress')
    await state(p,'套印')
    await interact()
    await state(p,'收工')
    await snap('letterpress-still-playable')
    await interact()
    await state(p,'套印')
  },
  alone:[{locale:'zh-CN',drive:pagoda}]
})
