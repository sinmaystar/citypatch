import {refineWing} from './layout.js'

export const signature=0x314c4258

// The table uses the order of the original footprints. Check geometry
// and reserved buildings before installing any roof in the collision bins.
export function footprintOrder(buildings){
  let sum=0
  for(let i=0;i<buildings.length;i++){
    const a=buildings[i].pts
    sum=Math.imul(sum^a.length,31)
    sum=Math.imul(sum^(a[0]*8),31)
    sum=Math.imul(sum^(a[1]*8),31)
  }
  return sum>>>0
}

function mismatch(){
  throw Error('Incompatible Xi’an building heights. Run node cities/xian/blocks/bake-levels.mjs')
}

export function restoreBlocks(data,reserved,bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const list=data.buildings,n=list.length
  let at=16
  if(view.byteLength<at+n*2||view.getUint32(0,true)!==signature||
    view.getUint32(4,true)!==n||view.getUint32(8,true)!==footprintOrder(list))mismatch()
  const count=view.getUint32(12,true)
  if(view.byteLength!==at+n*2+count*4)mismatch()
  for(let i=0;i<n;i++,at+=2){
    const f=list[i],height=view.getUint16(at,true)
    if((height===0)!==!!(f.bot||f.type===5||(f.flags&4)||reserved(f)))mismatch()
    if(height)f.h=height/10
  }
  // Install secondary solids in solver order, including the apartment
  // rows that were fitted together after the other buildings.
  for(let i=0;i<count;i++,at+=4){
    const id=view.getUint32(at,true)
    if(id>=n||!view.getUint16(16+2*id,true))mismatch()
    refineWing(data,list[id])
  }
}
