import * as T from 'three'

// test/sg-people-bake.py stores a split-normal surface in 13 bytes
// per vertex followed by a little-endian unsigned short index buffer.
export function moulding([count,b64],surfaceData){
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
 const view=new DataView(bytes.buffer)
 const p=new Float32Array(count*3),n=new Int8Array(count*3)
 const tint=new Float32Array(count*3),panel=new Uint8Array(count*4)
 const a=new T.Color()
 for(let i=0,o=0;i<count;i++,o+=13){
  for(let j=0;j<3;j++){
    p[3*i+j]=view.getInt16(o+j*2,true)*.0001
    n[3*i+j]=view.getInt8(o+6+j)
  }
  const color=(bytes[o+10]<<16)|(bytes[o+11]<<8)|bytes[o+12]
  const ao=bytes[o+9]/255,[r,m,c,k]=surfaceData(color)
  a.setHex(color).multiplyScalar(ao).toArray(tint,3*i)
  panel.set([Math.round(r*255),Math.round(m*255),Math.round(c*255*ao),k],i*4)
 }
 const idx=new Uint16Array((bytes.length-count*13)/2)
 for(let j=0;j<idx.length;j++)idx[j]=view.getUint16(count*13+2*j,true)
 const g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(idx,1))
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(n,3,true))
 g.setAttribute('color',new T.BufferAttribute(tint,3))
 g.setAttribute('panel',new T.BufferAttribute(panel,4,true))
 g.computeBoundingSphere()
 return g
}
