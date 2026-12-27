// Long-running route check with real OSM geometry. Count footprint overlap
// only among people on the same ground level, excluding the same party's
// deliberately close portrait and table seats.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Singapore} from '../cities/singapore/map/data.js'
import {cityPeople} from '../cities/singapore/people/people.js'
import {pose} from '../cities/singapore/people/people-pose.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const g={sg,p:new T.Vector3(),t:0,scene:new T.Scene(),camera:new T.PerspectiveCamera(57,1.59,.101,600),
   save:{quality:true},notify(text){this.text=text},city:{active:true},audio:{play(){}}}
const people=cityPeople(g,sg),hz=30,dt=1/hz
g.city.people=people
const data=new Float32Array(260),mat=new T.Matrix4(),p=new T.Vector3(),grip=new T.Vector3()
const paw=new T.Vector3(),oldPaw=Array.from({length:4},()=>({contact:false,p:new T.Vector3()}))
const row=[],duration=Number(process.argv[2])||45
const {hypot,max,min,abs,sin,cos}=Math
for(const [name,x,z,y] of [['Merlion',-3075,-1296,2.074],['Jubilee',-3079.377,-1382.09,5.585],['Olympic',-2654.625,-950.25,2.065],['Shoppes',-2673,-896.125,2.065],['Boat',-3628,-1445,2.065]]){
  g.p.set(x,y,z);g.camera.position.copy(g.p);g.camera.position.y+=1.68
  g.camera.lookAt(x+7,y+1.61,z-6)
  g.camera.updateMatrixWorld(true)
  const counts={name,frames:0,players:0,inside:0,below:0,maxY:0,turn:0,hop:0,minGap:100,minStatic:100,cross:0,static:0,walker:0,
      dogRail:99,dogY:0,slip:0,hand:0,ankle:0,lead:0}
  const prev=new Map(),start=performance.now(),trouble=new Map(),cost=[]
  for(let j=0;j<duration*hz;j++){
    const clock=performance.now()
    g.t+=dt;people(dt)
    cost.push(performance.now()-clock)
    const actors=people.venues
    for(const a of actors){
       if(!a.way)continue
       counts.frames++
       const old=prev.get(a)
       if(old&&old.j===j-1){
          counts.maxY=max(counts.maxY,abs(old.y-a.y));counts.hop=max(counts.hop,hypot(old.x-a.x,old.z-a.z))
          counts.turn=max(counts.turn,abs(a.yaw-old.yaw))
       }
       if(hypot(a.x-x,a.z-z)<.549)counts.players++
       if(sg.inside(a.x,a.z))counts.inside++
       if(a.y<0||!Number.isFinite(a.x+a.y+a.z))counts.below++
       for(const b of actors){
          if(a===b||abs(a.y-b.y)>1.21||abs(a.x-b.x)>1.071||abs(a.z-b.z)>1.071)continue
          const d=hypot(a.x-b.x,a.z-b.z),key=b.way?'minGap':'minStatic'
          if(d<counts[key]){
            counts[key]=d
            trouble.set(key,[a.way.name,a.identity,Math.round(a.x),Math.round(a.z),b.way?.name||b.activity,b.identity,j])
          }
          if(d<.501)counts[b.way?'cross':'static']++
       }
       for(const b of people.crowd)if(abs(a.y-b.y)<1.21&&hypot(a.x-b.x,a.z-b.z)<.46)counts.walker++
       if(a.saddle){
         pose(data,0,a,g.t)
         for(let i=0;i<2;i++){
            p.set(0,-.301,0).applyMatrix4(mat.fromArray(data,(10+i)*16))
            grip.copy(a.saddle.hands[i]).add(a.seat)
            counts.hand=max(counts.hand,p.distanceTo(grip))
            p.set(0,0,0).applyMatrix4(mat.fromArray(data,(6+i)*16))
            grip.copy(a.saddle.feet[i]).add(a.seat)
            counts.ankle=max(counts.ankle,p.distanceTo(grip))
         }
       }
       if(a.dog){
          const dog=a.pet,bones=dog.body.skeleton.bones
          dog.root.updateMatrixWorld(true)
          const cable=dog.root.children[1].geometry.attributes.position
          counts.lead=max(counts.lead,p.fromBufferAttribute(cable,0).distanceTo(grip.fromBufferAttribute(cable,cable.count-1)))
          if(a.way.name==='Jubilee'){
            const route=a.way
            let gap=Infinity
            for(const way of sg.tile(-3079,-1394).ways){
              if(way.name!=='Jubilee Bridge'||way.pts.length<12)continue
              const q=dog.root.position,list=way.pts
              for(let k=2;k<list.length;k+=2){
                  const dx=list[k]-list[k-2],dz=list[k+1]-list[k-1]
                  const t=min(1,max(0,((q.x-list[k-2])*dx+(q.z-list[k-1])*dz)/(dx*dx+dz*dz)))
                  gap=min(gap,hypot(q.x-list[k-2]-dx*t,q.z-list[k-1]-dz*t))
              }
            }
            if(gap<7)counts.dogRail=min(counts.dogRail,2.625-gap)
          }
          for(let i=0;i<4;i++){
             const sign=i%2?1:-1
             paw.set(sign*.066,.001,(i<2?-.178:.198)-.037).applyMatrix4(bones[9+4*i].matrixWorld)
             const ground=dog.root.position.y+a.slopeX*(paw.x-dog.root.position.x)+a.slopeZ*(paw.z-dog.root.position.z)
             counts.dogY=max(counts.dogY,ground-paw.y)
             const q=oldPaw[i],contact=abs(paw.y-ground)<.0031
             if(contact&&q.contact&&q.dog===a&&q.j===j-1)counts.slip=max(counts.slip,paw.distanceTo(q.p))
             q.contact=contact;q.p.copy(paw);q.dog=a;q.j=j
          }
       }
       prev.set(a,{x:a.x,y:a.y,z:a.z,yaw:a.yaw,j})
    }
  }
  cost.sort((a,b)=>a-b)
  counts.median=cost[cost.length>>1];counts.p99=cost[Math.floor(cost.length*.99)];counts.elapsed=performance.now()-start
  console.log(name,JSON.stringify(counts,(k,v)=>typeof v==='number'?+v.toFixed(5):v),JSON.stringify([...trouble]))
  assert.ok(counts.frames>0&&counts.inside===0&&counts.below===0)
  row.push(counts)
}
