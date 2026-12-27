// Run from the project root with Node. A full pass checks every occupied
// tile and all material IDs. The quick pass uses real local neighbourhoods.
import { strict as assert } from 'node:assert'
import * as T from 'three'
import {sg,city} from './sg-build-data.mjs'
import {estate,survey} from '../cities/singapore/places/buildings/survey.js'
import {WALL} from '../cities/singapore/places/buildings/texture.js'
import {buildBlock,buildIcons} from '../cities/singapore/places/buildings/index.js'
import {contains} from '../cities/singapore/map/data.js'
const full=process.argv.includes('--full')
const layerCount=Object.keys(WALL).length
function inspect(g,strict=true){
 const geometry=g.geometry
 const {position,normal,uv,trade}=geometry.attributes
 // Built-in primitives and particle instances share the same lazy
 // bounds policy as THREE.Frustum.intersectsObject. Request them in
 // the harness as the renderer does before the first submitted frame.
 if(geometry.boundingSphere===null)geometry.computeBoundingSphere()
 const ball=geometry.boundingSphere
 assert.ok(ball&&[ball.radius,...ball.center].every(Number.isFinite)&&ball.radius>=0,g.name)
 if(trade)assert.ok(geometry.index)
 if(!strict)return
 for(const n of position.array)if(!Number.isFinite(n))assert.fail('non-finite point')
 if(uv)for(const u of uv.array)if(!Number.isFinite(u))assert.fail('non-finite UV')
 if(geometry.index)for(const i of geometry.index.array)if(i>=position.count)assert.fail('index outside positions')
 if(trade){
   assert.equal(trade.count,position.count);assert.equal(uv.count,position.count)
   const a=trade.array
   for(let i=3;i<a.length;i+=4)if(a[i]>=layerCount)assert.fail('unknown facade material')
   const ix=geometry.index.array
   for(let i=0;i<ix.length;i+=3){
     const x=a[ix[i]*4+3],y=a[ix[i+1]*4+3],z=a[ix[i+2]*4+3]
     if(x!==y||x!==z)assert.fail('mixed material IDs on a triangle')
   }
 }
 if(normal)assert.equal(normal.count,position.count)
}
function dispose(root){root.traverse(o=>o.geometry?.dispose());root.clear()}
const player=new T.Vector3(-3741,20,-6971),icons=new T.Group(),tick=buildIcons(icons,sg,player)
let models=0,tri=0,bytes=0
icons.traverse(g=>{
 if(!g.geometry?.attributes.position)return
 inspect(g)
 models++;if(g.isMesh)tri+=(g.geometry.index?.count??g.geometry.attributes.position.count)/3
 for(const a of Object.values(g.geometry.attributes))bytes+=a.array.byteLength
 bytes+=g.geometry.index?.array.byteLength??0
})
console.log('Site batches',{models,tri,MiB:(bytes/1048576).toFixed(1)})
const matches=city.filter(f=>estate(f)),spec=city.map(f=>survey(f))
console.log('Survey coverage',{footprints:city.length,hdb:matches.length,known:spec.filter(s=>s.some(Boolean)).length,byTag:spec[0].map((_,i)=>spec.filter(s=>s[i]).length)})
const sample=city.find(f=>estate(f)?.number==='91'&&Math.hypot(f.x+3718,f.z+6998)<13)
assert.ok(sample)
let previous
for(const [x,z] of [[-3741,-6971],[-3331,-11134],[-3060,-1295],[0,-9500],[3000,-4200],[10255,-8725]]){
 player.set(x,20,z)
 const root=new T.Group(),stats=[0,0,0]
 const start=performance.now()
 let max=0,n=0,bytes=0
 for(const tile of sg.blocks.values()){
   const d=Math.hypot(tile.x+128-x,tile.z+128-z)
   if(d>2220||!tile.buildings.length)continue
   const level=d<340?2:d<780?1:0
   const tileRoot=new T.Group();root.add(tileRoot)
   buildBlock(tileRoot,sg,tile.buildings,level)
   assert.ok(tileRoot.children.length<=2)
   let triangles=0
   for(const mesh of tileRoot.children){
     const g=mesh.geometry
     inspect(mesh,false);n++;triangles+=g.index.count/3
     for(const a of Object.values(g.attributes))bytes+=a.array.byteLength
     bytes+=g.index.array.byteLength
   }
   max=Math.max(max,triangles)
   stats[level]+=triangles
 }
 tick(player,1)
 console.log('Buildings in visible ring',{x,z,calls:n,tiers:stats,peakTile:max,MiB:(bytes/1048576).toFixed(1),ms:Math.round(performance.now()-start)})
 if(!previous){
   // Walk along the covered gallery and test both faces of the slab.
   assert.ok(sample.voidDeck)
   const deck=sample.voidDeck
   assert.ok(deck.obstacles.length>=6)
   const eye={x:-3750,y:20.8,z:-6994}
   assert.ok(contains(sample,eye.x,eye.z))
   assert.equal(sg.push({...eye},19.15,.28,1.78,.27),false)
   assert.ok(Math.abs(sg.trace(eye,{x:0,y:1,z:0},12)-(deck.ceiling-eye.y))<1e-4)
   assert.ok(sg.trace(eye,{x:1,y:0,z:0},72)>4)
   assert.ok(sg.push({...eye},deck.ceiling+.5,.28,1.78,.27))
   for(const q of deck.obstacles.slice(0,8)){
     const p={x:q.x,z:q.z}
     assert.ok(deck.push(p,.24))
     assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.3)
   }
   previous=sample.voidDeck
 }
 dispose(root)
 assert.ok(sample.voidDeck)
}
if(full){
 const tally={tiles:0,triangles:0,voidDecks:0}
 const start=performance.now()
 for(const t of sg.blocks.values()){
   if(!t.buildings.length)continue
   player.set(t.x+128,20,t.z+128)
   for(const level of [0,1,2]){
     const part=new T.Group()
     buildBlock(part,sg,t.buildings,level)
     for(const m of part.children){
       inspect(m)
       tally.triangles+=m.geometry.index.count/3
     }
     dispose(part)
   }
   tally.tiles++
 }
 tally.voidDecks=city.filter(f=>f.voidDeck).length
 // Check the public approach to each pair of lifts and to the mail bank
 // against the permanent collision records, independently of tile LOD.
 let checked=0
 for(const f of city){
   const deck=f.voidDeck,core=deck?.obstacles[0]
   if(!core||core.w<2)continue
   const {x,z,ux,uz,w,l}=core
   for(const [u,v] of [[-1.09,l+.81],[0,l+.81],[1.09,l+.81],[-w-.733,-1.16],[-w-.733,0],[-w-.733,1.16]]){
     const p={x:x+ux*u-uz*v,z:z+uz*u+ux*v}
     assert.equal(deck.push(p,.312),false,'Pillar in a landing at '+[x,z,u,v])
     checked++
   }
 }
 tally.lobbyChecks=checked
 console.log('Island geometry',{...tally,ms:Math.round(performance.now()-start)})
}
console.log('Building geometry and open-deck collision checks passed')
