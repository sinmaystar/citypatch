import assert from 'node:assert/strict'
import {saveKey} from '../../src/engine/progress.js'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'

const deck=code=>'#deck [data-bind="'+code+'"]'
const bike={kind:'bike',label:'自行车',code:'Digit7'}
const moto={kind:'moto',label:'摩托车',code:'Digit6'}
const moving=/下车.*(?:[89]|[1-9][0-9]+) km\/h/
const stopped=/下车.*\s0 km\/h/

async function hold(ui,description,key,selector,fn,dy=-.32){
  const {action,mobile,p}=ui
  if(!mobile){
    await action('hold '+description,()=>p.keyboard.down(key))
    try{await fn()}
    finally{await action('release '+description,()=>p.keyboard.up(key))}
    return
  }
  const box=await p.locator(selector).boundingBox()
  assert(box,'Missing '+selector)
  const {x,y,width,height}=box
  const at=(dx=0,dy=0)=>[{x:x+width*(.5+dx),y:y+height*(.5+dy)}]
  const session=await p.context().newCDPSession(p)
  const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  try{
    await action('hold '+description,async()=>{
      await send('touchStart',at())
      if(selector==='#stick')await send('touchMove',at(0,dy))
    },selector)
    const move=selector==='#stick'?(dx,label)=>action(label,()=>send('touchMove',at(dx,dy)),selector):undefined
    await fn(move)
  }finally{
    await action('release '+description,()=>send('touchEnd',[]))
    await session.detach()
  }
}

async function openGarage(ui){
  const {click,mobile,press,show}=ui
  if(mobile){
    await click('#map')
    await click('#atlas [data-menu="motors"]')
  }else await press('Shift+8')
  await show('#motRoom')
}

async function checkDispatch(ui,enabled){
  const {p,click,show}=ui
  await click(deck('menu-dispatch'))
  await show('#dispatch')
  for(const {code,label} of [bike,moto]){
    const card=p.locator('#dispatch [data-summon="'+code+'"]')
    assert.equal(await card.count(),enabled?1:0)
    if(enabled){
      assert.match(await card.getAttribute('aria-label'),new RegExp(label))
      const picture=await card.locator('img').evaluate(async img=>{await img.decode();return img.naturalWidth})
      assert(picture>100,'Missing '+label+' preview')
    }
  }
  await show('#dispatch [data-summon="Digit8"]')
}

