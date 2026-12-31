import {bishanChannels,tianchiInlet} from '../cuihua/water.js'
import {blend} from './grade.js'

const {floor,min,max}=Math
const patch=16,zone=4,stride=4+patch*patch+zone*zone*2
const maxDistance=127/4

// Sparse 64 m patches. The first grid stores signed shore distances at
// four metres. The second identifies the nearest water body at 16 metres.
export function waterways(region){
  const {meta,blocks,grade}=region
  const {west,north,water,size}=meta
  const columns=size/64
  if(water.step!==4||water.patch!==patch||blocks.shore.length!==water.patches*stride){
    throw Error('Unexpected shore survey')
  }
  const bytes=blocks.shore
  const table=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const distance=new Int8Array(bytes.buffer,bytes.byteOffset,bytes.length)
  const slot=new Uint32Array(columns*columns)
  const levels=new Float32Array((water.patches+1)*16)
  const groups=new Uint16Array(levels.length)
  const samples=water.lakes.map(()=>[])
  const lakes=water.lakes.map(([name,kind])=>({name,kind}))
  // The two road arches and the timber span share a pool. Use the
  // photographed waterline relative to the surveyed south landing.
  const yongning=grade(-63,999.45)-3.4
  const outsidePool=(x,z)=>max(-192-x,x-64,928-z,z-1024)
  for(let n=1,k=0;n<=water.patches;n++,k+=stride){
    const index=table.getUint32(k,true)
    if(index>=slot.length||slot[index])throw Error('Invalid shore tile')
    slot[index]=n
    const left=west+(index%columns)*64,top=north+floor(index/columns)*64
    for(let j=0;j<16;j++){
      const id=table.getUint16(k+260+2*j,true)
      const i=n*16+j,col=j%4,row=j>>2
      groups[i]=id
      const x=left+16*col,z=top+16*row,y=grade(x,z)
      // Datum is game elevation. There are no observed water gauges in
      // the database. Moats sit lower than the adjacent promenade.
      if(id===2){
        const outside=outsidePool(x,z)
        levels[i]=outside>=224?y-2.65:blend(yongning,y-2.65,outside/224)
      }else levels[i]=y-1.46
      if(id>=3&&distance[k+4+col*4+row*64]<0)samples[id-3].push(y)
    }
  }
  for(let id=0;id<samples.length;id++){
    const field=samples[id]
    if(!field.length)continue
    field.sort((a,b)=>a-b)
    lakes[id].y=field[floor((field.length-1)*.27)]-1.22
  }
  for(let i=16;i<groups.length;i++){
    if(groups[i]>=3)levels[i]=lakes[groups[i]-3].y??levels[i]
  }
  function lookup(i,j){
    if(i<0||j<0||i>=columns||j>=columns)return 0
    return slot[j*columns+i]
  }
  function at(i,j){
    const n=lookup(i>>4,j>>4)
    return n?distance[(n-1)*stride+4+(i&15)+16*(j&15)]:127
  }
  function signed(x,z){
    const u=(x-west)*.25,v=(z-north)*.25,i=floor(u),j=floor(v)
    const a=u-i,b=v-j
    const n=lookup(i>>4,j>>4)
    let l,r
    if((i&15)<15&&(j&15)<15){
      if(!n)return maxDistance
      const k=(n-1)*stride+4+(i&15)+16*(j&15)
      l=distance[k]+a*(distance[k+1]-distance[k])
      r=distance[k+16]+a*(distance[k+17]-distance[k+16])
    }else{
      l=at(i,j)*(1-a)+at(i+1,j)*a
      r=at(i,j+1)*(1-a)+at(i+1,j+1)*a
    }
    const d=.25*(l+(r-l)*b)
    return z>31320&&z<31356&&x>6315&&x<6340?min(d,tianchiInlet(x,z)):d
  }
  function gauge(i,j){
    const n=lookup(i>>2,j>>2)
    return n?n*16+(i&3)+4*(j&3):0
  }
  bishanChannels(lakes,levels,(x,z)=>gauge((x-west)/16,(z-north)/16))
  function level(x,z){
    const u=(x-west)/16,v=(z-north)/16,i=floor(u),j=floor(v)
    const a=u-i,b=v-j
    const p=gauge(i,j),q=gauge(i+1,j),r=gauge(i,j+1),s=gauge(i+1,j+1)
    const near=p||q||r||s
    const l=levels[p||near]*(1-a)+levels[q||near]*a
    const h=levels[r||near]*(1-a)+levels[s||near]*a
    return l+(h-l)*b
  }
  function moat(x,z){
    return groups[gauge(Math.round((x-west)/16),Math.round((z-north)/16))]===2
  }
  function bank(x,z,y,top,d){
    // A typical park embankment reaches street grade before the road
    // resumes at the bridge abutment. Broader cuts ease into the higher bank.
    const lift=max(1.04,y-top)
    // Keep the toe at the waterline and the crest at the original
    // setback. The east approach at Yongning runs along that crest.
    const outside=outsidePool(x,z)
    const run=outside>=224?24:blend(2.65/.298,24,outside/224)
    const crest=top+min(lift,d*max(.298,lift/run))
    return crest+blend(0,min(0,y-top-lift),(d-4)/20)
  }
  function land(x,z){
    const d=signed(x,z),y=grade(x,z)
    if(d<0)return level(x,z)+d*(.292+.24*d/64)
    const h=d>=24?y:bank(x,z,y,level(x,z),d)
    return region.floodplain&&d>3?h-region.floodplain.hollow(x,z,d):h
  }
  function height(x,z){
    const d=signed(x,z)
    if(d>=24)return 0
    const y=level(x,z)
    if(d<.25)return y
    // Avoid extending a lake onto the low side of its embankment.
    return min(y,bank(x,z,grade(x,z),y,d)-min(.26,d*.26))
  }
  function nearby(x,z){
    const i=floor((x-west)/64),j=floor((z-north)/64)
    for(let q=j;q<j+8;q++)for(let p=i;p<i+8;p++)if(lookup(p,q))return true
    return false
  }
  return {land,height,signed,level,lakes,nearby,moat}
}
