import {gameURL} from './game-url.mjs'
// The simulation owner supplies a fresh QA build and local URL. One page, one fresh browser profile.
// npm run simulate -- sg-passport [run name] [comma-separated routes or stops] [desktop|phone|landscape]
// Use abort or abort:drive,cycle as a filter for interrupted activities.
// Use walk or walk:cloud,rooms,shop to connect nearby activities on foot.
// Use transit or transit:airport,metro for exits, transfers and reloads.
// The public map is the only travel interface. Never inject save data or move
// the avatar directly. Preserve evidence on failure, then try the other stops.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {launch} from './launch.mjs'
import {walks,earned,count,complete} from './passport/journal.mjs'
import {saveKey} from '../src/engine/progress.js'
import {transit} from './sg-passport-transit.mjs'
import {play} from './sg-passport-play.mjs'
import {abortAttempt,boundaryStop} from './sg-passport-boundaries.mjs'
import {sections,headings,walkSection} from './sg-passport-walk.mjs'
import {touchControls} from './sg-passport-touch.mjs'

const [tag='all',filter='',device='desktop']=process.argv.slice(2)
const viewport=({desktop:{width:1248,height:740},phone:{width:393,height:852},landscape:{width:852,height:393}})[device]
assert.ok(viewport,'Use desktop, phone or landscape')
const mobile=device!=='desktop'
assert.match(tag,/^[a-zA-Z0-9_-]+$/)
const scratch=process.platform==='darwin'?'/private/tmp':tmpdir()
const base=resolve(process.env.SG_PASSPORT_OUT||resolve(scratch,'citypatch-sg-passport'),tag)
mkdirSync(base,{recursive:true})
const interrupt=filter==='abort'||filter.startsWith('abort:')
const walking=filter==='walk'||filter.startsWith('walk:')
const travel=filter==='transit'||filter.startsWith('transit:')
const selected=new Set(filter.replace(/^(?:abort|walk|transit):?/,'').split(',').filter(Boolean))
const followers=new Set(Object.values(sections).flat())
const url=gameURL()
const report={use:'QA simulation',url,tag,filter,device,viewport,started:new Date().toISOString(),stops:[],cards:[],reloads:[],errors:[]}
const log=()=>writeFileSync(base+'/report.json',JSON.stringify(report,null,2))
assert.equal(walks.length,9)
assert.equal(new Set(walks.flatMap(w=>w.stops.map(s=>s.key))).size,41)
const browser=await launch()
const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile})
const touch=mobile?await touchControls(p):null
p.setDefaultTimeout(14000)
p.on('pageerror',e=>report.errors.push(e.stack?.slice(0,650)||e.message))
p.on('console',m=>{if((m.type()==='error'||/GL_INVALID|Shader Error|CONTEXT_LOST/.test(m.text()))&&!/favicon/.test(m.text()))report.errors.push(m.text().slice(0,540))})
p.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText||''))report.errors.push([r.url().slice(0,160),r.failure()?.errorText])})
const click=q=>mobile?p.locator(q).tap():p.locator(q).click()
const snap=name=>p.screenshot({path:base+'/'+name+'.jpg',quality:90})
const ticks=async n=>p.evaluate(n=>qa.advance(n),n)
const press=async(k,n=1)=>{
 if(touch)await touch.tap(k)
 else await p.keyboard.press(k)
 await ticks(n)
}
const hold=async(k,n)=>{
 if(touch)await touch.down(k)
 else await p.keyboard.down(k)
 try{await ticks(n)}
 finally{
   if(touch)await touch.up()
   else await p.keyboard.up(k)
 }
}
async function boot(){
 const req=await p.goto(url,{timeout:110000})
 assert.ok(req.ok())
 const receipt=await p.request.get(new URL('/release.json',url).href)
 assert.ok(receipt.ok())
 const {id,channel,pages}=await receipt.json()
 assert.match(id,/^[a-f0-9]{16,}$/)
 assert.equal(channel,'simulation')
 assert.ok(Object.hasOwn(pages,'singapore'))
 await p.waitForSelector('#city:enabled',{timeout:110000})
 await p.evaluate(()=>qa.manual())
 await click('#city');await ticks(20)
 return {id,channel,modified:req.headers()['last-modified'],bytes:+req.headers()['content-length'],version:browser.version()}
}
async function book(){
 if(await p.locator('.journal').isVisible())return
 if(touch){
   if(!await p.locator('#atlas').isVisible())await click('#map')
   await click('#atlas [data-menu=journal]')
 }else await p.keyboard.press('Shift+m')
 await p.locator('.jrStops').waitFor()
}
const menu=()=>p.evaluate(()=>({
 library:[...document.querySelectorAll('[data-walk]')].map(b=>[b.dataset.walk,b.querySelector('b').textContent.trim()]),
 label:document.querySelector('.jrVolume small').innerText,
 id:document.querySelector('[data-walk][aria-current=true]').dataset.walk,
 total:document.querySelector('.journal header span').innerText,
 next:document.querySelector('[data-leg][aria-pressed=true]')?.dataset.leg,
 done:[...document.querySelectorAll('[data-leg]')].filter(b=>b.querySelector('i').textContent==='✓').map(b=>b.dataset.leg),
 card:!!document.querySelector('#souvenir')
}))
const cityKey=saveKey('singapore'),photoKey=saveKey('singapore','photography')
const records=Object.fromEntries([...new Set(['journal',...walks.flatMap(w=>w.stops.map(s=>s.progress.topic.slice(0,-7)))])]
 .map(id=>[id,saveKey('singapore',id)]))
