import {index,key} from '../../../src/engine/survey/data.js'
import fitted from './lane_fit.json' with {type:'json'}

export function blockFor(data,x,z){
  const i=Math.floor(x/256),j=Math.floor(z/256),id=key(i,j)
  let tile=data.blocks.get(id)
  if(!tile){
    tile={id,x:i*256,z:j*256,buildings:[],ways:[],points:[]}
    data.blocks.set(id,tile)
  }
  return tile
}

function moveLine(data,f,width,nodes){
  const old=blockFor(data,f.x,f.z)
  // A flare alongside a rail portal can need extra points between
  // the existing junctions. Other corrections replace single nodes.
  const replace=nodes[0]?.[0]===-1
  if(replace)f.pts=Float32Array.from(nodes[0].slice(1))
  const p=f.pts
  if(!replace)for(const [i,x,z] of nodes){p[i*2]=x;p[i*2+1]=z}
  let sx=0,sz=0
  f.left=f.right=p[0];f.top=f.bottom=p[1]
  for(let i=0;i<p.length;i+=2){
    f.left=Math.min(f.left,p[i]);f.right=Math.max(f.right,p[i])
    f.top=Math.min(f.top,p[i+1]);f.bottom=Math.max(f.bottom,p[i+1])
    sx+=p[i];sz+=p[i+1]
  }
  f.h=width
  f.x=sx*2/p.length
  f.z=sz*2/p.length
  const tile=blockFor(data,f.x,f.z)
  if(tile!==old){
    old.ways.splice(old.ways.indexOf(f),1)
    tile.ways.push(f)
  }
}

export function courtLanes(data){
  const affected=new Set(),cells=new Map()
  for(const [i,width,...nodes] of fitted){
    const f=data.ways[i]
    index(cells,f,f.h/2+.4)
    moveLine(data,f,width,nodes)
    affected.add(f)
  }
  for(const cell of cells.keys()){
    const list=data.lines.get(cell)
    if(list)data.lines.set(cell,list.filter(f=>!affected.has(f)))
  }
  // The gate and passage passes index underground links when they open.
  for(const f of affected)if(!(f.flags&2))index(data.lines,f,f.h/2+.4)
}
