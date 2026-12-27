import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import photoPack from '../cities/singapore/plugins/photography.json' with {type:'json'}
const [tag='dev',W=1216,which='all']=process.argv.slice(2)
const width=+W,height=+process.argv[5]||Math.round(width*9/16)
const dir='test/output/sg-photos/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch()
const p=await browser.newPage({viewport:{width,height},hasTouch:height>width,acceptDownloads:true})
const report={width,height,tag,errors:[],shots:[]}
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))report.errors.push(e.text().slice(0,880))})
p.on('pageerror',e=>{console.log(e.message);report.errors.push(e.message)})
const live=async()=>{
 await p.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:90000})
 if(await p.isVisible('#error'))throw Error(await p.textContent('#error'))
 await p.evaluate(()=>qa.manual());await p.click('#city')
}
async function shoot(id,{turn=false,low=false,block=false,zoom=false}={}){
 const test=await p.evaluate(({id,turn,low,block,zoom,centre})=>{
   const {g,advance,step,push,stop,clear}=qa
   g.save.quality=!low;clear()
   const [key,x0,z0]=id.split('@')
   const start=g.plugins.query('photography.destination',{id:key})
   if(!start)throw Error('Missing photography destination '+key)
   const weather=g.sg.weather
   weather.set({hour:id==='show'?20.06:id==='orchid'?20.02:16.5,mode:'clear',rate:0})
   if(x0){
     start.x=+x0;start.z=+z0;start.y=g.space.height(+x0,+z0)
     const [x,y,z]=centre;start.yaw=Math.atan2(x-x0,z0-z)
     start.pitch=Math.atan2(y-start.y-1.65,Math.hypot(x-x0,z-z0))
   }
   if(turn)start.yaw+=Math.PI
   g.arrive(start)
   g.city.graphics.update(true)
   push('KeyC');step();stop('KeyC')
   if(zoom)push('KeyK')
   advance(25)
   const coins=g.save.coins
   let wall
   if(block){
     // Move a solid wall between the optical centre and subject.
     let source
     g.scene.traverseVisible(node=>{
       if(!source&&node.type==='Mesh'&&node.material?.isMeshStandardMaterial&&
          node.geometry.getAttribute('position')?.isBufferAttribute)source=node
     })
     if(!source)throw Error('No visible mesh for the occlusion fixture')
     const geometry=new source.geometry.constructor()
     const positions=new Float32Array([-2.5,-2.5,0,2.5,-2.5,0,2.5,2.5,0,-2.5,-2.5,0,2.5,2.5,0,-2.5,2.5,0])
     geometry.setAttribute('position',new (source.geometry.getAttribute('position').constructor)(positions,3))
     geometry.computeVertexNormals()
     const material=new source.material.constructor({color:0x555555,side:2})
     wall=new source.constructor(geometry,material)
     const target=g.p.clone().fromArray(centre)
     wall.position.copy(g.camera.position).addScaledVector(target.sub(g.camera.position).normalize(),3.75)
     wall.rotation.set(0,-g.yaw,0)
     wall.layers.enableAll()
     g.scene.add(wall)
     wall.updateMatrixWorld(true)
   }
   const frame=g.plugins.states.photography
   if(wall)qa.render()
   push('KeyJ');step();stop('KeyJ');advance(2)
   const canvas=g.renderer.domElement
   const data=canvas.toDataURL('image/jpeg',.942)
   if(wall){g.scene.remove(wall);wall.geometry.dispose();wall.material.dispose()}
   const gl=g.renderer.getContext(),chip=new Uint8Array(4)
   gl.readPixels(Math.floor(canvas.width*.55),Math.floor(canvas.height*.063),1,1,gl.RGBA,gl.UNSIGNED_BYTE,chip)
   return {id,chip:[...chip],alpha:gl.getContextAttributes().alpha,camera:g.plugins.id,start,player:g.p.toArray(),swim:g.swim,frame,
    coins:g.save.coins-coins,print:g.plugins.current?.status?.(),score:g.plugins.records.photography.landmarks?.[key]?.score,
    gl:g.renderer.getContext().getError(),data:data.split(',')[1]}
 },{id,turn,low,block,zoom,centre:photoPack.config.landmarks.find(p=>p.id===id.split('@')[0])?.centre})
 const {data,...summary}=test
 report.shots.push(summary)
 console.log(id,summary.frame.caption,summary.frame.framed,summary.print,summary.coins,summary.gl)
 writeFileSync(dir+id+(turn?'-turn':block?'-blocked':low?'-low':zoom?'-zoom':'')+'.jpg',Buffer.from(data,'base64'))
 return summary
}
try{
 await p.goto(gameURL(),{timeout:95000});await live()
 const ids=photoPack.config.landmarks.map(s=>s.id)
 if(which==='all'){
   assert.equal((await shoot('lion',{turn:true})).coins,0)
   assert.equal((await shoot('sands',{block:true})).coins,0)
   assert.equal((await shoot('show',{block:true})).coins,0)
   assert.equal((await shoot('vortex',{block:true})).coins,0)
   assert.equal((await shoot('orchid',{block:true})).coins,0)
 }
 for(const id of which==='all'?ids:which.split(',')){
   await shoot(id)
 }
 if(which==='all'){
   for(const s of report.shots.slice(5)){
      assert.ok(!s.swim&&s.player[1]>1.14,s.id+' start submerged')
      assert.ok(s.score>=70,s.id+' not recorded')
   }
   const repeat=await shoot('lion')
   assert.equal(repeat.coins,0)
   await shoot('sands',{zoom:true})
   const direct=await shoot('lion',{low:true})
   assert.equal(direct.alpha,false,'Default WebGL surface must be opaque')
   assert.equal(direct.chip[3],255,'A pavement material id leaked into the photo')
   await p.reload();await live()
   await p.keyboard.press('i')
   await p.waitForSelector('.cityBook img');await p.screenshot({path:dir+'book.png'})
   const data=await p.evaluate(()=>({count:Object.keys(qa.g.plugins.records.photography.landmarks).length,
    coins:qa.g.save.coins,photos:document.querySelectorAll('.cityBook .printCell a[download]').length}))
   console.log(data);report.save=data
   const printed=p.waitForEvent('download',{timeout:7200})
   await p.locator('.cityBook .printCell a[download]').first().click();await (await printed).saveAs(dir+'first.jpg')
   const jpeg=readFileSync(dir+'first.jpg')
   assert.ok(jpeg.length>1000&&jpeg.subarray(0,2).equals(Buffer.from([255,216])))
   await p.locator('[data-print=temple]:text-is("去取景")').click()
   const {x,z}=await p.evaluate(()=>qa.g.p)
   const {from}=photoPack.config.landmarks.find(row=>row.id==='temple')
   assert.ok(Math.hypot(x-from.x,z-from.z)<.34,'Gallery did not reach the temple viewpoint')
   assert.equal(data.count,ids.length);assert.equal(data.photos,ids.length)
   assert.equal(data.coins,ids.length*90+600)
 }
}finally{
 await browser.close()
 writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
 if(report.errors.length||report.shots.some(m=>m.gl)){console.error(report.errors.slice(0,3));process.exitCode=1}
}
