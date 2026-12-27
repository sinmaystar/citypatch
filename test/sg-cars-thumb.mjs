import * as T from 'three'
import {closedPalm} from '../src/models/mounts/grip.js'
import {knuckles,spreadGrasp} from '../src/models/actors/rig-grasp.js'
import assert from 'node:assert/strict'
const V=()=>new T.Vector3(),n=x=>Math.round(1e4*x)/10
const frames=+(process.argv[2]||3)
for(const s of [-1,1]){
 const lever=new T.Group(),tip=new T.Group(),thumb=new T.Group()
 lever.add(tip)
 const g=closedPalm(s),p=g.attributes.position
 const xy=[],wt=[],r=[],edges=new Map()
 for(let i=0;i<p.count;i++){
   const v=V().fromBufferAttribute(p,i)
   wt.push(knuckles(s>0?1:0,v.y,v.x,v.z));v.y+=.319;xy.push(v)
 }
 for(let i=0;i<g.index.count;i+=3)for(let j=0;j<3;j++){
    const a=g.index.getX(i+j),b=g.index.getX(i+(j+1)%3),id=Math.min(a,b)*1e5+Math.max(a,b)
    edges.set(id,(edges.get(id)??0)+1)
 }
 assert.equal([...edges.values()].filter(n=>n===1).length,32)
 assert.equal([...edges.values()].filter(n=>n>2).length,0)
 let max=0
 for(let f=0;f<=frames;f++){
    spreadGrasp(lever,thumb,tip,s,f/frames)
    lever.updateMatrixWorld(true);thumb.updateMatrixWorld(true)
    const post=xy.map((v,i)=>{
       const [idx,w,bone,last=16,d=0]=wt[i]
       let point=V().copy(v).multiplyScalar(w)
       const link=bone>=20?thumb:bone>=18?lever:null
       point.addScaledVector(link?V().copy(v).applyMatrix4(link.matrixWorld):v,1-w-d)
       point.addScaledVector(V().copy(v).applyMatrix4(tip.matrixWorld),d)
       return point
    })
    for(const code of edges.keys()){
       const a=Math.floor(code/1e5),b=code%1e5
       const jump=post[a].distanceTo(post[b])-xy[a].distanceTo(xy[b])
       const dump=id=>[id,xy[id].toArray().map(n),wt[id].map(t=>Math.round(t*100)*.01),post[id].toArray().map(n)]
       if(jump>.003)r.push([n(jump),dump(a),dump(b)])
       max=Math.max(max,jump)
    }
 }
 if(process.argv.includes('--trace'))console.log(JSON.stringify(r.sort((a,b)=>b[0]-a[0]).slice(0,9)))
 console.log('side',s,'longest edge extension',n(max),'mm, one wrist loop and independent caps')
 assert.ok(n(max)<5.8,'stretched finger web')
}
