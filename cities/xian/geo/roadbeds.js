// See bake-roadbeds.mjs. Preserve the solver's exact binary32 offsets,
// including its first and last samples and the order at shared landings.
export const signature=0x31425258

function mismatch(){
  throw Error('Incompatible Xi’an road heights. Run node cities/xian/geo/bake-roadbeds.mjs')
}

export function restoreRoadbeds(data,bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let at=0
  const word=()=>{const n=view.getUint32(at,true);at+=4;return n}
  const half=()=>{const n=view.getUint16(at,true);at+=2;return n}
  const sites=data.overhead.sites.filter(q=>q.line>=0)
  if(word()!==signature||word()!==data.ways.length||word()!==sites.length||
     word()!==data.passages.length)mismatch()
  const count=word()
  for(const site of sites){
    if((word()|0)!==site.id)mismatch()
    site.datum=view.getFloat64(at,true)
    at+=8
  }
  let last=-1
  for(let n=0;n<count;n++){
    const id=word(),f=data.ways[id],vertices=half(),hubs=half()
    if(!f||id<=last||f.pts.length!==vertices*2)mismatch()
    last=id
    const {pts}=f
    for(const j of [0,1,pts.length-2,pts.length-1]){
      if(word()!==(Math.round(pts[j]*8)>>>0))mismatch()
    }
    const ramp=!!word()
    const starts=new Uint16Array(vertices)
    for(let i=0;i<vertices;i++)starts[i]=half()
    if(vertices%2)at+=2
    const y=new Float32Array(starts[vertices-1]+1)
    for(let i=0;i<y.length;i++,at+=4)y[i]=view.getFloat32(at,true)
    f.profile={y,starts,ramp}
    if(!hubs)continue
    const joints=f.profile.joints=new Map()
    for(let i=0;i<hubs;i++){
      const j=half(),size=half(),links=[]
      const x=pts[2*j],z=pts[2*j+1]
      for(let k=0;k<size;k++){
        const g=data.ways[word()],u=half(),v=half(),p=g.pts
        if(p[u]!==x||p[u+1]!==z||Math.abs(u-v)!==2)mismatch()
        const dx=p[v]-x,dz=p[v+1]-z,d=Math.hypot(dx,dz)
        if(!(d>.01))mismatch()
        links.push({dx:dx/d,dz:dz/d,width:g.h*.5,f:g,i:u})
      }
      joints.set(j,{x,z,arms:links})
    }
  }
  if(at!==bytes.byteLength)mismatch()
}
