// Recreate taxi pickup on successive airport approach lanes, through the
// underpass, past Jewel to the west end of T1. Also test all tyre tracks
// against the raw road, T3 slip and underside clearances.
import assert from 'node:assert/strict'
import {appendLane,locate} from '../plugins/traffic/path.js'
import {models as commercial} from '../cities/singapore/driving/street-props.js'
import {garage} from '../src/models/vehicles/fleet/cars.js'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {Group,Vector3} from 'three'
import {surveyRoads,hailTaxi,measureTaxi} from './fixtures/traffic-survey.mjs'
const {sg,road,ride}=surveyRoads({airport:true,setup:survey=>buildIcons(new Group(),survey)})
const angle=.40362,c=Math.cos(angle),s=Math.sin(angle),O=11986.86,P=-9412.2
const U=(x,z)=>(x-O)*c+(z-P)*s,V=(x,z)=>(z-P)*c-(x-O)*s
const world=(u,v)=>[O+c*u-s*v,P+s*u+c*v]
const uv=(x,z)=>U(x,z).toFixed(1)+','+V(x,z).toFixed(1)
const graph=road.topology()
const arrivals=world(-56.61,-119),goal={x:11975.957,z:-9386.671,name:'Jewel'}
const {min,max,abs,sin,cos,hypot}=Math
const chain=[115361,110914,110919,106638,106623,102226,102227,102228,102209,102489,102218,98010,98011,98072,98052,102505,102534]
const paths=[chain.slice(0,4),chain.slice(3),[98013,98031,98073,102537,102534],[110907,110904,110905]]
const where=[850,1115,1185,1323,2450]
const mode=process.argv[2]||'all'
if(mode!=='taxi'){
 const bad=new Map()
 const results=[]
 for(const [r,ids] of paths.entries()){
   const wayIds=new Map(ids.map(i=>[road.way(i),i]))
   const spans=[...wayIds.keys()].flatMap(way=>graph.spans(way).map(row=>row.forward))
   let worst=0,inside=0,jump=0,head=Infinity,hits=0,miss=0,n=0
   for(let rank=0;rank<(r===3?2:r===1?4:3);rank++){
    for(const model of [commercial[0],commercial[2],garage[1],garage[3]]){
     const h=model.height||4.48,v={model,road,inside:(x,z)=>sg.inside(x,z),hour:()=>16.16,width:model.width,length:model.length,kind:model.kind,
         speed:10,path:[],p:new Vector3(),rank,cursor:0,spin:0,steer:0,arc:5,pitch:0,roll:0,yaw:0}
     for(const e of spans)appendLane(v,e)
     locate(road,v,0)
     for(v.arc=5;v.arc<v.path.at(-1).s-6;v.arc+=v.speed/60){
        const prev=v.p.y
        locate(road,v,1/60)
        const {x,z,y}=v.p
        const tag=()=>[r,wayIds.get(v.f),rank,model.id,uv(x,z),y.toFixed(3)].join('|')
        const stop=(why,more,cond=true)=>{
           if(!cond)return
           const key=[why,r,rank,model.id].join('/')
           if(!bad.has(key))bad.set(key,[tag(),more])
        }
        const cap=sg.airportCeiling?.(x,z,y)
        if(cap!=null)head=min(head,cap-y)
        const wall=sg.inside(x,z)
        // The elevated Jewel link rail shares a footprint with the road below.
        // Compare the body and solid's heights before classifying an overlap.
        if(wall&&sg.base(wall)+wall.bot<y+h&&(wall.roofY?.(x,z)??sg.base(wall)+wall.h)>y+.26){
           inside++;stop('inside',wall.name)
        }
        if(abs(y-prev)>.046)stop('jump',y-prev)
        jump=max(jump,abs(y-prev))
        const p={x,z}
        if(sg.push(p,y,model.width*.5,h,.26)){hits++;stop('guard',[uv(p.x,p.z),model.width])}
        for(const s of [-1,1])for(const d of [-1,1]){
            const l=d<0?model.frontZ:model.rearZ,w=model.track*s*.5
            const dx=v.rx*w-v.fx*l,dz=v.rz*w-v.fz*l
            const tr=v.springs[(s<0?0:2)+(d<0?0:1)]
            const at=sg.surface(x+dx,z+dz,y+1.16)
            const err=abs(y+cos(v.pitch)*(tr*cos(v.roll)+sin(v.roll)*w)-l*sin(v.pitch)-at)
            if(err>.11){miss++;stop('off',[uv(x+dx,z+dz),err])}
            worst=max(worst,err)
            n++
        }
     }
    }
   }
   results.push({r,worst,jump,inside,head,hits,miss,n})
 }
 console.log('Drive',results)
 console.log('Problems',bad.size,JSON.stringify([...bad.entries()].slice(0,18)))
 if(mode==='drive')process.exit(bad.size?1:0)
 assert.equal(bad.size,0)
}
for(const [i,va] of where.entries()){
 const [x,z]=world(-12,va)
 if(process.argv[3]&&i!==+process.argv[3])continue
 const rig=ride({x,y:4.119,z,yaw:.4}),{traffic,step,context,player,messages}=rig
 context.navigation.waypoint=goal
 step(undefined,0)
 const options=traffic.state.vehicles.filter(q=>q.kind==='taxi'&&-cos(q.yaw)<-.6&&['T1 Boulevard','Airport Boulevard'].includes(q.road))
 const pick=options[i===0?0:i===1?1:i===2?0:i===3?1:0]||options[0]
 assert.ok(pick)
 hailTaxi(rig,sg,pick,18)
 const result=measureTaxi(rig,sg,39600,v=>sg.push({...v.position},v.position.y,v.width*.5,v.height,.24))
 const off=hypot(player.x-arrivals[0],player.z-arrivals[1])
 console.log('Disembark',va,pick.model,JSON.stringify({...result,off,q:uv(player.x,player.z),y:player.y,last:messages.at(-1)}))
 assert.ok(!context.focus.owns&&!result.crashed&&abs(player.y-10.213)<.047&&off<8.36)
 assert.ok(result.minimumY< -1.38&&result.maximumStep<.541&&result.wayKeys.includes(110914)&&result.wayKeys.at(-1)===98072)
}
