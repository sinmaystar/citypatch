import {alluvium} from './alluvium.js'
import {blend} from './grade.js'
import {airfield} from '../airport/layout.js'
const {floor,min,max,abs}=Math

function elevation(bytes,rect){
  const {west,north,size,step}=rect
  const last=size/step,w=last+1
  if(bytes.length!==2*w*w)throw Error('Bad elevation grid')
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const heights=new Uint16Array(last*w+w)
  for(let row=0,k=0;row<w;row++){
    let half=0
    for(let col=0;col<w;col++,k++){
      half+=view.getInt16(k*2,true)
      heights[k]=half
    }
  }
  function elevationAt(x,z){
    const u=max(0,min((x-west)/step,last)),v=max(0,min((z-north)/step,last))
    const i=min(floor(u),last-1),j=min(floor(v),last-1),a=u-i,b=v-j,k=j*w+i
    const l=heights[k]+a*(heights[k+1]-heights[k])
    const r=heights[k+w]+a*(heights[k+w+1]-heights[k+w])
    return .5*(l+b*(r-l))
  }
  return Object.assign(elevationAt,{samples:heights})
}

function decode(bytes){
  const read=new TextDecoder()
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  if(v.getUint32(0,false)!==0x58414e31)throw Error('Unknown regional survey')
  let k=8+v.getUint32(4,true)
  const meta=JSON.parse(read.decode(bytes.subarray(8,k)))
  const blocks={}
  for(const [name,size] of Object.entries(meta.blocks)){
    blocks[name]=bytes.subarray(k,k+size)
    k+=size
  }
  if(k!==bytes.length)throw Error('Truncated regional survey')
  return {meta,blocks}
}

export function region(bytes,plain){
  const {meta,blocks}=decode(bytes)
  const height=elevation(blocks.grade,meta)
  const horizon=elevation(blocks.horizon,meta.backdrop)
  const {west,north,size,zoneStep}=meta
  const width=size/zoneStep
  const east=west+size,south=north+size
  const bounds={west:west+48,north:north+48,east:east-48,south:south-48}
  if(width*width!==blocks.zones.length)throw Error('Bad land-use grid')
  const spacing=meta.biomes.step
  const facet=size/spacing
  if((facet*facet+(meta.backdrop.size/meta.biomes.backdrop)**2)/2!==blocks.biomes.length){
    throw Error('Bad land-cover grid')
  }
  function biome(x,z){
    if(x<west||x>=east||z<north||z>=south)return 0
    const i=floor((x-west)/spacing)+floor((z-north)/spacing)*facet
    return blocks.biomes[i>>1]>>(4*(i&1))&15
  }
  function zone(x,z){
    if(x<west||x>=east||z<north||z>=south)return 0
    const col=floor((x-west)/zoneStep),row=floor((z-north)/zoneStep)
    return blocks.zones[row*width+col]
  }
  function grade(x,z){
    // Cross-fade before reaching the edge of either high-resolution grid.
    const edge=min(20480-abs(x),16384-abs(z))
    if(edge>896)return plain(x,z)
    if(edge>0)return blend(height(x,z),plain(x,z),edge/896)
    const outer=min(x-west,east-x,z-north,south-z)
    return outer>=1024?height(x,z):blend(horizon(x,z),height(x,z),outer/1024)
  }
  function cover(x,z){
    const use=zone(x,z)
    if(use===14)return 5
    if(use===13)return 6
    if(use===7||use===8)return 3
    if(use===5||use===6||use===9||use===12)return 1
    if(use)return 2
    return z>15000&&grade(x,z)>710?3:1
  }
  const floodplain=alluvium({meta,blocks})
  return {cover,biome,zone,bounds,grade:airfield(grade),meta,blocks,
    floodplain,samples:height.samples,distant:horizon.samples}
}

export function overview(data){
  const {west:x,north:z,size}=data.region.meta
  const step=64,width=size/step
  const dem=new Uint8Array(width*width),classes=new Uint8Array(dem.length)
  for(let row=0,k=0;row<width;row++){
    for(let col=0;col<width;col++,k++){
      const u=x+col*step,v=z+row*step
      dem[k]=max(0,min(255,Math.round((data.grade(u,v)-300)/10.8)))
      classes[k]=data.cover(u,v)
    }
  }
  return {grid:{x,z,width,height:width,step},classes,dem,groupPins:true}
}
