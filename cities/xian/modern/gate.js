import {at,frame,front,oval,rectangle,footprint} from './plan.js'
import {beacons,coolers,entrance} from './business.js'
import {METAL,LIMESTONE,GLASS,LOBBY,LOUVRE,PRISM,WARM} from './finishes.js'

const {abs,hypot,max,round,PI}=Math
const limestone=0xcdc3ad,glass=0x8eabad,metal=0xc9c8bd,iron=0x626461
const center=-5467,axis=7017
const span=([x,z],[u,v])=>hypot(u-x,v-z)

// Keep the survey's short returns at the ends of each arc. Only soften
// joins between long, nearly tangent segments of the glazed walls.
function outline(f){
  const plan=footprint(f),points=[]
  for(const p of plan)if(!points.length||span(p,points.at(-1))>.78)points.push(p)
  if(span(points[0],points.at(-1))<=.78)points.pop()
  const ring=[]
  for(let i=0;i<points.length;i++){
    const n=points.length,p=points[i],a=points[(i+n-1)%n],b=points[(i+1)%n]
    const u=span(a,p),v=span(p,b)
    if(u<7||v<7||span(a,b)<.965*(u+v)){
      ring.push(p)
      continue
    }
    for(let j=0;j<4;j++){
      const t=j/3,l=.29*(1-t)**2,r=.29*t*t
      ring.push([p[0]*(1-l-r)+a[0]*l+b[0]*r,p[1]*(1-l-r)+a[1]*l+b[1]*r])
    }
  }
  return ring
}

function bay(p,edge,end){
  const {a,b,w}=edge
  const face=(lo,hi,kind,tint,n=1,step=1.62)=>p.face(p.p(a,lo),p.p(b,lo),p.p(b,hi),p.p(a,hi),kind,tint,max(1,round(w/step)),n)
  if(end){
    face(-.97,72.6,LIMESTONE,limestone)
    p.link(a,72.52,b,72.52,.48,metal,METAL,.34)
    if(p.level>=0){
      p.link(a,1.2,b,1.2,.39,iron,METAL,2.47)
      p.link(a,71.3,b,71.3,.47,0xffdf9b,WARM,.101)
      if(p.level>0&&w>7){
        const f=front(a,b,.012),n=round(w/3.26)
        for(let i=1;i<n;i++){
          const point=at(f,w*(i/n-.5),0)
          p.link(point,2.44,point,71.28,.075,0xa8a295)
        }
      }
    }
  }else{
    face(-.95,5.6,LOBBY,0x698082)
    face(5.6,68.3,GLASS,glass,18)
    face(68.3,71.45,PRISM,0x769299)
    face(71.45,72.6,LOUVRE,iron)
    if(p.level<0)return
    p.link(a,5.63,b,5.63,.48,metal,METAL,.62)
    p.link(a,68.33,b,68.33,.53,iron,METAL,.424)
    if(p.level>0){
      const n=max(1,round(w/3.16))
      for(let i=0;i<n;i++){
        const x=a[0]+i*(b[0]-a[0])/n,z=a[1]+i*(b[1]-a[1])/n
        p.link([x,z],5.64,[x,z],71.51,.167,metal)
      }
    }
  }
}

export function wing(site,f){
  const x=site.x,z=site.z,s=x>center?1:-1,t=z>axis?1:-1
  const label=t>0?(s>0?'gateA':'gateB'):(s>0?'gateD':'gateC')
  const ring=outline(f)
  site.block(ring,0,72.6)
  const walls=ring.map((a,i)=>{
    const b=ring[(i+1)%ring.length],w=span(a,b)
    const u=((a[0]+b[0])*.5-center)*s,v=((a[1]+b[1])*.5-axis)*t
    const end=u<34.3||u>112.46||u>96.5&&v>88||w<4&&(a[0]-b[0])*(a[1]-b[1])*s*t<0
    return {a,b,w,end,u,v}
  })
  const outside=walls.filter(({end,u,v})=>!end&&u<92&&v>70).sort((a,b)=>b.w-a.w)[0]
  const end=walls.filter(e=>e.end).sort((a,b)=>b.w-a.w)[0]
  const door=entrance(site,front(outside.a,outside.b),12.22,5.4,4.33,label,limestone)
  const roof=rectangle(x,z,18.85,9.83,s*t*.454)
  site.solid(roof,72.6,75.18,LOUVRE,0x878782)
  site.detail=p=>{
    for(const edge of walls)bay(p,edge,edge.end)
    p.cap(ring,72.6,0x92938c)
    beacons(p,[end.a,end.b],72.65)
    if(p.level<0)return
    p.sign(front(end.a,end.b,.37),label,58.6,8.12,4.11,0xb78846)
    if(label==='gateA'){
      const sign=front(end.a,end.b,.28)
      p.sign(sign,'zone',64.68,13.42,3.12,0x282323)
      p.link(at(sign,-8.35,0),65.91,at(sign,-6.91,0),65.91,.42,0xc12526,METAL,1.47)
    }
    door(p)
    coolers(p,x,z,75.18,5,s*t*.454)
    const entry=front(outside.a,outside.b,.29)
    for(const u of [-6.3,6.3]){
      const point=at(entry,u,0)
      p.link(point,-.63,point,8.1,.53,limestone)
    }
  }
}

