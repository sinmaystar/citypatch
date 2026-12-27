// Financial District. Check the real OSM replacement, contact layer,
// walkable sheltered passageways and the index-only airborne LOD switch.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sg,city} from './sg-build-data.mjs'
import {buildBlock} from '../cities/singapore/places/buildings/index.js'
import {financialDistrict} from '../cities/singapore/places/buildings/finance.js'
import {beachDistrict} from '../cities/singapore/places/buildings/finance-north.js'

const waterfront=process.argv.includes('--beach')
const site=waterfront?'beach':'finance'
const {volumes,origin,palette,courses}=await import('../cities/singapore/art/sg-resort/'+site+'.js')
const book=JSON.parse(readFileSync('cities/singapore/art/sg-resort/'+site+'-register.json'))
const root=new T.Group()
root.position.fromArray(origin)
const update=(waterfront?beachDistrict:financialDistrict)(root,sg)
assert.deepEqual(book.origin,origin)
assert(palette.length<=256&&courses.length<=184)
const keys=new Set(),resolved=book.remove.map(k=>city[k])
const originals=new Set(resolved)
let v=0,shells=0
for(const group of book.groups){
  let roof=-Infinity
  for(const entry of group.source){
     assert(!keys.has(entry.key),'replaced twice: '+entry.key)
     keys.add(entry.key)
     const f=city[entry.key]
     assert(f?.resortIcon&&Math.abs(f.x-entry.x)+Math.abs(f.z-entry.z)<.002,'unmatched parcel '+entry.key)
     assert(Math.abs(sg.base(f)-entry.ground)<.011,'drift from survey ground '+entry.key)
  }
  for(const [bottom,top,g] of group.volumes){
     assert(g.length>2&&top>bottom&&[bottom,top,...g.flat()].every(Number.isFinite))
     const [b,t,p]=volumes[v++]
     assert(Math.abs(top-origin[1]-t)<.003&&Math.abs(bottom-origin[1]-b)<.003)
     assert(g.every(([x,z],i)=>Math.abs(x-origin[0]-p[i][0])+Math.abs(z-origin[2]-p[i][1])<.003))
     roof=Math.max(roof,top)
  }
  assert.equal(roof,group.roof)
  for(const name of group.meshes){
     const matches=root.children.filter(c=>c.name===name)
     assert.equal(matches.length,1,name)
     shells++
     const {geometry:g}=matches[0]
     assert(g.index?.count>0)
     for(const key of ['riser','position','surface','normal']){
        const attr=g.getAttribute(key)
        assert.equal(attr.count,g.attributes.position.count)
        assert(attr.array.every(Number.isFinite))
     }
  }
}
assert.equal(shells,root.children.length)
assert.equal(v,volumes.length)
assert.deepEqual([...keys].sort((a,b)=>a-b),book.remove)
for(const list of sg.walls.values())for(const f of list)assert(!originals.has(f),'old OSM contact still present')
for(const level of [-2,-1,0,1,2])for(const complete of [false,true]){
  const block=new T.Group()
  buildBlock(block,sg,resolved,level,complete)
  assert.equal(block.children.length,0,'duplicate OSM geometry at LOD '+level)
}
function walk(name,...route){
 let length=0,steps=0,y=route[0][2]??2.108
 for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[dx,dz]=[route[i][0]-x,route[i][1]-z]
    const d=Math.hypot(dx,dz),n=Math.ceil(d/.061)
    length+=d
    for(let j=0;j<=n;j++){
       const p={x:x+j*dx/n,z:z+j*dz/n}
       const h=sg.ground(p.x,p.z,y+.41)
       const at=name+' '+JSON.stringify(p)
       assert(!sg.push(p,h,.407,1.86,.401),'collision on '+at)
       assert(Math.abs(h-y)<.41,'floor change on '+at)
       const overhead=sg.soffit(p.x,p.z,h)
       assert(overhead==null||overhead>h+2.06,'headroom on '+at)
       y=h;steps++
    }
 }
 console.log(name,length.toFixed(2)+'m',steps,'samples')
}
function local(id,a){
 const {x,z}=city[id],c=Math.cos(a),s=Math.sin(a)
 return (u,v)=>[x+c*u-s*v,z+s*u+c*v]
}
if(waterfront){
 const promenade=local(137933,.529)
 assert(sg.underCanopy(...promenade(-8,88)))
 walk('South Beach sheltered promenade',...[[0,157],[0,89],[1,13],[5,-27],[13,-53],[13,-112],[14,-126]].map(u=>promenade(...u)))
 walk('CC3 F entrance',[-2983.88,-2094.88],promenade(-25.8,136.81),promenade(0,136.92))
 const hotel=local(136480,.595),foyer=(x,z)=>hotel(52.276-(x+z)*Math.SQRT1_2,19.65+(x-z)*Math.SQRT1_2)
 walk('Carlton portico → reception → street',...[
   [-.15,-17.716],[.121,-9.14],[.314,-6.922],[1.571,-3.926],[1.662,.711],
   [.051,.947],[-1.765,.651],[-1.577,-4.369],[-.096,-6.814],[.17,-14.816]
 ].map(([x,z])=>foyer(x,z)))
 for(const [x,z] of [foyer(.148,-6.397),foyer(.36,.673),foyer(-1.247,-2.92)]){
   const y=sg.ground(x,z,2.51),soffit=sg.soffit(x,z,y)
   assert(Math.abs(y-2.149)<.014,'Carlton indoor pavement')
   assert(soffit>y+2.49,'Carlton ceiling or glass light clearance')
 }
 const bain=local(136481,.667)
 walk('Bras Basah • Victoria Street → North Bridge Road',bain(-31,-26.771),bain(89,-26.771))
 walk('Bain Street public passage',bain(35.151,22.073),bain(35.151,-10.22),bain(33.919,-14.713),bain(33.919,-26.771))
 walk('Bookshop • shelves and window displays',...[
    [36.978,-24.933],[39.211,-30.019],[39.211,-37.682],[42.789,-37.713],
    [42.644,-33.84],[39.329,-33.877],[35.752,-33.877],[35.791,-37.702],
    [39.211,-37.812],[39.211,-30.019],[36.978,-24.933]
 ].map(([x,z])=>bain(x,z)))
 const flights=[[40.114,-16.361],[40.114,-3.834],[37.117,-3.834],[37.117,-16.361],
    [40.114,-16.361],[40.114,-3.834],[37.117,-3.834],[37.117,-16.361]]
 const ascent=flights.map(([u,v])=>bain(u,v))
 walk('Bain Street • stair to level 5',...ascent)
 walk('Bain Street • stair to street',[...ascent.at(-1),18.014],...ascent.slice(0,-1).reverse())
 const library=local(136511,.646),pod=(u,v)=>[...library(33.742+u,-15.638+v),81.92]
 walk('National Library public street',library(-60,17.3),library(55,17.3))
 walk('Lift 7 from atrium',library(27.742,17.3),library(27.742,-18.898))
 walk('Pod gallery circuit',...[
   [-6,-3.26],[-5.91,-.09],[-5.76,1.96],[-3.79,4.692],[-.62,4.31],[3.81,4.16],
   [7.259,4.952],[8.96,3.376],[10.91,2.926],[11.062,-3.161],[8.119,-4.924],
   [5.15,-6.985],[.397,-3.897],[-3.212,-3.131],[-6,-3.26]
 ].map(([u,v])=>pod(u,v)))
 for(const [u,v] of [[-6,-3.26],[1,0],[-2,2],[7.45,3.66]]){
    const [x,z,h]=pod(u,v)
    assert(Math.abs(sg.ground(x,z,h+.417)-h)<.018)
    assert(sg.soffit(x,z,h)>h+3.25&&sg.soffit(x,z,h)<h+6.96)
 }
}else{
 walk('EW15 A → Urban Park',[-4108.296,-176.595],[-4100,-176.58],[-4098,-166.49],[-4083.71,-167.21],[-4086.17,-191.76])
 walk('EW15 J → Urban Park',[-4043.625,-190],[-4072.77,-189.691],[-4085.73,-188.19],[-4083.71,-167.21],[-4080.54,-148.98])
 walk('EW14 A → John Little arch',[-3382,-989.08],[-3393.1,-989.75],[-3396.83,-990.17])
 const green=local(145754,.553),six=local(141695,-.43)
 walk('Six Battery Road',six(-30.48,-31),six(-30.48,30))
 walk('Marina One west-to-east',green(-49,0),green(118,0))
 walk('Marina One viewing rail',green(90,0),green(40,0),green(40,-7.512))
 const ioi=local(144493,.571),cube=local(145740,.571)
 walk('Central Boulevard Towers',ioi(-2,-23),ioi(-2,43))
 walk('Asia Square',cube(-57,0),cube(58,0))
 assert(sg.underCanopy(...ioi(-2,0)))
 assert(sg.underCanopy(...cube(0,0)))
}
const near=new Map(root.children.map(mesh=>[mesh,mesh.geometry]))
const pos=new T.Vector3()
function frame(distance,yaw,altitude){
 pos.set(origin[0]+distance*Math.sin(yaw),altitude,origin[2]+distance*Math.cos(yaw))
 update(distance,0,pos)
 let draws=0,count=0,reduced=0
 for(const m of root.children){
   if(!m.visible)continue
   draws++
   const n=near.get(m),g=m.geometry
   count+=g.index.count/3
   if(g!==n){
     reduced++
     assert.equal(g.attributes.position,n.attributes.position)
     assert.equal(g.attributes.riser,n.attributes.riser)
     assert(g.index.count>0&&g.index.count<n.index.count)
   }
 }
 return [draws,count,reduced]
}
for(const d of [0,380,1200,2000,3500,6150,8100])console.log('LOD',d,frame(d,.721,300))
for(let i=0;i<17;i++){
 const a=i*.37
 const [n]=frame(1760,a,360)
 for(const d of [2440,2740,2820,2870,2960,3200,3700,4800,5810]){
    const [calls,t,low]=frame(d,a,285)
    assert(calls>0&&t>0&&calls<=n)
    if(d>=4800)assert.equal(calls,low)
 }
 assert.equal(frame(9100,a,285)[0],0)
}
console.log('Survey OK',{parcels:keys.size,groups:book.groups.length,shells,volumes:v,courses:courses.length,palette:palette.length})


