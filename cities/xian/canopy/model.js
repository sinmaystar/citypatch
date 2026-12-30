import * as T from 'three'
import {random,tau,mix} from '../../../src/engine/sampling.js'

const {sin,cos,hypot,abs,min,max,floor,PI}=Math
const at=([x,y,z],a,d,h)=>[x+cos(a)*d,y+h,z+sin(a)*d]
const between=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t))
const unit=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}

// Model space is ten metres high. The two leaf cells for each plant follow brush.js.
export const species={
  scholar:{cell:0,seed:136019,stem:.214,spread:4.6},
  veteran:{cell:0,seed:347324,stem:.248,spread:4.6},
  plane:{cell:2,seed:23323,stem:.231,spread:4.22},
  ginkgo:{cell:4,seed:37410,stem:.164,spread:2.68},
  willow:{cell:6,seed:37410,stem:.257,spread:5.03},
  pine:{cell:8,seed:65584,stem:.187,spread:3.06},
  poplar:{cell:10,seed:51497,stem:.14,spread:1.86},
  shrub:{cell:12,seed:599,spread:7.5},
  grass:{cell:14,seed:17,spread:6.75}
}
export const view={half:5.80,axis:4.88,padding:1.34}
export const trees=Object.keys(species).filter(kind=>species[kind].stem)

