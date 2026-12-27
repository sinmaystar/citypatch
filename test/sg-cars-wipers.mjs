import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {garage,readCars} from '../src/models/vehicles/fleet/cars.js'
import {wiperRig,wiperPoint} from '../src/models/vehicles/fleet/wiper-geometry.js'
const {roadCar}=readCars(gunzipSync(readFileSync('art/sg-cars/traffic.gz')))
const frame=new T.Ray(),spot=new T.Vector3(),test=new T.Vector3(),hit=new T.Vector3()
const dx=new T.Vector3()
const report=[]
for(const q of garage){
  const car=roadCar(q.id),f=car.index.array
  const {position:p,treatment:a}=car.attributes
  const panes=[]
  const rig=wiperRig(q)
  assert.equal(rig.wipeRows.value.length,88)
  assert.ok(rig.wipeRows.value.every(Number.isFinite),q.id+' invalid blade coefficients')
  assert.equal(q.screen.grid.length,117)
  assert.ok(q.reverse[0]>0&&q.reverse[2]>0)
  const P=i=>new T.Vector3().fromBufferAttribute(p,i)
  for(let i=0;i<f.length;i+=3){
     const n=f[i]
     if(a.getX(n)!==2||p.getZ(n)>q.eye[2]+.24)continue
     if(Math.abs(car.attributes.normal.getX(n))>.8)continue
     panes.push([P(n),P(f[i+1]),P(f[i+2])])
  }
  for(let arm=0;arm<2;arm++){
     let max=-1,min=1,miss=0,out=0,loc
     const N=new T.Vector3().fromArray(q.wipers[arm].axis)
     assert.ok(Math.abs(N.length()-1)<.00001)
     frame.direction.copy(N).negate()
     for(let key=0;key<=36;key++){
       const t=key/36
       for(let j=0;j<=24;j++){
          const u=j/24
          wiperPoint(q,arm,u,t,spot)
          frame.origin.copy(spot).addScaledVector(N,.099)
          let near=1
          for(const [v,x,y] of panes){
             if(frame.intersectTriangle(v,x,y,false,hit)){
                const val=dx.copy(spot).sub(hit).dot(N)
                if(Math.abs(val)<Math.abs(near))near=val
             }
          }
          if(near===1){miss++;if(miss<3)console.log('OFF',q.id,arm,u.toFixed(2),t.toFixed(3));continue}
          max=Math.max(max,near)
          if(near<min){min=near;loc=[u,t]}
          if(near<0)out++
       }
     }
     report.push({name:q.id+'-'+arm,max,min,miss,out,loc})
  }
}
for(const a of ['out','miss','max','min']){
 const sign=a==='min'?-1:1
 const sorted=report.toSorted((l,r)=>(r[a]-l[a])*sign)
 console.log(a,sorted.slice(0,7).map(x=>x.name+' '+x[a].toFixed(4)).join(' '))
}
console.log('Frames',garage.length*37,'samples',report.length*37*25,'intersections',report.reduce((n,r)=>n+r.out,0),'off-screen',report.reduce((n,r)=>n+r.miss,0))
for(const r of report){
    assert.equal(r.out,0,r.name+' punching through screen')
    assert.equal(r.miss,0,r.name+' off screen')
    assert.ok(r.max<.0038,r.name+' hovering above screen')
}
