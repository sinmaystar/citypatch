import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import assert from 'node:assert/strict'
const [tag='early',modes='desktop,portrait,landscape']=process.argv.slice(2)
const sizes={desktop:[1520,920],portrait:[393,852],landscape:[852,393],compact:[1140,715],phone:[360,702],tall:[768,1024],panoramic:[1920,900],full:[1920,1080],wide:[1920,810]}
const out='test/output/sg-garage/'+tag+'/'
mkdirSync(out,{recursive:true})
const browser=await launch(),errors=[],runs=[]
const page=await browser.newPage({viewport:{width:1440,height:870}})
page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL ERROR/.test(m.text()))if(!/favicon/.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,740))}})
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack?.slice(0,610))})
const shot=async k=>{await page.waitForTimeout(467);await page.screenshot({path:out+k+'.png'})}
try{
 page.setDefaultTimeout(8000)
 await page.goto(gameURL(),{timeout:99000})
 await page.waitForSelector('#city:enabled',{timeout:92000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 await page.evaluate(()=>{const {g}=qa;g.arrive({x:-3814.2,z:-313.116,raw:true,y:2.13,casual:true,yaw:-1.013,pitch:-.15});qa.advance(28)})
 await page.keyboard.press('Shift+8')
 await page.waitForSelector('#motRoom')
 const count=await page.locator('#motItems button[data-id]').count()
 console.log('models',count)
 for(const mode of modes.split(',')){
   const [width,height]=sizes[mode]
   await page.setViewportSize({width,height})
   await page.locator('#motFind').fill('')
   await page.locator('[data-filter="0"]').click()
   await page.locator('[data-id="altis"]').click()
   await page.waitForTimeout(516)
   await shot(mode+'-altis')
   await page.locator('#motFind').fill('iOnIq 5')
   await page.locator('[data-id="ioniq5"]').click()
   await page.locator('[aria-label="胭脂红"]').click()
   await page.locator('#motDoor').click()
   await shot(mode+'-door')
   await page.locator('#motDoor').click()
   await page.locator('#motCab').click()
   await shot(mode+'-interior')
   await page.locator('#motCab').click()
   await page.locator('#motFind').fill('')
   await page.locator('[data-filter="3"]').click()
   await page.locator('[data-id="evoque"]').click()
   await page.locator('[aria-label="深海蓝"]').click()
   await shot(mode+'-evoque')
   const dimensions=await page.evaluate(()=>{
      const nodes=['#motItems','#motRoom','#motOrbit','#motTake','#motDims','.car-buttons','#paints']
      const overlap=[]
      const rects=nodes.map(s=>document.querySelector(s).getBoundingClientRect())
      for(let i=3;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
       const {left:l,top:t,right:r,bottom:b}=rects[i],{left:x,top:y,right:a,bottom:f}=rects[j]
       if(Math.min(r,a)-Math.max(l,x)>4&&Math.min(b,f)-Math.max(t,y)>4)overlap.push([nodes[i],nodes[j]])
      }
      return {gl:qa.g.renderer.getContext().getError(),overflow:rects.some(q=>q.x<-1||q.right>innerWidth+1||q.y<-1||q.bottom>innerHeight+1),overlap}
   })
   console.log(mode,JSON.stringify(dimensions));runs.push({mode,...dimensions})
 }
 await page.locator('#motTake').click()
 const chosen=await page.evaluate(()=>{
    qa.advance(19)
    const {g}=qa
    const delivery=g.vehicles.find(body=>body.id==='delivery')
    const car=g.scene.getObjectByName('plugin/driving').children.find(root=>root.userData.carSpec?.id===delivery?.spec.id&&root.position.distanceTo(delivery.p)<.001)
    return [g.plugins.records.driving.favourite,delivery?.spec.id,car?.userData.enamel,g.near()?.text]
 })
 console.log('called',chosen)
 await shot('called')
 if(chosen[3]?.includes('Rover')){
   await page.keyboard.press('e')
   await page.evaluate(()=>qa.advance(151))
   await page.keyboard.press('f')
   await page.evaluate(()=>qa.advance(28))
   assert.equal(await page.evaluate(()=>qa.g.plugins.states.driving.active),'evoque')
   await shot('driving')
 }
 assert.deepEqual(chosen.slice(0,3),['evoque','evoque',0x17457c])
 assert.equal(count,garage.length)
 assert.deepEqual(errors,[])
 for(const row of runs){assert(!row.gl&&!row.overflow);assert.deepEqual(row.overlap,[])}
}finally{
 writeFileSync(out+'report.json',JSON.stringify({errors,runs},null,2))
 await browser.close()
}
