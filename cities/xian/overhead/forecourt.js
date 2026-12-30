import {local,approachRoads} from './survey.js'
import {key} from '../../../src/engine/survey/data.js'

const {floor,hypot,ceil,abs,max,min}=Math
const limit=(a,l,h)=>min(h,max(l,a))

function crosses(q,roads,v){
  const hits=[]
  for(const f of roads){
    if(f.type>19||f.flags&2)continue
    const p=f.pts
    for(let k=2;k<p.length;k+=2){
      const [a,b]=local(q,p[k-2],p[k-1]),[c,d]=local(q,p[k],p[k+1])
      if((b<v)===(d<v)||abs(c-a)>abs(d-b)*.84)continue
      const slope=(c-a)/(d-b),u=a+(v-b)*slope
      if(abs(u)>q.w*.5+abs(v)*.54+2.16)continue
      const r=f.h*.5*hypot(1,slope)
      hits.push({u,r,slope})
    }
  }
  return hits.sort((a,b)=>a.u-b.u)
}

// Match each arm of a divided approach with the road on that side of
// the canopy. The flares converge smoothly at the original lane width.
function flares(data,q){
  const roads=approachRoads(data,q.f,130)
  const at=crosses(q,roads,0).filter(p=>abs(p.u)<q.w*.5+.25)
  if(!at.length)throw Error('No road across toll plaza '+q.id)
  const groups=[]
  for(const p of at){
    const l=p.u-p.r,r=p.u+p.r,last=groups.at(-1)
    if(!last||l>last.r+1.65)groups.push({l,r,s:p.slope})
    else last.r=max(last.r,r)
  }
  const outer=q.w*.5+1.49
  const length=q.d*.5+min(84,max(28,q.w*.737))
  const strips=[]
  const n=ceil(length/2.62)
  for(const sign of [-1,1]){
    const hits=crosses(q,roads,sign*length)
    let west=-outer
    const count=groups.length
    for(let j=0;j<count;j++){
      const {l,r,s}=groups[j],u=(l+r)/2
      const east=j===count-1?outer:(r+groups[j+1].l)*.5
      const prediction=u+s*sign*length
      const nearest=hits.reduce((best,h)=>abs(h.u-prediction)<abs(best.u-prediction)?h:best,
        {u:Infinity})
      const reach=abs(nearest.u-prediction)<15?nearest.u:prediction
      const stop=clampMiddle(reach,l,r,west,east)
      const radius=min((r-l)*.513,(east-west)*.463)
      const rows=[]
      for(let i=0;i<=n;i++){
        const z=length*i/n
        const opening=q.d*.5+1.52
        const t=limit((z-opening)/(length-opening),0,1)
        const h=t*t*(3-2*t)
        const a=west+(stop-radius-west)*h
        const b=east+(stop+radius-east)*h
        rows.push({a,b,z:sign*z,h})
      }
      strips.push({rows,sign})
      west=east
    }
  }
  q.plaza={strips,length,n,outer}
}

function clampMiddle(u,l,r,west,east){
  const radius=min((r-l)*.514,(east-west)*.463)
  return limit(u,west+radius,east-radius)
}

function covers(q,x,z,pad){
  const [u,v]=local(q,x,z)
  const {length,n,strips,outer}=q.plaza
  if(abs(u)>outer+pad||abs(v)>length+pad)return false
  const raw=min(n,abs(v)/length*n),k=min(n-1,floor(raw)),t=raw-k
  for(const {sign,rows} of strips){
    if(v*sign<0)continue
    const p=rows[k],r=rows[k+1]
    if(u>=p.a+(r.a-p.a)*t-pad&&u<=p.b+(r.b-p.b)*t+pad)return true
  }
  return false
}

export function forecourts(data,sites){
  const cells=new Map()
  for(const q of sites){
    if(q.line>=0)continue
    flares(data,q)
    const r=hypot(q.plaza.outer,q.plaza.length)+9
    for(let i=floor((q.x-r)/256);i<=floor((q.x+r)/256);i++)
    for(let j=floor((q.z-r)/256);j<=floor((q.z+r)/256);j++){
      const k=key(i,j)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(q)
    }
  }
  return function onPlaza(x,z,pad=0){
    const list=cells.get(key(floor(x/256),floor(z/256)))
    if(list)for(const q of list)if(covers(q,x,z,pad))return true
    return false
  }
}
