import {gameURL} from './game-url.mjs'
// Repeatable in-engine exposures at the same lens and player position.
// The last frames are contiguous. No in-between images are synthesised.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {hhmm} from '../cities/singapore/render/solar.js'
const [tag='early',W=1280,sites='bay.sun,street.night',...requests]=process.argv.slice(2)
const width=Number(W.toString().split('x')[0]),height=Number(W.toString().split('x')[1])||Math.round(width*9/16)
const dir='test/output/sg-sun/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch()
const p=await browser.newPage({viewport:{width,height}})
import {views,options} from './sg-views.mjs'
const report={mode:'simulation',width,height,tag,errors:[],shots:[]}
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))report.errors.push(e.text().slice(0,880))})
p.on('pageerror',e=>report.errors.push(e.message))
try{
 await p.goto(gameURL(),{timeout:95000})
 await p.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:90000})
 if(await p.isVisible('#error'))throw Error(await p.textContent('#error'))
 await p.evaluate(()=>qa.manual())
 await p.click('#city')
 await p.keyboard.press('h')
 for(const req of sites.split(',')){
  const [site,...tail]=req.split('.'),chosen=tail.join('.')
  const entry=site.startsWith('print-')?await p.evaluate(key=>{
    const q=qa.g.plugins.query('photography.destination',{id:key})
    if(q)return [q.x,q.z,q.yaw,q.pitch,q.y,61]
 },site.slice(6)):views[site]
  if(!entry)throw Error(site)
  await p.evaluate(entry=>{
    const {g}=qa
    const [x,z,yaw,pitch,y,fov]=entry
    qa.clear()
    if(!qa.go(x,y,z,yaw,pitch))throw Error('Could not arrive at the capture point')
    const {camera}=g
    // Authored elevated plates use a fixed eye and an optional custom lens.
    if(y!=null){
      camera.position.set(x,g.p.y+1.65,z)
      camera.lookAt(x+Math.sin(yaw)*Math.cos(pitch),camera.position.y+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch))
      camera.near=Math.max(.35,Math.min(12,(camera.position.y-180)*.017))
    }
    if(fov)camera.fov=fov
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    g.updateLight();qa.render()
  },entry)
  for(const id of chosen?[chosen]:requests.length?requests:['day','sun','warm','pink','blue','night','storm']){
    const [hour,mode]=options[id]??[+id,'clear']
    if(!Number.isFinite(hour))throw Error(id)
    const res=await p.evaluate(({hour,mode,frames,settle})=>{
      const {g}=qa,gl=g.renderer.getContext(),canvas=g.renderer.domElement
      const weather=g.map.weather,lens=g.camera.clone(false)
      weather.set({hour,mode,rate:0})
      if(settle)for(let i=0;i<24;i++)qa.step()
      const info={s:weather.local,weather:weather.mode,alt:0,n:0,c:0,r:0,
        camera:lens.position.toArray(),fov:lens.fov,buffer:[canvas.width,canvas.height],software:g.software,frames:[],costs:[]}
      const fence=new Uint8Array(4)
      const shot=document.createElement('canvas')
      shot.width=canvas.width;shot.height=canvas.height
      const c=shot.getContext('2d')
      for(let i=0;i<frames;i++){
        if(i>0)qa.step()
        g.camera.copy(lens,false);g.camera.updateMatrixWorld(true);g.updateLight()
        const t=performance.now()
        qa.render();gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,fence)
        info.costs.push(performance.now()-t)
        if(i===0||frames>1&&i>=frames-4){
          c.drawImage(canvas,0,0)
          info.frames.push([i,shot.toDataURL().split(',')[1]])
        }
      }
      Object.assign(info,{alt:weather.altitude,n:weather.night,c:weather.cover,r:weather.rain})
      info.gl=gl.getError()
      info.lost=gl.isContextLost()
      return info
    },{hour,mode,frames:tag.includes('seq')?34:1,settle:/^final|^folio/.test(tag)})
    const {frames,...data}=res
    for(const [i,frame] of frames)writeFileSync(dir+site+'-'+id+(i?'-'+i:'')+'.png',Buffer.from(frame,'base64'))
    report.shots.push({site,id,...data})
    assert.equal(data.s,hhmm(hour))
    assert.equal(data.weather,mode)
    assert.ok(data.camera.every(Number.isFinite)&&data.buffer.every(n=>n>0))
    assert.ok(Number.isFinite(data.alt)&&frames.length>0)
    if(mode==='squall')assert.ok(data.r>.9)
    if(mode==='clear')assert.equal(data.r,0)
    assert.equal(data.gl,0)
    assert.ok(!data.lost)
    console.log(site,id,data.s,data.alt.toFixed(2),data.gl,Math.round(data.costs.at(-1))+'ms')
    if(report.errors.length)throw Error(report.errors.slice(0,2).join('\n'))
  }
 }
}finally{
 await browser.close()
 writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
 if(report.errors.length||report.shots.some(m=>m.gl)){console.error(report.errors.slice(0,3));process.exitCode=1}
}
