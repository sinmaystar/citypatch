import {gameURL} from './game-url.mjs'
// Test the walk, shooting position, water and sculpture from multiple
// bearings without disabling passers-by or introducing a collision mesh.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='trial',w='1200',n='99']=process.argv.slice(2)
const folder='test/output/sg-lion/'+tag+'/'
mkdirSync(folder,{recursive:true})
const width=Number(w),height=Math.round(width*9/16)
const browser=await launch()
const page=await browser.newPage({viewport:{width,height}})
const report={errors:[],runs:[],frames:[]}
page.on('pageerror',e=>report.errors.push(String(e)))
page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('favicon'))report.errors.push(e.text().slice(-407))})
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:99000})
 await page.evaluate(()=>qa.manual())
 await page.click('#city')
 for(let side=0;side<12;side++){
   const run=await page.evaluate(side=>{
     const {g,step,advance,push,stop,clear,render}=qa
     clear()
     const a=(side+.19)*Math.PI/6
     g.arrive({x:-3060+6.293*Math.cos(a),z:-1303+6.293*Math.sin(a),y:2.08,yaw:a-Math.PI/2,pitch:-.192,raw:true,casual:true})
     g.sg.weather.set({mode:'clear',hour:15.583,rate:0})
     g.city.graphics.update(true)
     advance(8)
     if(!g.strolling){push('KeyT');step();stop('KeyT')}
     push('KeyW')
     let prev=g.p.y,maxStep=0,maxCam=0,near=99
     const levels=new Set(),pics=[],positions=[]
     for(let i=0;i<199;i++){
       const eye=g.camera.position.clone()
       step()
       const r=Math.hypot(g.p.x+3060,g.p.z+1303)
       near=Math.min(near,r)
       const cam=g.camera.position.distanceTo(eye)
       maxStep=Math.max(maxStep,Math.abs(g.p.y-prev));maxCam=Math.max(maxCam,cam);prev=g.p.y
       levels.add(g.p.y.toFixed(3));positions.push([i,r,g.p.y,cam])
       if(side%4===0&&[73,113,129,158,198].includes(i)){
         render();pics.push([side+'-'+i,g.renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]])
       }
     }
     stop('KeyW');advance(17)
     push('KeyS');advance(151);stop('KeyS')
     const end=Math.hypot(g.p.x+3060,g.p.z+1303)
     return {side,maxStep,maxCam,near,levels:[...levels],end,positions,pics,gl:g.renderer.getContext().getError()}
   },side)
   for(const [key,data] of run.pics)writeFileSync(folder+'walk-'+key+'.jpg',Buffer.from(data,'base64'))
   delete run.pics
   report.runs.push(run)
   console.log(side,run.near.toFixed(3),run.levels.join(','),run.end.toFixed(2),run.maxStep.toFixed(2),run.maxCam.toFixed(3))
 }
 const shot=await page.evaluate(()=>{
    const {g,step,push,stop,advance,clear,render}=qa;clear()
    g.arrive(g.plugins.query('photography.destination',{id:'lion'}))
    g.sg.weather.set({hour:14.63,mode:'clear',rate:0});g.city.graphics.update(true)
    push('KeyC');step();stop('KeyC');advance(35);render()
    push('KeyJ');step();stop('KeyJ');advance(2)
    return {score:g.plugins.records.photography.landmarks?.lion?.score,gl:g.renderer.getContext().getError()}
 })
 console.log('score',shot)
 report.shot=shot
 for(let i=0;i<Number(n);i+=6){
    const batch=await page.evaluate(frames=>{
       const {g,render,step}=qa
       return Array.from({length:frames},()=>{
         step();render()
         return [g.t,g.renderer.getContext().getError(),g.renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]]
       })
    },Math.min(6,Number(n)-i))
    for(const [t,gl,j] of batch){
      writeFileSync(folder+'jet-'+String(report.frames.length).padStart(3,'0')+'.jpg',Buffer.from(j,'base64'))
      report.frames.push({t,gl})
    }
 }
 assert.ok(shot.score>70)
 assert.equal(report.runs.length,12)
 for(const q of report.runs)assert.ok(q.near>2.22&&q.near<3.19&&q.end>4&&q.maxStep<.16&&!q.gl,'approach '+q.side)
 assert.deepEqual(report.errors,[])
 assert.ok(!report.frames.some(f=>f.gl))
}finally{
 await browser.close()
 writeFileSync(folder+'report.json',JSON.stringify(report))
}

