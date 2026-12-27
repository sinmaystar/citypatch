// CPMP v1. A gzip stream can contain an unmodified asset, or a table of
// (layout:u8, count:u32le) sections followed by their byte planes. Decoded
// length is always exactly the payload length. Never allocate by record count.
export const signature=0x504d5043
export const version=1
export const layouts=[
  [1],                  // literal
  [2,2,2],              // positions
  [2,2,2,1,1,1,1],      // vertices or short triangles + attributes
  [4,4,4,1,1,1,1],      // wide triangles + attributes
  [2], [4]              // index streams and planar attributes
]
export const strides=layouts.map(fields=>fields.reduce((a,b)=>a+b,0))

export function restorePlanes(raw){
  const header=new DataView(raw)
  if(raw.byteLength<4||header.getUint32(0,true)!==signature)return raw
  if(raw.byteLength<12||header.getUint32(4,true)!==version)throw Error('Unknown mesh packet version')
  const count=header.getUint32(8,true)
  const offset=12+count*5
  let cursor=offset
  if(!count||offset>raw.byteLength)throw Error('Truncated mesh packet')
  for(let p=12;p<offset;p+=5){
    const stride=strides[header.getUint8(p)]
    const n=header.getUint32(p+1,true)
    if(!stride||!n)throw Error('Invalid mesh section')
    cursor+=stride*n
    if(cursor>raw.byteLength)throw Error('Mesh payload too short')
  }
  if(cursor!==raw.byteLength)throw Error('Trailing mesh data')

  const src=new Uint8Array(raw,offset)
  const out=new Uint8Array(src.length)
  const view=new DataView(out.buffer)
  let start=0
  for(let p=12;p<offset;p+=5){
    const id=header.getUint8(p)
    const n=header.getUint32(p+1,true)
    const stride=strides[id]
    if(id===0){
      out.set(src.subarray(start,start+n),start)
    }else{
      let pos=start
      for(const width of layouts[id]){
        const base=start+(pos-start)*n
        let previous=0
        // Multi-byte fields use signed differences modulo their own width.
        // Assemble the byte planes and undo ZigZag in a single pass.
        if(width===1){
          for(let k=0,j=pos;k<n;k++,j+=stride)out[j]=src[base+k]
        }else if(width===2){
          for(let k=0,j=pos;k<n;k++,j+=stride){
            const a=base+k
            const code=src[a]|src[a+n]<<8
            previous=(previous+((code>>>1)^-(code&1)))&65535
            view.setUint16(j,previous,true)
          }
        }else{
          for(let k=0,j=pos;k<n;k++,j+=stride){
            const a=base+k
            const code=src[a]|src[a+n]<<8|src[a+n*2]<<16|src[a+n*3]<<24
            previous=(previous+((code>>>1)^-(code&1)))|0
            view.setUint32(j,previous,true)
          }
        }
        pos+=width
      }
    }
    start+=n*stride
  }
  return out.buffer
}
