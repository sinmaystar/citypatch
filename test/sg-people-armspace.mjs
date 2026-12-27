// Check fist, palm, sleeve and walking console clearance against the
// actual hip/torso bind shape at each sampled stride, in millimetres.
import * as T from 'three'
import {walkMesh} from '../src/models/people/model.js'
import {pose,swatches} from '../cities/singapore/people/people-pose.js'
import assert from 'node:assert/strict'
const {min,max,abs,hypot}=Math
const row=new Float32Array(260),inv=new T.Matrix4(),local=new T.Matrix4(),q=new T.Vector3()
const units=x=>Math.round(x*10000)/10
const report=[]
for(const style of [0,1,2,3,4]){
 const mesh=walkMesh(style),fitted=style===1||style===3
 const {jointID,position:p,swatch:s}=mesh.attributes
 const envelope=[[.515,.117,.091],[.434,.184,.126],[.374,.168,.129],[.213,.143,.101],[.089,.159,.112],[-.025,.166,.118],[-.083,.144,.086]]
 const shape=y=>{
   let i=0
   while(i<envelope.length-2&&envelope[i+1][0]>y)i++
   const [a,b,c]=envelope[i],[d,e,f]=envelope[i+1],t=(y-a)/(d-a)
   return [(b+(e-b)*t)*(fitted?.906:1),c+(f-c)*t]
 }
 const bands=Array.from({length:602},(_,i)=>shape(.516-.001*i))
 for(const which of [0,1]){
  const points=[]
  for(let i=0;i<p.count;i++)if(jointID.getX(i)===10+which&&s.getX(i)===1)points.push(new T.Vector3().fromBufferAttribute(p,i))
  let worst=1,bad,deficit=0,checks=0
  for(const rhythm of [.417,1.953,3.604,4.727,5.901])for(const speed of style===2?[.13,1.617,2.36,2.811,3.34]:[0,.943,1.44,1.717,3.118]){
    const w={style,palette:swatches(style,()=>.53),x:0,y:0,z:0,yaw:0,height:1,width:1,rhythm,
       panic:style!==2&&speed>3?1:0,attention:0,check:+(style===1||style===4),glance:0,slopeX:0,slopeZ:0,visible:true,detail:true,speed}
    for(let i=0;i<79;i++){
       w.phase=i/79
       if(w.panic)w.check=0
       pose(row,0,w,w.phase)
       inv.fromArray(row,0).invert()
       local.fromArray(row,16*(10+which)).premultiply(inv)
       for(const v of points){
          q.copy(v).applyMatrix4(local)
          const e=bands[Math.floor(516-q.y*1000)]
          if(!e)continue
          const [a,b]=e
          let d=(hypot(q.x/a,q.z/b)-1)*min(a,b)
          if(style===2){
            const dx=abs(q.x)-.076,dy=abs(q.y-.103)-.032,dz=abs(q.z+.128)-.031
            d=min(d,hypot(max(0,dx),max(0,dy),max(0,dz))+min(0,max(dx,dy,dz)))
          }
          if(d<worst){
             worst=d
             bad={speed,rhythm,frame:i,q:q.toArray().map(units)}
          }
          deficit+=+(d<-.002)
          checks++
       }
    }
  }
  report.push({style,hand:which?'right':'left',points:points.length,worst:units(worst),...bad,deficit,checks})
 }
}
console.table(report)
if(process.argv.includes('--strict'))assert.ok(report.every(r=>r.worst>=-2))

