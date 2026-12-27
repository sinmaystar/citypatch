import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {readCatalog} from '../../tools/locales.mjs'
import {saveKey} from '../../src/engine/progress.js'

const messages=readCatalog('plugins/garlands/locales')
const button=key=>'#deck [data-bind="'+key+'"]'
const morning=[2,2,0,1,1,0,2,2]
const flowers=['rose','marigold','jasmine']

async function records(p){
  return p.evaluate(({city,plugin,other})=>({
    coins:JSON.parse(localStorage.getItem(city)||'{}').coins??0,
    garland:JSON.parse(localStorage.getItem(plugin)),
    other:localStorage.getItem(other)
  }),{city:saveKey('singapore'),plugin:saveKey('singapore','garlands'),other:saveKey('hong-kong','garlands')})
}

async function weave(ui){
  const {p,locale,mobile,press,click,show,hide,snap,report,action}=ui
  const text=messages[locale]
  const act=async (key,code,label)=>{
    if(!mobile)return press(key)
    await p.locator(button(code)).filter({hasText:label}).waitFor()
    return click(button(code))
  }
  const interact=()=>mobile?click(button('KeyE')):press('e')
  const title=pattern=>text.patternTitle.replace('{pattern}',text['pattern.'+pattern])
  const progress=(flower,done)=>text.flowerProgress
    .replace('{flower}',text['flower.'+flowers[flower]]).replace('{current}',done).replace('{total}',morning.length)
  async function visit(){
    await enter(ui)
    await goTo(ui,'plugin-garlands:campbell-lane')
    if(!(await p.locator('#play-status').textContent()).includes(text.start))await walkTo(ui,text.start)
    await state(p,text.start)
  }
  async function complete(capture){
    let picked=2
    await state(p,progress(picked,0))
    for(const [index,flower] of morning.entries()){
      while(picked!==flower){
        await act('d','KeyF',text.flower)
        picked=(picked+1)%flowers.length
        await state(p,progress(picked,index))
      }
      await act('j','Mouse0',text.add)
      const result=index===morning.length-1?capture?text.prize.replace('{coins}','60'):text.complete:progress(picked,index+1)
      await state(p,result)
      if(capture&&index===3)await snap('four-flowers-threaded')
    }
  }

  await visit()
  await snap('stall')
  await interact()
  await state(p,title('morning'))
  await act('r','KeyR',text.pattern)
  await state(p,title('sunset'))
  await snap('pattern-switch')
  for(const next of ['window','free','morning']){
    await act('r','KeyR',text.pattern)
    await state(p,title(next))
  }
  await act('j','Mouse0',text.add)
  await state(p,progress(2,1))
  await act('k','Space',text.undo)
  await state(p,progress(2,0))
  await snap('flower-undone')
  await complete(true)
  report.effects.completed=await records(p)
  assert.deepEqual(report.effects.completed,{coins:60,garland:{completed:[0],last:morning},other:null})
  await snap('completed')
  await interact()
  await state(p,text.start)
  await show('#walk:not(.in-activity)')
  if(mobile)await hide(button('Mouse0'))
  await snap('walking-restored')

  await action('reload the same profile',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await visit()
  await snap('restored-garland-on-bench')
  assert.deepEqual(await records(p),report.effects.completed)
  await interact()
  await complete(false)
  report.effects.restored=await records(p)
  assert.deepEqual(report.effects.restored,report.effects.completed,'Repeat must retain the row without a second payout')
  await snap('repeat-without-payout')
  await interact()
  await state(p,text.start)
}

export default {city:'singapore',entries:Object.fromEntries(Object.keys(messages).flatMap(locale=>
  ['keyboard','touch'].map(mode=>[locale.toLowerCase()+'-'+mode,{locale,mobile:mode==='touch',drive:weave}])))}
