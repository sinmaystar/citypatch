// Vertical probes use the exported game triangles rather than a duplicate
// formula. A continuous deck polygon or duplicate offline water is a bug.
import * as T from 'three'
import assert from 'node:assert/strict'
import pool from '../cities/singapore/art/sg-resort/sky-pool.json' with {type:'json'}
import {sections} from '../cities/singapore/places/resort/model.js'
import {palette,geometry} from '../cities/singapore/art/sg-resort/sands.js'
const root=new T.Group()
sections(root,{},geometry.filter(([name])=>name.startsWith('SkyPark / ')),palette)
const [beam,bowl]=['bridge girders','151 metre'].map(s=>root.children.find(o=>o.name.includes(s)))
assert(bowl&&beam)
assert(!root.children.some(o=>o.name.includes('Cycles only')))
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.764)
let count=0
for(let i=1;i<pool.sections.length;i++){
 const [x,z,d]=pool.sections[i-1],[u,v,w]=pool.sections[i]
 const n=Math.ceil((u-x)/.784)
 for(let j=0;j<n;j++){
   const a=(j+.256)/n
   const q=x+(u-x)*a,l=z+(v-z)*a,r=d+(w-d)*a
   if(pool.rims.some(i=>Math.abs(i-q)<.16)||q< -95.36||q>55.37)continue
   for(const t of [.013,.133,.318,.617,.815,.973]){
     ray.ray.origin.set(q,pool.water-pool.origin[1]+.144,l+(r-l)*t)
     const hits=ray.intersectObjects([beam,bowl])
     assert(hits.length>0,'opening at '+ray.ray.origin.toArray())
     const hit=hits[0],y=hit.point.y+pool.origin[1]
     assert.equal(hit.object,bowl)
     assert.equal(bowl.geometry.attributes.surface.getX(hit.face.a),27)
     assert(Math.abs(y-pool.bed)<.009,'unwanted surface at '+y)
     count++
   }
 }
}
console.log('SkyPark basin verified',count,'probes',pool.water,'→',pool.bed)

