import assert from 'node:assert/strict'
import {PNG} from 'pngjs'
import {translator} from '../../src/engine/locale.js'
import {readCatalog} from '../../tools/locales.mjs'
import {enter} from '../../tools/verification/enter.mjs'
import {forward,state} from '../../tools/verification/places.mjs'
import {saved} from '../../tools/verification/progress.mjs'

const cities={singapore:'dawn','hong-kong':'dusk'}
const titles={en:'Cargo Shuffle','zh-CN':'码头移箱','zh-TW':'碼頭移箱'}
const catalog=readCatalog('plugins/cargo/locales')
const row='#atlas [data-destination="plugin-cargo:crane"]'
const button=key=>'#deck [data-bind="Key'+key.toUpperCase()+'"]'
// Each pair is a lift and a drop, numbered from the left.
const orders={
  dawn:['14 21 42','14 24 21 32 42 43','14 14 24 32 31 23 23 42 42 41'],
  dusk:['14 31 43','14 31 34 23 23 42 42','14 14 24 21 31 32 13 42 43 41']
}

async function reload({action,p,show}){
  await action('reload city',()=>p.reload({waitUntil:'domcontentloaded'}))
  await show('#city:enabled')
}

// Locate the continuous steel strip below the stacks in the actual frame.
// Its four equal bays stay put when the crane travels.
async function targets(ui){
  const {width,height,data}=PNG.sync.read(await ui.p.screenshot())
  let longest=0,left,base
  for(let y=Math.floor(height*.35);y<height*.85;y++){
    let run=0
    for(let x=0;x<width;x++){
      const i=(width*y+x)*4
      run=data[i]===33&&data[i+1]===62&&data[i+2]===84?run+1:0
      if(run>longest){longest=run;left=x-run+1;base=y}
    }
  }
  assert(longest>width*.32,'Missing dock strip')
  const step=longest/4
  ui.report.effects.dock={left,base,step}
  return async n=>{
    const x=left+(n-.5)*step,y=base-.25*step
    const {p,action,mobile}=ui
    await action((mobile?'tap':'click')+' bay '+n,()=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y),'#world')
  }
}

// The status changes when a transfer is accepted. Wait for the actual
// painted symbols to reach their slots before recording the finished load.
async function inspectLoad({p,report},heights){
  const {left,base,step}=report.effects.dock
  for(let attempt=0;attempt<12;attempt++){
    const png=PNG.sync.read(await p.screenshot())
    let matched=0
    for(const [i,height] of heights.entries())for(let j=0;j<height;j++){
      const x=Math.round(left+(i+.5)*step)
      const y=Math.round(base-(.257+j*.42)*step)
      const k=(y*png.width+x)*4
      if(png.data[k]===255&&png.data[k+1]===246&&png.data[k+2]===217)matched++
    }
    if(matched===heights.reduce((sum,n)=>sum+n,0))return
  }
  assert.fail('The last container did not settle into the stack')
}

async function visit(ui,city,number=1){
  const {p,mobile,press,show,hide,click,snap,locale}=ui
  const t=translator('cargo-proof',catalog,locale,assert.fail)
  const title=titles[locale],shift=cities[city]
  assert.equal(t('title'),title)
  assert.equal(await p.locator('html').getAttribute('lang'),locale)
  assert.equal(await p.locator('meta[name="citypatch-city"]').getAttribute('content'),city)
  const site=readCatalog('cities/'+city+'/locales/plugins/cargo')[locale]['sites.crane.name']
  await enter(ui)
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  const place=p.locator(row)
  assert((await place.innerText()).includes(site))
  await place.scrollIntoViewIfNeeded()
  await snap('map-'+city)
  await click(row)
  if(await p.locator('#atlas #travel').isVisible())await click('#travel')
  await hide('#atlas')
  await state(p,title)
  assert((await p.locator('#action').innerText()).includes(title))
  await snap('at-crane-'+city)
  const key=k=>mobile?click(button(k)):press(k)
  const see=(id,params)=>state(p,t(id,params))
  const round=n=>see('round',{shift:t(shift),number:n,total:3})
  // Wait for the counter. The target can already contain the same number of steps.
  const moves=count=>state(p,' · '+t('moves',{count})+' · ')
  const selected=bay=>see('selected',{bay})
  const log=best=>see('log',{scores:best.map(n=>n||'—').join(' / ')})
  async function start(){
    await key('e')
    await round(number)
    await see('goal')
    await see(mobile?'touch':'keyboard')
    await moves(0)
    if(mobile){
      for(const [k,id] of Object.entries({a:'left',d:'right',e:'exit',j:'lift',k:'undo',r:'reset'})){
        assert.equal(await p.locator(button(k)).innerText(),t(id))
      }
    }
    await snap('load-'+number+'-'+city)
  }
  async function exit(){
    await key('e')
    await show('#walk:not(.in-activity)')
    await state(p,title)
    assert(!(await p.locator('#play-status').textContent()).includes(t('goal')))
    if(mobile){
      await hide(button('j'))
      await show('#stick')
    }
    await snap('on-foot-'+city)
  }
  await start()
  const tap=await targets(ui)
  async function solve(index,best,extra=''){
    let current=1,count=0
    const pairs=(extra+orders[shift][index]).split(' ')
    await round(index+1)
    await see('par',{value:orders[shift][index].split(' ').length})
    async function use(n){
      if(mobile)return tap(n)
      while(current!==n){
        const left=(n-current+4)%4===3
        await key(left?'a':'d')
        current=(current-1+(left?3:1))%4+1
        await selected(current)
      }
      await key('j')
    }
    for(const pair of pairs){
      await use(Number(pair[0]))
      await state(p,new RegExp(catalog[locale].carrying.replace('{mark}','.+')))
      await use(Number(pair[1]))
      await moves(++count)
    }
    best[index]=count
    await see(index===2?'complete':extra?'clear':'perfect')
    if(mobile)assert.equal(await p.locator(button('j')).innerText(),t(index===2?'replay':'advance'))
    await log(best)
    assert.deepEqual(await saved(p,city,'cargo'),{shift,best})
    await inspectLoad(ui,index?[3,3,3]:[2,2,2])
    await snap('sorted-'+(index+1)+'-'+city)
  }
  return {key,see,tap,start,exit,solve,log,moves,selected,round,shift}
}

