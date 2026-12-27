import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const harbour={city:'hong-kong',other:'singapore',stop:'pier-harbour-kowloon',from:'kowloon',to:'central',line:'harbour'}
const bay={city:'singapore',other:'hong-kong',stop:'pier-marina-bay-merlion',from:'merlion',to:'clifford',line:'marina-bay'}

const text={
  en:{berth:/Board |Wait for /,underway:/Go straight to .*[1-9][0-9]* km\/h/,arrival:'Arrived at ',log:'1 boat trip',express:'Skip'},
  'zh-CN':{berth:/搭乘|候船 · /,underway:/直接到站 · .*[1-9][0-9]* km\/h/,arrival:'抵达 ',log:'乘船 1 次',express:'到站'},
  'zh-TW':{berth:/搭乘|候船 · /,underway:/直接到站 · .*[1-9][0-9]* km\/h/,arrival:'抵達 ',log:'乘船 1 次',express:'到站'}
}
const crossing=(trip,mobile=false,locale='zh-CN')=>({city:trip.city,mobile,locale,async drive(ui){
  const {p,click,press,action,show,snap,report}=ui
  const {stop,from,to,line,city,other}=trip
  const expected=text[locale]
  const log=()=>saved(p,city,'transit')
  const interact=()=>mobile?click('#deck [data-bind="KeyE"]'):press('e')
  await enter(ui)
  await goTo(ui,stop,'pier-directory')
  await state(p,expected.berth)
  await snap('berth')
  await interact()
  await state(p,expected.underway,50000)
  if(mobile)assert.equal((await p.locator('#deck [data-bind="KeyE"]').innerText()).trim(),expected.express)
  await snap('underway')
  if(mobile){
    const r=await p.locator('#world').boundingBox()
    const client=await p.context().newCDPSession(p)
    const move=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:r.width*x,y:r.height*.38,id:1}]:[]})
    try{
      await action('look out over the water',async()=>{
        await move('touchStart',.53)
        await move('touchMove',.47)
        await move('touchMove',.31)
        await move('touchEnd')
      },'#world')
    }finally{await client.detach()}
  }else await action('look out over the water',()=>p.keyboard.press('ArrowRight',{delay:492}))
  await snap('turn')
  assert.deepEqual(await log(),{})
  await interact()
  await state(p,expected.arrival)
  await show('#walk:not(.in-activity)')
  if(mobile)assert.notEqual((await p.locator('#deck [data-bind="KeyE"]').innerText()).trim(),expected.express)
  assert.doesNotMatch(await p.locator('#play-status').textContent(),expected.underway)
  await snap('ashore')
  const record=report.effects.crossing=await log()
  assert.deepEqual(record,{total:1,from,to,line,express:true})
  await action('reload after crossing',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(expected.log))
  await snap('logbook')
  assert.deepEqual(await log(),record)
  assert.deepEqual(await saved(p,other,'transit'),{})
}})

export default {
  entries:{
    harbour:crossing(harbour),'harbour-touch':crossing(harbour,true),
    bay:crossing(bay),'bay-touch':crossing(bay,true),
    'harbour-en':crossing(harbour,false,'en'),'harbour-zh-tw':crossing(harbour,true,'zh-TW'),
    'bay-en':crossing(bay,true,'en'),'bay-zh-tw':crossing(bay,false,'zh-TW')
  }
}

export async function checkCity(ui,{config,rows}){
  const expected=config.routes.flatMap(line=>line.stops.map(stop=>'pier-'+line.id+'-'+stop.id))
  assert.deepEqual(rows.map(row=>row.id),expected)
  for(const row of rows)assert(row.name&&row.label)
}
