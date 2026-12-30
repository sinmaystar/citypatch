import {index,key} from '../../../src/engine/survey/data.js'
import {fitInfill} from '../blocks/layout.js'
import {attachHeights} from './heights.js'

const {floor,min,max,round}=Math

function unpack(bytes,data){
  const original=data.buildings
  if(bytes.byteOffset%4)bytes=new Uint8Array(bytes)
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if(view.getUint32(0,false)!==0x58414934)throw Error('Unknown Xi’an neighbourhood survey')
  let k=8+view.getUint32(4,true)
  const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(8,k)))
  const {width,additional:{records:n},vertices,mosaic}=meta
  if(meta.original.records!==original.length||meta.tile!==256||width!==320||
      !Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(vertices)||vertices<n*3||
      mosaic?.step!==32||!Number.isSafeInteger(mosaic.cells)||mosaic.cells<1){
    throw Error('Incompatible Xi’an neighbourhood survey')
  }
  function take(ArrayType,count){
    const field=new ArrayType(bytes.buffer,bytes.byteOffset+k,count)
    k+=field.byteLength
    return field
  }
  const offsets=take(Uint32Array,(width*width+1)*2)
  const occupancy=take(Uint16Array,width*width*16)
  const cells=take(Uint32Array,mosaic.cells)
  const ink=take(Uint32Array,mosaic.cells)
  const base=take(Uint32Array,original.length)
  const profiles=take(Uint32Array,n)
  const delta=take(Int16Array,vertices*2)
  const counts=take(Uint8Array,n)
  const placements=JSON.parse(new TextDecoder().decode(take(Uint8Array,meta.stations.bytes)))
  const grid=take(Uint8Array,meta.blockHeight.width*meta.blockHeight.height)
  if(k!==bytes.length||offsets.at(-2)!==n||offsets.at(-1)!==vertices){
    throw Error('Truncated Xi’an neighbourhood survey')
  }
  attachHeights(data,meta,grid)
  for(let i=0;i<original.length;i++){
    if(base[i])original[i].profile=base[i]
  }
  return {meta,offsets,occupancy,profiles,delta,counts,cells,ink,placements}
}

// The flight view and the soil under buildings use the same 32 m cells.
// Store only the occupancy bitset until a renderer needs a colour map.
function courtyards(meta,cells,ink){
  const {west,north,mosaic:{step}}=meta
  const side=meta.width*meta.tile/step
  const yards=new Uint32Array(side*side/32)
  for(let i=0;i<cells.length;i++){
    const index=cells[i]&0x7fffff
    if(index>=side*side)throw Error('Xi’an roof cell outside flight map')
    if(cells[i]&0x800000)yards[index>>>5]|=1<<(index&31)
  }
  function paved(x,z){
    const u=floor((x-west)/step),v=floor((z-north)/step)
    if(u<0||v<0||u>=side||v>=side)return false
    const k=v*side+u
    return !!(yards[k>>>5]&(1<<(k&31)))
  }
  function aerial(background){
    if(background.length!==side*side*4)throw Error('Incompatible Xi’an flight map')
    const output=new Uint8Array(background)
    const pixels=new Uint32Array(output.buffer)
    for(let i=0;i<cells.length;i++)pixels[cells[i]&0x7fffff]=ink[i]
    return output
  }
  return {aerial,paved}
}

// Chunks are keyed by the mean of the original ring, while collision
// samples must find the same house on either side of the tile boundary.
export function infill(data,bytes){
  const {meta,offsets,occupancy,profiles,delta,counts,cells,ink,placements}=unpack(bytes,data)
  const {west,north,width}=meta
  const rows=width*4
  const cache=new Map(),bins=new Map()
  function address(x,z){
    const u=floor((x-west)/256),v=floor((z-north)/256)
    if(u<0||u>=width||v<0||v>=width)return -1
    return v*width+u
  }
  function has(x,z){
    const pos=address(x,z)
    return pos>=0&&offsets[pos*2]<offsets[pos*2+2]
  }
  function load(pos){
    let page=cache.get(pos)
    if(page){
      cache.delete(pos)
      cache.set(pos,page)
      return page
    }
    const x=west+(pos%width)*256,z=north+floor(pos/width)*256
    const j=pos*2,end=offsets[j+2],first=offsets[j+1]
    let k=first
    const coords=new Float32Array((offsets[j+3]-first)*2)
    const buildings=[]
    for(let id=offsets[j];id<end;id++){
      const n=counts[id],profile=profiles[id]
      if(n<3||k+n>offsets[j+3])throw Error('Invalid neighbourhood ring')
      const pts=coords.subarray((k-first)*2,(k-first+n)*2)
      let a=x,b=z,sx=0,sz=0,left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
      for(let i=0;i<pts.length;i+=2,k++){
        a+=delta[k*2]*.125;b+=delta[k*2+1]*.125
        pts[i]=a;pts[i+1]=b
        sx+=a;sz+=b
        left=min(left,a);right=max(right,a);top=min(top,b);bottom=max(bottom,b)
      }
      const use=(profile>>>11)&7
      const type=use===2?4:use===3?3:2
      const f={type,flags:0,h:0,bot:0,name:'',x:sx/n,z:sz/n,pts,left,right,top,bottom,
        baseY:-Infinity,profile,infill:id+1}
      fitInfill(data,f)
      buildings.push(f)
    }
    if(k!==offsets[j+3])throw Error('Invalid neighbourhood tile')
    page={buildings,x,z}
    cache.set(pos,page)
    if(cache.size>512)cache.delete(cache.keys().next().value)
    return page
  }
  function extend(tile){
    const {x,z}=tile
    if(!has(x,z))return tile
    const page=load(address(x,z))
    if(page.original!==tile.buildings){
      page.original=tile.buildings
      page.tile={...tile,buildings:tile.buildings.concat(page.buildings)}
    }
    return page.tile
  }
  function walls(id,base){
    const j=round(id/4096),i=id-key(0,j)
    const x=i-west/64,z=j-north/64
    if(x<0||z<0||x>=rows||z>=rows)return base
    let mask=occupancy[z*rows+x]
    if(!mask)return base
    let extra=bins.get(id)
    if(!extra){
      const origin=floor(z/4)*width+floor(x/4)
      extra=[]
      while(mask){
        const bit=31-Math.clz32(mask&-mask)
        mask&=mask-1
        const page=load(origin+(floor(bit/3)-1)*width+(bit%3)-1)
        if(!page.walls){
          page.walls=new Map()
          for(const f of page.buildings)index(page.walls,f,2.65)
        }
        const list=page.walls.get(id)
        if(list)extra.push(...list)
      }
      bins.set(id,extra)
      if(bins.size>4096)bins.delete(bins.keys().next().value)
    }
    // Train colliders can enter and leave the base bin at any time.
    return base?.length?base.concat(extra):extra
  }
  return {meta,extend,has,walls,placements,...courtyards(meta,cells,ink)}
}
