/* global key, track */
// Capture the same ground and elevated views before and after programming
// the public-space groups. All projections use the real live game camera.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {saveKey} from '../src/engine/progress.js'
export async function social(page,shot,out,mode){
 const stats=[]
 const civic=await page.evaluate(()=>{
   const {sg}=qa.g
   const railway=sg.rail?.stations??[]
   const gates=Array.from(railway.values()).filter(q=>q.code?.startsWith?.('EW')).map(q=>[q.code,q.name,q.entrance])
   const roads={},n={}
   for(const [key,x,z] of [['Sands',-2524,-816],['Jubilee',-3049,-1339],['Arcade',-4067,-1692],['Quay',-3628,-1445],['Fullerton',-3074,-1295]]){
     const ways=[]
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const f of sg.tile(x+i*256,z+j*256).ways){
       if(!f.pts||f.type!==20||f.right<x-51||f.left>x+51||f.top>z+51||f.bottom<z-51||ways.some(k=>k.x===f.x&&k.z===f.z))continue
       ways.push({x:f.x,z:f.z,h:f.h,name:f.name,pts:[...(f.civicWalk??f.pts)]})
     }
     roads[key]=ways
   }
   return {gates,roads}
 })
 writeFileSync(out+'/civic.json',JSON.stringify(civic))
 const stop=civic.gates.find(g=>g[0]==='EW9')?.[2]
 const views=[
  ['home',-3074,-1295,1.84,.053],['icon',-3075.4,-1298.1,1.087,.164],
  ['study',-3070.65,-1301.91,1.43,.066],['broad',-3062,-1301,0,-1.419,28],
  ['walk',-3071,-1334,-.254,-.062],['bridge',-3079.4,-1394,3.05,-.058],['quay',-3628,-1445,-2.878,.005],
  ['quayB',-3627,-1430,.972,.019],['riverside',-4051,-1611,-1.539,.028],
  ['read',-4106,-1562,.263,-.023],['clarke',-4071,-1683,.401,.017],
  ['shop',-4082.58,-1668.60,-1.14,-.033],['pagoda',-4193,-930,2.08,.082],
  ['bazar',-4216,-943.9,2.093,-.077],['sands',-2524,-816,.58,.067],
  ['sandsB',-2524,-816,0,-1.409,34],['bay',-2568,-981,2.73,-.043],
  ['bayview',-2632,-949,0,-1.465,76],['baywalk',-2632.25,-951.25,.527,-.052],
  ['bayfront',-2654.625,-950.25,.313,-.041],['avenue',-2521.2,-823.4,2.77,-.011],
  ['boardwalk',-2673,-896.125,.625,-.044],['waterfront',-2645.5,-1009.125,.392,-.044],
  ['boatquay',-3628,-1445,2.927,-.048],['boatlane',-3626,-1428,0,-1.558,32],
  ['jewel',-3072,-1303,.981,-.053],
  ...(stop?[['station',stop.x-Math.sin(stop.yaw)*5,stop.z+Math.cos(stop.yaw)*5,stop.yaw,.038]]:[])
 ]
 async function view(config){
   const row=await page.evaluate(([name,x,z,yaw,pitch,up])=>{
      const {g}=qa,sg=g.sg
      qa.clear()
      g.arrive({x,z,yaw,pitch,raw:true})
      g.city.graphics.update(true)
      qa.advance(4)
      g.city.people.redraw()
      const p=g.city.people
      const list=(arr)=>arr?.map(a=>[a.x,a.y,a.z,a.yaw,a.style,a.role,a.detail,a.visible])??[]
      const places=[]
      for(let j=-20;j<=20;j++)for(let i=-20;i<=20;i++){
         const a=Math.round(x)+i,b=Math.round(z)+j
         let y=sg.surface(a,b,Math.max(4,g.p.y+.85))
         places.push([a,b,+y.toFixed(3),sg.inside(a,b)?1:0,sg.road(a,b,6)?.d])
      }
      const side={name,near:g.near()?.text,p:g.p.toArray(),c:g.camera.position.toArray(),crowd:list(p.crowd),regular:list(p.venues),guests:list(p.market),dining:list(sg.visitors),places,night:sg.weather?.night,benches:Array.from(sg.bankSeats?.values()??[]).filter(a=>Math.hypot(a.x-x,a.z-z)<90)}
      qa.hud.hidden=true
      if(name!=='home'){
         const c=g.camera
         c.position.set(x,up??g.p.y+1.621,z)
         c.rotation.set(pitch,-yaw,0,'YXZ')
         c.near=.115;c.fov=up?72:58;c.updateProjectionMatrix();c.updateMatrixWorld(true)
         g.hero.visible=false
      }
      return side
   },config)
   const name=config[0]
   await shot(name)
   stats.push(row)
   console.log('scene',name,row.p.map(a=>+a.toFixed(2)),row.crowd.length,row.regular.length,row.guests.length,row.dining.length,row.night)
   writeFileSync(out+'/sites.json',JSON.stringify(stats))
 }
 if(mode==='socialSurvey')for(const item of views)await view(item)
 const moving=mode.startsWith('socialGreeting')
 if(mode==='socialPark'||mode==='socialRun'||mode==='socialTrack'||mode==='socialNight'||moving){
   const trackData=[]
   const steps=moving?312:mode==='socialRun'?86:1
   const plans=[
     ['dog','Jubilee','dog',-3071,-1330,-2.89,1.54,1.18,.86],
     ['pet','Jubilee','dog',-3071,-1330,-1.35,.968,.57,.36],
     ['jog','Jubilee','jog',-3071,-1330,1.73,2.28,1.369,1.03],
     ['bike','Olympic','cycle',-2654,-953,3.19,1.203,1.113,.954],
     ['bikeFace','Olympic','cycle',-2654,-953,1.247,2.937,1.269,.976],
     ['dogMall','Shoppes','dog',-2641,-932,-2.611,1.293,1.06,.812],
     ['gate','Gates','commute',stop.x-Math.sin(stop.yaw)*6,stop.z+Math.cos(stop.yaw)*6,.238,3.028,1.327,1.136],
     ['phone','Plaza','camera',-3074,-1295,-1.16,1.29,1.474,1.286],
     ['group','Plaza','chat',-3074,-1295,1.515,1.998,1.63,1.198],
     ['face','Plaza','portrait',-3074,-1295,-.239,1.561,1.653,1.413],
     ['lad','Plaza','portrait',-3074,-1295,.031,1.327,1.69,1.633]
   ]
   if(mode==='socialPark'||mode==='socialRun'||moving)for(const a of plans){
      if(moving&&a[0]!=='face')continue
      if(moving)a.push(true)
      if(mode==='socialRun'&&!['pet','bikeFace','phone','gate'].includes(a[0]))continue
      const info=await page.evaluate(a=>{
        const {g}=qa,[name,way,activity,x,z]=a
        qa.clear();qa.hud.hidden=true
        g.arrive({x,z,yaw:0,pitch:0,raw:true})
        g.city.graphics.update(true);qa.advance(9)
        const persons=g.city.people.venues
        const n=persons.filter(w=>(w.activity===activity||w.movement===activity)&&(!w.way||w.way.name===way))
        const w=name==='lad'?n[1]:n[0]
        if(!w)return null
        window.person=w;window.config=a
        window.track=(k=0)=>{
           const {g}=qa,c=g.camera,w=window.person,a=window.config
           const [name,,,x,z,side,forward,h,look]=a
           const s=Math.sin(w.yaw),q=Math.cos(w.yaw)
           const to=name==='pet'?w.pet.root.position:w
           const ofs=name==='dog'||name==='dogMall'?.44:name==='bike'||name==='bikeFace'?.042:0
           const focus=g.p.clone().set(to.x+s*ofs,to.y+look,to.z-q*ofs)
           c.position.set(to.x+s*forward+side*q,to.y+h,to.z-q*forward+side*s)
           c.lookAt(focus)
           c.fov=name==='lad'||name==='face'?29:name==='pet'?42:name==='bikeFace'?39:45
           if(a[9]){
             const phase=k/311,theta=.31*Math.cos(phase*Math.PI)
             const travel=.5-.5*Math.cos(phase*Math.PI)
             const distance=2.086-.116*Math.sin(phase*Math.PI)
             const spot=w.spot,head=spot.yaw
             const along=Math.sin(head),back=Math.cos(head)
             const offset=.089-.141*travel
             c.position.set(spot.x+distance*Math.sin(head+theta)+back*offset,
                spot.y+1.594+.131*travel,spot.z-distance*Math.cos(head+theta)+along*offset)
             c.lookAt(spot.x+back*offset,spot.y+1.368-.033*travel,spot.z+along*offset)
             c.fov=30.741+.656*Math.sin(phase*Math.PI)
           }
           c.near=.081;c.updateProjectionMatrix();c.updateMatrixWorld(true)
           g.hero.visible=false
           g.city.people.redraw()
        }
        track()
        return {name,x:w.x,z:w.z,y:w.y,speed:w.speed,yaw:w.yaw,active:w.visible,style:w.style,inside:!!g.sg.inside(w.x,w.z)}
      },a)
      if(!info)throw Error('subject missing '+a[0])
      if(info.name==='face'||info.name==='lad'){
        // Keep the projected seam test independent of frame rate and
        // preserve the exact wardrobe pose used by this camera.
        const fit=await page.evaluate(()=>{
          const p=window.person,{g}=qa,c=g.camera
          const values=Object.fromEntries(Object.entries(p).filter(([,v])=>['boolean','string','number'].includes(typeof v)))
          const {width,height}=g.renderer.domElement
          return {values,palette:Array.from(p.palette),t:g.t,view:c.matrixWorldInverse.toArray(),projection:c.projectionMatrix.toArray(),width,height}
        })
        writeFileSync(out+(info.name==='face'?'/visitor.json':'/companion.json'),JSON.stringify(fit))
      }
      trackData.push(info)
      console.log('track',info)
      const moments=[]
      for(let i=0;i<steps;i++){
         const moment=await page.evaluate(i=>{
            if(i){qa.step();track(i)}
            const {g}=qa,w=window.person
            if(window.config[9])return {i,t:g.t,cam:g.camera.position.toArray(),faces:w.spot.pair.map(a=>({
               focus:a.palette[27],dx:a.palette[19],dy:a.palette[23],blink:a.palette[3],smile:a.smile,
               yaw:a.yaw,greeting:a.greeting,shown:a.visible,style:a.style
            }))}
         },i)
         if(moment)moments.push(moment)
         if(mode!=='socialGreetingPreview'||i%11===0)await shot(a[0]+(steps>1?String(i).padStart(3,'0'):''))
      }
      if(moving){
         console.log('focus',moments.filter(m=>m.faces.every(w=>w.focus< -1)).length)
         writeFileSync(out+'/poses.json',JSON.stringify(moments))
         assert.ok(moments.every(m=>m.faces.every(w=>w.shown)))
      }
   }
   if(mode==='socialNight')for(const v of ['home','clarke','bayfront','pagoda','walk','boatquay','station']){
      await view(views.find(k=>k[0]===v))
      const data=await page.evaluate(()=>{
         const {g}=qa,c=g.city.people
         const count=()=>[c.crowd,c.venues,c.market].map(list=>list.filter(w=>w.visible&&w.occupancy>.434).length)
         const day=count()
         g.sg.weather.night=1
         c(1/60)
         const night=count()
         return {day,night}
      })
      trackData.push({v,...data})
      await shot(v+'Night')
      await page.evaluate(()=>{qa.g.sg.weather.night=0})
   }
   if(mode==='socialTrack'){
      const rec=await page.evaluate(()=>{
        const {g}=qa,sg=g.sg
        const areas=[]
        for(const way of g.city.people.routes){
           const p=way.samples[10],c=g.city
           g.arrive({x:p.x,z:p.z,raw:true})
           c.graphics.update(true);qa.advance(3)
           const bad=[],jumps=[],report=[],atSeat=[],flags=[]
           let h=NaN
           for(const [i,s] of way.samples.entries()){
              const {x,z}=s,ground=way.deck(sg,x,z),f=sg.inside(x,z),d=Math.hypot(x,z)
              if(f)bad.push([i,x,z,f.h,f.name])
              if(Math.abs(ground-h)>.085)jumps.push([i,x,z,ground,h])
              h=ground
              const place=sg.visitors?.find(p=>Math.hypot(p.x-x,p.z-z)<.74)
              if(place)atSeat.push([i,x,z,place.x,place.z])
              if(!Number.isFinite(x+z))flags.push([i,x,z])
           }
           areas.push({name:way.name,N:way.samples.length,length:way.length,bad,jumps,atSeat,flags})
        }
        return areas
      })
      trackData.push(...rec)
   }
   writeFileSync(out+'/tracks.json',JSON.stringify(trackData,null,2))
 }
 const angleMode=mode.startsWith('socialAngle'),longMode=mode.endsWith('Long'),walkMode=mode==='socialStroll'
 if(mode==='socialPortrait'||mode==='socialPhone'||mode==='socialMovie'||walkMode||angleMode||longMode){
   if(mode==='socialPhone')await page.setViewportSize({width:468,height:884})
   const results=[]
   const start=await page.evaluate(()=>{
      const {g}=qa
      window.key=(n,...keys)=>{qa.clear();for(const k of keys)qa.push(k);qa.advance(n);qa.clear()}
      return {coins:g.save.coins,count:g.sg.photoSpots.length}
   })
   for(let i=0;i<start.count;i++){
      const index=await page.evaluate(([i,walk])=>{
        const {g}=qa,s=g.sg.photoSpots[i]
        const x=s.x+Math.sin(s.yaw)*2.057,z=s.z-Math.cos(s.yaw)*2.057
        const yaw=Math.atan2(s.x-x,z-s.z)
        qa.clear();g.arrive(walk?g.plugins.query('photography.destination',{id:s.id}):{x,z,yaw,pitch:-.075,raw:true})
        g.city.graphics.update(true);qa.hud.hidden=false;qa.hud.until=0;qa.advance(48)
        const original=g.p.toArray()
        if(walk){
          if(!g.strolling)key(1,'KeyT')
          qa.push('KeyW')
          for(let k=0;k<327&&Math.hypot(g.p.x-s.x,g.p.z-s.z)>2.11;k++)qa.step()
          qa.clear();qa.advance(23)
        }
        return {original,arrival:g.p.toArray(),id:s.id,x,z,y:g.p.y,yaw,near:g.near()?.text,partners:s.pair.map(a=>[a.x,a.y,a.z,a.visible,a.yaw])}
      },[i,walkMode])
      console.log('request',index)
      const k=index.id
      await shot(k+'-offer')
      let stage=await page.evaluate(()=>{key(1,'KeyE');key(5);return qa.g.near()?.text})
      await shot(k+'-proposal')
      if(!stage?.includes('接过手机')){results.push({index,error:'offer not found',stage});continue}
      stage=await page.evaluate(()=>{key(1,'KeyE');key(15);return qa.g.plugins.query('crowd.corridor')})
      assert.ok(stage&&Math.hypot(stage.x-index.partners[0][0],stage.z-index.partners[0][2])<.4,
        k+' did not accept the portrait request')
      await shot(k+'-accept')
      const fail=await page.evaluate(()=>{
        key(17,'KeyC');key(1,'KeyJ')
        return {caption:qa.g.plugins.states.photography.caption,shots:Object.keys(qa.g.plugins.records.photography.portraits).length,
          request:qa.g.plugins.query('crowd.corridor')}
      })
      await shot(k+'-feedback')
      assert(fail.request,'An unsuccessful photo should keep the party waiting')
      assert.deepEqual({...fail.request,from:stage.from},stage)
      assert(Object.values(fail.request.from).every(Number.isFinite))
      assert.equal(fail.shots,i,'A prematurely framed photo was saved')
      const frame=await page.evaluate(([i,walk,offset,long])=>{
        const {g}=qa,s=g.sg.photoSpots[i]
        const plugin=g.pack.plugins.find(row=>row.id==='photography')
        const {from,back}=plugin.config.portraits.find(row=>row.id===s.id)
        let [x,y,z]=from
        if(offset){
          const shift=(long?-1:1)*[1.082,-.985,.858][i]
          x+=Math.cos(s.yaw)*shift;z+=Math.sin(s.yaw)*shift
        }
        const pairYaw=Math.atan2(s.x-x,z-s.z),landYaw=Math.atan2(back[0]-x,z-back[2])
        const relative=landYaw-pairYaw
        const yaw=pairYaw+(g.camera.aspect<.75?.422:.51)*Math.atan2(Math.sin(relative),Math.cos(relative))
        const pitch=i===0?.144:i===1?-.076:.027
        if(walk){
          qa.push('KeyS')
          for(let k=0;k<315&&Math.hypot(g.p.x-x,g.p.z-z)>.1;k++)qa.step()
          qa.clear();qa.advance(15)
          const rate=1.98*g.save.sensitivity/60
          const turn=Math.round((yaw-g.yaw)/rate),look=Math.round((pitch-g.pitch)/rate)
          if(turn)key(Math.abs(turn),turn<0?'ArrowLeft':'ArrowRight')
          if(look)key(Math.abs(look),look<0?'ArrowDown':'ArrowUp')
          key(26)
        }else{
          // Keep the accepted request while setting up an inspection camera.
          // A map arrival intentionally resets the activity.
          g.p.set(x,y,z);g.yaw=yaw;g.pitch=pitch;g.cameraCut=true
          key(offset?41:102)
        }
        let delay=0
        if(long){
           // Deliberately line up the shutter with an unposed blink.
           const w=s.pair[i%2],hz=.196+.043*Math.sin(w.rhythm*2)
           const beat=g.t*hz+w.rhythm+(!w.fitted?.128:0)
           delay=Math.round((Math.ceil(beat+1.773)+.242-beat)*60/hz)-1
           key(delay)
        }
        return {x,y,z,yaw,pitch,delay,real:g.p.toArray(),camera:g.camera.position.toArray(),
           foreground:g.city.people.crowd.filter(w=>Math.hypot(w.x-g.p.x,w.z-g.p.z)<6.25).map(w=>[w.x,w.z,w.speed,w.style,w.yaw]),
           landmark:g.p.clone().fromArray(back).project(g.camera).toArray(),people:s.pair.map(p=>g.p.clone().set(p.x,p.y+1.655,p.z).project(g.camera).toArray())}
      },[i,walkMode,angleMode,longMode])
      await shot(k+'-ready')
      if(mode==='socialMovie'&&i===0)for(let j=0;j<96;j++){
         await page.evaluate(()=>qa.step())
         await shot('pair'+String(j).padStart(3,'0'))
      }
      const shutter=await page.evaluate(id=>{
        const {g}=qa,{pair}=g.sg.photoSpots.find(s=>s.id===id)
        qa.clear();qa.push('KeyJ');qa.step();qa.clear()
        g.city.people.redraw()
        return pair.map(w=>({
           open:1-w.palette[3],focus:w.palette[27],gesture:w.gesture,smile:w.smile,
           beat:(g.t*(.196+.043*Math.sin(w.rhythm*2))+w.rhythm+(!w.fitted?.128:0))%1,
           face:g.p.clone().set(w.x,w.y+1.617*w.height,w.z).project(g.camera).toArray()
        }))
      },k)
      await shot(k+'-result')
      const slot=saveKey('singapore','photography')
      const end=await page.evaluate(({id,slot})=>{
        const {g}=qa
        key(8)
        const saved=JSON.parse(localStorage.getItem(slot)??'{}')
        const record=g.plugins.records.photography.portraits,print=record[id]
        return {score:print?.score,stamp:print?.time,jpeg:print?.src?.startsWith('data:image/jpeg;base64,'),size:print?.src?.length,
          sync:!!print&&print.src===saved.portraits?.[id]?.src&&print.score===saved.portraits?.[id]?.score,
          caption:g.plugins.states.photography.caption,record:Object.fromEntries(Object.entries(record).map(([key,{score}])=>[key,score])),
          coins:g.save.coins,photos:Object.keys(record)}
      },{id:k,slot})
      end.shutter=shutter
      await shot(k+'-thankyou')
      console.log(k,JSON.stringify({fail,frame,end},(k,v)=>typeof v==='string'&&v.length>130?v.slice(0,130):v).slice(0,1040))
      if(end.score){
        const reel=await page.evaluate(async ({id,key})=>{
           // Opening a missing database here would create a blank v1
           // before the game's first toBlob callback. Observe only.
           for(let n=0;!(await indexedDB.databases()).some(q=>q.name==='CityPatch prints');n++){
              if(n>=220)throw Error('game did not open print archive')
              await new Promise(ok=>setTimeout(ok,35))
           }
           const db=await new Promise((resolve,reject)=>{
            const req=indexedDB.open('CityPatch prints',1)
            req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
           })
           const find=()=>new Promise((resolve,reject)=>{
             const req=db.transaction('photos').objectStore('photos').get(key)
             req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
           })
           // rememberFrame uses asynchronous canvas.toBlob and a write
           // transaction. Do not race it, especially on a busy worktree.
           const thumb=qa.g.plugins.records.photography.portraits[id].src
           let e=await find(),checked=0
           while(e?.thumb!==thumb&&checked++<150){
              await new Promise(ok=>setTimeout(ok,30))
              e=await find()
           }
           db.close()
           if(!e)return {size:0}
           const bytes=new Uint8Array(await e.photo.arrayBuffer())
           const image=await createImageBitmap(e.photo)
           let b=''
           for(let i=0;i<bytes.length;i+=8192)b+=String.fromCharCode(...bytes.subarray(i,i+8192))
           return {width:image.width,height:image.height,src:btoa(b),checked,size:e.photo.size,sync:e.thumb===thumb}
        },{id:k,key:slot+':media:portrait-'+k})
        if(reel.src){writeFileSync(out+'/'+k+'-print.jpg',Buffer.from(reel.src,'base64'));delete reel.src}
        end.full=reel
      }
      results.push({index,fail,frame,end})
   }
   writeFileSync(out+'/session.json',JSON.stringify({start,results},null,2))
   for(const {index,error,end} of results){
     assert.ok(!error,index.id+' '+error)
     assert.ok(end.record?.[index.id]>0,index.id+' '+end.caption)
     assert.ok(end.shutter.every(w=>w.open>.992&&w.focus< -1),index.id+' eyelids or gaze at shutter')
     if(longMode)assert.ok(end.shutter.some(w=>w.beat>.233&&w.beat<.256),index.id+' missed blink phase')
     assert.equal(end.score,end.record[index.id])
     assert.ok(end.jpeg&&end.sync&&end.size>900)
     assert.ok(end.full.sync&&end.full.size>3000)
   }
   assert.equal(results.at(-1).end.photos.length,start.count)
   assert.equal(results.at(-1).end.coins,start.coins+start.count*105)
 }
}
