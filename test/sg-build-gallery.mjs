/* global shots */
import {strict as assert} from 'node:assert'
import {launch} from './launch.mjs'
import {writeFileSync} from 'node:fs'
const root=new URL('./sg-build-output/resort/',import.meta.url)
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:1380,height:922}})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.stack))
 await page.goto(new URL('index.html',root).href)
 const capture=async name=>{
  await page.evaluate(async()=>{for(const image of document.images)await image.decode()})
  const overflow=await page.evaluate(()=>document.body.scrollWidth-innerWidth)
  assert.ok(overflow<=0,'Viewport overflow '+overflow)
  writeFileSync(new URL(name+'.jpg',root),await page.screenshot({quality:90,type:'jpeg'}))
 }
 await capture('review-wide')
 const magnify=async(name,dragDivider)=>{
    await page.locator('#zoom').click()
    const box=await page.locator('#cycleLayer').boundingBox()
    const drag=async(from,to)=>{
       await page.mouse.move(box.x+from*box.width,box.y+.46*box.height)
       await page.mouse.down()
       await page.mouse.move(box.x+to*box.width,box.y+.61*box.height,{steps:6})
       await page.mouse.up()
    }
    await drag(.283,.411)
    const state=await page.evaluate(()=>{
       const style=id=>getComputedStyle(document.getElementById(id))
       return {layers:['cycles','game'].map(id=>[style(id).transform,style(id).transformOrigin]),
        x:style('wipe').getPropertyValue('--u'),y:style('wipe').getPropertyValue('--v')}
    })
    assert.deepEqual(state.layers[0],state.layers[1])
    assert.ok(Math.abs(parseFloat(state.x)-37.2)<1.5)
    assert.ok(Math.abs(parseFloat(state.y)-35)<1.5)
    if(dragDivider){
       await drag(.47,.63)
       assert.ok(Math.abs(+await page.locator('#ratio').inputValue()-63)<2)
       await drag(.63,.47)
    }
    await page.keyboard.press('z')
    assert.equal(await page.locator('#zoom').textContent(),'恢复原图')
    await capture(name)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#zoom').textContent(),'放大 2×')
 }
 await magnify('review-detail',true)
 await page.locator('#mode').click()
 await page.locator('#next').click()
 await page.waitForURL(/#atrium$/)
 await capture('review-side')
 await page.setViewportSize({width:395,height:840})
 await page.locator('#prev').click()
 await page.waitForURL(/#hull$/)
 await capture('review-mobile')
 await magnify('review-detail-mobile',false)
 await page.locator('#mode').click()
 await page.keyboard.press('ArrowLeft')
 await page.waitForURL(/#[a-zA-Z0-9]+$/)
 await capture('review-mobile-wipe')
 const destinations=await page.evaluate(()=>[...document.querySelectorAll('#jump option')].map(e=>+e.value))
 for(const n of destinations){
  await page.selectOption('#jump',String(n))
  await page.waitForFunction(n=>location.hash==='#'+shots[n].key, n)
  const state=await page.evaluate(n=>({
    active:document.getElementById('label').textContent,
    expected:shots[n].label,overflow:document.body.scrollWidth-innerWidth,
    source:document.getElementById('scene').getAttribute('href'),
    scene:shots[n].scene+'.blend'
  }),n)
  assert.equal(state.active,state.expected)
  assert.equal(decodeURIComponent(state.source),'./'+state.scene)
  assert.ok(state.overflow<=0,'Navigation overflows on '+state.expected)
 }
 console.log(destinations.length,'site selectors and Blender source links checked')
 for(const id of process.argv.slice(2)){
  const count=await page.evaluate(async id=>{
   const site=shots.filter(q=>q.id==id)
   const rows=site.map(p=>'<figure><img src="./cycles-'+p.key+'.png"><img src="../'+p.key+'.png"><span>'+p.key+'</span></figure>')
   document.body.innerHTML=rows.join('')
   for(const e of document.images)await e.decode()
   return site.length
  },id)
  assert.ok(count)
  await page.addStyleTag({content:'body{padding:0}figure{display:flex;width:100%;aspect-ratio:32/9;border-block:1px solid #fafafa}figure img{position:relative;width:50%;height:auto}figure span{right:12px}'})
  await page.setViewportSize({width:1112,height:Math.ceil(1112*9/32*count)})
  await capture('review-'+id)
  console.log(id,count,'pairs checked')
 }
 assert.equal(failures.length,0,failures.join('\n'))
 console.log('Local gallery images, layout, view switches and keyboard passed')
}finally{await browser.close()}

