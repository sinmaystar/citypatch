// Check actual plant vertices, not merely trunk positions. Keep both
// meshes beneath the freeform roof even when the camera crosses an LOD.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {site,trees} from '../cities/singapore/art/sg-resort/jewel.js'
import {noise} from '../cities/singapore/places/landmarks/model.js'
const job=await build({stdin:{contents:"export {plant} from './cities/singapore/places/plants/flora-model.js'",resolveDir:process.cwd()},
write:false,bundle:true,platform:'node',format:'esm',loader:{'.jpg':'empty','.webp':'empty','.png':'empty'},define:{__SURFACES__:'{}'}})
const {plant}=await import('data:text/javascript;base64,'+Buffer.from(job.outputFiles[0].text).toString('base64'))
const {hypot,sin,cos,PI}=Math
const {rows}=site
function roof(x,z){
 const edge=i=>{const [a,b,d]=rows[i];return hypot(x/a,(z-d)/b)-1}
 let i=0,j=rows.length-1
 if(edge(j)>0)return rows[j][3]
 while(j>i+1){const k=(i+j)>>1;if(edge(k)<0)j=k;else i=k}
 const a=edge(i),b=edge(j)
 return rows[i][3]+(rows[j][3]-rows[i][3])*Math.max(0,Math.min(1,a/(a-b)))
}
let worst=1000,first=null,checks=0,tall=0
const meshes=new Map()
for(const [i,[x,y,z,k,w,h]] of trees.entries()){
 if(y<4.5||Math.abs(z)>88)continue
 const a=noise(i+k*293)*2*PI,c=cos(a),s=sin(a),d=w*(.85+.24*noise(i+81))
 if(!meshes.has(k))meshes.set(k,[false,true].map(mode=>plant(k,mode).attributes.position))
 let done=false
 for(const g of meshes.get(k)){
   for(let n=0;n<g.count;n++){
     const Y=y+h*g.getY(n)
     if(Y<26.96)continue
     done=true
     const off=g.getX(n)*w,dep=g.getZ(n)*d
     const X=x+c*off+s*dep,Z=z-s*off+c*dep
     const margin=roof(X,Z)-Y
     if(margin<worst){first={i,k,x,y,z,w,h,X,Y,Z};worst=margin}
     checks++
   }
 }
 if(done)tall++
}
console.log('Trees',tall,'vertices',checks,'nearest metres',worst.toFixed(4))
if(worst<.24)console.log(first)
assert(checks>10000&&worst>.24)

