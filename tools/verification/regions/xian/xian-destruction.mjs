import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {enter} from '../../enter.mjs'
import {paintedDuration} from '../../pacing.mjs'
import {state} from '../../places.mjs'
import {saved} from '../../progress.mjs'

const house='34.2590222,108.9462991'
const away='34.2647274,108.9428466'

async function visit(ui,query,name){
  await ui.press('m')
  const queryBox='#places input[type=search]'
  await ui.show(queryBox)
  await ui.fill(queryBox,query)
  await ui.click('#places .atlas-entry:has-text("WGS84")')
  if(await ui.p.locator('#atlas #travel').isVisible())await ui.click('#travel')
  await ui.hide('#atlas')
  await paintedDuration(ui.p,450)
  return ui.snap(name)
}

function change(root,a,b){
  const read=frame=>PNG.sync.read(readFileSync(join(root,frame.name+'.png')))
  const {width,height,data}=read(a),after=read(b).data
  let delta=0,n=0
  for(let y=Math.floor(.43*height);y<height*.57;y++)for(let x=Math.floor(.435*width);x<width*.565;x++){
    const offset=(y*width+x)*4
    for(let i=offset;i<offset+3;i++){delta+=Math.abs(data[i]-after[i]);n++}
  }
  return Math.round(delta/n*10)/10
}

async function breach(ui){
  const {p,press,report,root,snap}=ui
  const unrelated=()=>Promise.all([saved(p,'singapore','combat'),saved(p,'xian','street-food')])
  await enter(ui)
  const before=await unrelated()
  await snap('bell-tower')
  const intact=await visit(ui,house,'intact')
  await press('b')
  await state(p,'短鳍冲锋枪 · 32 / 32')
  await press('2')
  await state(p,'游隼狙击枪 · 6 / 6')
  await paintedDuration(p,450)
  await press('j')
  await state(p,'5 / 6')
  await snap('impact')
  await press('e')
  await ui.show('#walk')
  await paintedDuration(p,650)
  await snap('opening')
  await visit(ui,away,'away')
  const returned=await visit(ui,house,'returned')
  const delta=change(root,intact,returned)
  report.effects.revisit={house,away,delta}
  assert(delta>3,'No visible change in the wall across the alley after travel')
  assert.deepEqual(await unrelated(),before)
}

export default {needsPlugins:['combat'],entries:{
  alley:{drive:breach,viewport:{width:1280,height:720}}
}}
