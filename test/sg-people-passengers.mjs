// QA only: render the crowd submitted by the scheduled passenger ferry.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {launch} from './launch.mjs'
import {captureURL} from './support/capture.mjs'

const tag=process.argv[2]??'ferry'
assert.match(tag,/^[a-z0-9_-]+$/i)
const out='test/output/sg-people/'+tag
const url=await captureURL()
mkdirSync(out,{recursive:true})
const browser=await launch()
try{
  const page=await browser.newPage({viewport:{width:1024,height:576}})
  const errors=[],states=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.waitForSelector('#city:enabled',{timeout:90000})
  await page.evaluate(()=>qa.manual())
  await page.click('#city')
  await page.keyboard.press('m')
  const pier=page.locator('[data-stop="pier-southern-islands-marina-south"]')
  await pier.click()
  await page.locator('#travel').click()
  await pier.waitFor({state:'hidden'})
  async function snapshot(name){
    const row=await page.evaluate(()=>{
      const {g}=qa
      qa.render()
      const passengers=g.sg.voyagers.filter(w=>w.role==='voyager'&&w.cast&&w.lastCast===g.t)
        .map(w=>({position:[w.x,w.y,w.z],projected:g.p.clone().set(w.x,w.y+1.02,w.z).project(g.camera).toArray()}))
      return {focus:g.plugins.id,near:g.near()?.text,...g.plugins.states.transit,player:g.p.toArray(),
        visible:g.hero.visible,record:g.plugins.records.transit,passengers,gl:g.renderer.getContext().getError()}
    })
    states.push({name,...row})
    await page.screenshot({path:out+'/'+name+'.png'})
    writeFileSync(out+'/crossing.json',JSON.stringify({states,errors},null,2))
    return row
  }
  await page.evaluate(()=>qa.advance(3))
  const dock=await snapshot('pier')
  assert.match(dock.near,/南部岛屿渡轮/)
  await page.keyboard.press('e')
  await page.evaluate(()=>{
    for(let i=0;i<720&&qa.g.plugins.id!=='transit';i++)qa.step()
    qa.advance(174)
  })
  const ride=await snapshot('aboard')
  assert.equal(ride.phase,'aboard')
  assert.equal(ride.kind,'ferry')
  assert.equal(ride.visible,false)
  assert.ok(ride.speed>0)
  await page.keyboard.down('ArrowRight')
  try{
    await page.evaluate(()=>{
      const {g}=qa
      for(let i=0;i<37;i++){
        qa.advance(5)
        const seen=g.sg.voyagers.filter(w=>{
          if(w.role!=='voyager'||!w.cast||w.lastCast!==g.t)return false
          const {x,y,z}=g.p.clone().set(w.x,w.y+1.02,w.z).project(g.camera)
          return z>0&&z<1&&Math.abs(x)<.85&&Math.abs(y)<.85
        })
        if(seen.length>=2)break
      }
    })
  }finally{await page.keyboard.up('ArrowRight')}
  const look=await snapshot('look-back')
  const visible=look.passengers.filter(({projected:[x,y,z]})=>z>0&&z<1&&Math.abs(x)<.85&&Math.abs(y)<.85)
  assert.ok(visible.length>=2,'the moving ferry needs visible seated guests')
  await page.keyboard.press('e')
  await page.evaluate(()=>qa.advance(30))
  const landing=await snapshot('ashore')
  assert.equal(landing.phase,'ashore')
  assert.equal(landing.visible,true)
  assert.equal(landing.record.to,ride.destination)
  assert.equal(landing.record.total,1)
  assert.ok(Math.hypot(landing.player[0]-dock.player[0],landing.player[2]-dock.player[2])>1000)
  assert.ok(states.every(state=>!state.gl))
  assert.deepEqual(errors,[])
  console.log('Ferry passed',ride.passengers.length,'passengers,',landing.record)
}finally{await browser.close()}
