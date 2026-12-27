// Enter from the live city map, take the photo, read the volume both
// ways, return it and walk through both aisles and all four stair flights.
import {fieldSurvey} from './sg-build-field.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
const touch=process.argv.includes('--touch')
const portrait=process.argv.includes('--portrait')
const settings={touch,height:portrait?847:touch?395:undefined}
const {start,close,page,shot,ticks,key,walk,records,errors,out}=await fieldSurvey('books',settings)
const frames=process.argv.includes('--frames')
const theta=.667,c=Math.cos(theta),s=Math.sin(theta)
function local(x,z){return [-3192.125+c*x-s*z,-2416.6625+s*x+c*z]}
async function go(a,b,y=2.142,stairs=false){
 const [x,z]=local(a,b)
 const result=await page.evaluate(([x,z,y,stairs])=>{
   const {g}=qa
   const points=[]
   qa.clear()
   g.strolling=false
   qa.push('KeyW')
   const range=()=>Math.hypot(g.p.x-x,g.p.z-z)
   let fail='',maxStep=0,flight=0
   for(let j=0;j<1250&&range()>.122;j++){
      const old=g.p.clone()
      g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
      qa.step()
      maxStep=Math.max(maxStep,g.p.distanceTo(old))
      points.push(g.p.toArray())
      flight+=Number(g.air)
      if((!stairs&&Math.abs(y-g.p.y)>.369)||maxStep>.312){fail='abrupt step';break}
   }
   qa.clear()
   for(let i=0;i<29;i++)qa.step()
   if(range()>.417)fail='missed target'
   if(Math.abs(y-g.p.y)>.227)fail='wrong level'
   if(stairs&&flight)fail='feet off steps'
   return {points,x,z,actual:g.p.toArray(),maxStep,flight,fail}
 },[x,z,y,stairs])
 walk.push(result)
 if(result.fail){
    await shot('blocked')
    assert.fail(JSON.stringify({...result,points:result.points.length}))
 }
}
async function turn(a,b,pitch){
 await page.evaluate(([x,z,pitch])=>{
    const {g}=qa
    g.yaw=Math.atan2(x-g.p.x,g.p.z-z);g.pitch=pitch;g.lastLook=g.t
    qa.advance(38)
 },[...local(a,b),pitch])
}
const result=()=>page.evaluate(()=>{
 const b=qa.g.plugins.states.bindery
 return {active:b.active,page:b.page,opening:b.progress,turn:b.turning,mode:qa.g.touch,illustration:b.illustration}
})
async function sequence(n,name){
 const data=await page.evaluate(n=>{
   const rows=[],tmp=document.createElement('canvas')
   const w=tmp.width=352,h=tmp.height=198
   const g=tmp.getContext('2d',{willReadFrequently:true})
   const sample=()=>{
      g.drawImage(qa.g.renderer.domElement,0,0,w,h)
      return g.getImageData(0,0,w,h).data
   }
   qa.render()
   let last=sample()
   for(let i=0;i<n;i++){
      qa.step();qa.render()
      const now=sample()
      let delta=0,high=0
      for(let j=0;j<now.length;j+=4){
         const d=Math.abs(now[j]-last[j])+Math.abs(now[j+1]-last[j+1])+Math.abs(now[j+2]-last[j+2])
         delta+=d
         if(d>240)high++
      }
      const k=qa.g.plugins.states.bindery
      rows.push({page:k.page,t:k.turning,delta:delta/(3*w*h),high:high/(w*h),gl:qa.g.renderer.getContext().getError()})
      last=now
   }
   return rows
 },n)
 writeFileSync(out+'/leaf-'+name+'.json',JSON.stringify(data))
 console.log('Page motion',name,Math.max(...data.map(v=>v.delta)),Math.max(...data.map(v=>v.high)))
 assert.ok(data.every(v=>!v.gl&&v.delta<28&&v.high<.117))
}
function paperCoverage(name){
 const {width,height,data}=PNG.sync.read(readFileSync(out+'/'+name+'.png'))
 const narrow=width/height<1.04
 const minX=Math.floor(width*(narrow?.28:.54)),maxX=Math.floor(width*(narrow?.72:.74))
 const minY=Math.floor(height*.3),maxY=Math.floor(height*.72)
 let paper=0
 for(let y=minY;y<maxY;y++)for(let x=minX;x<maxX;x++){
    const i=(y*width+x)*4,r=data[i],g=data[i+1],b=data[i+2]
    if(r>196&&g>178&&b>146&&r-g>=5&&g-b>=8)paper++
 }
 return paper/((maxX-minX)*(maxY-minY))
}
const tap=async (u,v,n=46)=>{
 const {width,height}=page.viewportSize()
 await page.touchscreen.tap(width*u,height*v)
 await ticks(n)
}
try{
 await start()
 await page.keyboard.press('m')
 await page.fill('#streetQuery','百胜楼')
 await page.click('.browse button:first-child')
 await page.click('#travel')
 await ticks(45)
 await shot('Entry')
 await key('c',25)
 const s=await shot('Front')
 assert.match(s.label,/百胜楼/)
 await key('j',9)
 const photo=await page.evaluate(()=>{
   const {plugins}=qa.g
   return {score:plugins.query('photography.record',{summary:true}).landmarks.books?.score,
     caption:plugins.states.photography.caption}
 })
 console.log('First frame',photo);assert(photo.score>=70)
 await key('c',28)
 await go(39.211,-30.017)
 await go(39.211,-35.54)
 await turn(39.211,-39.967,-.166)
 assert.match((await shot('Beneath')).near,/翻看/)
 if(touch){
    const b=await page.locator('[data-bind=KeyE]').boundingBox()
    assert(b,'interaction key available')
    await page.touchscreen.tap(b.x+b.width*.5,b.y+b.height*.5)
    await ticks(37)
 }else await key('e',34)
 const initial=await result()
 console.log(initial);assert(initial.active)
 await shot('River')
 const wall=paperCoverage('Beneath'),pageInk=paperCoverage('River')
 console.log('Parchment coverage',wall,pageInk)
 assert.ok(pageInk>.34&&pageInk-wall>.21,'The open book needs visible parchment over the shop')
 if(portrait){
    await tap(.5,.058,27)
    assert.ok((await result()).illustration)
    await shot('Frontispiece')
    await tap(.5,.058,27)
    assert.equal((await result()).illustration,false)
 }
 if(frames){
    await page.keyboard.press('ArrowRight')
    await sequence(15,'lift')
 }else if(touch)await tap(.83,.54,15);else await key('ArrowRight',15)
 const partial=await result()
 assert(partial.turn>0&&partial.turn<1)
 await shot('Fold')
 if(frames)await sequence(28,'settle')
 else await ticks(28)
 assert.equal((await result()).page,1)
 await shot('Garden')
 if(touch)await tap(.794,.934);else await key('d',44)
 assert.equal((await result()).page,2)
 await shot('Tides')
 if(touch)await tap(.83,.361);else await key('Space',44)
 assert.equal((await result()).page,3)
 await shot('Letter')
 if(frames){
    await page.keyboard.press('ArrowLeft')
    await sequence(44,'reverse')
 }else if(touch)await tap(.18,.451);else await key('ArrowLeft',44)
 assert.equal((await result()).page,2)
 if(touch)await tap(.5,.939);else await key('e',38)
 assert(!(await result()).active)
 await shot('Release')
 if(!touch){
   await go(39.211,-37.695)
   await turn(40.002,-37.577,-.079)
   await shot('Reader')
   for(const [x,z] of [[42.737,-37.705],[42.673,-33.875],[39.293,-33.777],[35.697,-33.79],[35.656,-37.672],[39.19,-37.642],[39.211,-30.174],[40.114,-16.374]])await go(x,z)
   for(let j=1;j<=4;j++){
      const h=2.142+3.968*j
      const a=j%2?40.114:37.117,z=j%2?-3.635:-16.36
      await go(a,z,h,true)
      await turn(31.624,-4.183,-.31)
      await shot('Floor'+(j+1))
      if(j<4)await go(j%2?37.117:40.114,z,h)
   }
   await go(38.791,-19.121,18.014)
   await turn(76.471,-39.17,.622)
   await shot('Roof')
   await go(37.117,-16.36,18.014)
   for(let j=4;j>=1;j--){
      const h=2.142+3.968*(j-1)
      const a=j%2?40.114:37.117,z=j%2?-16.36:-3.635
      await go(a,z,h,true)
      if(j>1)await go(j%2?37.117:40.114,z,h)
   }
   await go(39.071,-26.771)
   await go(83.721,-26.771)
   await shot('Road')
 }
 console.log({route:walk.reduce((v,p)=>v+p.points.length,0),air:walk.reduce((v,p)=>v+p.flight,0),errors,shots:records.length})
 assert.deepEqual(errors,[])
}finally{await close()}
