import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {enter} from '../../enter.mjs'
import {goTo,state} from '../../places.mjs'
import {garage} from '../../../../src/models/vehicles/fleet/cars.js'

const sampled=['altis','ioniq5','alphard','prius','rav4','gr86']
const title=id=>garage.find(car=>car.id===id).title

async function lighting({p,press,click,show,hide,action,snap},night){
  await press('n')
  await show('#weatherbox')
  await click('[data-hour="'+(night?'20.01667':'13.066')+'"]')
  await click('[data-sky="clear"]')
  await action('fix the photographed time with the weather menu',()=>p.locator('#pace').selectOption('0'),'#pace')
  await snap('weather')
  await click('#accept')
  await hide('#weatherbox')
}

async function select({p,fill,click},id){
  await fill('#motFind',title(id))
  await click('#motItems [data-id="'+id+'"]')
  assert.equal(await p.locator('#motItems [data-id="'+id+'"]').getAttribute('aria-pressed'),'true')
}

async function gallery(ui){
  const {p,press,click,show,snap,action}=ui
  await enter(ui)
  await press('Shift+8')
  await show('#motRoom')
  for(const id of sampled){
    await select(ui,id)
    await click('#motSpin')
    await snap(id+'-front')
    const box=await p.locator('#motOrbit').boundingBox()
    const x=box.x+box.width*.5,y=box.y+box.height*.5
    await action('orbit to rear three-quarter view',async()=>{
      await p.mouse.move(x,y)
      await p.mouse.down()
      try{await p.mouse.move(x-211,y+6,{steps:8})}
      finally{await p.mouse.up()}
    },'#motOrbit')
    await snap(id+'-rear')
  }
}

async function hold({p,action},key,description,run){
  await action(description,()=>p.keyboard.down(key))
  try{await run()}
  finally{await action('release '+key,()=>p.keyboard.up(key))}
}

async function street(ui,night){
  const {p,press,click,show,hide,snap,report}=ui
  const speed=pattern=>state(p,pattern)
  await enter(ui)
  await lighting(ui,night)
  await goTo(ui,'cecil-street')
  await press('v')
  for(let frame=1;frame<=4;frame++){
    await wait(360)
    await snap('traffic-'+frame)
  }
  await goTo(ui,'start')
  if(await p.locator('#view').getAttribute('aria-pressed')==='true')await press('v')
  const chosen=night?['ioniq5','alphard']:sampled
  for(const id of chosen){
    await goTo(ui,'start')
    await press('Shift+8')
    await show('#motRoom')
    await select(ui,id)
    await click('#motTake')
    await hide('#motors')
    await state(p,title(id)+' 已到')
    await snap(id+'-arrival')
    const prompt='驾驶'+title(id)
    if(!(await p.locator('#play-status').textContent()).includes(prompt)){
      await hold(ui,'d','walk right to reach the car door',()=>state(p,prompt))
    }
    await snap(id+'-kerb')
    await press('e')
    await state(p,'跟车视角')
    await wait(1400)
    await snap(id+'-chase')
    await hold(ui,'w','drive forward in chase view',async()=>{
      await speed(/(?:^|\s)[1-9]\d km\/h/)
      await snap(id+'-moving')
      await snap(id+'-moving-next')
    })
    await hold(ui,'Space','hold the foot brake',()=>speed(/(?:^|\s)0 km\/h/))
    await press('f')
    await state(p,'驾驶席 · 右舵')
    await snap(id+'-cockpit')
    await press('e')
    await state(p,'已下车 · '+title(id))
    report.effects.exits??=[]
    report.effects.exits.push(id)
    await snap(id+'-exit')
  }
}

const viewport={width:1920,height:1080}
const streetPlugins=['climate','traffic']
export default {needsPlugins:['driving'],entries:{
  gallery:{drive:gallery,viewport},
  day:{drive:ui=>street(ui,false),viewport,needsPlugins:streetPlugins},
  night:{drive:ui=>street(ui,true),viewport,needsPlugins:streetPlugins}
}}
