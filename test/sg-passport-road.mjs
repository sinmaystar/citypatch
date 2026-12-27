// Ride the real Punggol waterway path, keeping distance credit tied to wheel movement.
import assert from 'node:assert/strict'
import {driveCommute} from './road/commute.mjs'

async function cycle({p,press,ticks,click,touch},walk){
 const trail=[[2467.625,-15141.875],[2468.5,-15146],[2472.625,-15150.5],[2476.4,-15149.434]]
 await walk(p,trail.map(([x,z])=>({x,z})))
 if(touch){
    await touch.face(1.84)
    await touch.tap('menu-dispatch')
    await click('[data-summon=Digit7]')
    await ticks(22)
 }else{
    await p.evaluate(()=>{
       for(let i=0;i<50;i++){
          const delta=1.84-qa.g.yaw,a=Math.atan2(Math.sin(delta),Math.cos(delta))
          if(Math.abs(a)<.001)break
          qa.look(Math.max(-.082,Math.min(.082,a)),0)
          qa.step()
       }
       qa.advance(13)
    })
    await press('7',22)
 }
 const start=await p.evaluate(()=>{
    const {g}=qa
    return {from:g.p.toArray(),call:g.waypoint&&{x:g.waypoint.x,z:g.waypoint.z},
      near:g.near()?.text,note:g.message}
 })
 assert.match(start.note,/已到/,JSON.stringify(start))
 if(!start.near?.startsWith('驾驶')){
    assert.ok(start.call,JSON.stringify(start))
    await walk(p,[{...start.call,cut:3.6}])
 }
 await press('e',84)
 assert.equal(await p.evaluate(()=>qa.g.plugins.states.cycling.kind),'bike')
 return start
}

export async function ride(args,walk){
 if(args.s.key==='drive')return driveCommute({...args,walk})
 const {p,press,hold,snap,touch}=args
 const start=await cycle(args,walk)
 await snap('board')
 const pilot=await p.evaluateHandle(()=>{
    const {g,push,stop,step}=qa
    const {sin,cos,atan2,hypot,min,max}=Math
    const points=[]
    const path=g.sg.ways[40440].pts
    for(let i=0;i<path.length;i+=2){
       const x=path[i],z=path[i+1]
       const before=points.at(-1),gap=before?hypot(x-before.x,z-before.z):0
       if(before&&gap<.01)continue
       points.push({x,z,d:(before?.d||0)+gap})
    }
    function nearest(x,z,from,to){
       let segment=from,station=0,distance=Infinity
       for(let j=from;j<to;j++){
          const a=points[j],b=points[j+1],l=b.d-a.d
          const u=max(0,min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l)))
          const error=hypot(x-a.x-(b.x-a.x)*u,z-a.z-(b.z-a.z)*u)
          if(error<distance){segment=j;station=a.d+u*l;distance=error}
       }
       return {segment,station,distance}
    }
    const {x,z}=g.p,{yaw}=g.plugins.current.body
    let {segment:at,station,distance:closest}=nearest(x,z,0,points.length-1)
    const a=points[at],b=points[at+1],length=points.at(-1).d
    // Delivery uses the mapped road heading. Follow the route in that direction.
    if((b.x-a.x)*sin(yaw)-(b.z-a.z)*cos(yaw)<0){
       points.reverse()
       for(const point of points)point.d=length-point.d
       at=points.length-2-at
       station=length-station
    }
    const origin=station,direction=points[at+1].x>points[at].x?'east':'west'
    const control=(key,on)=>on?push(key):stop(key)
    const tracks=[],streets=new Set()
    let frame=0,best=station-1,stuck=0,peak=0,ground=0,largest=0,still=0,maxStill=0,idleCredit=0
    const offset=()=>g.plugins.query('journal.record').distances.cycle??0
    const initial=offset()
    const fmt=x=>+x.toFixed(3)
    const active=()=>frame<22200&&stuck<=3950&&offset()<250
    function controls(){
       const {x,z}=g.p
       const {yaw,speed}=g.plugins.current.body
       const {turn}=g.plugins.current.roadSound()
       const sample=nearest(x,z,at,min(at+5,points.length-1))
       at=sample.segment;station=sample.station;closest=sample.distance
       const lookahead=station+3.55+speed*.26
       let ahead=at
       while(ahead<points.length-2&&points[ahead+1].d<lookahead)ahead++
       const a=points[ahead],b=points[ahead+1]
       const u=min(1,(lookahead-a.d)/(b.d-a.d))
       const dx=a.x+u*(b.x-a.x)-x,dz=a.z+u*(b.z-a.z)-z
       const dir=atan2(dx,-dz)-yaw
       return {turn:atan2(sin(dir),cos(dir))-turn*.166,speed}
    }
    function tick(){
       const {x,z}=g.p,old=offset()
       step()
       const inc=hypot(g.p.x-x,g.p.z-z),{speed,yaw}=g.plugins.current.body
       if(inc<.00001){
          maxStill=max(maxStill,++still);idleCredit+=offset()-old
       }else still=0
       ground+=inc;largest=max(largest,inc);peak=max(peak,speed)
       if(frame%240===0){
          const street=g.sg.road(x,z,12)?.f.name
          if(street)streets.add(street)
          tracks.push({frame,x:fmt(x),z:fmt(z),speed:fmt(speed),yaw:fmt(yaw),target:at,
             station:fmt(station),error:fmt(closest),meters:fmt(offset()),street})
       }
       if(station>best+1){best=station;stuck=0}
       else stuck++
       frame++
    }
    return {
       keyboard(){
          while(active()){
             const {turn,speed}=controls()
             control('KeyD',turn>.034);control('KeyA',turn<-.034)
             control('KeyW',speed<8.4-.081)
             control('Space',speed>8.4+.187)
             tick()
          }
          for(const k of ['KeyW','KeyA','KeyD','Space'])stop(k)
       },
       next(ticks=0){
          for(let i=0;i<ticks&&active();i++)tick()
          if(!active())return
          const {turn,speed}=controls()
          return {x:max(-1,min(1,turn*2.24)),z:speed<8.4-.16?.86:speed>8.4+.82?-.46:0,n:6}
       },
       result(){
          qa.render()
          return {initial,meters:offset(),frame,ground,largest,peak,idleCredit,maxStill,direction,advance:station-origin,
             streets:[...streets],tracks,final:g.p.toArray()}
       }
    }
 })
 let result
 try{
    if(touch){
       let input=await pilot.evaluate(c=>c.next())
       while(input){
          await touch.stick(input.x,input.z)
          input=await pilot.evaluate((c,n)=>c.next(n),input.n)
       }
       await touch.up()
    }else await pilot.evaluate(c=>c.keyboard())
    result=await pilot.evaluate(c=>c.result())
    args.onRoad?.({start,...result})
 }finally{
    await pilot.dispose()
 }
 await snap()
 console.log('ROAD',args.s.key,JSON.stringify({...result,tracks:result.tracks.slice(-3)}))
 assert.equal(result.idleCredit,0)
 assert.equal(result.meters,250)
 assert.ok(result.ground>=result.meters-result.initial-.02,'Distance counted without movement')
 assert.ok(result.advance>=result.meters-result.initial-5,'Travel credited away from the surveyed path')
 await hold('Space',82)
 await press('e',41)
 assert.equal(await p.evaluate(()=>qa.g.plugins.id),undefined)
 return {start,...result}
}