class Plant{
  position=[];normal=[];uv=[];growth=[];index=[]
  height=0
  constructor(kind,near){
    this.kind=kind;this.near=near
    const info=this.info=species[kind]
    // Separate streams keep the same forks and leaf tips in the middle mesh.
    this.branch=random(info.seed);this.leaf=random(info.seed+967)
  }
  put(p,n,u,v,tone,wind,skin){
    this.position.push(...p);this.normal.push(...n);this.uv.push(u,v)
    this.growth.push(tone,wind,skin)
  }
  join(cols){
    const i=this.position.length/3-1
    this.index.push(i-cols-1,i-cols,i,i-cols-1,i,i-1)
  }
  // Transport the cross-section down a bent limb, keeping bark ridges continuous.
  wood(points,radii,sides,base=false){
    if(this.near&&sides>=5&&points.length>=3){
      const path=[points[0]],width=[radii[0]]
      if(!base){
        width[0]*=.65
        path.push(between(points[0],points[1],.21))
        width.push(radii[0]*1.03)
      }
      for(let i=1;i<points.length;i++){
        const a=points[max(0,i-2)],b=points[i-1],c=points[i],d=points[min(points.length-1,i+1)]
        const joint=b.map((v,k)=>(v+c[k])*.5625-(a[k]+d[k])*.0625)
        path.push(joint,c)
        width.push((radii[i-1]+radii[i])*.492,radii[i])
      }
      points=path;radii=width
    }
    let d=0,axis=[1,0,0]
    for(let i=0;i<points.length;i++){
      const p=points[i],prev=points[max(0,i-1)],next=points[min(i+1,points.length-1)]
      d+=hypot(...p.map((v,k)=>v-prev[k]))
      const [x,y,z]=unit(...next.map((v,k)=>v-prev[k]))
      if(!i&&abs(x)>.92)axis=[0,0,1]
      const projection=axis[0]*x+axis[1]*y+axis[2]*z
      const [a,b,c]=axis=unit(axis[0]-x*projection,axis[1]-y*projection,axis[2]-z*projection)
      for(let j=0;j<=sides;j++){
        const t=tau*j/sides
        const l=cos(t),r=sin(t)
        const nx=l*a+r*(y*c-z*b),ny=l*b+r*(z*a-x*c),nz=l*c+r*(x*b-y*a)
        const foot=base?max(0,1-max(0,p[1])/1.4)**2:0
        const ridge=foot*(.5+.5*cos(5*t+.77*sin(3*t)+p[1]*1.6))**2
        const size=radii[i]*(1+(.26+.41*foot)*ridge+.071*cos(3*t-d*1.23)+.034*sin(5*t+d*.92))
        const tone=(.95-.28*foot)*(.69+.31*min(1,max(0,p[1])*.96))
        this.put([p[0]+nx*size,p[1]+ny*size,p[2]+nz*size],unit(nx,ny+.35*foot+.34*ridge,nz),j/sides,d*min(3.2,max(.53,.112/radii[0]))+.13*points[0][1],
          tone,0,this.kind==='plane'?-1:0)
        if(i&&j)this.join(sides+1)
      }
    }
  }
  // Fold each spray around its midrib and curl it out of the twig. Normals
  // describe the outer canopy, independent of which side faces the viewer.
  spray(p,a,d,h,w,roll,lux,variant,arch=.24,coverage=1){
    const {cell,spread}=this.info
    const tile=cell+variant,whip=tile===7
    const base=whip?.032:.024
    const cx=cos(a),cz=sin(a),ca=cos(roll),sa=sin(roll)
    const cols=this.near&&!whip?2:1,rows=this.near?(whip?3:2):1
    const curl=this.near?arch*(whip?1:.58):0
    // Use every terminal to set the height, even where the middle mesh
    // substitutes a smaller set of broader sprays.
    this.height=max(this.height,p[1]+.91*h+abs(sa)*w*.16)
    if(!this.near){
      if(!coverage)return
      d*=coverage;w*=coverage;h*=coverage
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,t=(u-.5)*2
      const rib=sin(PI*v)
      const fold=curl*(.77*v+.51*abs(t))*t*t
      const side=t*.5*w*ca+fold*sa+curl*rib*.41
      const reach=d*v+curl*rib*(whip?1.21:.43*t)-curl*.22*t*t*v
      const y=p[1]+h*v+t*.5*w*sa-fold*ca+curl*rib*(1-.53*t)
      const x=p[0]+cx*reach-cz*side,z=p[2]+cz*reach+cx*side
      const nx=.7*x/spread+.51*cx-.86*t*cz
      const ny=.17+.64*v+.21*t*sa+.33*(y*.2-1)
      const nz=.7*z/spread+.51*cz+.86*t*cx
      const edge=min(1,hypot(x,z)/spread)
      const light=lux*(.33+.74*v+.18*t*sa)*(.46+.044*max(0,y)+.33*edge)
      const wind=(whip?.22*v*v:.067*v)
      this.put([x,y,z],unit(nx,ny,nz),(tile%4+.007+.986*u)/4,(3-floor(tile/4)+base+(.994-base)*v)/4,
        light,wind,1)
      if(i&&j)this.join(cols+1)
    }
  }
  finish(){
    const g=new T.BufferGeometry()
    for(const name of ['position','normal','uv','growth'])
      g.setAttribute(name,new T.Float32BufferAttribute(this[name],name==='uv'?2:3))
    g.setIndex(this.index)
    g.scale(1,10/this.height,1)
    g.computeBoundingSphere();g.boundingSphere.radius+=.7
    g.userData.shared=true
    return g
  }
}

