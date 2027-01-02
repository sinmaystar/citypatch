import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {paintedDuration,walkBudget} from '../../tools/verification/pacing.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{race:'20 m timed swim',cue:'Swim across · timer starts off the wall',sprint:'Sprint',free:'Swim · Hold Shift to sprint',cancel:'Cancel swim',power:'Stamina',finish:'Personal best',best:'best'},
  'zh-CN':{race:'20 米计时',cue:'游向另一端 · 离壁起表',sprint:'冲刺',free:'游泳 · 按住 Shift 冲刺',cancel:'取消计时',power:'体力',finish:'个人最佳',best:'最快'},
  'zh-TW':{race:'20 公尺計時',cue:'游向另一端 · 離壁起表',sprint:'衝刺',free:'游泳 · 長按衝刺',cancel:'取消計時',power:'體力',finish:'個人最佳',best:'最快'}
}
const bind=code=>'#deck [data-bind="'+code+'"]'

export async function swimInput(ui,sprint,until,direction=1,travel=.39){
  const {p,mobile,action}=ui
  const key=direction>0?'w':'s'
  if(!mobile){
    const keys=sprint?[key,'Shift']:[key]
    for(const k of keys)await action('hold '+k,()=>p.keyboard.down(k))
    try{await until()}
    finally{for(const k of keys.reverse())await action('release '+k,()=>p.keyboard.up(k))}
    return
  }
  const stick=await p.locator('#stick').boundingBox()
  assert(stick,'Swimming stick missing')
  const boost=sprint?await p.locator(bind('ShiftLeft')).boundingBox():null
  if(sprint)assert(boost,'Swimming sprint control missing')
  const cdp=await p.context().newCDPSession(p)
  const x=stick.x+stick.width/2,y=stick.y+stick.height/2
  const center={x,y,id:1},move={x,y:y-direction*stick.height*travel,id:1}
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  await action('hold swim stick '+(direction>0?'forward':'back')+(sprint?' and sprint':''),async()=>{
    await touch('touchStart',[center])
    if(boost)await touch('touchStart',[center,{x:boost.x+boost.width/2,y:boost.y+boost.height/2,id:2}])
    await touch('touchMove',boost?[move,{x:boost.x+boost.width/2,y:boost.y+boost.height/2,id:2}]:[move])
  },'#stick')
  try{await until()}
  finally{
    await action('release swimming controls',()=>touch('touchEnd',[]),'#stick')
    await cdp.detach()
  }
}

async function lengths(ui){
  const {p,locale,mobile,press,click,show,snap,action,report}=ui
  const city=report.city,xian=city==='xian'
  const pool=xian?'Aoti':'Raffles',reward=xian?50:30
  const site=xian?'aoti-length':'raffles-length'
  const copy=words[locale],race=copy.race.replace('20',xian?'50':'20')
  const interact=()=>mobile?click(bind('KeyE')):press('e')
  async function reachWall(){
    await goTo(ui,'plugin-swimming:'+site)
    await snap('open-poolside')
    // Half stick leaves room to release inside the 1.67 m start zone.
    await swimInput(ui,false,()=>state(p,race),1,.165)
    await state(p,race)
  }
  await enter(ui)
  await reachWall()
  await snap(xian?'aoti-pool':'raffles-pool')
  await interact()
  await state(p,copy.cue)
  if(mobile)assert.equal(await p.locator(bind('KeyE')).innerText(),copy.cancel)
  await snap('timer-armed')
  await interact()
  await state(p,race)
  assert.deepEqual(await saved(p,city,'swimming'),{})
  await interact()
  await state(p,copy.cue)
  if(mobile)assert.equal(await p.locator(bind('ShiftLeft')).innerText(),copy.sprint)
  await swimInput(ui,true,async()=>{
    await state(p,new RegExp(copy.power+' (?:[1-9]?[0-9])%'))
    await snap('timed-length')
    await state(p,copy.finish,xian?128000:85000)
  })
  const first=await saved(p,city,'swimming')
  assert(first.best[pool]>0)
  assert.equal((await saved(p,city)).coins,reward)
  await show('#walk nav')
  await snap('personal-best')
  await action('reload city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await reachWall()
  await state(p,new RegExp(race+'\\s+·\\s+'+copy.best+' [0-9]+:[0-9]+\\.[0-9]+'))
  report.effects.best=await saved(p,city,'swimming')
  assert.deepEqual(report.effects.best,first)
  assert.equal((await saved(p,city)).coins,reward)
  await snap('saved-pool-record')
}

async function freeSwim(ui,city,{entry,returnTravelMs}={}){
  const {p,locale,mobile,report,snap}=ui
  const free=words[locale].free
  const status=p.locator('#play-status')
  const swimming=status.filter({hasText:free})
  const before=await saved(p,city)
  await enter(ui)
  if(entry)await goTo(ui,entry)
  await snap('dry-shore')
  await swimInput(ui,false,()=>state(p,free,35000))
  await snap('water-entry')
  if(mobile)assert.equal(await p.locator(bind('ShiftLeft')).innerText(),words[locale].sprint)
  await swimInput(ui,true,async()=>{
    await snap('stroke-one')
    await snap('stroke-two')
  })
  await state(p,free)
  await swimInput(ui,false,async()=>{
    const timeout=returnTravelMs?walkBudget(p,returnTravelMs):undefined
    await swimming.waitFor({state:'hidden',timeout})
    await paintedDuration(p,city==='hong-kong'?2200:900)
  },-1)
  await snap('shore-again')
  const shoreStatus=(await status.innerText()).trim()
  assert(shoreStatus&&!shoreStatus.includes(free),'Dry-land status missing after the return')
  assert.deepEqual(await saved(p,city,'swimming'),{})
  assert.equal((await saved(p,city)).coins??0,before.coins??0)
  report.effects={...report.effects,returnedToShore:true,noTimedScore:true}
}

export default {city:'singapore',editions:[{city:'singapore'},{city:'hong-kong'},{city:'xian'}],entries:{
  'aoti-en':{city:'xian',locale:'en',drive:lengths},
  'aoti-zh-cn':{city:'xian',locale:'zh-CN',drive:lengths},
  'aoti-zh-tw':{city:'xian',locale:'zh-TW',mobile:true,drive:lengths},
  'bahe':{city:'xian',locale:'zh-CN',drive:ui=>freeSwim(ui,'xian',{entry:'stop-bahe-bank',returnTravelMs:6000})},
  english:{locale:'en',drive:lengths},
  simplified:{drive:lengths},
  traditional:{locale:'zh-TW',mobile:true,drive:lengths},
  // The two sprint captures can reach the far wall. At 1.426 m/s,
  // returning across the 10.58 m basin needs almost eight seconds of game time.
  skypark:{locale:'en',drive:ui=>freeSwim(ui,'singapore',{entry:'plugin-swimming:skypark-pool',returnTravelMs:8000})},
  harbour:{city:'hong-kong',locale:'en',drive:ui=>freeSwim(ui,'hong-kong')},
  'harbour-touch':{city:'hong-kong',locale:'zh-TW',mobile:true,drive:ui=>freeSwim(ui,'hong-kong')}
}}