const state=()=>p.evaluate(({cityKey,records})=>{
 const {g}=qa
 const raw=localStorage.getItem(cityKey)
 const city=JSON.parse(raw)
 const stored={}
 const compact=rows=>Object.fromEntries(Object.entries(rows??{}).map(([k,v])=>[k,{score:v.score,time:v.time,bytes:v.src?.length}]))
 let size=raw.length
 for(const [id,key] of Object.entries(records)){
   const json=localStorage.getItem(key)
   size+=json?.length??0
   stored[id]=JSON.parse(json??'{}')
 }
 const live=g.plugins.query('journal.record')
 const {distances={},heights={},postmarks={},trip}=stored.journal
 const journal={distances,heights,postmarks,...(trip&&{trip})}
 // openProgress persists exchange serials beside the player's profile.
 // Reading progress.receipt() here would refresh the live profile and hide drift.
 const {receipts={},...profile}=city
 const sync={
   profile:JSON.stringify(g.save)===JSON.stringify(profile),
   journal:JSON.stringify(journal)===JSON.stringify(live),
   receipts:receipts!==null&&typeof receipts==='object'&&!Array.isArray(receipts)&&
     Object.entries(receipts).every(([id,n])=>Number.isSafeInteger(n)&&n>0&&
       Object.hasOwn(stored,id)&&!Array.isArray(stored[id])&&Object.keys(stored[id]).length>0)
 }
 stored.journal=journal
 stored.photography={landmarks:compact(stored.photography.landmarks),portraits:compact(stored.photography.portraits)}
 return {t:+g.t.toFixed(3),xyz:g.p.toArray().map(x=>+x.toFixed(3)),yaw:g.yaw,prompt:g.near()?.text,
    status:document.querySelector('#play-status').textContent,note:g.until>g.t?g.message:'',
    waypoint:g.waypoint?.leg,owner:g.plugins.id,hour:g.sg.weather.hour,playing:qa.playing,
    gl:g.renderer.getContext().getError(),volatile:!!g.volatile||!!g.pluginStorageError,
    size,sync,synced:Object.values(sync).every(Boolean),city,records:stored}
},{cityKey,records})
async function reload(label){
 const before=await state()
 const build=await boot()
 const after=await state()
 report.reloads.push({label,build,before:before.records,after:after.records,resumed:after.waypoint,
   cityBefore:before.city,cityAfter:after.city,sync:after.sync})
 assert.deepEqual(after.records,before.records,'Plugin saves changed at reload '+label)
 assert.deepEqual(after.city,before.city,'City save changed at reload '+label)
 assert.ok(after.synced&&!after.volatile&&!after.gl)
 if(before.records.journal.trip)assert.equal(after.waypoint,before.records.journal.trip.focus,'Resume destination '+label)
 await book()
}
async function souvenir(w){
 const ordinal=String(walks.indexOf(w)+1).padStart(2,'0')
 const name=ordinal+'-'+w.id+'.jpg'
 await snap(w.id+'-journal')
 const [file]=await Promise.all([p.waitForEvent('download'),click('#souvenir')])
 const filename=file.suggestedFilename()
 assert.equal(filename,'CityPatch - '+ordinal+' '+w.name+'.jpg')
 await file.saveAs(base+'/'+name)
 const bytes=readFileSync(base+'/'+name)
 // Decode the downloaded file, then compare each printed photo to its
 // original crop in the local album. A large JPEG alone proves very little.
 const art=readFileSync(new URL('../cities/singapore/design/trips/'+w.cover+'.jpg',import.meta.url))
 const check=await p.evaluate(async({jpg,ids,art,top,photoKey})=>{
   const img=async src=>{const im=new Image();im.src=src;await im.decode();return im}
   const im=await img('data:image/jpeg;base64,'+jpg)
   const c=document.createElement('canvas')
   c.width=im.width;c.height=im.height
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0)
   const mini=document.createElement('canvas')
   mini.width=262;mini.height=148
   const cmp=mini.getContext('2d',{willReadFrequently:true})
   const samples=[]
   const saved=JSON.parse(localStorage.getItem(photoKey)).landmarks
   for(const [i,id] of ids.entries()){
     const src=await img(saved[id].src)
     const k=Math.max(262/src.width,148/src.height)
     cmp.drawImage(src,(src.width-262/k)/2,(src.height-148/k)/2,262/k,148/k,0,0,262,148)
     const a=cmp.getImageData(0,0,262,148).data,b=ctx.getImageData(83+i*276,1139,262,148).data
     let sum=0,avg=0,q=0
     for(let j=0;j<a.length;j+=4){
       for(let x=j;x<j+3;x++)sum+=Math.abs(a[x]-b[x])
       const y=(b[j]+b[j+1]+b[j+2])/3
       avg+=y;q+=y*y
     }
     const n=a.length/4
     samples.push({id,error:+(sum/(n*3)).toFixed(3),contrast:+Math.sqrt(q/n-(avg/n)**2).toFixed(3)})
   }
   // Compare above the title gradient so both stale images and a cropped
   // spire/waterfall are caught without relying on how a browser fonts text.
   const cover=await img('data:image/jpeg;base64,'+art)
   const a=ctx.getImageData(44,44,1960,398).data
   const k=Math.max(1960/cover.width,866/cover.height)
   ctx.drawImage(cover,(cover.width-1960/k)/2,top?0:(cover.height-866/k)/2,1960/k,866/k,44,44,1960,866)
   const b=ctx.getImageData(44,44,1960,398).data
   let sum=0,n=0
   for(let i=0;i<a.length;i+=68)for(let j=i;j<i+3;j++){sum+=Math.abs(a[j]-b[j]);n++}
   return {size:[im.width,im.height],samples,cover:{top,size:[cover.width,cover.height],error:+(sum/n).toFixed(3)}}
 },{jpg:bytes.toString('base64'),ids:w.stops.filter(s=>s.photo).map(s=>s.photo),
   art:art.toString('base64'),top:w.align==='top',photoKey})
 report.cards.push({id:w.id,name,filename,bytes:bytes.length,...check})
 assert.deepEqual(check.size,[2048,1360])
 assert.ok(check.cover.error<9,'Cover source or crop mismatch '+JSON.stringify(check.cover))
 assert.ok(check.samples.every(q=>q.error<10&&q.contrast>4),JSON.stringify(check.samples))
 console.log('CARD',w.id,bytes.length,JSON.stringify(check.samples))
}
async function library(){
 const result=await p.evaluate(async photoKey=>{
    const db=await new Promise((ok,bad)=>{
       const r=indexedDB.open('CityPatch prints')
       r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)
    })
    const rows=await Promise.all(Object.entries(JSON.parse(localStorage.getItem(photoKey)).landmarks).map(async([id,v])=>{
       const entry=await new Promise((ok,bad)=>{
         const r=db.transaction('photos').objectStore('photos').get(photoKey+':media:landmark-'+id)
         r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)
       })
       if(!entry?.photo)return {id,ok:false}
       const image=await createImageBitmap(entry.photo)
       const sum=await crypto.subtle.digest('SHA-256',await entry.photo.arrayBuffer())
       const sha256=Array.from(new Uint8Array(sum),value=>value.toString(16).padStart(2,'0')).join('')
       const row={id,ok:v.src===entry.thumb,bytes:entry.photo.size,size:[image.width,image.height],sha256}
       image.close();return row
    }))
    db.close();return rows
 },photoKey)
 report.originals=result
 assert.equal(report.final.city.receipts?.photography,result.length,'One wallet receipt per first landmark photo')
 assert.ok(result.every(r=>r.ok&&r.bytes>1000&&r.size[0]===viewport.width&&r.size[1]===viewport.height),'Missing or incorrect IndexedDB print')
 // After a real reload the gallery must offer the original JPEG, not only
 // the smaller preview embedded in the log. Exercise every download link.
 await click('[data-journal-album]')
 await p.waitForFunction(n=>{
    const links=[...document.querySelectorAll('.cityBook .printCell:has([data-print]) a[data-size=original][download]')]
    return links.length===n.length&&n.every(id=>links.some(a=>a.closest('.printCell').querySelector('[data-print]').dataset.print===id&&
      a.onclick&&a.querySelector('img').naturalWidth>0))
 },result.map(({id})=>id))
 await snap('gallery')
 mkdirSync(base+'/prints',{recursive:true})
 for(const row of result){
    assert.match(row.id,/^[a-z0-9_-]+$/)
    const selector='.cityBook .printCell:has([data-print="'+row.id+'"]) a[data-size=original][download]'
    // Scroll to the picture and settle before tapping. Sending all original
    // requests in a single burst can trigger Chromium's download throttle.
    await p.locator(selector).scrollIntoViewIfNeeded()
    await p.waitForTimeout(360)
    const [download]=await Promise.all([p.waitForEvent('download'),click(selector)])
    row.filename=download.suggestedFilename()
    const path=base+'/prints/'+row.id+'.jpg'
    await download.saveAs(path)
    const data=readFileSync(path)
    assert.equal(data.length,row.bytes,'Gallery download size '+row.id)
    assert.equal(data.readUInt16BE(0),0xffd8)
    assert.equal(data.readUInt16BE(data.length-2),0xffd9)
    assert.equal(createHash('sha256').update(data).digest('hex'),row.sha256,'Archived original differs from download '+row.id)
    row.downloaded=true
 }
 console.log('ALBUM',result.length,'originals downloaded')
}
async function destination(w,s){
 await book()
 await click('[data-walk="'+w.id+'"]')
 const start=await menu()
 assert.equal(start.id,w.id)
 assert.ok(!start.done.includes(s.key),'Stop already marked before starting '+s.key)
 await click('[data-leg="'+s.key+'"]')
 const label=await p.locator('[data-leg][aria-pressed=true] strong').innerText()
 if(walking){
    await click('[data-trip-guide]')
    await book()
    await click('[data-walk="'+w.id+'"]')
    await click('[data-leg="'+s.key+'"]')
    await click('[data-trip-map]')
    assert.equal(await p.locator('.choice strong').innerText(),label)
    await click('#travel')
 }else await click('[data-trip-go]')
 await p.evaluate(()=>{
   qa.g.sg.weather.set({hour:14.5,mode:'clear',rate:0})
   qa.g.city.graphics.update(true)
   qa.advance(38)
 })
 const a=await state()
 assert.ok(a.playing&&a.synced&&!a.volatile&&!a.gl,JSON.stringify(a))
 assert.deepEqual(a.records.journal.trip,{id:w.id,focus:s.key})
 assert.ok(!earned(s,a.records),'Arrival alone wrongly counted '+s.key)
 return {label,menu:start,t:a.t,xyz:a.xyz,prompt:a.prompt,coins:a.city.coins,total:count(w,a.records)}
}
async function stage(w,s){
 const item={id:w.id,key:s.key,kind:s.kind}
 report.stops.push(item)
 const start=Date.now()
 try{
   item.start=await destination(w,s)
   console.log('BEGIN',w.id,s.key,item.start.label,item.start.prompt||'-',item.start.xyz)
   const args={p,s,press,hold,ticks,click,touch,onRoad:r=>{item.result=r},snap:(type='play')=>snap(s.key+'-'+type)}
   if(interrupt)item.result=await abortAttempt(args)
   else if(walking&&sections[s.key])item.result=await walkSection(args,w,state)
   else item.result=await play(args)
   await ticks(38)
   const a=await state()
   const {records,city,...small}=a
   const {trip,postmarks}=records.journal
   item.end={...small,coins:city.coins,total:count(w,records),trip,postmark:postmarks[w.id]}
   if(interrupt){
     assert.ok(!earned(s,records)&&!postmarks[w.id]&&!a.volatile&&!a.gl&&a.playing)
     assert.deepEqual(trip,{id:w.id,focus:s.key})
     if(item.result.parked){
       const {meters}=item.result.parked
       assert.ok(meters>.2&&meters<50,JSON.stringify(item.result))
       const build=await boot()
       const after=await state()
       report.reloads.push({label:'partial-'+s.key,build,before:records,after:after.records,resumed:after.waypoint})
       item.result.reloaded=after.records.journal.distances?.[s.key]||0
       assert.equal(after.records.journal.trip?.focus,s.key)
     }
     await book()
     await click('[data-walk="'+w.id+'"]')
     const visible=item.menu=await menu()
     assert.ok(!visible.card&&!visible.done.includes(s.key))
     assert.equal(visible.next,s.key)
     console.log('CONTROL',s.key,JSON.stringify(item.result))
     if(item.result.parked)assert.equal(item.result.reloaded,item.result.parked.meters,'Lost partial distance on refresh')
     if(s.key==='train')assert.ok(item.result.trainCredit<.02,'Stationary train credited boarding walk')
     item.ok=true
     return
   }
   assert.ok(a.synced&&!a.volatile&&!a.gl&&a.playing,'Runtime or persistence failure '+s.key)
   assert.ok(earned(s,records),'No stored completion '+s.key)
   assert.equal(item.end.total,item.start.total+1+(item.result.extra?.length||0))
   const done=complete(w,records)
   const target=w.stops.find(q=>!earned(q,records))
   if(done){
     assert.ok(!trip&&postmarks[w.id],'Missing completion card or stale guidance')
     assert.ok(a.note.includes('已集章')&&a.note.includes(w.name),a.status)
     await snap(w.id+'-arrival')
   }else{
     assert.equal(trip?.focus,target.key,'Automatic next stop '+s.key)
   }
   await book()
   await click('[data-walk="'+w.id+'"]')
   const visible=item.menu=await menu()
   assert.deepEqual(visible.done,w.stops.filter(q=>earned(q,records)).map(q=>q.key))
   assert.equal(visible.card,done)
   if(done)await souvenir(w)
   else assert.equal(visible.next,target.key)
   item.ok=true
   console.log('PASS',w.id,s.key,item.end.total+'/'+w.stops.length,JSON.stringify(item.result).slice(0,285))
 }catch(err){
   item.error=err.stack?.slice(0,1600)||String(err)
   console.error('FAIL',s.key,item.error)
   if(touch)await touch.up().catch(()=>{})
   await p.evaluate(()=>qa.clear()).catch(()=>{})
   item.failure=await state().catch(()=>null)
   await snap(s.key+'-failure').catch(()=>{})
   if(p.isClosed())throw err
   if(await p.evaluate(()=>qa.playing&&qa.g.plugins.current?.lockMenu))await press('e',143).catch(()=>{})
 }finally{
   item.ms=Date.now()-start;log()
 }
}
try{
 report.build=await boot()
 report.initial=await state()
 assert.equal(report.initial.city.coins,0)
 assert.ok(!walks.some(w=>count(w,report.initial.records)))
 if(travel)await transit({p,touch,click,press,hold,ticks,snap,boot,destination,state,report,log,selected})
 await book()
 assert.equal((await menu()).library.length,9)
 if(!travel)for(const w of walks){
    for(const s of w.stops){
       if(walking&&(!headings.includes(w.id)||followers.has(s.key)))continue
       if(interrupt&&!boundaryStop(s))continue
       if(selected.size&&!selected.has(w.id)&&!selected.has(s.key))continue
       await stage(w,s)
       if(!interrupt&&!selected.size&&s.key==='train'&&report.stops.at(-1).ok)await reload('mid-cloud')
    }
 }
 assert.ok(report.stops.length,'No matching route or stop')
 for (const key of selected) {
   assert.ok(report.stops.some(stop=>stop.key===key||stop.id===key),'Unmatched selection: '+key)
 }
 await reload('finish')
 report.final=await state()
 report.journal=await menu()
 if(Object.keys(report.final.records.photography.landmarks).length)await library()
 const total=report.stops.filter(s=>s.ok).length
 const expected=walks.filter(w=>complete(w,report.final.records))
 assert.deepEqual(report.journal.library.filter(([,v])=>v==='✓').map(([id])=>id),expected.map(w=>w.id))
 assert.equal(report.cards.length,expected.length)
 if(travel){
    assert.equal(report.cards.length,0)
    if(!selected.size)assert.equal(report.stops.length,10)
 }else if(interrupt){
    assert.equal(report.cards.length,0)
    if(!selected.size)assert.equal(report.stops.length,17)
 }else if(walking){
    if(!selected.size){
       assert.equal(report.cards.length,3)
       assert.equal(report.stops.reduce((n,q)=>n+1+(q.result?.extra?.length||0),0),14)
    }
 }else if(!selected.size){
    assert.equal(report.stops.length,41)
    assert.equal(report.cards.length,9)
    assert.equal(report.originals?.length,26)
    assert.equal(Object.keys(report.final.records.journal.postmarks).length,9)
 }
 assert.equal(total,report.stops.length)
 assert.deepEqual(report.errors,[])
 report.ok=true
}catch(err){
 report.ok=false
 report.failure=err.stack?.slice(0,1800)||String(err)
 await snap('summary-failure').catch(()=>{})
 throw err
}finally{
 report.finished=new Date().toISOString()
 log()
 console.log('SUMMARY',report.ok?'PASS':'FAIL',report.stops.filter(q=>q.ok).length+'/'+report.stops.length,'cards',report.cards.length,'errors',report.errors.length,base)
 await browser.close()
}
