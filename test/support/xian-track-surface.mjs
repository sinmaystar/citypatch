import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {sleepers} from '../../cities/xian/trains/sleepers.js'
import {drawPaving} from '../../cities/xian/streets/paving.js'
import {key} from '../../src/engine/survey/data.js'
import {plan} from '../../cities/xian/render/plan.js'
import {approaches,inApproach} from '../../cities/xian/trains/approaches.js'

const {abs,min,max,hypot,floor,ceil}=Math

// Use the centre of each rendered bed, not a second sampling of the train path.
function index(rows,geometry){
  const {position:p,trackStrip:strip}=geometry.attributes
  assert.equal(strip.count,p.count)
  for(let i=0;i<p.count;i+=4){
    if(strip.getZ(i)!==0)continue
    const mid=(f,i,j)=>(f.call(p,i)+f.call(p,j))/2
    const x=mid(p.getX,i,i+3),z=mid(p.getZ,i,i+3),y=mid(p.getY,i,i+3)
    const a=mid(p.getX,i+1,i+2),b=mid(p.getZ,i+1,i+2),h=mid(p.getY,i+1,i+2)
    const span=hypot(a-x,b-z)
    const length=(strip.getX(i+1)-strip.getX(i))*.001
    assert(abs(span-length)<.004,'bed metre scale '+[span,length])
    const segment={x,y,z,dx:a-x,dz:b-z,dy:h-y,span}
    for(let k=floor(min(a,x)-.01);k<=floor(max(a,x)+.01);k++){
      if(!rows.has(k))rows.set(k,[])
      rows.get(k).push(segment)
    }
  }
}

function nearDetail(data,active,p){
  const jobs=plan(active,new Map(),p,true).jobs
  const pad=64*floor(p.x/64),top=64*floor(p.z/64)
  const wanted=jobs.find(f=>f.key==='ties'+key(pad/64,top/64))
  assert(wanted,'no rail fasteners underfoot')
  const near=new Group()
  sleepers(near,data,pad,top,{})
  const set=near.children.find(m=>m.isInstancedMesh)
  assert(set.count>10)
  assert(set.instanceMatrix.array.every(Number.isFinite))
  const detail=set.geometry
  const {position:v,trackStrip:s}=detail.attributes
  assert.equal(v.count,s.count)
  const point=i=>new Vector3().fromBufferAttribute(v,i)
  let ties=0,pads=0
  for(let i=0;i<v.count;i+=4){
    if(s.getZ(i)===3){
      assert(abs(point(i).distanceTo(point(i+3))-2.6)<.003)
      ties++
    }
    if(s.getZ(i)===5)pads++
  }
  assert.equal(ties,1)
  assert.equal(pads,ties*4)
  const rails=new Group()
  drawPaving(rails,data,data.tile(p.x,p.z),2,{})
  const mesh=rails.children.find(o=>o.geometry?.attributes.trackStrip)
  const {position:r,trackStrip:id}=mesh.geometry.attributes
  assert.equal(r.count,id.count)
  let pairs=0,inside
  for(let i=0;i<r.count;i+=4){
    if(id.getZ(i)!==1)continue
    const a=new Vector3().fromBufferAttribute(r,i)
    const b=new Vector3().fromBufferAttribute(r,i+3)
    if(pairs%2)assert(abs(a.distanceTo(inside)-1.435)<.004,'rail gauge')
    else inside=b
    pairs++
  }
  assert(pairs>20&&pairs%2===0)
}

export function trackSurface(data,run,west,east){
  const {site}=run
  const rows=new Map(),root=new Group()
  const aerial=Object.create(data)
  aerial.anchors=new Set(data.stations.tiles.keys())
  nearDetail(data,aerial,run.sample(west+84))
  const tasks=plan(aerial,new Map(),{x:site.x+1470,y:site.grade+711,z:site.z},true)
  for(const job of tasks.jobs){
    const {x,z,level,tile}=job
    if(tile||!inApproach(data,x,z)||abs(x+256-site.x)>1150||abs(z+256-site.z)>685)continue
    assert(level<=16,'terrain too coarse under arriving train')
    approaches(root,data,x,z,{})
  }
  for(const mesh of root.children)index(rows,mesh.geometry)
  let rise=0,drift=0
  const n=ceil((east-west)/.36)
  for(let i=0;i<=n;i++){
    const point=run.sample(west+(east-west)*i/n)
    let best=Infinity,offset=Infinity
    for(const s of rows.get(floor(point.x))??[]){
      const a=point.x-s.x,b=point.z-s.z
      const t=max(0,min(1,(s.dx*a+s.dz*b)/(s.span*s.span)))
      const d=hypot(a-t*s.dx,b-t*s.dz)
      if(d>=best)continue
      best=d
      offset=abs(point.y-(s.y+s.dy*t+.153))
    }
    assert(best<.004&&offset<.014,'misaligned train '+[site.id,i,point.x,point.z,best,offset])
    rise=max(rise,offset)
    drift=max(drift,best)
  }
  console.log(site.id,n+1,'bed samples, max metres',drift.toFixed(4),rise.toFixed(4))
}
