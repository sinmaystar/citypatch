// All transport is reached from public atlas search or the itinerary sheet.
// Test a normal return and a page refresh while the player is still inside.
import assert from 'node:assert/strict'
import {walks} from './passport/journal.mjs'
import {traverse} from './sg-passport-play.mjs'

export async function transit({p,touch,click,press,hold,ticks,snap,boot,destination,state,report,log,selected}){
 const position=()=>p.evaluate(()=>{
    const {g}=qa,r=g.plugins.states.rail,journal=g.plugins.query('journal.record')
    return {xyz:g.p.toArray(),playing:qa.playing,mask:g.camera.layers.mask,visible:g.hero.visible,
      phase:r?.phase,station:r?.station,terminal:r?.terminal,seat:r?.seat,next:r?.nextStation,
      speed:r?.speed,owner:g.plugins.id,vehicle:g.plugins.current?.body?.kind,
      near:g.near()?.text,note:g.message,waypoint:g.waypoint?.leg,trip:journal.trip,
      distances:journal.distances,heights:journal.heights,gl:g.renderer.getContext().getError()}
 })
 const worldMask=(await position()).mask
 async function map(text){
    if(await p.evaluate(()=>qa.playing)){
       if(touch)await touch.tap('m')
       else await p.keyboard.press('m')
    }
    await p.locator('#streetQuery').fill(text)
    await click('.browse button:first-child')
    await click('#travel')
    await ticks(53)
    return position()
 }
 async function visit(key){
    const route=walks.find(w=>w.stops.some(t=>t.key===key))
    return destination(route,route.stops.find(t=>t.key===key))
 }
 async function free(){
    const a=await position()
    assert.ok(a.playing&&!a.gl&&!a.owner&&!a.phase&&a.mask===worldMask&&a.visible,JSON.stringify(a))
    return a
 }
 async function restart(label){
    const before=await position(),build=await boot(),after=await free()
    report.reloads.push({label,build,before,after,resumed:after.waypoint})
    assert.deepEqual(after.distances,before.distances,'Partial distance on reload '+label)
    assert.deepEqual(after.heights,before.heights)
    assert.equal(after.waypoint,after.trip?.focus)
    return {before,after}
 }
 async function station(id){
    const entrance=await map(id)
    assert.ok(entrance.near?.includes(id),JSON.stringify(entrance))
    await press('e',41)
    const a=await position()
    assert.ok(a.owner==='rail'&&a.phase==='platform'&&a.station===id,JSON.stringify(a))
    return a
 }
 async function embark(){
    await press('e',19)
    await p.evaluate(()=>{
      for(let i=0;i<810&&qa.g.plugins.states.rail?.phase!=='aboard';i++)qa.step()
      qa.advance(39)
    })
    const a=await position()
    assert.equal(a.phase,'aboard',JSON.stringify(a))
    await press('Space',45)
    assert.ok((await position()).seat)
    return a
 }
 async function airport(){
    const platform=await station('CG2')
    await snap('airport-stage')
    assert.equal(platform.terminal,'T2')
    if(touch){
       const change=p.locator('#deck [data-bind=KeyR]')
       assert.ok(await change.isVisible(),'CG2 has no terminal selector')
       assert.equal(await change.innerText(),'换出口')
       assert.equal(await p.locator('#touch [data-bind=Space]').innerText(),'去T2')
    }
    await press('r',32)
    const other=await position()
    assert.equal(other.terminal,'T3')
    if(touch)assert.equal(await p.locator('#touch [data-bind=Space]').innerText(),'去T3')
    await snap('airport-select-t3')
    await press('Space',81)
    const exit=await free()
    await snap('airport-t3')
    const gap=await p.evaluate(()=>{
       const {g}=qa,e=g.sg.rail.codes.get('CG2').gates[1]
       return Math.hypot(g.p.x-e.x,g.p.z-e.z)
    })
    assert.ok(gap<.4,JSON.stringify(exit))
    await press('e',36)
    assert.equal((await position()).terminal,'T3')
    await press('r',28)
    assert.equal((await position()).terminal,'T2')
    await press('Space',74)
    await snap('airport-t2')
    return {platform,other,exit,gap,back:await free()}
 }
 async function transfer(){
    const a=await station('NS24'),codes=[a.station]
    for(let i=0;i<3;i++){
       await press('r',38)
       codes.push((await position()).station)
    }
    assert.deepEqual(codes,['NS24','NE6','CC1','NS24'])
    await snap('dhoby-transfer')
    await press('Space',73)
    return {codes,exit:await free()}
 }
 async function metro(){
    const a=await station('EW9'),start=await embark()
    await snap('aljunied-seat')
    await press('Space',380)
    const moving=await position()
    assert.ok(!moving.seat&&moving.speed>1&&moving.next===start.next&&['EW8','EW10'].includes(start.next),JSON.stringify(moving))
    await snap('to-'+moving.next)
    await press('e',64)
    const exit=await position()
    assert.equal(exit.phase,'platform')
    assert.equal(exit.station,start.next)
    await press('Space',69)
    const street=await free()
    assert.ok(street.near?.includes(start.next),JSON.stringify(street))
    assert.deepEqual(street.distances,a.distances,'MRT counted as Skytrain')
    return {a,start,moving,exit,street}
 }
 async function railReload(){
    await visit('train')
    await station('EW13')
    await embark()
    await ticks(234)
    const q=await restart('MRT')
    assert.equal(q.after.waypoint,'train')
    return q
 }
 async function skyway(){
    const a=await map('空中走廊南入口')
    assert.match(a.near||'',/电梯/)
    await press('e',168)
    const top=await free()
    assert.ok(Math.abs(top.xyz[1]-24)<.1)
    const points=await p.evaluate(()=>{
       const v=qa.g.sg.ways.find(f=>f.name==='OCBC Skyway'&&f.flags&1).pts
       const stops=[]
       for(let i=6;i<=94;i+=2)stops.push({x:v[i],z:v[i+1],cut:.18,settle:10})
       return stops
    })
    const walk=touch?.walk||traverse
    const first=await walk(p,points.slice(0,22))
    await snap('skyway-centre')
    const last=await walk(p,points.slice(22))
    const heights=[...first,...last].map(q=>q.xyz[1])
    const north=await free()
    assert.ok(heights.every(y=>Math.abs(y-24)<.15),JSON.stringify(heights))
    assert.match(north.near||'',/北入口/)
    await press('e',166)
    const street=await free()
    assert.ok(street.xyz[1]<2.43)
    await press('e',161)
    assert.match((await position()).near||'',/北入口/)
    await press('e',161)
    return {a,top,north,street,heights,back:await free()}
 }
 async function fly(){
    await press('e',9);await press('q',279)
    await press('q',22);await press('q',21);await press('q',421)
    const high=await position()
    assert.ok(high.owner==='wheel'&&high.xyz[1]>140,JSON.stringify(high))
    await snap('flyer-high')
    return high
 }
 async function wheel(){
    await map('摩天轮登舱站')
    const high=await fly()
    await press('f',26);await press('c',14);await press('c',14)
    await p.evaluate(()=>{
       for(let i=0;i<1250&&qa.g.plugins.id==='wheel';i++)qa.step()
       qa.advance(74)
    })
    const exit=await free()
    assert.match(exit.near||'',/摩天轮/)
    await press('e',38);await press('e',98)
    return {high,exit,back:await free()}
 }
 async function flyReload(){
    await visit('fly')
    await fly()
    const r=await restart('flyer')
    assert.ok(r.after.heights.wheel>=60)
    assert.equal(r.after.waypoint,'helix')
    return r
 }
 async function trainReload(){
    await visit('train')
    await press('e',59)
    const trip=await p.evaluate(()=>{
       const {g}=qa
       const distance=()=>g.plugins.states.skytrain.distance
       const origin=distance()
       for(let i=0;i<720&&Math.abs(distance()-origin)<8;i++)qa.step()
       qa.render()
       return {start:origin,arc:Math.abs(distance()-origin),
         logged:g.plugins.query('journal.record').distances.skytrain}
    })
    assert.ok(trip.arc>=8&&trip.arc<9&&Math.abs(trip.arc-trip.logged)<.02,JSON.stringify(trip))
    const r=await restart('Skytrain')
    assert.equal(r.after.waypoint,'train')
    return {trip,...r}
 }
 async function throttle(key){
    await visit(key)
    const bike=key==='cycle',digit=bike?'7':'8'
    if(touch){
       await touch.tap('menu-dispatch')
       await click('[data-summon=Digit'+digit+']');await ticks(31)
    }else await press(digit,31)
    const offer=await p.evaluate(()=>({prompt:qa.g.near()?.text,point:qa.g.waypoint}))
    if(!offer.prompt?.startsWith('驾驶')){
       assert.ok(offer.point,JSON.stringify(offer))
       await (touch?.walk||traverse)(p,[{x:offer.point.x,z:offer.point.z,cut:3.4}])
    }
    await press('e',58)
    const idle=await position()
    assert.equal(idle.vehicle,bike?'bike':'car')
    if(touch){
       await touch.stick(0,.94);await ticks(44);await touch.up()
    }else await hold('w',44)
    const active=await position()
    assert.ok(active.distances[key]>(idle.distances[key]??0)+.28)
    return {idle,active}
 }
 async function roadReload(key){
    const first=await throttle(key)
    const after=await restart(key)
    assert.equal(after.after.waypoint,key)
    const second=await throttle(key)
    assert.deepEqual(second.idle.distances,first.active.distances)
    await hold('Space',72);await press('e',52)
    const parked=await free()
    assert.deepEqual(parked.distances,(await state()).records.journal.distances)
    return {first,after,second,parked}
 }
 const tests={airport,transfer,metro,railReload,skyway,flyReload,wheel,trainReload,
   driveReload:()=>roadReload('drive'),cycleReload:()=>roadReload('cycle')}
 for(const [key,check] of Object.entries(tests)){
    if(selected.size&&!selected.has(key))continue
    const item={key},start=Date.now()
    report.stops.push(item)
    try{
       item.result=await check()
       item.ok=true;console.log('TRANSIT',key,JSON.stringify(item.result).slice(0,210))
    }catch(err){
       item.error=err.stack?.slice(0,1600)||String(err)
       item.failure=await position().catch(()=>null)
       console.error('FAIL',key,item.error)
       await snap(key+'-failure').catch(()=>{})
       if(touch)await touch.up().catch(()=>{})
       if(p.isClosed())throw err
       await boot()
    }finally{
       item.ms=Date.now()-start;log()
    }
 }
}