function court(site){
  site.yard(center,axis,294,98)
  site.yard(center,6927,192,82)
  site.yard(center,7108,174,84)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      for(const v of [81,99,117]){
        const x=center+s*22,z=axis+v*t
        if(s>0&&t>0)continue
        site.hedge(x,z,12.9,3.14,PI/2,'plane')
        site.post(x-3.71*s,z-5*t)
      }
      for(const u of [60,81,102,123]){
        const x=center+s*u,z=axis+17*t
        site.hedge(x,z,11.38,3.24,0,'ginkgo')
        site.post(x-7.6*s,z-2*t)
        site.pool(x,z,11,.043,.47)
      }
      for(const u of [58,99]){
        const x=center+s*u,z=axis+8*t
        site.solid(rectangle(x,z,7.2,.62),0,site.data.land(x,z)-site.y+.56,METAL,0x998375,1,1,0x6c5040)
      }
    }
  }
  for(const u of [-14,-9,9,14]){
    for(const z of [6924,7121])site.post(center+u,z,5.14)
  }
}

export function cityGate(site,f){
  const ring=outline(f),edges=ring.map((a,i)=>{
    const b=ring[(i+1)%ring.length]
    return {a,b,w:span(a,b),face:front(a,b),z:.5*(a[1]+b[1])}
  })
  site.block(ring,0,72.6)
  court(site)
  const doors=[entrance(site,frame(center,6951.26,PI),17.9,8.1,5,'cityGate',limestone),
    entrance(site,frame(center-1.5,7083.73),16.4,7.3,4.91,'cityGate',limestone)]
  for(const sign of [-1,1]){
    const wall=sign===-1?frame(-5497.66,axis,PI/2):frame(-5435.91,axis,-PI/2)
    doors.push(entrance(site,wall,14.45,6.31,4.34,null,limestone))
  }
  const roof=oval(center,axis,16,24,42)
  site.solid(roof,72.6,74.39,PRISM,0x8eaaad,1,1.51,0xa4b5ba)
  site.detail=p=>{
    for(const edge of edges){
      const {a,b,face,w,z}=edge
      const stone=abs(face.c)<.61&&abs(z-axis)>48.62
      bay(p,edge,stone)
      if(p.level<0||stone||abs(face.c)<.95)continue
      const n=round(w/4.92)
      for(let i=0;i<n;i++){
        const point=at(face,w*(i/n-.5),0)
        p.link(point,-.31,point,5.6,.46,limestone)
      }
    }
    p.cap(ring,72.6,0x979996)
    p.trim(roof,74.36,.46,metal)
    if(p.level<0)return
    for(const door of doors)door(p)
    for(const s of [-1,1])for(const t of [-1,1]){
      for(const u of [58,99]){
        const x=center+s*u,z=axis+8*t
        const h=site.data.land(x,z)-site.y
        for(let i=0;i<4;i++)p.slab(x,z+(i-1.5)*.145,7.28,.12,h+.56,h+.597,0x685040)
        p.link([x-3.4,z-.33*t],h+.39,[x+3.4,z-.33*t],h+.39,.035,0xffc38b,WARM,.052)
      }
    }
    for(let i=0;i<12;i++){
      p.link(roof[i],74.51,roof[23-i],74.51,.316,metal)
    }
  }
}

// Unlabelled footprints within the circle have no surveyed levels. Keep
// their precise outlines but treat them as low annexes of the complex.
export function annex(site,f){
  const ring=footprint(f),h=site.z>7100?10.8:site.z>7080?4.6:site.x< -5580?8.2:11.7
  site.solid(ring,0,h,LIMESTONE,0xb6ab92)
  site.detail=p=>{
    if(p.level<0)return
    p.trim(ring,h-.24,.52,metal,METAL,.75)
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],w=span(a,b)
      if(w<4.4)continue
      const f=front(a,b,.07)
      p.panel(f,-w*.43,w*.43,site.y+.91,site.y+3.71,0,LOBBY,0x657772,round(w/1.52))
      if(h>7)p.panel(f,-w*.43,w*.43,site.y+4.86,site.y+h-1.57,0,PRISM,0x6c8387,round(w/1.76))
    }
  }
}
