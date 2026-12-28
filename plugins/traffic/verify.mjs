import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {paintedDuration,watchdog} from '../../tools/verification/pacing.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'

const text={
  en:{wait:/Wait for .* · 52221/,board:/Board [A-Z0-9]/,arrived:'Arrived · ',bell:'Stop bell',
    onBoard:'On board · Taxi',exitButton:'Get off',
    bus:'1 bus trip',taxi:'1 taxi trip',hail:'Hail Taxi',taxiDoor:'Board Taxi',requested:/Taxi is stopping|Waiting for Taxi|Approach the door|Board Taxi/,door:/Approach the door · [0-9]+ m · (Ahead|Behind|Left|Right)/,directions:['Ahead','Behind','Left','Right'],off:'Got off · '},
  'zh-CN':{wait:/等候 .* · 52221/,board:/搭乘\s*[A-Z0-9]/,arrived:'已到站 · ',bell:'下车铃',
    onBoard:'已上车 · 出租车',exitButton:'下车',
    bus:'巴士 1 次',taxi:'出租车 1 次',hail:'招手拦出租车',taxiDoor:'搭乘出租车',requested:/出租车准备停车|等待出租车|靠近车门|搭乘出租车/,door:/靠近车门 [0-9]+ 米 · (前方|后方|左侧|右侧)/,directions:['前方','后方','左侧','右侧'],off:'已下车 · '},
  'zh-TW':{wait:/等候 .* · 52221/,board:/搭乘\s*[A-Z0-9]/,arrived:'已到站 · ',bell:'下車鈴',
    onBoard:'已上車 · 計程車',exitButton:'下車',
    bus:'巴士 1 次',taxi:'計程車 1 次',hail:'招手攔計程車',taxiDoor:'搭乘計程車',requested:/計程車準備停車|等待計程車|靠近車門|搭乘計程車/,door:/靠近車門 [0-9]+ 公尺 · (前方|後方|左側|右側)/,directions:['前方','後方','左側','右側'],off:'已下車 · '}
}
const deck=code=>'#deck [data-bind="'+code+'"]'
const moving=/· [1-9][0-9]* km\/h/

function control(ui,key,code){
  return ui.mobile?ui.click(deck(code)):ui.press(key)
}

async function approachShelter(ui,pattern){
  const {p,mobile,action}=ui
  if(!mobile){
    await action('hold S and A towards the bus shelter',async()=>{
      await p.keyboard.down('s')
      await p.keyboard.down('a')
    })
    try{await state(p,pattern,11000)}
    finally{
      await action('release S and A',async()=>{
        await p.keyboard.up('a')
        await p.keyboard.up('s')
      })
    }
    return
  }
  const stick=await p.locator('#stick').boundingBox()
  assert(stick,'No movement stick')
  const client=await p.context().newCDPSession(p)
  const drag=(type,fraction)=>client.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x:stick.x+stick.width*(.5-fraction),y:stick.y+stick.height*(.5+fraction),id:1}]})
  try{
    await action('hold the stick back and left towards the bus shelter',async()=>{
      await drag('touchStart',0)
      await drag('touchMove',.28)
    },'#stick')
    await state(p,pattern,11000)
  }finally{
    await action('release the movement stick',()=>drag('touchEnd',0))
    await client.detach()
  }
}

async function reopen(ui,mode){
  const {p,mobile,locale,click,press,show,snap,report,action}=ui
  const stored=()=>saved(p,'singapore','traffic')
  const ride=report.effects[mode]=await stored()
  assert.equal(ride[mode],1)
  assert.equal(ride[mode==='bus'?'taxi':'bus'],0)
  assert(ride.metres>10)
  await action('reload after alighting',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  assert((await p.locator('#saved').innerText()).includes(text[locale][mode]))
  assert.deepEqual(await stored(),ride)
  assert.deepEqual(await saved(p,'hong-kong','traffic'),{})
  await snap('reopened-log')
}

async function bus(ui){
  const {p,mobile,locale,snap,report,action}=ui
  const copy=text[locale]
  await enter(ui)
  await goTo(ui,'block-91-toa-payoh','atlas')
  await approachShelter(ui,new RegExp(copy.wait.source+'|'+copy.board.source))
  await snap('shelter')
  const prompt=await p.locator('#play-status').textContent()
  await control(ui,'e','KeyE')
  if(copy.wait.test(prompt)){
    // The doors can open while the wait tap is in flight. In that
    // case it boards the bus and the next interaction would get off.
    await paintedDuration(p,35)
    await state(p,new RegExp(copy.board.source+'|· [0-9]+ km/h'),120000)
    if(!await p.locator('#walk.engaged').count())await control(ui,'e','KeyE')
  }
  await state(p,moving,60000)
  await snap('on-board')
  if(mobile)assert.equal(await p.locator(deck('KeyF')).innerText(),copy.bell)
  const ring=async()=>{
    await control(ui,'f','KeyF')
    await state(p,locale==='en'?'Stop requested · ':locale==='zh-CN'?'下车铃已响 · ':'下車鈴已響 · ')
    report.effects.stopRequest=await p.locator('#play-status').textContent()
    await snap('stop-requested')
    if(mobile&&process.env.CITYPATCH_MOTION==='1')await action('watch the destination screen while moving',()=>p.waitForTimeout(1100))
    if(mobile&&await p.locator(deck('Space')).isVisible()){
      const upstairs=await p.locator(deck('Space')).innerText()
      await control(ui,'Space','Space')
      await state(p,upstairs+' · ')
      const downstairs=await p.locator(deck('Space')).innerText()
      assert.notEqual(downstairs,upstairs)
      const notice=()=>p.locator('#play-status').textContent()
      assert((await notice()).includes(downstairs))
      assert.doesNotMatch(await notice(),/Space|空格|空白鍵/)
      await snap('upper-stop-screen')
      await control(ui,'Space','Space')
      await state(p,downstairs+' · ')
      assert((await notice()).includes(upstairs))
      assert.doesNotMatch(await notice(),/Space|空格|空白鍵/)
      await snap('lower-stop-screen')
    }
  }
  if(mobile)await recordApproach(ui,ring)
  else await ring()
  await state(p,copy.arrived,280000)
  await snap('at-next-stop')
  await reopen(ui,'bus')
}

const doorSteps=[
  {key:'w',x:0,y:-.33},
  {key:'s',x:0,y:.33},
  {key:'a',x:-.33,y:0},
  {key:'d',x:.33,y:0}
]

async function followDoor(ui,copy){
  const {p,mobile,action}=ui
  const stick=mobile?await p.locator('#stick').boundingBox():null
  const session=stick?await p.context().newCDPSession(p):null
  const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x:stick.x+stick.width*(.5+x),y:stick.y+stick.height*(.5+y),id:1}]})
  try{
    for(let step=0;step<24;step++){
      const line=await p.locator('#play-status').textContent()
      if(line.includes(copy.taxiDoor))return
      const cue=line.match(copy.door)?.[1]
      const move=doorSteps[copy.directions.indexOf(cue)]
      assert(move,'Taxi approach direction missing: '+line)
      await action('follow door cue '+cue,async()=>{
        if(mobile)await touch('touchStart',0,0)
        else await p.keyboard.down(move.key)
        try{
          if(mobile)await touch('touchMove',move.x,move.y)
          await paintedDuration(p,ui.report.identity.software?300:500)
        }finally{
          if(mobile)await touch('touchEnd')
          else await p.keyboard.up(move.key)
        }
      },mobile?'#stick':undefined)
    }
    assert.fail('The marked cab door stayed out of reach')
  }finally{
    if(session)await session.detach()
  }
}