async function ride(ui,vehicle,{id,summon=false,menus=false,turn='right'}={}){
  const {city}=ui.report
  const {p,click,press,show,hide,snap,action,report,mobile}=ui
  const {kind,label,code}=vehicle
  const otherKind=kind==='bike'?'moto':'bike'
  const read=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)??'null'),key)
  const saved=()=>read(saveKey(city,'cycling'))
  const interact=()=>mobile?click(deck('KeyE')):press('e')
  const atlas=async()=>{
    if(mobile)await click('#map')
    else await press('m')
    await show('#atlas')
  }
  const walkingButtons=()=>p.locator('#deck button').evaluateAll(buttons=>
    Object.fromEntries(buttons.filter(b=>['KeyE','Space','ShiftLeft'].includes(b.dataset.bind))
      .map(b=>[b.dataset.bind,b.textContent])))
  await enter(ui)
  if(mobile)await show(deck('KeyE'))
  const initialButtons=mobile?await walkingButtons():null
  assert.equal(await saved(),null)
  if(summon){
    if(mobile){
      await checkDispatch(ui,true)
      await snap('cycle-dispatch')
      await click('#dispatch [data-summon="'+code+'"]')
      await hide('#dispatch')
    }else await press(code.at(-1))
    await state(p,'驾驶'+label)
  }else{
    if(menus){
      await checkDispatch(ui,false)
      await snap('city-dispatch-options')
      await click('#dispatch button[aria-label="收起呼叫面板"]')
    }
    await goTo(ui,'ride-'+id,'parking')
    await state(p,'骑'+label)
  }
  assert.equal(await saved(),null,'Parking arrival or call counted as riding')
  await snap('parked')
  if(!summon&&!menus&&city==='singapore'){
    await interact()
    await state(p,'取消上车')
    await interact()
    await state(p,'骑'+label)
    assert.equal(await saved(),null,'Cancelling a mount must not record a trip')
    await snap('mount-cancelled')
  }
  await recordApproach(ui,async()=>{
    await interact()
    await state(p,'正在上车')
    await snap('mount-transition')
    await state(p,stopped)
  })
  await snap('saddle')
  if(menus){
    await openGarage(ui)
    assert.deepEqual(await p.locator('#motItems [data-id]').evaluateAll(nodes=>nodes.map(n=>n.ariaLabel)),['Hyundai IONIQ 5'])
    await hide('#motTake')
    await snap('garage-while-mounted')
    await click('#motExit')
    await state(p,stopped)
  }
  await hold(ui,'pedal or accelerate','w','#stick',async move=>{
    await state(p,moving)
    report.effects.moving=await p.locator('#play-status').textContent()
    await snap('moving')
    if(move)await move(turn==='left'?-.27:.27,'steer '+turn)
    else await action('steer '+turn,()=>p.keyboard.press(turn==='left'?'a':'d',{delay:181}))
    await snap('corner')
    if(move)await move(0,'straighten the stick')
    await p.waitForTimeout(300)
  })
  await hold(ui,'brake','Space',deck('Space'),()=>state(p,stopped))
  await snap('stopped')
  await interact()
  await state(p,'骑'+label)
  await show('#walk')
  assert(!/下车/.test(await p.locator('#play-status').textContent()))
  if(mobile)assert.deepEqual(await walkingButtons(),initialButtons)
  else{
    await show('#keys')
    assert.match(await p.locator('#keys').innerText(),/WASD 移动/)
  }
  await snap('back-on-foot')
  await hold(ui,'walk away from the saddle','s','#stick',
    ()=>state(p,new RegExp('^(?!.*骑'+label+').+')),.32)
  await snap('walked-away')
  const record=report.effects.ride=await saved()
  assert(record[kind].metres>=2,'Expected at least two metres: '+JSON.stringify(record))
  assert.equal(record[kind].trips,1)
  assert.equal(record[kind].longest,record[kind].metres)
  assert.deepEqual(record[otherKind],{metres:0,trips:0,longest:0})
  const anotherCity=city==='singapore'?'hong-kong':'singapore'
  assert.equal(await read(saveKey(anotherCity,'cycling')),null)
  assert.equal(await read(saveKey(city,'driving')),null,'Cycling must leave the driving slot empty')
  await action('reload the city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await atlas()
  assert.match(await p.locator('#saved').innerText(),new RegExp(label+' '+Math.round(record[kind].metres)+' 米'))
  assert.deepEqual(await saved(),record)
  await snap('restored-mileage')
}

export default {
  entries:{
    'singapore-bike':{city:'singapore',drive:ui=>ride(ui,bike,{id:1,turn:'left'})},
    'singapore-motorcycle':{city:'singapore',mobile:true,drive:ui=>ride(ui,moto,{id:0})},
    'singapore-key-call':{city:'singapore',drive:ui=>ride(ui,bike,{summon:true})},
    'singapore-touch-call':{needsPlugins:['ride-picker','driving'],city:'singapore',mobile:true,drive:ui=>ride(ui,moto,{summon:true})},
    'hong-kong-bike':{needsPlugins:['ride-picker','driving'],city:'hong-kong',mobile:true,viewport:{width:845,height:390},drive:ui=>ride(ui,bike,{id:0,menus:true})},
    'hong-kong-motorcycle':{city:'hong-kong',drive:ui=>ride(ui,moto,{id:1})},
    'xian-wetland':{city:'xian',drive:ui=>ride(ui,bike,{id:7})},
    'quayside-bike':{city:'quayside',drive:ui=>ride(ui,bike,{id:0})},
    'quayside-motorcycle':{city:'quayside',drive:ui=>ride(ui,moto,{id:1,turn:'left'})}
  }
}

export async function checkCity(ui,{map,rows}){
  const expected=map.vehicles.flatMap(({kind,id})=>{
    if(kind!==bike.kind&&kind!==moto.kind)return []
    return [['ride-'+id,kind===bike.kind?bike.label:moto.label]]
  })
  assert.deepEqual(rows.map(row=>[row.id,row.name]),expected)
  if(!rows.length)return
  await goTo(ui,rows[0].id)
  await state(ui.p,'骑'+rows[0].name)
  await ui.press('e')
  await state(ui.p,'下车')
  await ui.snap('seat')
  await ui.press('e')
  await ui.show('#view[aria-pressed="false"]')
}
