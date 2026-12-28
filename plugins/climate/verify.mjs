import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const copy={
  en:['Weather','Showers','Reset','Resume','Local time (SGT)','Time scale'],
  'zh-CN':['天气','阵雨','复原','继续漫游','当地时间（SGT）','时间流速'],
  'zh-TW':['天氣','陣雨','還原','繼續漫遊','當地時間（SGT）','時間流速']
}

async function drive(ui){
  const {p,report,locale,mobile,action,show,hide,click,press,snap}=ui
  const [title,showers,reset,resume,slider,pace]=copy[locale]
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

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  english:{locale:'en',drive},
  compact:{locale:'en',mobile:true,viewport:{width:320,height:568},drive},
  simplified:{locale:'zh-CN',mobile:true,drive},
  traditional:{locale:'zh-TW',drive}
}}
