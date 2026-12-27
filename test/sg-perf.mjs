import {gameURL} from './game-url.mjs'
// A closed-loop frame test against the real standalone build. Every frame
// here includes a readback fence, so figures are deliberately conservative.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='perf',width=1280,count=72,...names]=process.argv.slice(2)
const w=Number(width),h=Math.round(w*9/16),length=Number(count)
assert.ok(Number.isInteger(w)&&w>0&&Number.isInteger(length)&&length>5,'Expected a positive width and at least six frames')
const dir='test/output/sg-perf/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch(),p=await browser.newPage({viewport:{width:w,height:h}})
const views={
 cecil:[-3862.64,-330.512,.56,.373,2.106],fraser:[-3840.51,-367.98,2.05949,.472,3.04],jewel:[11975.957,-9386.671,.40362,.36,4.18],
 spawn:[-3074,-1295,1.84,.04],read:[-4106,-1562,.263,.18],
 high:[-1004,-2453,-2.04,-.61,965],chinast:[-4220,-941,-.59,-.126],
 pagoda:[-4184,-922,2.096,-.105],trail:[-11967,-8759,.27,.056],east:[6610,-3655,2.82,.007],
 gallery:[-3329.44,-1709.92,-1.055,.269],orchard:[-5777,-3428,1.96,-.11],west:[-16616,-7558,.84,.055],
 skypark:[-2345.98,-1054.15,-1.31,-.16,209.045],
 clarke:[-4071,-1683,.401,-.063],bay:[-2957,-1595,2.74,.136],
 shoreline:[-3061,-1305,1.92,-.18,2.15],rainforest:[-11710,-8762,-.86,.22,145],
 marina:[-2553,-1129,-1.71,.045,2.07]
}
const report={mode:'simulation',browser:browser.version(),errors:[],results:[],w,h,length}
p.on('pageerror',e=>report.errors.push(e.message.slice(0,402)))
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))report.errors.push(e.text().slice(0,576))})
try{
 const t=performance.now()
 await p.goto(gameURL(),{timeout:95000})
 report.parsed=performance.now()-t
 await p.waitForSelector('#city:enabled, #error:not([hidden])',{timeout:90000})
 if(await p.isVisible('#error'))throw new Error(await p.textContent('#error'))
 report.ready=performance.now()-t
 await p.evaluate(()=>qa.manual())
 await p.click('#city')
 await p.keyboard.press('h')
 report.graphics=await p.evaluate(()=>{
   const {g}=qa,gl=g.renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
   return {software:g.software,renderer:gl.getParameter(gpu?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
     buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
 })
 report.entered=performance.now()-t
 console.log('load',...[report.parsed,report.ready,report.entered].map(Math.round))
 for(const name of names.length?names:['spawn','read','high','chinast','trail','east']){
   const station=views[name]
   if(!station)throw Error('Missing view '+name)
   const data=await p.evaluate(({station,name,length})=>{
     const {g,render}=qa
     const gl=g.renderer.getContext(),canvas=g.renderer.domElement
     const probe=new Uint8Array(4)
     const now=()=>performance.now(),dt=t=>Math.round(100*(now()-t))*.01
     const [x,z,yaw,pitch,y]=station
     qa.clear()
     const firstPerson=y!=null
     if(g.save.firstPerson!==firstPerson){
       qa.push('KeyV');qa.step();qa.stop('KeyV')
     }
     if(g.save.firstPerson!==firstPerson)throw Error('Unexpected camera view')
     const force=now()
     if(!qa.go(x,y,z,yaw,pitch))throw Error('Could not arrive at '+name)
     const setup=dt(force)
     const lock=()=>gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,probe)
     const a=now();render();lock();const warm=dt(a)
     const test={},restore=[]
     for(const [table,key] of [['draw','onBeforeRender'],['shadow','onBeforeShadow']]){
       const by={}
       g.scene.traverseVisible(m=>{
         if(!m.isMesh&&!m.isPoints)return
         const prev=m[key],label=m.name||m.parent?.name||'other'
         m[key]=function(...args){
           const data=by[label]??={draws:0,tri:0}
           data.draws++
           data.tri+=(m.count??1)*Math.trunc((m.geometry.index?.count||m.geometry.attributes.position?.count||0)/3)
           return prev?.apply(this,args)
         }
         restore.push(()=>m[key]=prev)
       })
       test[table]=by
     }
     render();lock()
     for(const f of restore)f()
     for(const key of ['draw','shadow']){
       const entries=Object.entries(test[key])
       test[key+'ByTriangle']=entries.sort((a,b)=>b[1].tri-a[1].tri).slice(0,24)
       test[key+'ByCall']=entries.sort((a,b)=>b[1].draws-a[1].draws).slice(0,14)
       delete test[key]
     }
     const info={name,setup,warm,test,calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles,
      textures:g.renderer.info.memory.textures,geometries:g.renderer.info.memory.geometries,
      jsMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),position:g.p.toArray(),
      camera:g.camera.position.toArray(),firstPerson,timing:[],frames:[]}
     const frame=document.createElement('canvas')
     frame.width=canvas.width;frame.height=canvas.height
     const context=frame.getContext('2d')
     const snap=i=>{context.drawImage(canvas,0,0);info.frames.push([i,frame.toDataURL('image/png').split(',')[1]])}
     snap('base')
     const samples=document.createElement('canvas')
     samples.width=480;samples.height=270
     const c=samples.getContext('2d',{willReadFrequently:true})
     let prev,prev2
     if(!firstPerson)qa.push('KeyW')
     for(let i=0;i<length;i++){
       if(firstPerson)g.yaw=yaw+i*.0029
       if(name==='high')g.p.set(x-i*2.87,y,z+i*.917)
       const t0=now()
       qa.step()
       const t1=now()
       render()
       const t2=now()
       lock()
       const cost=now()-t0
       c.drawImage(canvas,0,0,480,270)
       const buffer=c.getImageData(0,0,480,270).data
       let lum=0,detail=0,diff=0,pulse=0
       for(let j=1;j<buffer.length;j+=4){
         const v=buffer[j]
         lum+=v
         if(j>=1920&&j%1920>4)detail+=Math.abs(v-buffer[j-4])+Math.abs(v-buffer[j-1920])
         if(prev){
           const delta=Math.abs(v-prev[j])
           diff+=delta
           if(prev2&&delta>39&&Math.abs(v-prev2[j])<8&&Math.abs(prev[j]-prev2[j])>39)pulse++
         }
       }
       prev2=prev;prev=buffer
       const size=480*270
       info.timing.push({sim:t1-t0,submit:t2-t1,fence:cost-(t2-t0),total:cost,lum:lum/size,edge:detail/size,diff:diff/size,pulse:pulse/size,calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles})
       if(i===7||i===8||i===9||i===length-1)snap(i)
     }
     qa.clear();info.gl=gl.getError();info.lost=gl.isContextLost()
     info.end=g.p.toArray()
     return info
   },{station,length,name})
   const {frames,timing,...meta}=data
   assert.equal(timing.length,length)
   assert.ok(timing.every(row=>row.calls>0&&row.tri>0&&row.lum>0),name+' did not draw its scene')
   assert.ok(timing.some(row=>row.diff>0),name+' did not produce a changing frame')
   assert.equal(meta.gl,0,name+' WebGL error')
   assert.ok(!meta.lost,name+' lost its WebGL context')
   if(timing.length>5){
    meta.metrics={}
    for(const k of Object.keys(timing[0])){
      const set=timing.slice(5).map(row=>row[k]).sort((a,b)=>a-b)
      meta.metrics[k]=[.5,.95,1].map(p=>+set[Math.min(set.length-1,Math.floor(p*set.length))].toFixed(5))
    }
   }
   console.log(name,meta.calls,meta.tri,meta.setup,meta.warm,meta.gl,meta.metrics?.total,meta.metrics?.pulse)
   for(const [i,png] of frames)writeFileSync(dir+name+(i==='base'?'':'-'+i)+'.png',Buffer.from(png,'base64'))
   writeFileSync(dir+name+'-timing.json',JSON.stringify(timing,null,2))
   report.results.push(meta)
 }
}finally{
 writeFileSync(dir+'metrics.json',JSON.stringify(report,null,2))
 await browser.close()
 if(report.errors.length||report.results.some(m=>m.gl)){console.error(report.errors.slice(0,4));process.exitCode=1}
}
