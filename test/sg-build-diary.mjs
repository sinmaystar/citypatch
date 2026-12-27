/* global records, stops */
import {strict as assert} from 'node:assert'
import {launch} from './launch.mjs'
import {writeFileSync} from 'node:fs'
const root=new URL('./sg-build-output/resort/',import.meta.url)
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:1472,height:906},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 const capture=async name=>{
   await page.evaluate(async()=>{await document.getElementById('image').decode()})
   const data=await page.screenshot({type:'jpeg',quality:90})
   writeFileSync(new URL('walk-'+name+'.jpg',root),data)
 }
 await page.goto(new URL('walkthrough.html',root).href)
 const ids=await page.evaluate(()=>records.map(q=>[q.key,q.sites.map(v=>v.id)]))
 const check=async()=>{
    const data=await page.evaluate(async()=>{
      const f=document.getElementById('image')
      await f.decode()
      return {href:f.src,link:document.getElementById('full').href,width:f.naturalWidth,
        overflow:document.body.scrollWidth-innerWidth,point:document.getElementById('marker').getAttribute('transform')}
    })
    assert.equal(data.link,data.href);assert.ok(data.width>=1400)
    assert.ok(data.overflow<=0,'evidence overflow '+data.overflow)
    assert.doesNotMatch(data.point,/NaN/)
    return data.href
 }
 const open=async key=>{
   await page.evaluate(key=>location.hash=key,key)
   await page.waitForFunction(key=>location.hash==='#'+key&&document.querySelector('#image').getAttribute('src').split('/').at(-1)===key.split('/')[1]+(key.endsWith('eye')?'Eye':'')+'.png',key)
 }
 let seen=0
 for(const [i,[route,stops]] of ids.entries()){
   for(const [j,stop] of stops.entries()){
      await open(route+'/'+stop);assert.match(await check(),new RegExp('/'+stop+'[.]png$'))
      if([12,7,2,5][i]===j)await capture(route)
      seen++
   }
 }
 await open('arrival/ForestValley')
 await page.keyboard.press('n')
 await page.waitForURL(/#arrival\/ForestValley\/night$/)
 await page.keyboard.press('c')
 await page.waitForURL(/#arrival\/ForestValley\/night\/eye$/)
 assert.match(await check(),/inn-G\/ForestValleyEye.png$/)
 await page.keyboard.press('ArrowRight')
 await page.waitForURL(/#arrival\/Vortex\/night\/eye$/)
 await capture('night')
 await page.setViewportSize({width:390,height:844})
 await page.locator('#prev').tap()
 await page.waitForURL(/#arrival\/ForestValley\/night\/eye$/)
 await check();await capture('mobile')
 const image=await page.locator('#image').boundingBox()
 const x=image.x+.78*image.width,y=image.y+.53*image.height
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-79,y+4,{steps:7});await page.mouse.up()
 await page.waitForURL(/#arrival\/Vortex\/night\/eye$/)
 await page.setViewportSize({width:335,height:736})
 for(const [i,[k,v]] of ids.entries()){
    await page.locator('#routes button').nth(i).tap()
    await page.waitForURL(new RegExp('#'+k+'/'+v[0]+'$'))
    await check()
 }
 await capture('compact')
 await page.locator('#compare').tap()
 await page.waitForURL(/index.html#readers/)
 assert.match(await page.title(),/CityPatch/)
 await page.locator('#walk').tap()
 await page.waitForURL(/walkthrough.html#books\/River/)
 await check()
 await page.locator('#concourse').tap()
 await page.waitForURL(/concourse\/index.html$/)
 const airportCheck=async()=>{
   const q=await page.evaluate(async()=>{
     const element=document.getElementById('image')
     await element.decode()
     return {src:element.src,link:document.getElementById('full').href,width:element.naturalWidth,
       box:document.body.scrollWidth-innerWidth,
       current:document.querySelector('#contents button[aria-current=true]').textContent,
       label:document.getElementById('label').textContent}
   })
   assert(q.box<=0,'Airport overflow '+q.box)
   assert(q.width>=1536)
   assert.equal(q.src,q.link)
   assert(q.current.endsWith(q.label))
   return q.src
 }
 await airportCheck()
 await capture('sin-compact')
 await page.locator('#routes button').last().tap()
 await page.waitForURL(/#train\/Gate$/)
 await page.locator('#night').tap()
 await page.waitForURL(/#train\/Gate\/night$/)
 await page.locator('#next').tap()
 await page.waitForURL(/#train\/Rail\/night$/)
 await airportCheck()
 await capture('sin-train')
 await page.setViewportSize({width:1512,height:968})
 const shots=await page.evaluate(()=>stops.flatMap(q=>q.shots.flatMap((items,k)=>items.map(({dest},j)=>({
    target:'#'+q.route+'/'+q.name+(k?'/night':''),dest,j,slider:items.length>1
 })))))
 for(const q of shots){
   await page.evaluate(({target,j,slider})=>{
      location.hash=target
      if(slider){
         const s=document.getElementById('slide')
         s.value=j;s.dispatchEvent(new Event('input',{bubbles:true}))
      }
   },q)
   await page.waitForFunction(dest=>document.getElementById('image').src.endsWith(dest),q.dest)
   await airportCheck()
   if(q.target==='#train/Leaf'&&q.j===7)await capture('sin-doors')
   if(q.target==='#link/JewelBridge/night')await capture('sin-link')
 }
 assert.equal(shots.length,80)
 await page.keyboard.press('n')
 await page.waitForURL(/#train\/Exit$/)
 await page.keyboard.press('ArrowLeft')
 await page.waitForURL(/#train\/Leaf$/)
 await page.locator('#slide').press('Home')
 assert.match(await airportCheck(),/Leaf00.png$/)
 await page.locator('#slide').press('End')
 assert.match(await airportCheck(),/Leaf11.png$/)
 await page.locator('#compare').click()
 await page.waitForURL(/resort\/index.html#arrivals$/)
 await page.locator('a[href="../concourse/index.html"]').click()
 await page.waitForURL(/concourse\/index.html$/)
 await page.locator('#back').click()
 await page.waitForURL(/walkthrough.html#arrival\/Arrivals$/)
 await check()
 console.log(shots.length,'airport views, lift, door progression, return to walkthrough passed.')
 assert.deepEqual(errors,[])
 console.log(seen,'field views and four routes. Keyboard, camera, swipe, day/night and gallery links passed.')
}finally{await browser.close()}

