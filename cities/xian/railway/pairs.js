import {key,closest} from '../../../src/engine/survey/data.js'

const {abs,hypot,floor}=Math

// Signed separation in a cross-section of the guideway. Only two tracks
// with almost level running surfaces can share a crosshead. Suppress
// lineside equipment on the inside of the pair and through turnouts.
function section(data,rails,f,i){
  const p=f.pts,dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],len=hypot(dx,dz)
  const x=(p[i]+p[i-2])*.5,z=(p[i+1]+p[i-1])*.5
  const y=data.roadY(f,x,z)
  let edge=3,span=0
  for(const g of rails.get(key(floor(x/64),floor(z/64)))??[]){
    if(g===f||g.rapid!==f.rapid)continue
    const hit=closest(g,x,z,7.4**2)
    if(!hit)continue
    const h=abs(data.roadY(g,hit.x,hit.z)-y)
    if(h>3.4)continue
    const d=((hit.z-z)*dx-(hit.x-x)*dz)/len
    if(abs(d)<.31)continue
    edge&=d<0?2:1
    if(abs(d)<2.62||abs(d)>6.38||h>.263||span&&abs(span)<abs(d))continue
    const q=g.pts,k=hit.i,u=q[k]-q[k-2],v=q[k+1]-q[k-1]
    if(abs(dx*v-dz*u)<.13*len*hypot(u,v))span=d
  }
  return [edge,span]
}

export function guideways(data,rails){
  for(const f of data.ways){
    if(f.rapid==null||!f.profile)continue
    const n=f.pts.length/2
    f.flanks=new Uint8Array(n)
    f.wireLength=0
    f.twin=new Float32Array(n)
    for(let i=2;i<f.pts.length;i+=2){
      const p=f.pts
      f.wireLength+=hypot(p[i]-p[i-2],p[i+1]-p[i-1])
      const [edges,span]=section(data,rails,f,i)
      f.flanks[i/2]=edges
      f.twin[i/2]=span
    }
  }
}

function ease(t){
  const u=Math.min(1,Math.max(0,t))
  return u*u*(3-2*u)
}

// The Shidai bend clears two carriageways in a single 56 m span. The
// silhouette of its welded webs deepens above the east bearing. Project
// onto the span chord so both tracks share the same support profile.
export function depth(f,x,z){
  if(f.rapid==null)return .63
  if(f.rapid!==0)return 1.19
  if(!(x> -7441&&x< -7260&&z>10194&&z<10335))return 1.39
  const d=(x+7342.1)*.923-(z-10277.4)*.384
  const span=ease((d+81)/39)*ease((56-d)/37)
  const haunch=ease((36-abs(d))/36)
  return 1.39+span*1.186+haunch*1.026
}