// Keep the actual passenger prompts for diagnosing a stalled pickup.
async function pickup(ui,copy){
  const {p,report}=ui
  const history=await p.evaluate(({door,timeout})=>new Promise(resolve=>{
    const status=document.querySelector('#play-status')
    const match=new RegExp(door)
    const changes=[]
    function finish(){
      observer.disconnect()
      clearTimeout(timer)
      resolve(changes)
    }
    function read(){
      const value=status.textContent.trim()
      if(changes.at(-1)!==value)changes.push(value)
      if(match.test(value))finish()
    }
    const observer=new MutationObserver(read)
    observer.observe(status,{childList:true,subtree:true,characterData:true})
    const timer=setTimeout(finish,timeout)
    read()
  }),{door:[copy.taxiDoor,copy.door.source,copy.hail].join('|'),timeout:watchdog(p,75000)})
  report.effects.pickup=history
  const latest=history.at(-1)
  assert(latest.includes(copy.taxiDoor)||copy.door.test(latest),'No boarding or door cue after hailing: '+latest)
}

async function taxi(ui){
  const {p,mobile,locale,snap,action,report}=ui
  const copy=text[locale]
  await enter(ui)
  await goTo(ui,'orchard-road','atlas')
  // A passing cab can be beyond the kerb by the time two more paints
  // complete. Locate the fixed Use button before walking, then tap it
  // immediately after releasing the stick, just as a waiting passenger can.
  const use=deck('KeyE')
  const point=mobile?await p.locator(use).evaluate(button=>{
    const {left,top,width,height}=button.getBoundingClientRect()
    const x=left+width/2,y=top+height/2
    if(button.matches('button:enabled')&&button.contains(document.elementFromPoint(x,y)))return {x,y}
  }):null
  if(mobile)assert(point,'No reachable Use button while walking to the kerb')
  await walkTo(ui,copy.hail)
  await Promise.all([
    mobile?action('tap to hail the passing taxi',()=>p.touchscreen.tap(point.x,point.y),use):ui.press('e'),
    state(p,copy.requested,20000)
  ])
  await snap('taxi-hailed')
  await pickup(ui,copy)
  await followDoor(ui,copy)
  await snap('taxi-door')
  await control(ui,'e','KeyE')
  await state(p,copy.onBoard)
  report.effects.boarding=await p.locator('#play-status').innerText()
  const exit=await p.locator(mobile?deck('KeyE'):'#action').innerText()
  assert.ok(exit.includes(copy.exitButton),exit)
  await snap('boarding-confirmation')
  await state(p,moving,45000)
  await snap('cab-moving')
  await state(p,/· (?:1[3-9]|[2-9][0-9]) km\/h/)
  await action('ride in the taxi for several more seconds',()=>p.waitForTimeout(3300))
  await recordApproach(ui,async()=>{
    await control(ui,'e','KeyE')
    await state(p,copy.off,60000)
    await snap('at-kerb')
  })
  await reopen(ui,'taxi')
}

export default {city:'singapore',entries:{
  'bus-en-keyboard':{locale:'en',drive:bus},
  'bus-zh-cn-touch':{locale:'zh-CN',mobile:true,drive:bus},
  'bus-zh-tw-keyboard':{locale:'zh-TW',drive:bus},
  'taxi-en-touch':{locale:'en',mobile:true,drive:taxi},
  'taxi-zh-cn-keyboard':{locale:'zh-CN',drive:taxi},
  'taxi-zh-tw-touch':{locale:'zh-TW',mobile:true,drive:taxi}
}}
