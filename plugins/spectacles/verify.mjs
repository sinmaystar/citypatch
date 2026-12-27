import assert from 'node:assert/strict'
import {saveKey} from '../../src/engine/progress.js'
import {enter} from '../../tools/verification/enter.mjs'
import {state} from '../../tools/verification/places.mjs'

const rain={id:'orchid-rain',name:'星耀樟宜 · 兰花雨',subject:'orchid',caption:'兰花雨',
  prompt:'19:30 看雨漩涡灯光秀',notice:'星耀樟宜 · 兰花雨'}
const bay={id:'bay-fountain',name:'滨海湾 · 金沙水幕',subject:'show',caption:'金沙水幕',
  prompt:'20 时看水幕',notice:'滨海湾 · 水幕亮灯'}
const stage={id:'outdoor-stage',name:'滨海户外剧场 · 调光台'}

async function arrive(ui,{id,name}){
  if(ui.mobile)await ui.click('#map')
  else await ui.press('m')
  await ui.show('#streetQuery')
  await ui.fill('#streetQuery',name)
  if(id)await ui.click('[data-stop="plugin-spectacles-'+id+'"]')
  assert.equal(await ui.p.locator('.choice strong').innerText(),name)
  await ui.click('#travel')
  await ui.hide('#atlas')
}

function control(ui,key,code){
  return ui.mobile?ui.click('[data-bind="'+code+'"]:visible'):ui.press(key)
}

async function stored(p,id){
  return p.evaluate(({key,base,id,other})=>{
    const city=JSON.parse(localStorage.getItem(base)||'{}')
    const record=JSON.parse(localStorage.getItem(key)||'{}')
    const photo=record.landmarks?.[id]
    return {score:photo?.score??0,time:photo?.time??null,coins:city.coins??0,
      otherCity:localStorage.getItem(other)}
  },{key:saveKey('singapore','photography'),base:saveKey('singapore'),id,other:saveKey('hong-kong','photography')})
}

async function scheduled(ui,show){
  const {p,snap,report}=ui
  await enter(ui)
  await arrive(ui,show)
  await state(p,show.prompt)
  await snap('waiting')
  const before=await stored(p,show.subject)
  assert.equal(before.score,0)
  await control(ui,'e','KeyE')
  await state(p,show.notice)
  await snap('lights')
  await control(ui,'c','KeyC')
  await state(p,new RegExp('取景中.*'+show.caption+'.*城市摄影'))
  await snap('framed')
  await control(ui,'j','Mouse0')
  await state(p,new RegExp(show.caption+'\\s+\\d+ 分'))
  const shot=await stored(p,show.subject)
  assert(shot.score>0)
  assert.match(shot.time.clock,show.id==='orchid-rain'?/^19:3[0-3]/:/^20:0[0-9]/)
  assert.equal(shot.coins-before.coins,90)
  assert.equal(shot.otherCity,null)
  report.effects.photo=shot
  await snap('photograph')
  await control(ui,'c','KeyC')
  await snap('back-on-foot')
}

async function desk(ui){
  const {p,snap,report,action}=ui
  await enter(ui)
  await arrive(ui,stage)
  await state(p,'启动灯光彩排')
  await snap('desk')
  for(const [cue,next,key] of [
    ['海潮','切换至落日','tide'],['落日','切换至紫夜','sunset'],
    ['紫夜','切换至收灯','violet'],['收灯','启动灯光彩排','off']
  ]){
    await control(ui,'e','KeyE')
    await state(p,new RegExp(next+'.*模拟彩排\\s+·\\s+'+cue))
    await snap(key)
  }
  await control(ui,'e','KeyE')
  await state(p,'切换至落日')
  await arrive(ui,{name:'鱼尾狮公园'})
  await state(p,'鱼尾狮公园')
  await arrive(ui,stage)
  await state(p,'启动灯光彩排')
  await snap('returned')
  await control(ui,'e','KeyE')
  await state(p,'切换至落日')
  await action('reload during the rehearsal',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await arrive(ui,stage)
  await state(p,'启动灯光彩排')
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),saveKey('singapore','spectacles')),null)
  report.effects.rehearsal='Off after leaving the stage and after reloading'
  await snap('reloaded')
}

export default {city:'singapore',needsPlugins:['photography'],editions:[{city:'singapore',needsPlugins:['journal','climate']}],entries:{
  orchid:{drive:ui=>scheduled(ui,rain)},
  bay:{drive:ui=>scheduled(ui,bay)},
  desk:{drive:desk},
  touch:{mobile:true,viewport:{width:852,height:393},drive:ui=>scheduled(ui,rain)}
}}
