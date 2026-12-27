import {gameURL} from './game-url.mjs'
// Inspect the live showroom through its own controls, independent of
// the current release on the local test server. See sg-cars-play.mjs.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import assert from 'node:assert/strict'
const [tag='studio',W='1600',which='all',kind='gallery-front,side,back']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const width=+W,height=Math.round(width*.61)
const output='test/output/sg-cars/'+tag+'/'
mkdirSync(output,{recursive:true})
const browser=await launch(),errors=[],runs=[]
const page=await browser.newPage({viewport:{width,height}})
page.on('pageerror',e=>errors.push(e.stack))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
try{
 page.setDefaultTimeout(6000)
 await page.goto(gameURL(),{timeout:102000})
 await page.waitForSelector('#city:enabled',{timeout:112000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 await page.evaluate(()=>{qa.g.arrive({x:-3814.2,z:-313.116,raw:true,y:2.13,casual:true,yaw:-1.013,pitch:-.15});qa.advance(28)})
 await page.keyboard.press('Shift+8')
 await page.waitForSelector('#motRoom')
 await page.waitForTimeout(690)
 const ids=which==='all'?garage.map(s=>s.id):which.split(',')
 await page.locator('#motOrbit').waitFor()
 const box=await page.locator('#motRoom').boundingBox()
 const at=[box.x+.536*box.width,.54*height]
 const clip={x:Math.ceil(box.x+.012*box.width),y:Math.ceil(box.height*.211),width:Math.floor(.976*box.width),height:Math.floor(.619*box.height)}
 const poses=kind.slice(8).split(',')
 assert(ids.length&&poses.length)
 assert(ids.every(id=>garage.some(car=>car.id===id)),'Expected current garage IDs')
 assert(poses.every(p=>/^[a-z]+$/.test(p)),'Expected named gallery views')
 for(const id of ids){
    await page.locator('[data-id="'+id+'"]').click()
    let theta=2.194,lift=.176,door=false
    for(const key of poses){
       if(door!==(key==='door')){await page.locator('#motDoor').click();door=!door}
       const [a,b]=({side:[1.571,.047],back:[.739,.218],front:[2.194,.176],nose:[3.142,.085],roof:[2.35,.831],tail:[0,.133],door:[1.217,.317],low:[-1.928,.018],left:[-1.334,.081]})[key]
       if(a!==theta||b!==lift){
          await page.mouse.move(...at);await page.mouse.down()
          await page.mouse.move(at[0]+(a-theta)/.0068,at[1]+(b-lift)/.005)
          await page.mouse.up()
       }
       await page.waitForTimeout(door?627:b===lift?111:344)
       theta=a;lift=b
       await page.screenshot({type:'png',path:output+id+'-'+key+'.png',clip})
    }
    if(door)await page.locator('#motDoor').click()
    const info=await page.evaluate(()=>[qa.g.renderer.getContext().getError(),document.querySelector('#motModel').textContent])
    assert.equal(info[0],0)
    const title=garage.find(car=>car.id===id).title
    assert(info[1]&&title.endsWith(info[1]),'Displayed a different model from '+id)
    runs.push({id,info});console.log(id,info)
 }
 assert.equal(runs.length,ids.length)
 assert.deepEqual(errors,[])
}finally{
 writeFileSync(output+'report.json',JSON.stringify({runs,errors},null,2))
 await browser.close()
}
