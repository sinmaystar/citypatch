import {gameURL} from './game-url.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {launch} from './launch.mjs'
const [tag='draft',kind='all']=process.argv.slice(2)
const dir='test/output/sg-journal/'+tag
mkdirSync(dir,{recursive:true})
const report={errors:[],stops:[],sizes:[],covers:[],progress:[]}
const browser=await launch()
async function run(name,w,h,touch){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch})
 p.on('pageerror',e=>{console.error(e.stack?.slice(0,530));report.errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))report.errors.push(m.text().slice(0,500))})
 const go=async id=>touch?p.tap(id,{timeout:6100}):p.click(id,{timeout:6100})
 const snap=async label=>p.screenshot({path:dir+'/'+name+'-'+label+'.jpg',type:'jpeg',quality:94})
 const openAtlas=()=>touch?go('#map'):p.keyboard.press('m')
 async function boot(){
   await p.goto(gameURL())
   await p.waitForSelector('#city:enabled',{timeout:99000})
   await p.evaluate(()=>qa.manual());await go('#city')
   await p.evaluate(()=>qa.advance(8))
 }
 await boot()
 await openAtlas()
 await snap('map')
 await go('.openBook');await snap('first')
 const entry=await p.evaluate(()=>({id:document.querySelector('[aria-current=true]')?.dataset.walk,title:document.querySelector('.journal h2').textContent,library:document.querySelectorAll('[data-walk]').length}))
 assert.equal(entry.library,9)
 for(const [width,height] of touch?[[w,h],[852,393],[360,768],[320,677],[430,932]]:[[w,h],[1280,720],[1024,768],[822,624],[751,375]]){
   await p.setViewportSize({width,height})
   const state=await p.evaluate(()=>{
     const $=s=>document.querySelector(s)
     return {width:innerWidth,height:innerHeight,left:$('.journal').scrollLeft,overflow:$('.journal').scrollWidth-$('.journal').clientWidth,
        scroll:$('.journal').scrollHeight-$('.journal').clientHeight,active:$('.jrActions').getBoundingClientRect().bottom,
        bad:[...document.querySelectorAll('.jrStops strong,.jrActions button')].filter(q=>q.scrollWidth>q.clientWidth+1).map(q=>q.textContent)}
   })
   report.sizes.push(state)
   if(width<1000)await snap('width'+width)
   assert.ok(state.overflow<3,JSON.stringify(state))
 }
 await p.setViewportSize({width:w,height:h})
 const buttons=await p.locator('[data-walk]').evaluateAll(a=>a.map(q=>q.dataset.walk))
 for(const id of buttons){
    await go('[data-walk="'+id+'"]')
    const decoded=await p.locator('.journal header img').evaluate(async im=>{await im.decode();return im.naturalWidth})
    assert.ok(decoded>240,'missing cover: '+id)
    const q=await p.evaluate(()=>({name:document.querySelector('.journal h2').textContent,items:[...document.querySelectorAll('[data-leg]')].map(b=>[b.dataset.leg,b.innerText])}))
    report.covers.push([name,id,q])
    if(id==='cloud'||id==='shop')await snap(id)
 }
 await go('[data-walk=flower]');await go('[data-leg=malai]');await go('[data-trip-map]')
 const choice=await p.textContent('.choice strong')
 assert.ok(choice.includes('花摊'),choice)
 await go('nav [data-menu=journal]')
 await go('[data-trip-guide]')
 const progress=await p.evaluate(()=>({id:qa.g.plugins.records.journal.trip?.id,en:qa.g.waypoint?.name}))
 assert.equal(progress.id,'flower')
 await openAtlas();await go('nav [data-menu=journal]')
 await go('#stoptrip')
 assert.ok(await p.evaluate(()=>!qa.g.plugins.records.journal.trip&&!qa.g.waypoint))
 await go('[data-walk=shore]')
 await go('[data-trip-go]')
 const shot=async id=>{
   const info=await p.evaluate(id=>{
     const {g,advance,clear,push,step,stop}=qa
     g.city.graphics.update(true);clear()
     function tap(k){push(k);step();stop(k)}
     g.sg.weather.set({hour:id==='show'?20.06:14.5,rate:0,mode:'clear'})
     tap('KeyC');advance(36)
     const view=g.plugins.states.photography
     push('KeyJ');advance(1);stop('KeyJ')
     advance(7);tap('KeyC');advance(27)
     return {id,view:view?.caption,score:g.plugins.records.photography.landmarks?.[id]?.score,way:g.waypoint?.name,progress:g.plugins.records.journal.trip,gl:g.renderer.getContext().getError()}
   },id)
   report.progress.push(info);console.log('shot',JSON.stringify(info))
   assert.ok(info.score>0)
 }
 await shot('lion')
 await snap('advance')
 assert.equal(report.progress.at(-1).progress.focus,'clock')
 await openAtlas();await go('.openBook')
 assert.equal(await p.getAttribute('.jrStops button[aria-pressed=true]','data-leg'),'clock')
 if(!touch){
   for(const id of ['clock','civic','durians','show']){
      await go('[data-trip-go]');await shot(id)
      await openAtlas();await go('nav [data-menu=journal]')
   }
   await snap('earned')
   const download=p.waitForEvent('download',{timeout:7000})
   await go('#souvenir');await (await download).saveAs(dir+'/01.jpg')
 }
 if(kind!=='short'&&!touch){
    for(const id of buttons){
      const keys=report.covers.find(r=>r[0]===name&&r[1]===id)[2].items
      for(const [key] of keys){
        await go('[data-walk="'+id+'"]');await go('[data-leg="'+key+'"]')
        await go('[data-trip-go]')
        const a=await p.evaluate(()=>{
           const {g,clear,advance}=qa;clear();const start=g.p.clone()
           g.city.graphics.update(true);advance(45)
           return {from:start.toArray(),to:g.p.toArray(),shift:start.distanceTo(g.p),prompt:g.near()?.text,title:document.querySelector('#play-status').textContent,gl:g.renderer.getContext().getError()}
        })
        report.stops.push({id,key,...a})
        if(a.gl||!Number.isFinite(a.shift))throw Error(key+' '+JSON.stringify(a))
        if(!a.prompt||a.shift>1)console.log(key,a.shift.toFixed(2),a.prompt)
        await openAtlas();await go('nav [data-menu=journal]')
      }
    }
 }
 await go('[data-walk=cloud]');await go('[data-leg=train]');await go('[data-trip-go]')
 const ride=await p.evaluate(()=>{
    const {g,advance,clear,step,push,stop}=qa;clear();advance(20)
    const note=g.near()?.text
    const tap=k=>{push(k);step();stop(k);step()}
    tap('KeyE')
    for(let i=0;i<700&&g.plugins.id==='skytrain'&&(g.plugins.records.journal.distances.skytrain??0)<40;i++){
       if(i===57)tap('KeyQ')
       if(i===120)tap('KeyQ')
       step()
    }
    const a={note,apm:g.plugins.id==='skytrain',meters:g.plugins.records.journal.distances.skytrain}
    tap('KeyE');advance(125);return {...a,leg:g.plugins.records.journal.trip?.focus}
 })
 console.log(ride);assert.equal(ride.meters,40)
 await boot();const s=await p.evaluate(()=>({metres:qa.g.plugins.records.journal.distances.skytrain,plan:qa.g.plugins.records.journal.trip?.id,site:qa.g.waypoint?.name}))
 report.progress.push(s);assert.equal(s.metres,40);assert.equal(s.plan,'cloud')
 await p.close()
}
try{
 if(!kind.includes('phone'))await run('desktop',1456,868,false)
 if(!kind.includes('desk'))await run('phone',393,852,true)
}finally{
 await browser.close()
 writeFileSync(dir+'/report.json',JSON.stringify(report,null,2))
}
assert.deepEqual(report.errors,[])
