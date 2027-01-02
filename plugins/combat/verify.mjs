import assert from 'node:assert/strict'
import {hold} from '../../tools/verification/hold.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'
import {watchdog} from '../../tools/verification/pacing.mjs'

const button=key=>'#deck [data-bind="'+key+'"]'
const bell={en:'Bell Tower Roundabout','zh-CN':'钟楼环岛','zh-TW':'鐘樓圓環'}
const copy={
  en:['Merlion Park','Shortfin SMG','Reloading','Peregrine rifle','Hold breath','Lower',
    'Breaker cutlass','Slash','Parry','Hand to hand','Punch','Stow gear','Health'],
  'zh-CN':['鱼尾狮公园','短鳍冲锋枪','装填中','游隼狙击枪','屏息','收镜',
    '破浪弯刀','挥刀','弹反','徒手格斗','出拳','收起装备','生命'],
  'zh-TW':['魚尾獅公園','短鰭衝鋒槍','裝填中','遊隼狙擊槍','屏息','收鏡',
    '破浪彎刀','揮刀','彈反','徒手格鬥','出拳','收起裝備','生命']
}

async function deck(p){
  const items=await p.locator('#deck button').evaluateAll(buttons=>buttons.map(b=>{
    const {x,y,right,bottom,width,height}=b.getBoundingClientRect()
    const hit=document.elementFromPoint(x+width/2,y+height/2)
    return {code:b.dataset.bind,label:b.innerText,x,y,
      clear:x>=0&&right<=innerWidth&&bottom<=innerHeight&&y>=0&&hit===b&&
        b.scrollWidth<=b.clientWidth+1&&width>=44&&height>=44&&
        !(x<innerWidth/2+26&&right>innerWidth/2-26&&y<innerHeight/2+26&&bottom>innerHeight/2-26)}
  }))
  assert.equal(items.length,9)
  assert(items.every(b=>b.clear),JSON.stringify(items))
  return items
}

async function arms(ui){
  const {p,locale,press,click,show,hide,snap,mobile,action,report}=ui
  const [place,primary,reload,rifle,breath,lower,blade,slash,parry,hands,punch,stow,health]=copy[locale]
  const activate=(key,code)=>mobile?click(button(code)):press(key)
  const equip=async n=>{
    if(mobile){
      await click(button('Kit'))
      await show(button('Digit'+n))
      report.effects.kit=await deck(p)
      if(n===2)await snap('kit')
    }
    await activate(String(n),'Digit'+n)
  }
  const frames=n=>p.evaluate(async n=>{while(n-->0)await new Promise(resolve=>requestAnimationFrame(resolve))},n)
  await enter(ui)
  await state(p,report.city==='xian'?bell[locale]:place)
  await activate('b','KeyB')
  await state(p,primary)
  await state(p,'32 / 32')
  if(mobile)report.effects.carbine=await deck(p)
  await snap('carbine-equipped')
  if(mobile)await click(button('KeyJ'))
  else await action('fire with mouse',()=>p.mouse.click(630,322,{button:'left'}))
  await state(p,'31 / 32')
  await snap('carbine-discharged')
  await activate('r','KeyR')
  await state(p,reload)
  await state(p,'32 / 32')
  await equip(2)
  await state(p,rifle+' · 6 / 6')
  await snap('rifle-equipped')
  if(mobile){
    await click(button('Sight'))
    await p.locator(button('ShiftLeft')).filter({hasText:breath}).waitFor()
    await frames(23)
    assert.equal(await p.locator(button('Sight')).innerText(),lower)
    report.effects.optic=await deck(p)
    const anchors=controls=>controls.map(({code,x,y})=>[code,x,y]).sort()
    assert.deepEqual(anchors(report.effects.carbine),anchors(report.effects.optic),'Aiming cannot shift held buttons')
    await snap('through-sight')
    await hold(ui,[],'ShiftLeft',async()=>{
      await frames(16)
      await snap('steady')
    })
    await click(button('KeyJ'))
    await state(p,'5 / 6')
    await snap('shot')
    await click(button('Sight'))
  }else await hold(ui,['KeyK','KeyZ'],'KeyK',async()=>{
    await frames(23)
    await snap('through-sight')
  })
  await frames(17)
  await activate('q','KeyQ')
  await frames(5)
  await snap('evasion')
  await frames(35)
  await state(p,rifle+' · '+(mobile?'5':'6')+' / 6')
  await equip(3)
  await state(p,blade)
  if(mobile){
    assert.equal(await p.locator(button('KeyJ')).innerText(),slash)
    assert.equal(await p.locator(button('KeyK')).innerText(),parry)
  }
  await activate('j','KeyJ')
  await snap('blade-used')
  await equip(4)
  await state(p,hands)
  if(mobile)assert.equal(await p.locator(button('KeyJ')).innerText(),punch)
  await activate('f','KeyF')
  await snap('unarmed-used')
  await activate('e','KeyE')
  await p.waitForFunction(terms=>{
    const text=document.querySelector('#play-status').textContent
    return terms.every(term=>!text.includes(term))
  },[stow,health,hands])
  await show('#walk')
  if(mobile){
    await show(button('KeyB'))
    for(const code of ['Kit','Sight','Digit1','KeyJ','KeyK'])await hide(button(code))
    assert.equal(await p.locator('#deck button.held').count(),0)
  }
  await snap('walking-restored')
  report.effects.controls=mobile?'touch':'keyboard and mouse'
}

