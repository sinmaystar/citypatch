import {readCatalog} from '../../tools/locales.mjs'
import {translator} from '../../src/engine/locale.js'
import assert from 'node:assert/strict'
import {hold} from '../../tools/verification/hold.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

const button=code=>'#deck [data-bind="'+code+'"]'
// Assemble patterns from the local catalogs. Select destinations and controls
// by stable IDs first, then require the displayed text in the chosen language.
function route(site){
 return async function dive(ui){
  const {p,mobile,click,press,show,hide,snap,report,locale}=ui
  const translate=translator('plugin:diving',readCatalog('plugins/diving/locales'),locale)
  const core=translator('core',readCatalog('src/engine/locales'),locale)
  const place=readCatalog('cities/'+report.city+'/locales/plugins/diving')[locale]['sites.'+site+'.name']
  assert(place)
  const pattern=text=>text.split('NUM').map(part=>part.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&')).join('(\\d+(?:\\.\\d+)?)')
  const metres=translate('depth',{depth:'NUM'}),air=translate('air',{time:'NUM'})
  const submerged=new RegExp('· '+pattern(metres+' · '+air))
  const echo=new RegExp(pattern(translate('sonarEcho',{place,distance:'NUM'})))
  const depthReached=new RegExp('· '+pattern(metres+' · '+air).replace('(\\d+(?:\\.\\d+)?)','([2-9]\\d*(?:\\.\\d+)?|1\\d+(?:\\.\\d+)?)'))
  const status=()=>p.locator('#play-status').textContent()
  const input=(key,code)=>mobile?click(button(code)):press(key)
  await enter(ui)
  await goTo(ui,'plugin-diving-'+site,'dive-map')
  await state(p,core('atlas.arrived',{place:translate('destination',{place})}))
  await snap('dive-entry')
  if(mobile)assert.equal(await p.locator(button('KeyZ')).innerText(),translate('dive'))
  await input('z','KeyZ')
  await state(p,submerged)
  await state(p,translate(mobile?'surveyTouch':'surveyKeys'))
  await state(p,echo)
  assert((await status()).match(submerged))
  if(mobile){
    await show(button('Space'))
    await show(button('KeyQ'))
  }
  await snap('intro')
  await hold(ui,['w','z'],'KeyZ',()=>state(p,depthReached))
  const deeper=(await status()).match(submerged)
  assert(deeper&&Number(deeper[1])>=2)
  assert(Number(deeper[2])<96)
  await snap('swam-deeper')
  // Start listening before the tap. A nearby echo can return on the very
  // next paint, before a second round trip to the browser completes.
  await Promise.all([state(p,translate('ping')),input('q','KeyQ')])
  await state(p,echo)
  const range=(await status()).match(echo)
  assert(range&&Number(range[1])>0)
  report.effects.submerged={depth:Number(deeper[1]),air:Number(deeper[2]),sonarRange:Number(range[1])}
  await snap('sonar')
  await hold(ui,['Space'],'Space',()=>state(p,new RegExp(pattern(translate('surfaced',{depth:'NUM',time:'NUM'})))))
  await show('#walk:not(.in-activity)')
  if(mobile){
    await show('#stick')
    await hide(button('KeyQ'))
    assert.notEqual(await p.locator(button('Space')).textContent(),translate('ascend'))
  }
  const surface=await status()
  assert.doesNotMatch(surface,submerged)
  report.effects.surface=surface.trim()
  await snap('surface')
}

}

const shelf=route('bedok-shelf'),harbour=route('harbour-buoy')
export default {
  city:'singapore',
  entries:{
    desktop:{drive:shelf},
    touch:{mobile:true,drive:shelf},
    'harbour-keyboard':{city:'hong-kong',locale:'en',drive:harbour},
    'harbour-touch':{city:'hong-kong',locale:'zh-TW',mobile:true,drive:harbour}
  }
}