if(process.argv.includes('--full')){
  // Compare the original mesh positions at the packer's fixed-point
  // precision. Pin common vertices once so opposite winding also matches.
  let triangles=0,duplicates=0
  for(const [m,g] of near){
    const p=g.attributes.position.array,I=g.index.array
    const vertices=new Map(),keys=new Uint32Array(p.length/3),faces=new Set()
    for(let j=0;j<p.length;j+=3){
      const key=[Math.round(p[j]*128),Math.round(p[j+1]*128),Math.round(p[j+2]*128)].join(',')
      if(!vertices.has(key))vertices.set(key,vertices.size)
      keys[j/3]=vertices.get(key)
    }
    let found=0
    for(let j=0;j<I.length;j+=3){
      const [a,b,c]=[keys[I[j]],keys[I[j+1]],keys[I[j+2]]].sort((a,b)=>a-b)
      if(a===b||b===c)continue
      const key=a+','+b+','+c
      if(faces.has(key)){
        if(found++<2)console.log('Coincident face',m.name,JSON.stringify([...p.slice(I[j]*3,I[j]*3+3)]))
        duplicates++
      }else faces.add(key)
      triangles++
    }
    if(found)console.log('Total',m.name,found)
  }
  console.log({triangles,duplicates})
  assert.equal(duplicates,0,'coincident triangle within a mesh')
}
