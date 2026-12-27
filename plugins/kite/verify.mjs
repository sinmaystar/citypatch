import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state} from '../../tools/verification/places.mjs'

const words={
  en:{take:'Take the spool · Fly a kite',back:'Return the kite',line:'Line',follow:'Follow',lawn:'Lawn',boost:'Boost'},
  'zh-CN':{take:'接过线轮 · 放风筝',back:'交还风筝',line:'线长',follow:'跟随',lawn:'草坪',boost:'喷射'},
  'zh-TW':{take:'接過線輪 · 放風箏',back:'交還風箏',line:'線長',follow:'跟隨',lawn:'草坪',boost:'噴射'}
}
const use='#deck [data-bind="KeyE"]',view='#deck [data-bind="Space"]'

async function trim(ui,forward){
  const {p,mobile,action}=ui
  const key=forward?'w':'s'
  if(!mobile){
    await action('hold '+key,()=>p.keyboard.down(key))
    return ()=>action('release '+key,()=>p.keyboard.up(key))
  }
  const box=await p.locator('#stick').boundingBox()
  assert(box,'Flight stick missing')
  const session=await p.context().newCDPSession(p)
  const send=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  const x=box.x+box.width*.5,y=box.y+box.height*.5
  await action(forward?'push stick forward':'pull stick back',async()=>{
    await send('touchStart',[{x,y,id:1}])
    await send('touchMove',[{x,y:y+(forward?-.34:.34)*box.height,id:1}])
  },'#stick')
  return async()=>{
    await action('release flight stick',()=>send('touchEnd',[]))
    await session.detach()
  }
}

async function fly(ui){
  const {p,locale,mobile,press,click,show,snap,report}=ui
  const copy=words[locale]
  const line=new RegExp(copy.line+' ([0-9]+) m')
  const raw=()=>p.locator('#play-status').textContent()
  const metres=async()=>Number((await raw()).match(line)?.[1])
  const interact=()=>mobile?click(use):press('e')
  async function spool(forward,start){
    const release=await trim(ui,forward)
    try{
      await p.waitForFunction(({source,start,forward})=>{
        const text=document.querySelector('#play-status').textContent
        const value=Number(text.match(new RegExp(source))?.[1])
        return forward?value>=start+5:value<=start-5
      },{source:line.source,start,forward})
    }finally{await release()}
    return metres()
  }
  await enter(ui)
  await goTo(ui,'plugin-kite:green-roof')
  await state(p,copy.take)
  await snap('pick-up-spool')
  await interact()
  await state(p,copy.back)
  await state(p,line)
  await snap('kite-from-lawn')
  if(mobile)assert.equal(await p.locator(view).innerText(),copy.follow)
  const start=await metres()
  assert(start>0)
  const released=await spool(true,start)
  assert(released>=start+5)
  if(mobile)await click(view)
  else await press('Space')
  await state(p,copy.follow+' · '+copy.line)
  if(mobile)assert.equal(await p.locator(view).innerText(),copy.lawn)
  await snap('follow-kite')
  const extended=await metres()
  const reeled=await spool(false,extended)
  assert(reeled<=extended-5)
  await snap('reeled-in')
  await interact()
  await show('#walk:not(.in-activity) nav')
  if(mobile)assert.equal(await p.locator(view).innerText(),copy.boost)
  await state(p,copy.take)
  assert.doesNotMatch(await raw(),line)
  report.effects.line={start,released,extended,reeled}
  await snap('back-on-the-lawn')
}

export default {city:'singapore',editions:[{city:'singapore'}],entries:{
  english:{locale:'en',drive:fly},
  simplified:{drive:fly},
  traditional:{locale:'zh-TW',mobile:true,drive:fly}
}}
