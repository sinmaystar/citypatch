// Walk from T3 arrivals through the hotel, up to the T3 Jewel walk
// and back to the departure hall, then return by the ground-floor link.
// --atrium adds the complete round trip via the public terminal bridge,
// the side entrance to the Forest Valley stair and the Rain Vortex.
import {fieldSurvey} from './sg-build-field.mjs'
import {airportPoint as w,terminalPoint as at} from '../cities/singapore/places/resort/jewel.js'
import assert from 'node:assert/strict'
const {start,close,page,shot,ticks,key,walk,records,errors}=await fieldSurvey('inn')
const door=(u,v)=>[-121.655-.99973*u+.023218*v,274.689-.023218*u-.99973*v]
const H=4.18,J=10.101
let id=0
async function go(pts,y=H,stairs=false){
 for(const p of pts){
    const [a,b]=p,[x,z]=w(a,b)
    const result=await page.evaluate(([x,z,y,stairs])=>{
       const {g}=qa
       qa.clear()
       qa.push('KeyW')
       g.strolling=false
       const points=[],range=()=>Math.hypot(x-g.p.x,z-g.p.z)
       let air=0,peak=0,last=range()
       for(let i=0;i<1290&&range()>.115;i++){
          const old=g.p.clone()
          g.yaw=Math.atan2(x-g.p.x,g.p.z-z)
          qa.step()
          points.push(g.p.toArray())
          peak=Math.max(peak,Math.abs(g.p.y-old.y))
          if(g.air||g.swim)air++
          if(i%54===53){
            if(range()>last-.06)break
            last=range()
          }
       }
       qa.clear();qa.advance(28)
       const failed=range()>.39||peak>.271||Math.abs(g.p.y-y)>.192||stairs&&!!air
       return {x,z,desired:y,now:g.p.toArray(),failed,points,peak,air}
    },[x,z,y,stairs])
    walk.push(result)
    if(result.failed){
       const [x,h,z]=result.now
       await shot('blocked'+id)
       assert.fail(JSON.stringify({local:at(x,z),h,...result,points:result.points.length}))
    }
    id++
 }
}
async function view(name,tip,angle=0,both=false){
 await page.evaluate(([x,z,angle])=>{
   const {g}=qa
   g.yaw=Math.atan2(x-g.p.x,g.p.z-z);g.pitch=angle;g.lastLook=g.t
   qa.advance(43)
 },[...w(...tip),angle])
 await shot(name)
 if(both){await key('v',24);await shot(name+'Eye');await key('v',27)}
}
try{
 await start()
 const p=w(-136.67,343.54)
 await page.evaluate(([x,z,hour])=>{
    const {g}=qa
    if(!g.arrive({x,z,y:4.18,raw:true,yaw:0,pitch:0,name:'T3'}))throw Error('Cannot reach the diagnostic start')
    g.sg.weather.set({hour,mode:'clear',rate:0})
    g.city.graphics.update(true)
    qa.clear();qa.advance(33)
 },[...p,process.argv.includes('--night')?20.33:13.12])
 await go([[-136.67,300.691],[-128.39,297.81]])
 await view('Arrivals',door(6.1,-2.),.129,true)
 await go([door(6.1,-19.17),door(6.1,-7.62),door(0,-7.62)])
 await view('Entry',door(0,5.153),.079,true)
 await go([door(0,2.196)])
 await view('CheckIn',door(0,12.65),-.013,true)
 await go([door(.5,10.257),door(5.157,10.341),door(5.115,14.836)])
 await view('JewelSign',door(12.693,14.836),.118)
 await go([door(12.692,14.818)])
 await view('Stair',door(12.692,1.21),.443,true)
 await go([door(12.692,1.178)],J,true)
 await go([door(6.11,1.173)],J)
 await view('Gallery',door(6.392,10.),-.105,true)
 await go([door(5.343,10.511)],J)
 await view('Seats',door(8.761,6.119),-.173)
 await go([door(6.109,1.163),door(6.109,-8.413)],J)
 await view('Upper',[-128.389,297.612],.079,true)
 await go([[-128.29,297.617],[-145.55,297.419],[-145.69,285.22]],J)
 await view('Hotel',[-129.193,268.833],.334)
 if(process.argv.includes('--atrium')){
   const spans=[285.22,236,180,125,79,63.446].map(v=>[-145.39-1.071*(292.56-v)/229.114,v])
   const arcade=[[-101.943,33.696],[-80.146,19.31],[-69.61,17.216],[-42.627,17.216],[-42.627,5.944],[-29.127,5.944]]
   await go(spans.slice(1),J)
   await view('JewelBridge',arcade[0],.079,true)
   await go(arcade.slice(0,2),J)
   await view('JewelDoors',arcade[2],.024,true)
   await go(arcade.slice(2),J)
   await view('Landing',[-29.121,-.61],-.178,true)
   await go([[-29.127,0]],J)
   await view('ForestValley',[0,0],-.172,true)
   await go([[-13.139,0]],H,true)
   await view('Vortex',[0,0],.491,true)
   await go([[-29.127,0]],J,true)
   await go([...arcade.reverse(),...spans.reverse()],J)
 }
 await go([[-145.55,297.419],[-128.29,297.617],door(6.09,1.176),door(12.692,1.178)],J)
 await view('Back',door(12.692,14.818),-.438,true)
 await go([door(12.692,14.818)],H,true)
 await go([door(5.115,14.836),door(5.151,10.349),door(3.941,10.254),
           door(4.27,1.45),door(0,1.45),door(0,-7.62),door(6.,-7.62),door(6.,-19.157)])
 await go([[-128.39,297.81],[-136.67,300.691],[-136.67,343.54]])
 // Allow the crossing party and their cases to leave the chase lens.
 await ticks(101)
 await view('Return',[-111.246,343.54],.083)
 console.log({frames:walk.reduce((n,q)=>n+q.points.length,0),air:walk.reduce((n,q)=>n+q.air,0),peak:Math.max(...walk.map(q=>q.peak)),shots:records.length,errors})
 assert.deepEqual(errors,[])
}finally{await close()}