// Broad, spreading scholar trees and pollarded planes. Scaffolds fork again
// above the street, with some low sprays reaching back beneath the crown.
function broad(m){
  const {near,branch:r,leaf:f,info:{stem:R}}=m
  // Each terminal carries two sprays, angled away from its parent twig.
  const sprayAngle=[.69,1.72-.63,-1.44+.58,-.65,2.87,1.72+.67,-1.44-.54,-2.54]
  const plane=m.kind==='plane',willow=m.kind==='willow'
  const lean=willow?.43:plane?.08:m.kind==='veteran'?-.13:.16,base=willow?2.18:plane?3.23:2.72
  const path=[[0,-.47,0],[0,.03,0],[.02,.43,-.01],[.03,1.19,.038],
    [lean*.62,base*.72,.029],[lean,base,.04],[lean-.084,base+.51,.17],[lean+.065,base+1.03,.11]]
  m.wood(path,[1.58,1.38,1.13,1.02,.9,1,.81,.53].map(v=>v*R),near?36:6,true)
  const n=willow?8:7
  for(let i=0;i<n;i++){
    const top=i>=n-2,a=i*2.4+r()*.44
    const O=path[5+(top?2:i%2)]
    const length=(top?.61:1)*(1.72+.84*r())*(plane?.89:1)
    const rise=top?2.41+r()*.56:1.64+1.25*r()
    const bend=(r()-.5)*1.1
    const A=at(O,a+bend,length*.145,rise*.31)
    const B=at(O,a+.54*bend,length*.397,rise*.55)
    const C=at(O,a+.106,length*.74,rise*.74)
    const D=at(O,a,length,rise)
    const radius=R*(.51+.19*r())
    if(near)m.wood([O,A,B,C,D],[1,.95,.73,.59,.32].map(v=>v*radius),9)
    else m.wood([O,B,C,D],[radius,.77*radius,.58*radius,.38*radius],4)
    if(near&&!willow){
      const sprout=random(81321+i*43)
      for(let j=0;j<3;j++){
        const start=[B,C,A][j]
        if(j===2&&i%2===1)continue
        const yaw=a+1.21*(j===0?-1:1)+sprout()*.63
        const elbow=at(start,yaw+.23,.21+.35*sprout(),.29+.31*sprout())
        const end=at(elbow,yaw,.29+.26*sprout(),.18+.32*sprout())
        m.wood([start,elbow,end],[.03,.019,.003],4)
        for(let k=0;k<4;k++){
          const dir=yaw+k*2.4+.4*sprout()
          const q=k===3?elbow:end
          const small=at(q,dir,.26+.28*sprout(),.15+.33*sprout())
          m.wood([q,small],[.012,.002],3)
          m.spray(small,dir,.59+.31*sprout(),-.21+.44*sprout(),.98,
            sprout()*1.31-.55,.77+.16*sprout(),1,.17)
        }
      }
    }
    for(let j=0;j<4;j++){
      const p=[D,C,B,D][j],b=a+[.23,-.96,1.46,-1.37][j]+r()*.6-.27
      const ext=(.75+.91*r())*(top?.8:1)
      const up=top?.74+.69*r():.64+1.53*r()
      const E=at(p,b-.23,ext*.38,up*.33)
      const F=at(p,b+.11,ext*.71,up*.62)
      const G=at(p,b,ext,up)
      if(near)m.wood([p,E,F,G],[.055,.043,.029,.014],5)
      else m.wood([p,G],[.054,.015],3)
      for(let k=0;k<4;k++){
        const q=[E,F,G,G][k],c=b+[-1.06,1.15,.05,-1.7][k]+r()*.62
        const reach=.41+.61*r(),lift=.24+r()*.84-(k===0?.64:0)
        const H=at(q,c+.19,reach*.57,lift*.61+.15)
        const I=at(q,c,reach,lift)
        if(near)m.wood([q,H,I],[.022,.014,.003],3)
        const gain=.74+.43*r()
        const K=at(H,c+1.72,.47,lift*.48)
        const L=at(H,c-1.44,.41,lift*.26)
        if(near){
          m.wood([H,K],[.012,.002],3)
          m.wood([H,L],[.013,.003],3)
        }else if(k===2)m.wood([q,I],[.024,.004],3)
        const points=[I,K,L,I,H,K,L,q]
        const scale=.82*(plane?.91:1)*(willow?.93:1)
        for(let l=0;l<points.length;l++){
          const d=c+sprayAngle[l]+(f()-.5)*1.32
          const run=scale*(.66+.77*f())
          const dy=scale*((l%3===1?-.73:-.18)+1.08*f())
          const w=(1.67+.66*f())*scale
          const roll=(f()-.5)*2.13,lux=gain*(.81+.39*f())
          const alt=!willow&&f()<.51?1:0
          m.spray(points[l],d,run,dy,w,roll,lux,alt,run*.35,l<3?1.37:0)
        }
        if(willow&&k!==0){
          const drop=min(I[1]-.56,2.26+3.95*r())
          for(let l=0;l<3;l++){
            m.spray(l===2?H:I,c+l*1.57,.23+.44*f(),-drop*(.68+.39*f()),
              (1.19+f()*.58)*(near?1:1.53),.35*f()-.17,gain,1,.28,l?0:1)
          }
        }
      }
    }
  }
}