async function practice(ui){
  const {p,report,action,locale,snap,show,press,click,run,mobile}=ui
  const progress=async()=>({
    coins:(await saved(p,'xian')).coins??0,
    food:await saved(p,'xian','street-food'),
    practice:await saved(p,'xian','combat'),
    training:await saved(p,'singapore','combat')
  })
  const before=await progress()
  await arms(ui)
  await action('reopen the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:watchdog(p,60000)})
  await enter(ui)
  await state(p,bell[locale])
  await show('#walk:not(.in-activity)')
  if(mobile)await show(button('KeyB'))
  assert.deepEqual(await progress(),before)
  await snap('walk-after-reload')
  if(!mobile&&locale==='zh-CN'&&run.build.routes.singapore){
    await press('m')
    await click('#atlas [data-cities]')
    await click('#cities [data-city-id="singapore"]')
    await p.locator('meta[name="citypatch-city"][content="singapore"]').waitFor({state:'attached',timeout:155000})
    await p.locator('#city:enabled').waitFor({timeout:155000})
    await enter(ui)
    await state(p,copy[locale][0])
    await press('b')
    await state(p,'32 / 32')
    await press('b')
    await show('#walk:not(.in-activity)')
    assert.deepEqual(await progress(),before)
    await snap('singapore-on-foot')
    report.effects.isolation=['xian','singapore']
  }
}

async function street(ui){
  const {p,press,action,snap,report}=ui
  async function aim(dx,dy){
    await action('aim with the middle mouse button',async()=>{
      await p.mouse.move(420,210)
      await p.mouse.down({button:'middle'})
      try{await p.mouse.move(420+dx,210+dy)}
      finally{await p.mouse.up({button:'middle'})}
    })
  }
  await enter(ui)
  await state(p,'鱼尾狮公园')
  await press('b')
  await state(p,'32 / 32')
  await press('2')
  await state(p,'6 / 6')
  await aim(-55,78)
  await snap('promenade')
  await press('j')
  await state(p,'5 / 6')
  await state(p,'路人死亡')
  report.effects.pedestrian=await p.locator('#play-status').textContent()
  await snap('crowd-response')
  await press('e')
  await showWalking()
  await snap('after-impact')
  await goTo(ui,'ride-2')
  await state(p,'驾驶Hyundai IONIQ 5')
  await press('b')
  await state(p,'收起装备')
  await press('1')
  await state(p,'32 / 32')
  await aim(0,56)
  await snap('parked-car')
  await hold(ui,['KeyJ'],'KeyJ',async()=>{
    await state(p,'车辆起火',45000)
    report.effects.fire=await p.locator('#play-status').textContent()
  })
  await snap('engine-fire')
  await state(p,'车辆爆炸',45000)
  report.effects.explosion=await p.locator('#play-status').textContent()
  await snap('blast')
  await press('e')
  await showWalking()
  await snap('wreck')
  assert.doesNotMatch(await p.locator('#play-status').textContent(),/驾驶Hyundai IONIQ 5/)
  async function showWalking(){
    await p.waitForFunction(()=>!document.querySelector('#play-status').textContent.includes('收起装备'))
    await ui.show('#walk')
  }
}

async function station(ui){
  const {p,snap,report}=ui
  await enter(ui)
  await goTo(ui,'plugin-combat-breakwater','map')
  await state(p,'17 号演训场')
  await state(p,'中继站 0 / 3')
  await snap('station-deck')
  const read=await p.locator('#play-status').textContent()
  assert.match(read,/17 号演训场/)
  report.effects.station=read.trim()
  await goTo(ui,'start')
  await state(p,'鱼尾狮公园')
  await snap('returned-from-shore')
}

const xian={}
for(const locale of Object.keys(bell))for(const mobile of [false,true]){
  const language=locale==='zh-CN'?'':locale.toLowerCase()+'-'
  const key='xian-'+language+(mobile?'touch':'keyboard')
  xian[key]={city:'xian',mobile,locale,drive:practice}
}

export default {
  editions:[{city:'singapore',needsPlugins:['tank']},{city:'xian'}],
  city:'singapore',
  entries:{
    ...xian,
    keyboard:{drive:arms},
    street:{needsPlugins:['driving'],viewport:{width:960,height:540},drive:street},
    touch:{mobile:true,drive:arms},
    compact:{mobile:true,locale:'en',viewport:{width:320,height:568},drive:arms},
    landscape:{mobile:true,locale:'zh-TW',viewport:{width:844,height:390},drive:arms},
    station:{drive:station}
  }
}
