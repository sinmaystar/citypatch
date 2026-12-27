import assert from 'node:assert/strict'
import {withBrowser,doctor,journey} from '../tools/verification/browser.mjs'
import {identify} from '../tools/verification/session.mjs'
import {planDrive} from '../tools/verification/proof.mjs'
import {enter} from '../tools/verification/enter.mjs'
import {goTo,state} from '../tools/verification/places.mjs'
import {recordApproach} from '../tools/verification/motion.mjs'
import wheel from '../plugins/wheel/verify.mjs'

const [id,...requested]=process.argv.slice(2)

async function hold(ui,key,ms){
  await ui.action('hold '+key,()=>ui.p.keyboard.down(key))
  try{await ui.p.waitForTimeout(ms)}
  finally{await ui.action('release '+key,()=>ui.p.keyboard.up(key))}
}

async function turn(ui,direction){
  await hold(ui,direction,425)
}

async function museum(ui){
  await enter(ui)
  await goTo(ui,'artscience-museum')
  await state(ui.p,'ArtScience Museum')
  await ui.press('v')
  await ui.snap('from-the-bridge')
  await turn(ui,'ArrowLeft')
  await ui.snap('along-the-helix')
  await recordApproach(ui,()=>hold(ui,'w',1900))
  await ui.snap('bridge-approach')
  await goTo(ui,'the-helix-south')
  await ui.snap('promenade-approach')
}

async function sands(ui){
  await enter(ui)
  await goTo(ui,'marina-bay-sands')
  await state(ui.p,'Marina Bay Sands')
  await ui.press('v')
  await ui.snap('from-the-waterfront')
  await turn(ui,'ArrowRight')
  await ui.snap('waterfront-turn')
  await goTo(ui,'plugin-lifts:skypark')
  await state(ui.p,'Go to the SkyPark Observation Deck')
  await ui.snap('tower-lobby')
  await ui.press('e')
  await state(ui.p,'Sands SkyPark · Floor 56',85000)
  await state(ui.p,'Take the lift down')
  await ui.snap('observation-deck')
  await recordApproach(ui,()=>turn(ui,'ArrowLeft'))
  await ui.snap('observation-deck-turn')
  await ui.press('e')
  await state(ui.p,'Go to the SkyPark Observation Deck',85000)
  await ui.snap('back-at-the-tower')
}

async function esplanade(ui){
  await enter(ui)
  await goTo(ui,'esplanade-theatres-on-the-bay')
  await state(ui.p,'Esplanade Theatres on the Bay')
  await ui.press('v')
  await ui.snap('promenade')
  await recordApproach(ui,()=>hold(ui,'w',2100))
  await ui.snap('towards-the-courtyard')
  await ui.action('hold Shift for the terrace stairs',()=>ui.p.keyboard.down('Shift'))
  try{await hold(ui,'w',25000)}
  finally{await ui.action('release Shift',()=>ui.p.keyboard.up('Shift'))}
  await ui.snap('terrace-stairs-forward')
  await hold(ui,'ArrowLeft',785)
  await ui.snap('terrace-stairs-turn')
  await goTo(ui,'plugin-spectacles-outdoor-stage')
  await state(ui.p,'Start rehearsal')
  await ui.snap('lighting-desk')
  for(const cue of ['Tide','Sunset','Violet night','Blackout']){
    await ui.press('e')
    await state(ui.p,'Rehearsal · '+cue)
    await ui.snap('cue-'+cue.toLowerCase().replace(' ','-'))
  }
  await state(ui.p,'Start rehearsal')
}

async function flyer(ui){
  const press=key=>key==='ArrowRight'
    ?recordApproach(ui,async()=>{
      await ui.press(key)
      await ui.p.waitForTimeout(1500)
    })
    :ui.press(key)
  await wheel.entries['en-keyboard'].drive({...ui,press})
}

const paths={museum,sands,esplanade,flyer}
const cases=requested.length?requested:Object.keys(paths)
assert(cases.every(key=>Object.hasOwn(paths,key)),'Choose museum, sands, esplanade or flyer')
assert.equal(new Set(cases).size,cases.length,'Choose each route once')
const run=await identify(id)
const city='singapore',locale='en'
const plan=planDrive(run,cases.map(id=>({name:'bayviews',id,city,locale})))
await withBrowser(async browser=>{
  plan.doctor(await doctor(id,browser,city,true))
  for(const key of cases){
    await journey(run,browser,'bayviews',key,paths[key],{
      city,locale,viewport:{width:1920,height:1080},
    },plan.attempt)
  }
})
await plan.complete()
