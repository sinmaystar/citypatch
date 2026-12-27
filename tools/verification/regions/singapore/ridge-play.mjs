import assert from 'node:assert/strict'
import {enter} from '../../enter.mjs'
import {recordApproach} from '../../motion.mjs'
import {goTo, state} from '../../places.mjs'
import {saved} from '../../progress.mjs'

function walk(ui,label,ms) {
  const {p, action} = ui
  return recordApproach(ui, () => action(label, async () => {
    await p.keyboard.down('w')
    try {
      await p.waitForTimeout(ms)
    } finally {
      await p.keyboard.up('w')
    }
  }))
}

async function duxton(ui) {
  const {p, press, show, snap, report, action} = ui
  await enter(ui)
  await goTo(ui, 'the-pinnacle-duxton', 'pinnacle-atlas')
  await state(p, '1G → Floor 50 · Rooftop skybridge')
  await snap('ground-floor')

  async function lift(level, name) {
    await press('e')
    await state(p, 'Lift to '+name+' · Floor '+level)
    await show('#walk:not(.in-activity)')
    await state(p, name+' · Floor '+level)
    await snap('floor-'+level)
  }

  await lift(50, 'Rooftop skybridge')
  await state(p, '1G → Floor 1 · Ground plaza')
  await press('r')
  await state(p, '1G → Floor 3 · Sports deck')
  await press('r')
  await state(p, '1G → Floor 26 · Sky garden')
  await lift(26, 'Sky garden')
  await state(p, '1G → Floor 1 · Ground plaza')
  await press('r')
  await state(p, '1G → Floor 3 · Sports deck')
  await lift(3, 'Sports deck')
  await state(p, '1G → Floor 1 · Ground plaza')
  await lift(1, 'Ground plaza')
  assert.deepEqual(await saved(p, 'singapore', 'lifts'), {})
  await goTo(ui, 'duxton-skybridge')
  await press('v')
  await snap('public-rooftop-view')
  // Rotate toward the terrace using the same drag as a desktop player.
  const viewport = p.viewportSize()
  await action('drag to face along the roof terrace', async () => {
    await p.mouse.move(viewport.width*.42, viewport.height*.47)
    await p.mouse.down()
    try {
      await p.mouse.move(viewport.width*.74, viewport.height*.54, {steps:12})
    } finally {
      await p.mouse.up()
    }
  }, '#world')
  await snap('turn-along-terrace')
  await walk(ui, 'walk along the roof', 1900)
  await snap('walked-roof-terrace')
  report.effects.floors = [1, 50, 26, 3, 1]
}

async function henderson(ui) {
  const {default:overlook}=await import('../../../../plugins/overlook/verify.mjs')
  await overlook.entries.english.drive(ui)
  await goTo(ui, 'henderson-waves')
  await walk(ui, 'walk beyond the main alcove', 2500)
  await ui.snap('walked-the-bridge')
}

export default {locale:'en',entries:{
  pinnacle:{drive:duxton,needsPlugins:['lifts']},
  henderson:{drive:henderson,needsPlugins:['overlook']}
}}
