import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {recordApproach} from '../../tools/verification/motion.mjs'

const button=code=>'#deck [data-bind="'+code+'"]'

async function withTouch(ui,key,step){
  const {p,action}=ui
  const box=await p.locator(button(key)).boundingBox()
  assert(box,'Missing touch control '+key)
  const client=await p.context().newCDPSession(p)
  const point={x:box.x+box.width*.5,y:box.y+box.height*.5,id:1}
  try{
    await action('hold touch control '+key,()=>client.send('Input.dispatchTouchEvent',
      {type:'touchStart',touchPoints:[point]}),button(key))
    await step(async code=>{
      const next=await p.locator(button(code)).boundingBox()
      assert(next,'Missing touch control '+code)
      await action('hold second touch control '+code,async()=>{
        await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point,
          {x:next.x+next.width*.5,y:next.y+next.height*.5,id:2}]})
      },button(code))
    })
  }finally{
    await action('release touch controls',()=>client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}))
    await client.detach()
  }
}

async function parked(ui){
  await enter(ui)
  await goTo(ui,'tank-4','parked-atlas')
  await state(ui.p,'驾驶坦克')
}

async function dispatch(ui){
  const {p,mobile,click,show,hide,press,snap,report}=ui
  if(mobile){
    await click(button('menu-dispatch'))
    await show('#dispatch')
    const card='#dispatch [data-summon="Digit9"]'
    await p.locator(card+' img').evaluate(img=>img.decode())
    await snap('dispatch-card')
    await click(card)
    await hide('#dispatch')
  }else await press('9')
  await state(p,'坦克 已到')
  report.effects.dispatch=await p.locator('#play-status').textContent()
  await state(p,'驾驶坦克')
}

async function board(ui){
  const interact=()=>ui.mobile?ui.click(button('KeyE')):ui.press('e')
  await interact()
  await state(ui.p,'取消上车')
  if(ui.mobile)await ui.hide(button('KeyJ'))
  await interact()
  await state(ui.p,'驾驶坦克')
  await ui.snap('mount-cancelled')
  await recordApproach(ui,async()=>{
    await interact()
    await state(ui.p,'正在上车')
    await ui.show('#action:text-is("'+(ui.mobile?'':'E　')+'取消上车")')
    await ui.snap('mount-transition')
    await state(ui.p,/下车.*0 km\/h|0 km\/h.*下车/)
  })
  await ui.snap('boarded')
}

async function dismount(ui){
  const {p,mobile,snap}=ui
  if(mobile)await ui.click(button('KeyE'))
  else await ui.press('e')
  await p.waitForFunction(()=>!document.querySelector('#play-status')?.textContent?.includes('km/h'))
  if(mobile){
    await ui.hide(button('KeyJ')+':text-is("开炮")')
    await ui.hide(button('KeyK')+':text-is("放大")')
  }
  await snap('dismounted')
}

async function keyboard(ui){
  const {p,action,press,snap,report}=ui
  await parked(ui)
  await board(ui)
  await walkTo(ui,/(?:1[4-9]|[2-9]\d) km\/h/)
  report.effects.speed=await p.locator('#play-status').textContent()
  await snap('rolling')
  await action('hold brake',()=>p.keyboard.down('Space'))
  try{await state(p,/(?:^|\s)0 km\/h/)}
  finally{await action('release brake',()=>p.keyboard.up('Space'))}
  await action('hold gunner optic',()=>p.keyboard.down('k'))
  try{
    await state(p,'炮手视角')
    await snap('gunner-sight')
    await press('j')
    await state(p,'装填')
    report.effects.shell=await p.locator('#play-status').textContent()
    await snap('loading')
  }finally{await action('release gunner optic',()=>p.keyboard.up('k'))}
  await state(p,'就绪')
  await dismount(ui)
}

async function pointer(ui){
  const {p,action,snap,report}=ui
  await parked(ui)
  await dispatch(ui)
  await board(ui)
  const frame=await p.locator('#world').boundingBox()
  const x=frame.x+frame.width*.5,y=frame.y+frame.height*.5
  await action('hold right mouse on canvas',async()=>{
    await p.mouse.move(x,y)
    await p.mouse.down({button:'right'})
  },'#world')
  try{
    await state(p,'炮手视角')
    await snap('pointer-optic')
  }finally{await action('release right mouse',()=>p.mouse.up({button:'right'}))}
  await action('fire by clicking canvas',()=>p.mouse.click(x,y), '#world')
  await state(p,'装填')
  report.effects.shell=await p.locator('#play-status').textContent()
  await snap('pointer-fired')
  await state(p,'就绪')
  await dismount(ui)
}

async function touch(ui){
  const {p,snap,report}=ui
  await parked(ui)
  await dispatch(ui)
  await board(ui)
  await walkTo(ui,/(?:1[4-9]|[2-9]\d) km\/h/)
  await withTouch(ui,'Space',()=>state(p,/(?:^|\s)0 km\/h/))
  await withTouch(ui,'KeyK',async fire=>{
    await state(p,'炮手视角')
    await snap('touch-optic')
    await fire('KeyJ')
    await state(p,'装填')
    report.effects.shell=await p.locator('#play-status').textContent()
    await snap('touch-fired')
  })
  await state(p,'就绪')
  await dismount(ui)
}

export default {city:'singapore',entries:{
  keyboard:{drive:keyboard},
  pointer:{drive:pointer},
  touch:{needsPlugins:['ride-picker'],mobile:true,viewport:{width:845,height:390},drive:touch}
}}
