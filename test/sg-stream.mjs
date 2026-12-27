/* global __paint, __stall */
import {gameURL} from './game-url.mjs'
// CPU integration, network startup and GPU fence on an accelerated route.
// Use --test --web --profile to retain readable function names.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const [run='streamA',size=1328,steps=272,which='arrival,cbd,airport,flight,parks']=process.argv.slice(2)
assert(Number.isInteger(+size)&&+size>0&&Number.isInteger(+steps)&&Math.abs(+steps)>=10,'Expected a positive width and at least ten frames')
const dir='test/output/sg-perf/'+run+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch()
const page=await browser.newPage({viewport:{width:+size,height:Math.round(+size*9/16)}})
const c=await page.context().newCDPSession(page)
const errors=[],results={}
page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,256))})
page.on('pageerror',e=>{errors.push(e.stack?.slice(0,350)||e.message)})
page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(`${r.status()} ${r.url()}`)})
const save=()=>writeFileSync(dir+'times.json',JSON.stringify({mode:'simulation',browser:browser.version(),results,errors},null,1))
const cpu=+steps<0||run.includes('cpu')
async function start(){
 if(cpu)await c.send('Profiler.start')
}
async function stop(name){
 if(!cpu)return
 const {profile}=await c.send('Profiler.stop')
 writeFileSync(dir+name+'.cpuprofile',JSON.stringify(profile))
 const ids=new Map(profile.nodes.map(n=>[n.id,n]))
 for(const n of ids.values())for(const kid of n.children||[])ids.get(kid).up=n.id
 const times=new Map(),leaves=new Map(),paths=new Map()
 for(const [i,j] of profile.samples.entries()){
   const length=profile.timeDeltas[i]/1000
   let id=j,trace=[]
   while(id!=null){
     const n=ids.get(id)
     const f=n.callFrame
     const label=f.functionName||('ƒ'+f.columnNumber)
     if(id===j)leaves.set(label,(leaves.get(label)||0)+length)
     if(!trace.includes(label))times.set(label,(times.get(label)||0)+length)
     trace.push(label);id=n.up
   }
   const path=trace.reverse().join(' → ')
   paths.set(path,(paths.get(path)||0)+length)
 }
 const print=(times,n)=>[...times.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,t])=>Math.round(t)+' '+k)
 writeFileSync(dir+name+'.txt',[...print(times,120),'',...print(leaves,110),'',...print(paths,160)].join('\n'))
 console.log('cpu',name,print(times,18).join(' / '))
}
try{
 if(cpu){await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:649})}
 await page.addInitScript(()=>{
   performance.setResourceTimingBufferSize(300)
   window.__stall=[]
   new PerformanceObserver(rows=>{for(const v of rows.getEntries())__stall.push([Math.round(v.startTime),Math.round(v.duration)])}).observe({entryTypes:['longtask']})
   window.__paint=[]
   function changes(){
     const n=document.querySelector('#title')
     if(n&&!n.hidden){
        const s=n.innerText
        if(__paint.at(-1)?.[1]!==s)__paint.push([Math.round(performance.now()),s.slice(0,130)])
     }
     if(!window.qa?.playing)requestAnimationFrame(changes)
   }
   requestAnimationFrame(changes)
 })
 await start()
 await page.goto(gameURL(),{waitUntil:'domcontentloaded',timeout:100000})
 await page.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:100000,state:'attached'})
 assert(!await page.isVisible('#error'),await page.textContent('#error'))
 results.load=await page.evaluate(()=>{
   qa.manual()
   const t=performance.now()
   const {g}=qa,gl=g.renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
   return {ready:Math.round(t),memory:performance.memory?.usedJSHeapSize/1048576,long:__stall.slice(),paint:__paint.slice(),
   graphics:{software:g.software,renderer:gl.getParameter(gpu?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
     buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]},
   residents:(()=>{
     const used=new Set(),clusters=new Map()
     qa.g.scene.traverse(m=>{
       let branch=m
       while(branch.parent&&branch.parent!==qa.g.scene&&branch.parent!==qa.g.city.graphics.root)branch=branch.parent
       const key=branch.name||branch.type
       const row=clusters.get(key)??[0,0,0,0,0]
       clusters.set(key,row)
       row[0]++
       if(m.visible)row[1]++
       if(m.matrixAutoUpdate)row[2]++
       if(m.geometry)for(const t of [...Object.values(m.geometry.attributes),m.geometry.index,m.instanceMatrix,m.instanceColor]){
         const b=t?.array?.buffer
         if(b&&!used.has(b)){row[3]++;row[4]+=b.byteLength;used.add(b)}
       }
     })
     return [...clusters].sort((a,b)=>b[1][4]-a[1][4]).map(([k,v])=>[k,v.slice(0,4),+(v[4]/1048576).toFixed(2)])
   })(),
   marks:performance.getEntriesByType('mark').map(e=>[e.name,Math.round(e.startTime)]),
   res:performance.getEntriesByType('resource').map(e=>[e.name.split('/').at(-1),Math.round(e.startTime),Math.round(e.responseEnd),e.transferSize,e.decodedBodySize]).sort((a,b)=>b[3]-a[3])}
 })
 console.log('load',results.load.ready,'MB',results.load.memory.toFixed(0),'long',results.load.long.length)
 await stop('boot');save()
 await start()
 await page.click('#city',{timeout:30000})
 results.enter=await page.evaluate(()=>{
  const {g}=qa,gl=g.renderer.getContext()
  qa.render()
  gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  return {t:Math.round(performance.now()),pos:g.p.toArray(),queue:g.city.graphics.queue.length}
 })
 console.log('entered',results.enter.t-results.load.ready,'ms',results.enter.pos)
 await stop('enter');save()
 await page.keyboard.press('v')
 await page.evaluate(()=>qa.step())
 await page.keyboard.press('h')
 const routes={
    arrival:[-3074,-1295,-.06,-.19,2.58,-.089,-.143],
    cbd:[-4256,-84,.692,-.094,16,.926,-1.39],
    airport:[11296,-9448,1.64,-.214,66,2.58,-.112],
    flight:[-6920,-4071,1.94,-.391,486,5.98,1.655],
    parks:[-11746,-8204,.142,-.031,161,.27,-1.03],
    road:[-3868,-339,.53,-.134,5.1,.257,-.402],
    taxi:[11964,-9626,2.92,-.262,16,.075,.49]
 }
 for(const name of which.split(',')){
   if(!name||name==='-')continue
   const route=routes[name]
   assert(route,'Unknown route '+name)
   const prep=await page.evaluate(([x,z,yaw,pitch,y])=>{
     const {g}=qa,gl=g.renderer.getContext(),px=new Uint8Array(4)
     const t=performance.now()
     qa.clear()
     if(!g.save.firstPerson||!qa.go(x,y,z,yaw,pitch))throw Error('Could not arrive in first-person view')
     const afterVisit=performance.now()
     qa.render()
     const afterRender=performance.now()
     gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
     return [afterVisit-t,afterRender-afterVisit,performance.now()-afterRender].map(Math.round)
   },route)
   await start()
   const info=await page.evaluate(({route,n})=>{
      const {g}=qa,[x,z,yaw,pitch,y,dx,dz]=route
      const city=g.city.graphics,now=performance.now.bind(performance)
      const gl=g.renderer.getContext(),px=new Uint8Array(4),log=[],jobs=[],entries=[]
      const from=g.p.toArray()
      let dt=0,at=0
      const cold=[],known=new Set(g.renderer.info.programs)
      let uploaded=0,images=0
      const pushData=gl.bufferData,setImage=gl.texSubImage2D
      gl.bufferData=function(...args){
         uploaded+=args[1]?.byteLength||Number(args[1])||0
         return pushData.apply(this,args)
      }
      gl.texSubImage2D=function(...args){
         images++
         return setImage.apply(this,args)
      }
      const original=city.update
      city.update=function(...args){
        const t=now()
        original.apply(this,args)
        dt+=now()-t
      }
      city.profile=(kind,level,i,j,ms,parts)=>{
        jobs.push([at,kind,level,i,j,+ms.toFixed(2),parts])
      }
      const frames=new Set([9,n>>1,n-1])
      for(at=0;at<n;at++){
         const t0=now()
         uploaded=images=0
         g.p.set(x+dx*at,y,z+dz*at)
         g.yaw=yaw+.13*Math.sin(at*.019)
         dt=0
         qa.step()
         const t1=now()
         qa.render()
         const t2=now()
         gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
         const t3=now(),r=g.renderer.info
         log.push([t1-t0,t2-t1,t3-t2,t3-t0,dt,city.queue.length,r.render.calls,r.render.triangles].map(t=>+t.toFixed(2)))
         for(const x of g.renderer.info.programs)if(!known.has(x)){
            known.add(x)
            const items=new Set()
            g.scene.traverseVisible(m=>{
              if(items.size>=3||!m.material||Array.isArray(m.material))return
              if(g.renderer.properties.get(m.material).currentProgram===x)items.add((m.name||m.parent?.name||m.material.name||m.type).slice(0,58))
            })
            cold.push([at,x.name,x.id,x.cacheKey?.slice(0,65),x.cacheKey?.slice(-70),[...items]])
         }
         log.at(-1).push(Math.round(uploaded/1024),images)
         if(frames.has(at))entries.push([at,g.renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]])
      }
      city.update=original;delete city.profile
      gl.bufferData=pushData;gl.texSubImage2D=setImage
      return {n,from,to:g.p.toArray(),anchor:city.anchor.toArray(),camera:g.camera.position.toArray(),log,entries,jobs,cold,
        gl:gl.getError(),lost:gl.isContextLost(),memory:performance.memory?.usedJSHeapSize/1048576,geometries:g.renderer.info.memory.geometries}
   },{route,n:Math.abs(+steps)})
   await stop(name)
   for(const [i,raw] of info.entries)writeFileSync(dir+name+i+'.jpg',Buffer.from(raw,'base64'))
   delete info.entries
   const stats={}
   for(const [i,key] of ['step','render','fence','total','city','queue','calls','faces'].entries()){
     const row=info.log.map(l=>l[i]).sort((a,b)=>a-b)
     stats[key]=[.5,.9,.95,.99,1].map(p=>row[Math.ceil(row.length*p)-1])
   }
   Object.assign(info,{route,prep,stats})
   results[name]=info;save()
   console.log(name,'travel',prep,'p50/90/95/99/max',stats.total,'stream',stats.city,'qmax',stats.queue.at(-1),'GL',info.gl)
   assert.equal(info.log.length,Math.abs(+steps))
   assert(info.log.every(row=>row[6]>0&&row[7]>0),name+' did not draw its scene')
   assert(Math.hypot(info.from[0]-info.to[0],info.from[2]-info.to[2])>1,name+' did not travel')
   assert(Math.hypot(info.anchor[0]-info.to[0],info.anchor[2]-info.to[2])<=46,name+' outran its stream anchor')
   assert.equal(info.gl,0)
   assert(!info.lost)
 }
 console.log(errors)
 assert(!errors.length)
}finally{save();await browser.close()}

