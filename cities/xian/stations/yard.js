import {closest} from '../../../src/engine/survey/data.js'
import {LIGHT,STONE} from './finishes.js'

const {abs,max,min,floor,hypot}=Math
const span=46
function crossings(s,extent){
  const segments=[]
  for(const f of s.data.ways){
    if(f.type!==22||f.flags&3||f.left>s.x+extent+240||f.right<s.x-extent-240||
      f.top>s.z+580||f.bottom<s.z-580)continue
    for(let i=2;i<f.pts.length;i+=2){
      const [x,z,u,v]=f.pts.subarray(i-2,i+2)
      const a=s.across(x,z),b=s.across(u,v)
      if(abs(a-b)<1)continue
      const m=s.along(x,z),n=s.along(u,v)
      if(min(abs(m),abs(n))>s.span+2)continue
      segments.push({a,b,m,n,f})
    }
  }
  return x=>{
    const rails=[]
    for(const {a,b,m,n,f} of segments){
      if(x<min(a,b)||x>=max(a,b))continue
      const z=m+(n-m)*(x-a)/(b-a)
      if(abs(z)<s.span+2)rails.push({z,f})
    }
    return rails.sort((a,b)=>a.z-b.z)
  }
}

// Estimate the limit of exposed ballast from the outer running lines.
// Masts are fitted to gaps between tracks. Skip overbridges and roads.
export function railwayYard(s){
  const extent=span*(s.id==='old'?10:18)
  const cut=crossings(s,extent),{data}=s
  const grade=(u,v)=>data.land(...s.world(u,v))-s.y
  const rows=[]
  for(let x=-extent;x<=extent;x+=span){
    const row=cut(x)
    const low=row[0]?.z??0,high=row.at(-1)?.z??0
    rows.push({low,high})
  }
  for(const side of [-1,1]){
    let x=side<0?s.start:s.end
    let rails=cut(x)
    while(abs(x)<extent){
      const end=side*min(extent,abs(x)+span)
      const next=cut(end)
      for(const rail of rails){
        let match,d=6
        for(const to of next){
          const dist=abs(to.z-rail.z)
          if(dist<d){match=to;d=dist}
        }
        if(!match)continue
        const z=rail.z,v=match.z
        const y=grade(x,z),h=grade(end,v)
        let blocked=false
        for(let k=0;k<=4;k++){
          const [px,pz]=s.world(x+(end-x)*k/4,z+(v-z)*k/4)
          const ground=data.land(px,pz)
          const limit=data.soffit(px,pz,ground)
          if(limit<ground+7.34){blocked=true;break}
        }
        if(!blocked)s.part('catenary',x,z,{y,end,v,h})
      }
      let previous
      for(let i=0;i<=next.length;i++){
        if(!next.length)break
        const a=next[i-1]?.z,b=next[i]?.z
        if(a!=null&&b!=null&&b-a<5.86)continue
        const v=!i?b-3.82:b==null?a+3.82:(a+b)*.5
        if(previous&&v-previous.z<18&&i<next.length)continue
        const [px,pz]=s.world(end,v)
        const foot=data.land(px,pz),base=foot-s.y
        if(data.push({x:px,z:pz},foot,.72,9,.15)||data.road(px,pz,7,true))continue
        if(next.some(r=>closest(r.f,px,pz,2.74**2)))continue
        const hi=base+8.72
        s.block(end,v,.458,.483,base-.2,hi)
        const far=previous&&v-previous.z<55&&abs(previous.y-base)<.9?previous:null
        s.part('support',end,v,{base,far,lamp:i===0||i===next.length})
        previous={z:v,y:base}
      }
      rails=next
      x=end
    }
  }
  return {
    intersects:(x,z)=>abs(s.x-x-256)<extent+545&&abs(s.z-z-256)<s.span+extent*.33+374,
    covers(x,z,margin=0){
      if(abs(x-s.x)>extent+135||abs(z-s.z)>s.span+extent*.33+31)return false
      const u=s.across(x,z)
      if(abs(u)>=extent)return false
      const v=s.along(x,z),p=(u+extent)/span,j=floor(p),a=rows[j],b=rows[j+1]
      return v>=a.low-3-margin+(b.low-a.low)*(p-j)&&v<=a.high+3+margin+(b.high-a.high)*(p-j)
    }
  }
}

const iron=0x494846,steel=0x797970
export function catenary(m,{x,y,z,end,h,v}){
  if(!m.detail)return
  const a=[x,y+7.19,z],b=[end,h+7.19,v]
  const middle=[(x+end)*.5,(y+h)*.5+6.62,(z+v)*.5]
  m.wires.span([x,y+5.81,z],[end,h+5.81,v],.036)
  m.wires.span(a,middle,.037)
  m.wires.span(middle,b,.037)
  if(m.close){
    m.wires.span([end,h+5.81,v],b,.031)
    m.wires.span([middle[0],middle[1]-.81,middle[2]],middle,.028)
    m.post(end,v,h+7.14,h+7.72,.069,0x61433a)
    for(let i=0;i<5;i++)m.post(end,v,h+7.164+.089*i,h+7.209+.089*i,.101,0x654634)
  }
}

export function support(m,{x,z,base,far,lamp}){
  const h=base+8.72
  m.slab(x,z,.617,.65,base-.216,base+.613,0x949184,STONE)
  for(const side of [-1,1])m.slab(x,z+side*.157,.377,.084,base+.41,h,steel)
  m.slab(x,z,.105,.291,base+.41,h,iron)
  if(lamp){
    m.slab(x,z,.368,1.565,h-.153,h+.155,iron)
    for(const sign of [-1,1]){
      m.slab(x,z+sign*.622,.631,.304,h-.281,h-.053,0xffdfaf,LIGHT)
    }
  }
  if(!far)return
  const a=[x,h-1,z],b=[x,far.y+7.72,far.z]
  m.beam(a,b,.138,steel)
  if(!m.detail)return
  const p=(u,Y)=>[x,a[1]+(b[1]-a[1])*u+Y,z+(far.z-z)*u]
  m.beam(p(0,.733),p(1,.733),.121,steel)
  const n=Math.ceil(hypot(far.z-z,b[1]-a[1])/1.449)
  for(let i=0;i<n;i++)m.beam(p(i/n,i%2*.733),p((i+1)/n,(1-i%2)*.733),.076,steel)
}