export async function play(ui){
  const {p,report,snap,mobile,click,show}=ui
  const {city}=report
  await click('#title [data-page="settings"]')
  const shake='#settings button[data-opt="shake"]'
  await show(shake)
  await click(shake)
  assert.equal((await saved(p,city)).shake,false)
  await click('#settings header button')
  const game=await visit(ui,city)
  const {tap,see,key,moves,exit,solve,shift}=game
  const before=await saved(p,city)
  const untouched=async()=>assert.deepEqual(await saved(p,city,'cargo'),{})
  await untouched()
  await tap(4)
  await see('empty')
  await tap(1)
  const mark=shift==='dawn'?'T':'D'
  await see('carrying',{mark:catalog[ui.locale][mark]})
  if(mobile)assert.equal(await p.locator(button('j')).innerText(),catalog[ui.locale].drop)
  await snap('lift')
  await tap(4)
  await moves(1)
  await inspectLoad(ui,[1,2,2,1])
  await snap('spare-in-use')
  await key('k')
  await see('undone')
  await moves(0)
  await key('j')
  await see('carrying',{mark:catalog[ui.locale][mark]})
  await exit()
  await untouched()
  await game.start()
  const best=[0,0,0]
  await solve(0,best)
  await key('j')
  await game.round(2)
  await key('j')
  await see('carrying',{mark:catalog[ui.locale][shift==='dawn'?'D':'T']})
  await key('d')
  await game.selected(2)
  await key('j')
  await see('full')
  await moves(0)
  await snap('full-bay')
  await key('r')
  await see('goal')
  await game.selected(1)
  await solve(1,best)
  await key('j')
  await game.round(3)
  await snap('last-load')
  await solve(2,best)
  await exit()
  await reload(ui)
  const back=await visit(ui,city)
  await back.log(best)
  await snap('restored-record')
  await back.exit()
  await forward(ui,()=>p.waitForFunction(title=>{
    const prompt=document.querySelector('#action')
    return prompt.hidden||!prompt.textContent.includes(title)
  },titles[ui.locale],{timeout:10000}))
  await snap('walk-past-crane')
  const restored=await saved(p,city,'cargo')
  assert.deepEqual(restored,{shift,best})
  const after=await saved(p,city)
  assert.equal(after.coins,before.coins)
  assert.equal(after.shake,before.shake)
  report.effects.cargo={restored,coins:[before.coins,after.coins],shake:[before.shake,after.shake]}
}

async function isolation(ui){
  const {p,click,show,report,snap}=ui
  async function change(city){
    await reload(ui)
    await click('#title [data-cities]')
    await show('#cities')
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),click('#cities [data-city-id="'+city+'"]')])
    await show('#city:enabled')
  }
  const first=await visit(ui,'singapore')
  await first.solve(0,[0,0,0])
  await first.exit()
  await change('hong-kong')
  const other=await visit(ui,'hong-kong')
  assert.deepEqual(await saved(p,'hong-kong','cargo'),{})
  await other.log([0,0,0])
  await other.solve(0,[0,0,0],'14 41 ')
  await other.exit()
  await change('singapore')
  const back=await visit(ui,'singapore',2)
  await back.log([3,0,0])
  await snap('independent-records')
  await back.exit()
  const home=await saved(p,'singapore','cargo'),away=await saved(p,'hong-kong','cargo')
  assert.deepEqual(home,{shift:'dawn',best:[3,0,0]})
  assert.deepEqual(away,{shift:'dusk',best:[5,0,0]})
  report.effects.cities={home,away}
}

const entries={}
for(const city of Object.keys(cities))for(const locale of Object.keys(titles))for(const mobile of [false,true]){
  const name=[city,locale.toLowerCase(),mobile?'touch':'keyboard'].join('-')
  const viewport=mobile&&locale==='zh-TW'?{width:852,height:393}:undefined
  entries[name]={city,locale,mobile,viewport,drive:play}
}
entries.isolation={city:'singapore',locale:'en',needs:['hong-kong'],drive:isolation}
export default {entries,editions:Object.keys(cities).map(city=>({city}))}
