import {key,contains} from '../../../src/engine/survey/data.js'
import outlines from './courts.json' with {type:'json'}

const {floor,min,max}=Math
export const base=.029

export function courts(){
  const tiles=new Map(),lots=new Map()
  for(const [id,kind,...q] of outlines){
    const pts=q.map(p=>p/8)
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(let i=0;i<pts.length;i+=2){
      left=min(left,pts[i])
      right=max(right,pts[i])
      top=min(top,pts[i+1])
      bottom=max(bottom,pts[i+1])
    }
    const lot={id,kind,pts,left,right,top,bottom}
    lots.set(id,lot)
    for(let i=floor(left/256);i*256<right;i++)for(let j=floor(top/256);j*256<bottom;j++){
      const k=key(i,j)
      if(!tiles.has(k))tiles.set(k,[])
      tiles.get(k).push(lot)
    }
  }
  function at(x,z){
    const tile=tiles.get(key(floor(x/256),floor(z/256)))
    if(tile)for(const lot of tile)if(contains(lot,x,z))return lot
  }
  return {tiles,lots,at}
}

function clip(points,edge,side){
  const out=[]
  let [x,z]=points.at(-1)
  for(const [u,v] of points){
    if((x-edge)*(u-edge)<0)out.push([edge,z+(v-z)*(edge-x)/(u-x)])
    if(side*(u-edge)>=0)out.push([u,v])
    x=u
    z=v
  }
  return out
}

// Scan between every pair of corner elevations in plan. There can be
// several disjoint intervals through a U-shaped court. Splitting on a
// common grid keeps the ground samples aligned across tile boundaries.
export function strips(lot,tile,step,emit){
  const {pts:q}=lot
  const low=max(tile.z,lot.top),high=min(tile.z+256,lot.bottom)
  const cuts=new Set([low,high])
  for(let j=(floor(low/step)+1)*step;j<high;j+=step)cuts.add(j)
  for(let j=1;j<q.length;j+=2)if(q[j]>low&&q[j]<high)cuts.add(q[j])
  const edges=[...cuts].sort((a,b)=>a-b)
  for(let k=1;k<edges.length;k++){
    const a=edges[k-1],b=edges[k],mid=(a+b)*.5
    const spans=[]
    for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){
      const z=q[i+1],u=q[j+1]
      if((mid<z)===(mid<u))continue
      const m=(q[j]-q[i])/(u-z)
      const x=q[i]+(a-z)*m,v=q[i]+(b-z)*m
      spans.push({x,v,centre:x+v})
    }
    spans.sort((a,b)=>a.centre-b.centre)
    for(let i=0;i<spans.length;i+=2){
      const l=spans[i],r=spans[i+1]
      const west=max(tile.x,floor(min(l.x,l.v)/step)*step)
      const east=min(tile.x+256,max(r.x,r.v))
      for(let x=west;x<east;x+=step){
        const end=x+step
        if(x>=max(l.x,l.v)&&end<=min(r.x,r.v)){
          emit([[x,a],[x,b],[end,b],[end,a]])
          continue
        }
        const face=[[l.x,a],[l.v,b]]
        if(l.v!==r.v)face.push([r.v,b])
        if(l.x!==r.x)face.push([r.x,a])
        const p=clip(face,x,1)
        if(p.length<3)continue
        const f=clip(p,end,-1)
        if(f.length>=3)emit(f)
      }
    }
  }
}
