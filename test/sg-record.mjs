import {gameURL} from './game-url.mjs'
// Make an offline geometry archive from the same objects and transforms
// used by the game. No screenshot sprites and no external tile service.
import {launch} from './launch.mjs'
import {appendFileSync,renameSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import stations from '../cities/singapore/art/sg-island/stations.mjs'
import {exportThree} from '../cities/singapore/art/sg-island/capture.mjs'
const names=process.argv.slice(2).filter(x=>!x.startsWith('-'))
const inventory=process.argv.includes('--inventory'),fast=process.argv.includes('--lean')
const w=1440,out='test/output/sg-island'
mkdirSync(out,{recursive:true})
const browser=await launch(),page=await browser.newPage({viewport:{width:w,height:810}})
page.on('console',e=>{if(e.type()==='error'||e.text().startsWith('Captured'))console.warn(e.text().slice(0,330))})
page.on('pageerror',e=>console.log('Error',e.message.slice(0,321)))
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:69000})
 await page.evaluate(()=>qa.manual())
 await page.click('#city')
 let file,size=0
 await page.exposeFunction('pour',text=>{
   const bytes=Buffer.from(text,'base64')
   appendFileSync(file,bytes);size+=bytes.length
 })
 for(const name of names){
   const station=stations[name]
   if(!station)throw Error('No coordinates for '+name)
   const [x,y,z,i,j,k,mm]=station,start=Date.now()
   const result=await page.evaluate(([x,y,z,i,j,k,mm])=>{
    const {g,hud}=qa,s=g.sg
    const yaw=Math.atan2(i-x,z-k),pitch=Math.atan2(j-y,Math.hypot(i-x,k-z))
    g.arrive({x,z,y:y-1.56,yaw,pitch,raw:true})
    g.city.graphics.update(true)
    hud.hidden=true
    for(let n=0;n<4;n++)qa.step()
    g.camera.position.set(x,y,z);g.camera.lookAt(i,j,k)
    g.camera.fov=2*Math.atan(10.125/mm)*180/Math.PI
    g.camera.updateProjectionMatrix();g.camera.updateMatrixWorld(true)
    g.sky(g.t,g.camera,g.p)
    qa.render();g.scene.updateMatrixWorld(true)
    const items={}
    g.scene.traverseVisible(m=>{
      if(!m.isMesh||!m.geometry.attributes.position)return
      const {geometry:b,material:a}=m
      const t=Array.isArray(a)?a[0]:a
      const key=(m.isInstancedMesh?'INST ':'')+Object.keys(b.attributes).sort().join(' ')+(t?.name?' / '+t.name:'')
      const rec=items[key]??={meshes:0,instances:0,faces:0,samples:[],color:t?.color?.getHexString()}
      rec.meshes++;rec.instances+=m.count||1
      rec.faces+=Math.floor((b.index?.count||b.attributes.position.count)*(m.count||1)/3)
      if(rec.samples.length<6&&!rec.samples.includes(m.name))rec.samples.push(m.name||m.parent?.name||'anonymous')
    })
    return items
   },station)
   if(name!=='island')await page.screenshot({path:out+'/'+name+'-realtime.png'})
   writeFileSync(out+'/'+name+'-mesh.json',JSON.stringify(result,null,2))
   console.log(name,'inventory',Object.keys(result).length,'kinds')
   if(inventory)continue
   file=out+'/'+name+'.wire.tmp'
   writeFileSync(file,new Uint8Array(0));size=0
   const info=await page.evaluate(exportThree,{name,station,fast})
   renameSync(file,out+'/'+name+'.wire')
   writeFileSync(out+'/'+name+'-info.json',JSON.stringify(info,null,2))
   console.log(name,info.count,'meshes',info.objects,'objects',info.triangles,'potential triangles',Math.round(size/1048576)+' MB',((Date.now()-start)*.001).toFixed(1)+'s')
 }
}finally{await browser.close()}