function upright(m){
  const {kind,near,branch:r,leaf:f,info:{stem:R,spread}}=m
  const pine=kind==='pine',poplar=kind==='poplar'
  const path=[[0,-.46,0],[0,.03,0],[.01,.41,.02],[.03,1.2,.01]]
  const radii=[1.58,1.46,1.12,1]
  for(let j=0;j<10;j++){
    path.push([.085*sin(j*.77),2+.78*j,.093*cos(j*1.18)])
    radii.push(1-.099*j)
  }
  m.wood(path,radii.map(v=>v*R),near?24:6,true)
  const count=pine?36:25
  for(let i=0;i<count;i++){
    const t=i/count,level=(pine?3:4.62)+(pine?10:8.38)*t,layer=floor(level)
    const p=between(path[layer],path[layer+1],level-layer)
    const a=i*2.4+.55*r()
    const taper=poplar?1-.72*t**3:1-.79*t
    const d=spread*(.47+.27*r())*taper
    const rise=(pine?-.31+.6*r():poplar?1.28+.84*r():.61+.86*r())*(1-.67*t)
    const A=at(p,a-.13,d*.39,rise*.47-.096)
    const B=at(p,a+.15,d*.67,rise*.65-.14)
    const C=at(p,a,d,rise)
    const size=R*(.36-.22*t)
    if(near)m.wood([p,A,B,C],[size,.79*size,.53*size,.006],6)
    else m.wood([p,C],[size,.011],3)
    for(let j=0;j<4;j++){
      const q=[A,B,C,C][j],b=a+[-1.02,1.11,.35,-.94][j]+.49*r()
      const length=(.3+.52*r())*taper
      const lift=(pine?.19:.56)*(.43+r())
      const D=at(q,b+.24,length*.7,lift*.37)
      const E=at(q,b,length,lift)
      if(near)m.wood([q,D,E],[.019,.012,.002],3)
      else if(j===2)m.wood([q,E],[.024,.005],3)
      const brightness=.82+.39*r()
      const s=(poplar?.69:1)*(.97-.37*t)
      for(let k=0;k<5;k++){
        const h=pine?-.45+.57*f():.21+.92*f()
        const run=pine?.74+.73*f():.37+.69*f()
        const dir=b+k*2.41+f()*.55,w=(1.13+.8*f())*s,roll=(f()-.5)*(pine?1.06:2.19)
        const lux=brightness*(.83+f()*.36),alt=f()<.5?0:1
        m.spray(k%2===1?D:E,dir,run*s,h*s,w,roll,lux,alt,.22*s,k<2?(poplar?1.31:1.26):0)
      }
    }
  }
}

function groundCover(m){
  const {near,kind,leaf:r}=m,grass=kind==='grass'
  const count=grass?(near?8:4):(near?49:14)
  for(let i=0;i<count;i++){
    const a=i*2.4+.62*r(),t=i/count
    const p=at([0,grass?-.47:-.15,0],a,(grass?1:3.66)*t,0)
    if(grass){
      m.spray(p,a,1+4.1*t,11-3*t,10+r()*2,r()*.41-.22,.72+r()*.37,i%3?0:1,.36)
    }else{
      const q=at(p,a,.56*t,2.93-1.11*t)
      if(near)m.wood([p,q],[.181,.042],3)
      const s=near?1:1.3
      m.spray(q,a,1+4.77*t,(7.16-3.65*t)*s,(5.63+1.67*r())*s,r()*1.34-.67,
        .71+r()*.47,r()<.23?1:0,.66)
      if(near)m.spray(p,a+.21,3.7*t,4.3,4.9,.46,.6,0,.47)
    }
  }
}

export function specimen(kind,near){
  const m=new Plant(kind,near)
  if(!m.info.stem)groundCover(m)
  else if(kind==='scholar'||kind==='veteran'||kind==='plane'||kind==='willow')broad(m)
  else upright(m)
  return m.finish()
}
