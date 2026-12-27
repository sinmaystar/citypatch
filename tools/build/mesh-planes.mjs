import {gzipSync,gunzipSync} from 'node:zlib'
import {layouts,strides,signature,version,restorePlanes} from '../../src/engine/mesh-planes.js'

// Keep field boundaries, signed wrap and byte order explicit. Vertex order,
// precision, compressed normal codes and padding survive unchanged.
export function splitPlanes(raw,sections){
  const offset=12+sections.length*5
  const frame=Buffer.alloc(offset+raw.length)
  frame.writeUInt32LE(signature)
  frame.writeUInt32LE(version,4)
  frame.writeUInt32LE(sections.length,8)
  let p=12,start=0
  for(const [id,n] of sections){
    const stride=strides[id]
    if(!Number.isInteger(id)||!stride||!Number.isSafeInteger(n)||n<1||n>0xffffffff||start+stride*n>raw.length){
      throw Error('Invalid mesh span '+id+' × '+n+' at '+start)
    }
    frame[p]=id
    frame.writeUInt32LE(n,p+1)
    p+=5
    if(id===0){
      raw.copy(frame,offset+start,start,start+n)
    }else{
      let pos=start
      for(const width of layouts[id]){
        const base=offset+start+(pos-start)*n
        const shift=32-8*width
        let previous=0
        for(let k=0,j=pos;k<n;k++,j+=stride){
          if(width===1){
            frame[base+k]=raw[j]
            continue
          }
          const value=width===2?raw.readUInt16LE(j):raw.readUInt32LE(j)
          const delta=(value-previous)<<shift>>shift
          previous=value
          const code=(delta<<1)^(delta>>31)
          frame[base+k]=code
          frame[base+k+n]=code>>>8
          if(width===4){
            frame[base+k+2*n]=code>>>16
            frame[base+k+3*n]=code>>>24
          }
        }
        pos+=width
      }
    }
    start+=stride*n
  }
  if(start!==raw.length)throw Error('Incomplete mesh layout '+start+' of '+raw.length)
  return frame
}

export function packMesh(raw,sections){
  const compressed=gzipSync(splitPlanes(raw,sections),{level:5})
  // Pin the gzip OS field to the production builder's Unix value. Native
  // zlib otherwise changes asset names and the release ID on macOS.
  compressed[9]=3
  // Deliberately use the actual game decoder on the shipping bytes.
  const blob=gunzipSync(compressed)
  const data=blob.buffer.slice(blob.byteOffset,blob.byteOffset+blob.length)
  if(!raw.equals(Buffer.from(restorePlanes(data))))throw Error('Lossy mesh packet')
  return compressed
}
