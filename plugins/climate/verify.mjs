import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const copy={
  en:['Weather','Showers','Reset','Resume','Local time (SGT)','Time scale'],
  'zh-CN':['天气','阵雨','复原','继续漫游','当地时间（SGT）','时间流速'],
  'zh-TW':['天氣','陣雨','還原','繼續漫遊','當地時間（SGT）','時間流速']
}
const monthLabel={en:'Sunlight in','zh-CN':'日照月份','zh-TW':'日照月份'}

async function drive(ui){
  const {p,report,locale,mobile,action,show,hide,click,press,snap}=ui
  const [title,showers,reset,resume,standard,pace]=copy[locale]
  const monthly=report.city==='xian',slider=monthly?standard.replace('SGT','CST'):standard
  async function panel(){
    if(mobile){
      await click('#map')
      await click('#atlas [data-menu="weatherbox"]')
    }else await press('n')
    await show('#weatherbox')
    await hide('#walk')
    assert.equal(await p.locator('#weatherbox').getAttribute('aria-label'),title)
    assert.equal(await p.locator('#sundial').getAttribute('aria-label'),slider)
    const scale=p.locator('#weatherbox').getByRole('combobox',{name:pace,exact:true})
    assert.equal(await scale.count(),1,'Missing accessible time scale name in '+locale)
    const selector=p.locator('#weatherbox').getByRole('combobox',{name:monthLabel[locale],exact:true})
    assert.equal(await selector.count(),Number(monthly))
    assert.equal(await p.locator('#revert').innerText(),reset)
    assert.equal(await p.locator('#accept').innerText(),resume)
    const overflow=await p.locator('#weatherbox').evaluate(panel=>{
      const out=[]
      for(const el of [panel,...panel.querySelectorAll('button,select,input')]){
        if(!el.getClientRects().length)continue
        const r=el.getBoundingClientRect()
        if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
          el.scrollWidth>el.clientWidth+2)out.push({label:el.id||el.textContent,w:el.scrollWidth,box:[r.left,r.top,r.right,r.bottom]})
      }
      return out
    })
    assert.deepEqual(overflow,[])
  }
  const time=()=>p.locator('#now').innerText()
  await enter(ui)
  await panel()
  const initial=await time()
  await snap('opened')
  if(monthly)return daylight(ui,panel,initial)
  await click('#weatherbox [data-hour="19.32"]')
  assert.equal(await time(),'19:19')
  await snap('twilight')
  await click('#revert')
  assert.equal(await time(),initial)
  await click('[data-sky="squall"]')
  assert.equal(await p.locator('#skystate').innerText(),showers)
  await click('#weatherbox [data-hour="13.066"]')
  await action('pause the sky using the time scale selector',()=>p.locator('#pace').selectOption('0'))
  assert.equal(await time(),'13:03')
  await snap('rain')
  await click('#accept')
  await hide('#weatherbox')
  await show('#walk')
  await snap('walking-in-rain')
  const record=await saved(p,report.city,'climate')
  assert.deepEqual(record,{hour:13.066,mode:'squall',rate:0})
  assert.equal((await saved(p,report.city)).climate,undefined)
  assert.deepEqual(await saved(p,'hong-kong','climate'),{})
  await action('reload the city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await panel()
  await show('[data-sky="squall"][aria-pressed="true"]')
  assert.equal(await time(),'13:03')
  assert.equal(await p.locator('#skystate').innerText(),showers)
  assert.equal(await p.locator('#pace').inputValue(),'0')
  await snap('restored')
  if(mobile)await click('#accept')
  else await press('Escape')
  await show('#walk')
  await hide('#weatherbox')
  report.effects.climate={record,initial,title,showers}
}

async function daylight(ui,panel,initial){
  const {p,report,action,show,hide,click,snap}=ui
  const choose=value=>action('select lighting month '+value,()=>p.locator('#sunmonth').selectOption(String(value)))
  const time=()=>p.locator('#now').innerText()
  const jump=n=>click('#weatherbox .hour-jumps [data-hour]:nth-child('+n+')')
  assert.equal(await p.locator('#sunmonth').inputValue(),'9')
  await choose(12)
  assert.equal(await time(),initial)
  await jump(4)
  assert.equal(await time(),'17:21')
  await snap('december')
  await click('#revert')
  assert.equal(await time(),initial)
  assert.equal(await p.locator('#sunmonth').inputValue(),'9')
  await jump(4)
  assert.equal(await time(),'18:30')
  await choose(6)
  await click('[data-sky="clear"]')
  await action('pause local time',()=>p.locator('#pace').selectOption('0'))
  await jump(4)
  assert.equal(await time(),'19:42')
  await snap('june')
  await click('#accept')
  await hide('#weatherbox')
  await show('#walk')
  await snap('sunset')
  const record=await saved(p,'xian','climate')
  assert.deepEqual(record,{month:6,hour:19.7,rate:0,mode:'clear'})
  assert.deepEqual(await saved(p,'singapore','climate'),{})
  await action('reload local sunlight',()=>p.reload({waitUntil:'domcontentloaded'}))
  await p.locator('#city:enabled').waitFor({timeout:155000})
  await enter(ui)
  await panel()
  assert.equal(await p.locator('#sunmonth').inputValue(),'6')
  assert.equal(await p.locator('#pace').inputValue(),'0')
  assert.equal(await time(),'19:42')
  await show('[data-sky="clear"][aria-pressed="true"]')
  await snap('restored')
  for(const [n,expected] of [[2,'12:45'],[3,'17:02'],[5,'20:18']]){
    await jump(n)
    assert.equal(await time(),expected)
  }
  await jump(1)
  assert.equal(await time(),'05:53')
  await click('#accept')
  await hide('#weatherbox')
  await show('#walk')
  await snap('sunrise')
  report.effects.climate={record,initial}
}

export default {city:'singapore',editions:[{city:'singapore'},{city:'xian'}],entries:{
  english:{locale:'en',drive},
  compact:{locale:'en',mobile:true,viewport:{width:320,height:568},drive},
  simplified:{locale:'zh-CN',mobile:true,drive},
  traditional:{locale:'zh-TW',drive},
  'xian-sun':{city:'xian',locale:'zh-CN',drive},
  'xian-touch':{city:'xian',locale:'zh-TW',mobile:true,drive},
  'xian-compact':{city:'xian',locale:'en',mobile:true,viewport:{width:320,height:568},drive}
}}
