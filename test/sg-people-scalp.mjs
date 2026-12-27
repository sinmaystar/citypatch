// Re-run after test/sg-people-head.py. A radial lookup keeps the
// undercut and nape tight without expanding the visible ear lobes.
import {Ray,Vector3} from 'three'
import {male,female} from '../art/sg-people-head.js'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'

const {PI,sin,cos,round,min,max}=Math
function project(data) {
  const source=Buffer.from(data,'base64'),n=source.readUInt16LE(0)
  const points=Array.from({length:n},(_,i)=>new Vector3(...[0,2,4].map(k=>source.readInt16LE(2+7*i+k)/16384)))
  const faces=[]
  for(let k=2+7*n;k<source.length;k+=6){
    faces.push([0,2,4].map(i=>points[source.readUInt16LE(k+i)]))
  }
  const ray=new Ray(new Vector3(0,.013,.006)),hit=new Vector3()
  const count=96,nRows=34
  const rows=[]
  for(let row=0;row<nRows;row++){
    const t=.072*row
    rows.push(Array.from({length:count},(_,i)=>{
      const a=i/count*PI*2
      ray.direction.set(sin(a)*sin(t),cos(t),cos(a)*sin(t))
      let closest=.151,inside=false
      for(const [p,q,r] of faces)if(ray.intersectTriangle(p,q,r,false,hit)){
          const d=hit.distanceTo(ray.origin)
          if(d>.034&&d<closest){closest=d;inside=true}
      }
      return inside?closest:.061
    }))
  }
  // Smooth the changes in radius across the reduced skull triangles.
  // At the hairline, preserve the greater of this and the actual radius.
  const smooth=rows.map((lane,j)=>lane.map((v,i)=>{
    let local=0
    for(let s=-1;s<=1;s++)for(let t=-1;t<=1;t++){
       local+=rows[min(nRows-1,max(0,j+t))][(i+s+count)%count]*(s===0?2:1)*(t===0?2:1)/16
    }
    let r=max(.039,min(.14,max(v-.00029,local)))
    return round((r-.039)*2500)
  }))
  if(process.argv.includes('--table'))for(let j=0;j<nRows;j+=3)console.log((j*.072).toFixed(2),rows[j].filter((_,i)=>i%4===0&&i<=48).map(v=>round(v*1e3)).join(' '))
  return Buffer.from(smooth.flat()).toString('base64')
}
const file='art/sg-people-scalp.js'
const source=`// CC0. Skull samples from Blender Studio Human Base Meshes v1.4.1.
// See test/sg-people-head.py and test/sg-people-scalp.mjs.
export const male='${project(male)}'
export const female='${project(female)}'
`
if(process.argv.includes('--check'))assert.ok(readFileSync(file,'utf8')===source,'The generated scalp projection differs')
else writeFileSync(file,source)

