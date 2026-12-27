import assert from 'node:assert/strict'
import * as T from 'three'
import {companions} from '../cities/singapore/places/barrage/barrage-picnic.js'
import {anchors} from '../cities/singapore/places/barrage/barrage-kites.js'
import {P} from '../cities/singapore/places/barrage/barrage-plan.js'
import {ferryGuest} from '../cities/singapore/people/people.js'
import {pose} from '../cities/singapore/people/people-pose.js'
import {walkMesh} from '../src/models/people/model.js'
const sg={voyagers:[]}
companions(sg,ferryGuest)({scene:true,p:{x:-1240,y:10,z:-638}})
const rows=new Float32Array(260),mat=Array.from({length:14},()=>new T.Matrix4())
const dst=new T.Vector3(),src=new T.Vector3(),point=new T.Vector3(),other=new T.Vector3()
const parts={},strict=process.argv.includes('--strict')
for(const [n,w] of sg.voyagers.entries()){
  const kite=w.role==='kite'
  w.detail=true
  const g=walkMesh(w.style,false,kite?'luggage':false)
  const {position:p,jointID:j}=g.attributes
  const shoes=[[],[]]
  for(let i=0;i<p.count;i++){const k=j.getX(i);if(k===6||k===7)shoes[k-6].push(i)}
  const world=new T.Matrix4().makeRotationY(-w.yaw).scale(new T.Vector3(w.width,w.height,.5*(w.width+w.height))).setPosition(w.x,w.y,w.z)
  const stats=parts[n]={style:w.style,variation:w.variation,role:w.role,grip:0,wrist:0,mat:0,bend:0,hip:0,step:0,smallest:2}
  const target=kite?new T.Vector3(...P(anchors[n][0],w.y+1.37,anchors[n][1])):null
  const prior=new T.Vector3()
  let gap=2
  for(let i=0;i<841;i++){
     pose(rows,0,w,i/60)
     for(let b=0;b<14;b++)mat[b].fromArray(rows,b*16)
     if(kite){
         point.setFromMatrixPosition(mat[13]).applyMatrix4(world)
         stats.grip=Math.max(stats.grip,point.distanceTo(target))
         dst.set(0,.087,0).applyMatrix4(mat[13]).applyMatrix4(world)
         src.set(0,-.232,0).applyMatrix4(mat[11]).applyMatrix4(world)
         stats.wrist=Math.max(stats.wrist,src.distanceTo(dst))
     }
     for(let k=0;k<2;k++){
        src.set(0,-.418,0).applyMatrix4(mat[k+2])
        dst.setFromMatrixPosition(mat[k+4])
        stats.bend=Math.max(stats.bend,src.distanceTo(dst))
        src.set(0,-.418,0).applyMatrix4(mat[k+4])
        dst.setFromMatrixPosition(mat[k+6])
        stats.bend=Math.max(stats.bend,src.distanceTo(dst))
        if(i%120===0){
           let low=2
           for(const f of shoes[k]){
               point.fromBufferAttribute(p,f).applyMatrix4(mat[k+6]).applyMatrix4(world)
               low=Math.min(low,point.y-w.y-(kite?0:w.seatHeight))
           }
           stats.mat=Math.max(stats.mat,Math.abs(low))
        }
     }
     if(!kite){
         src.set(0,-.118,.011).applyMatrix4(mat[0]).applyMatrix4(world)
         stats.hip=Math.max(stats.hip,Math.abs(src.y-w.y-w.seatHeight))
         point.set(0,-.313,0).applyMatrix4(mat[10])
         if(i)stats.step=Math.max(stats.step,point.distanceTo(prior))
         prior.copy(point)
         for(const b of [10,11]){
            point.set(0,-.304,0).applyMatrix4(mat[b])
            other.setFromMatrixPosition(mat[b-6])
            stats.smallest=Math.min(stats.smallest,point.distanceTo(other))
         }
     }
  }
  const report=Object.fromEntries(['grip','wrist','mat','bend','hip','step','smallest'].map(k=>[k,Math.round(stats[k]*10000)/10]))
  console.log(n,stats.role,Math.round(stats.variation*100),Object.values(report).join(' '))
  if(strict){
    assert.ok(stats.grip<.00001)
    assert.ok(stats.wrist<.003)
    assert.ok(stats.mat<.002&&stats.bend<.001)
    assert.ok(stats.hip<.005&&stats.step<.027)
  }
}
