import assert from 'node:assert/strict'
import {enter} from '../../tools/verification/enter.mjs'
import {goTo,state,walkTo} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const words={
  en:{start:'Hedge maze · Start timer',first:'Solve plaque · Seed',back:'Back',leave:'Back to hedge path',one:'Hedge maze · 1 / 3',zero:'Hedge maze · 0 / 3',hint:'Hint',reset:'Reset'},
  'zh-CN':{start:'绿篱迷宫 · 开始计时',first:'解开迷宫牌 · 种子',back:'返回',leave:'返回绿篱小径',one:'绿篱迷宫 · 1 / 3',zero:'绿篱迷宫 · 0 / 3',hint:'提示',reset:'重置'},
  'zh-TW':{start:'綠籬迷宮 · 開始計時',first:'解開迷宮牌 · 種子',back:'返回',leave:'返回綠籬小徑',one:'綠籬迷宮 · 1 / 3',zero:'綠籬迷宮 · 0 / 3',hint:'提示',reset:'重設'}
}
const arrow=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']
const vectors=[[1,0],[0,1],[-1,0],[0,-1]]
const bind=code=>'#deck [data-bind="'+code+'"]'

function playTime({p,report},seconds){
  return p.evaluate(({duration,limit})=>new Promise(resolve=>{
    let last,sum=0
    function frame(now){
      if(last!==undefined)sum+=Math.min(limit,now-last)
      last=now
      if(sum>=duration)resolve()
      else requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }),{duration:seconds*1000,limit:report.identity.software?200:100})
}

// Time held input against browser frames. The game runs its own clock.
async function hold(ui,key,dx,dy,seconds){
  const {p,mobile,action}=ui
  if(!mobile){
    await action('hold '+key,()=>p.keyboard.down(key))
    try{await playTime(ui,seconds)}
    finally{await action('release '+key,()=>p.keyboard.up(key))}
    return
  }
  const box=await p.locator('#stick').boundingBox()
  assert(box,'Missing maze stick')
  const cdp=await p.context().newCDPSession(p)
  const x=box.x+box.width/2,y=box.y+box.height/2
  const send=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  await action('hold stick '+key,async()=>{
    await send('touchStart',[{x,y,id:1}])
    await send('touchMove',[{x:x+dx*box.width*.35,y:y+dy*box.height*.35,id:1}])
  },'#stick')
  try{await playTime(ui,seconds)}
  finally{await action('release maze stick',()=>send('touchEnd',[]),'#stick');await cdp.detach()}
}

async function maze(ui){
  const {p,mobile,locale,press,click,show,hide,snap,action,report}=ui
  const copy=words[locale]
  const use=(key,code)=>mobile?click(bind(code)):press(key)
  await enter(ui)
  await goTo(ui,'plugin-canopy:maze')
  await state(p,copy.start)
  await snap('maze-entrance')
  await use('e','KeyE')
  await state(p,copy.zero)
  await snap('maze-timer')
  // Walk to the end of each hedge corridor before taking its turn.
  await hold(ui,'w',0,-1,2.95)
  await hold(ui,'a',-1,0,.92)
  await hold(ui,'w',0,-1,.92)
  await hold(ui,'d',1,0,.92)
  await walkTo(ui,copy.first)
  await state(p,copy.first)
  await use('e','KeyE')
  await state(p,copy.leave)
  await hide('#walk')
  if(mobile)assert.equal(await p.locator(bind('KeyE')).innerText(),copy.back)
  await playTime(ui,.82)
  await snap('seed-plaque')
  if(mobile)assert.equal(await p.locator(bind('KeyF')).innerText(),copy.hint)
  await use('f','KeyF')
  await snap('brass-path-hint')
  if(mobile)assert.equal(await p.locator(bind('KeyR')).innerText(),copy.reset)
  await use('r','KeyR')
  // Seed's engraved track, read from the green-ring board.
  for(const step of 'LLUURURUULDLULDLDLDDDLUUUURUL'){
    const direction='RDLU'.indexOf(step)
    const key=arrow[direction]
    if(mobile){
      await hold(ui,key,...vectors[direction],.046)
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    }else await action('trace plaque '+key,()=>p.keyboard.press(key,{delay:75}))
  }
  await state(p,copy.one)
  await show('#walk:not(.in-activity) nav')
  if(mobile)await hide(bind('KeyR'))
  await snap('stamp-and-path-restored')
  await action('reload city before finishing the timed round',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
  await enter(ui)
  await goTo(ui,'plugin-canopy:maze')
  await state(p,copy.start)
  report.effects.unfinished=await saved(p,'singapore','canopy')
  assert.deepEqual(report.effects.unfinished,{})
  await snap('fresh-round-after-reload')
}

export default {editions:[{city:'singapore'}],city:'singapore',entries:{
  english:{locale:'en',drive:maze},
  simplified:{drive:maze},
  traditional:{locale:'zh-TW',mobile:true,drive:maze}
}}
