import {pendula} from './pendula.js'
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
  oak:{cell:16,seed:346371,stem:.219,spread:4.55},
  tabuliformis:{cell:8,seed:38611,stem:.195,spread:3.92},
  cypress:{cell:8,seed:72419,stem:.173,spread:2.67},
  fruit:{cell:18,seed:600874,stem:.206,spread:5.65},
  shrub:{cell:12,seed:599,spread:7.5},
  grass:{cell:14,seed:17,spread:6.75},
  pendula:{cell:0,seed:1301343,stem:.252,spread:4.83}
}
export const view={half:5.80,axis:4.88,padding:1.34}
export const trees=Object.keys(species).filter(kind=>species[kind].stem||kind==='shrub')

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
        // Store the local radius in the wind slot, unused by rigid wood.
        const tone=(.95-.28*foot)*(.69+.31*min(1,max(0,p[1])*.96))
        this.put([p[0]+nx*size,p[1]+ny*size,p[2]+nz*size],unit(nx,ny+.35*foot+.34*ridge,nz),j/sides,d*min(3.2,max(.53,.112/radii[0]))+.13*points[0][1],
          tone,-size,this.kind==='fruit'?-2:this.kind==='plane'?-1:0)
        if(i&&j)this.join(sides+1)
      }
    }
  }
  // Healed pruning cuts. The rolled lip sinks into the trunk at its rim.
  collar(p,angle,radius){
    const x=cos(angle),z=sin(angle),sides=14
    const centre=this.position.length/3
    this.put([p[0]+x*radius*1.13,p[1],p[2]+z*radius*1.13],unit(x,.24,z),.5,.5,.92,0,-3)
    for(const [ring,depth,slope] of [[.63,1.146,-.07],[.74,1.21,0],[.86,1.12,.48],[1,.57,1]]){
      for(let i=0;i<=sides;i++){
        const a=tau*i/sides
        const u=cos(a)*ring,v=sin(a)*ring
        const size=radius*.39*(1+.11*sin(3*a)+.073*cos(5*a))
        const y=size*(v*1.26+u*.23),r=radius*depth-y*.24
        const point=[p[0]+x*r-z*u*size,p[1]+y,p[2]+z*r+x*u*size]
        this.put(point,unit(x-z*u*slope,.24+v*slope,z+x*u*slope),.5+.5*u,.5+.5*v,.92,0,-3)
        if(i&&ring===.63)this.index.push(centre,centre+i+1,centre+i)
        else if(i)this.join(sides+1)
      }
    }
  }
  // A short fruit stalk, rounded shoulders and the pointed calyx left
  // by the flower. The tip hangs below the fruit-bearing branch.
  pomegranate(p){
    const value=sin(p[0]*7.23+p[2]*3.61)*3801.41
    const rank=value-floor(value)
    const size=.091+.042*rank
    const sides=6
    const profile=[[.11,0,0],[.12,.78,.3],[.77,1.01,.68],[1.,1.76,0],
      [.67,2.42,-.68],[.18,2.6,-.84],[.38,2.92,.33]]
    for(let i=0;i<profile.length;i++){
      const [radius,y,slope]=profile[i]
      for(let j=0;j<=sides;j++){
        const a=tau*j/sides+rank*2.1,x=cos(a),z=sin(a)
        const h=i===6&&j%2===0?y+.31:y
        const point=[p[0]+x*size*radius,p[1]-size*h,p[2]+z*size*radius]
        this.put(point,unit(x,slope,z),j/sides,h/3.23,1.13-.31*rank,0,-4-rank)
        if(i&&j)this.join(sides+1)
      }
    }
  }
  // Bend the shoot lengthwise. Normals follow the crown envelope on both sides.
  spray(p,a,d,h,w,roll,lux,variant,arch=.24,coverage=1){
    const {cell,spread}=this.info
    const tile=cell+variant,whip=tile===7
    // A ginkgo exposes most of its fans on short shoots along spaced
    // tiers. Light reaches the lower tiers, as on pines and ground cover.
    const layered=!this.info.stem||cell===species.pine.cell||cell===species.ginkgo.cell
    const base=whip?.032:.024
    // A whole spray drops at once, in the same order on both meshes.
    const order=sin(p[0]*5.13+p[1]*17.12+p[2]*.941+a*71.1)*7131.76
    const spray=1+cell*.5+.999*(order-floor(order))
    const cx=cos(a),cz=sin(a),ca=cos(roll),sa=sin(roll)
    const rows=this.near?(whip?3:2):1
    const curl=this.near?arch*(whip?1:.58):0
    // Use every terminal to set the height, even where the middle mesh
    // substitutes a smaller set of broader sprays.
    this.height=max(this.height,p[1]+.91*h+abs(sa)*w*.16)
    if(!this.near){
      if(!coverage)return
      // Broadening the remaining shoots exposes more of their
      // bright tips. Keep the total light through the mesh handover.
      if(!layered)lux*=.91
      d*=coverage;w*=coverage;h*=coverage
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=1;i++){
      const u=i,v=j/rows,t=(u-.5)*2
      const rib=sin(PI*v)
      const fold=curl*v*.53
      const side=t*.5*w*ca+fold*sa+curl*rib*.41
      const reach=d*v+curl*rib*(whip?1.21:.43*t)-curl*.22*v
      const y=p[1]+h*v+t*.5*w*sa-fold*ca+curl*rib*(1-.53*t)
      const x=p[0]+cx*reach-cz*side,z=p[2]+cz*reach+cx*side
      const nx=1.29*x/spread+.32*cx-.37*t*cz
      const ny=layered?.23+.51*v+.19*t*sa:.06+.39*v+.17*t*sa+.91*(y*.2-1.23)
      const nz=1.29*z/spread+.32*cz+.37*t*cx
      const edge=min(1,hypot(x,z)/spread)
      // Occlusion is strongest at the centre and below the skirt.
      const sky=min(1,max(0,y*.14-.24))+edge
      const light=lux*(.37+.69*v+.15*t*sa)*(layered?.45+.34*sky:.15+.28*sky*sky)
      const wind=(whip?.22*v*v:.067*v)
      const leaf=(.007+.986*u)*(tile===19?.5:1)
      this.put([x,y,z],unit(nx,ny,nz),(tile%4+leaf)/4,(4-floor(tile/4)+base+(.994-base)*v)/5,
        light,wind,spray)
      if(i&&j)this.join(2)
    }
  }
  finish(){
    const g=new T.BufferGeometry()
    if(this.crop){
      g.userData.leafCount=this.index.length
      g.setDrawRange(0,this.index.length)
      for(const p of this.crop)this.pomegranate(p)
    }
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
  // The first three shoots stay on the same tips across the mesh transition.
  const sprayAngle=[.69,1.09,-.86,-.65,2.87,2.39,-1.98]
  const plane=m.kind==='plane',willow=m.kind==='willow'
  const lean=willow?.43:plane?.08:m.kind==='veteran'?-.13:.16,base=willow?2.18:plane?3.23:2.72
  const path=[[0,-.47,0],[0,.03,0],[.02,.43,-.01],[.03,1.19,.038],
    [lean*.62,base*.72,.029],[lean,base,.04],[lean-.084,base+.51,.17],[lean+.065,base+1.03,.11]]
  m.wood(path,[1.58,1.38,1.13,1.02,.9,1,.81,.53].map(v=>v*R),near?24:6,true)
  if(near&&(plane||m.kind==='veteran'))m.collar(path[4],1.721,.92*R)
  const n=willow?8:7
  for(let i=0;i<n;i++){
    const top=i>=n-2,a=i*2.4+r()*.44
    const O=path[5+(top?2:i%2)]
    const length=(top?.61:1)*(1.72+.84*r())*(plane?.89:1)
    const rise=top?2.41+r()*.56:1.64+1.25*r()
    const bend=(r()-.5)*1.1
    const A=at(O,a+bend,length*.193,rise*.29)
    const B=at(O,a+.61*bend,length*.432,rise*.53)
    const C=at(O,a+.24*bend,length*.74,rise*.74)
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
      const E=at(p,b-.16,ext*.36,up*.37)
      const F=at(p,b-.087,ext*.71,up*.63)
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
        const K=at(H,c+1.22,.41+.13*sin(c),.21+lift*.47)
        const L=at(H,c-.99,.38+.15*cos(c),-.08+lift*.42)
        if(near){
          m.wood([H,K],[.012,.002],3)
          m.wood([H,L],[.013,.003],3)
        }else if(k===2)m.wood([q,I],[.024,.004],3)
        const points=[I,K,L,I,H,K,q]
        const scale=.82*(plane?.91:1)*(willow?.93:1)
        for(let l=0;l<points.length;l++){
          const d=c+sprayAngle[l]+(f()-.5)*1.32
          const run=scale*(.66+.77*f())
          const dy=scale*((l%3===1?-.74:-.23)+.99*f()+(lift-.4)*.21)
          const w=(1.67+.66*f())*scale
          const roll=(f()-.5)*2.13,lux=gain*(.81+.39*f())
          const alt=!willow&&f()<.51?1:0
          m.spray(points[l],d,run,dy,w,roll,lux,alt,run*.35,l<3?1.36:0)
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
  const pine=kind==='pine',poplar=kind==='poplar',cypress=kind==='cypress'
  const path=[[0,-.46,0],[0,.03,0],[.01,.41,.02],[.03,1.2,.01]]
  const radii=[1.58,1.46,1.12,1]
  for(let j=0;j<10;j++){
    path.push([.085*sin(j*.77),2+.78*j,.093*cos(j*1.18)])
    radii.push(1-.099*j)
  }
  m.wood(path,radii.map(v=>v*R),near?24:6,true)
  const count=pine?36:cypress?32:25
  for(let i=0;i<count;i++){
    const t=i/count,base=pine?3:cypress?3.7:4.62,level=base+(13-base)*t,layer=floor(level)
    const p=between(path[layer],path[layer+1],level-layer)
    const a=i*2.4+.55*r()
    const taper=poplar?1-.72*t**3:cypress?.91-.78*t*t:1-.79*t
    const d=spread*(.47+.27*r())*taper
    const rise=(pine?-.31+.6*r():poplar||cypress?1.28+.84*r():.61+.86*r())*(1-.67*t)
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
      const brightness=(cypress?.82:1)*(.82+.39*r())
      const s=(poplar?.69:cypress?.94:1)*(.97-.37*t)
      for(let k=0;k<5;k++){
        const h=pine?-.45+.57*f():cypress?.69+1.08*f():.21+.92*f()
        const run=pine?.74+.73*f():cypress?.39+.48*f():.37+.69*f()
        const dir=b+k*2.41+f()*.55,w=(1.13+.8*f())*s,roll=(f()-.5)*(pine?1.06:2.19)
        const lux=brightness*(.83+f()*.36),alt=f()<.5?0:1
        m.spray(k%2===1?D:E,dir,run*s,h*s,w,roll,lux,alt,.22*s,k<2?(poplar?1.31:1.26):0)
      }
    }
  }
}

// Open vase pruning leaves the fruit-bearing wood within reach. On the
// mountain, alternate forks along a taller, crooked oak leader instead.
function spreading(m){
  const {kind,near,branch:r,leaf:f,info:{stem:R}}=m
  const fruit=kind==='fruit'
  if(fruit&&near)m.crop=[]
  const path=[[0,-.51,0],[0,.07,0],[.03,.5,-.02],[.12,1.05,.06],
    [.04,1.72,.18],[-.09,2.18,.14]]
  const radii=[1.55,1.34,1.14,.99,.91,.63]
  if(!fruit){
    path.push([.16,3.27,.31],[.42,4.64,.28],[.81,5.45,.47],[.72,6.59,.67])
    radii[5]=.84
    radii.push(.73,.55,.44,.35)
  }
  m.wood(path,radii.map(k=>k*R),near?23:6,true)
  const n=fruit?6:8
  for(let i=0;i<n;i++){
    const O=path[fruit?3+i%3:4+floor(i*.81)]
    const a=i*2.4+.59*r(),t=i/(n-1)
    const taper=fruit?1-.23*t:1-.71*t*t
    const run=(fruit?2.99:2.36)*(.68+.46*r())*taper
    const rise=(fruit?1.4:.37+.93*t)+1.19*r()
    const turn=(r()-.5)*1.19
    const A=at(O,a+turn,run*.27,rise*.45)
    const B=at(O,a+.39*turn,run*.63,rise*.68)
    const C=at(O,a,run,rise)
    const size=R*(.67-.36*t)
    if(near)m.wood([O,A,B,C],[size,.8*size,.56*size,.27*size],8)
    else m.wood([O,B,C],[size,.59*size,.29*size],4)
    for(let j=0;j<3;j++){
      const p=[B,C,C][j]
      const b=a+[-1.18,1.19,.2][j]+.79*(r()-.5)
      const d=(.83+.8*r())*(.62+.38*taper)
      const up=.51+.97*r()+(fruit?.65:.27*t)
      const D=at(p,b-.38,d*.41,up*.41)
      const E=at(p,b+.28,d*.72,up*.57)
      const G=at(p,b,d,up)
      if(near)m.wood([p,D,E,G],[.061,.043,.034,.008],5)
      else m.wood([p,G],[.058,.019],3)
      for(let k=0;k<4;k++){
        const q=[D,E,G,G][k],yaw=b+[-1.17,1.1,.16,-1.83][k]+.49*r()
        const l=.51+.61*r(),h=(k===0?-.91:.13)+.98*r()
        const H=at(q,yaw+.19,.47*l,.66*h+.14)
        const I=at(q,yaw,l,h)
        const J=at(H,yaw+1.5,.44,.38+.37*r())
        const K=at(H,yaw-1.26,.39,-.17+.48*r())
        if(near){
          m.wood([q,H,I],[.023,.014,.003],3)
          m.wood([H,J],[.012,.002],3)
          m.wood([H,K],[.01,.002],3)
        }else if(k>=2)m.wood([G,I],[.024,.004],3)
        if(m.crop&&k===0)m.crop.push(I)
        const tips=[I,J,K,I,H,K,J]
        const value=.79+.54*r()
        for(let u=0;u<tips.length;u++){
          const angle=yaw+[.26,1.38,-1.34,-.81,2.71,-2.15,2.34][u]+1.26*(f()-.5)
          const length=.64+.68*f()
          const lift=(u%3===2?-.74:-.08)+.91*f()
          const width=1.44+.62*f()
          const roll=(f()-.5)*1.93
          m.spray(tips[u],angle,length,lift,width,roll,value*(.8+.39*f()),f()<.51?1:0,
            length*.34,u<3?1.33:0)
        }
      }
    }
  }
}

// Chinese pine retains the scars of its lower whorls. Long asymmetric
// limbs end in upturned fans with open sky between successive tiers.
function chinesePine(m){
  const {near,branch:r,leaf:f,info:{stem:R}}=m
  const path=[[0,-.53,0],[0,.06,0],[.04,.6,.02],[.06,1.42,-.02],
    [.25,2.33,.024],[.13,3.49,.17],[.27,4.17,.26],[.53,5.44,.15],
    [.36,6.67,.36],[.61,7.64,.43],[.46,8.78,.55],[.62,9.51,.74]]
  const radii=[1.53,1.32,1.14,1,.93,.86,.78,.65,.58,.47,.32,.17]
  m.wood(path,radii.map(k=>k*R),near?27:6,true)
  if(near)for(let i=0;i<6;i++){
    const p=path[3+floor(i*.5)]
    const a=2.41*i
    m.wood([p,at(p,a,.21,.12),at(p,a+.29,.39,.18)],[.07,.041,.009],5)
  }
  const count=22
  for(let i=0;i<count;i++){
    const t=i/(count-1),level=5+floor(6.99*t)
    const p=path[level]
    const a=i*2.41+.72*r()
    const d=(1.93+1.1*r())*(1-.83*t*t)
    const h=.39+.46*r()+.27*t
    const bend=.37*(r()-.5)
    const A=at(p,a+.23,d*.26,h*.23)
    const B=at(p,a+bend,d*.57,h*.15-.08)
    const C=at(p,a+.13,d*.78,h*.51)
    const D=at(p,a,d,h)
    const size=R*(.38-.21*t)
    if(near)m.wood([p,A,B,C,D],[size,.81*size,.63*size,.39*size,.17*size],6)
    else m.wood([p,B,D],[size,.6*size,.21*size],3)
    for(let j=0;j<4;j++){
      const q=[B,C,D,D][j],b=a+[-1.18,1.21,.16,-.72][j]+.44*(r()-.5)
      const l=(.42+.66*r())*(1-.54*t*t),rise=.12+.48*r()
      const E=at(q,b-.25,l*.61,rise*.33)
      const G=at(q,b,l,rise)
      const H=at(E,b+1.25,.41,.28)
      if(near){
        m.wood([q,E,G],[.021,.013,.003],4)
        m.wood([E,H],[.014,.002],3)
      }else if(j>=2)m.wood([q,G],[.019,.005],3)
      const size=.98-.32*t
      const brightness=.91+.39*r()
      for(let k=0;k<7;k++){
        const dir=b+[.06,1.34,-1.66,2.37,-.84,-2.62,.95][k]+.64*(f()-.5)
        const run=(.57+.69*f())*size,lift=(k%3===1?-.47:-.11)+.69*f()
        m.spray([G,H,E,H,G,E,G][k],dir,run,lift,(1.21+.54*f())*size,(f()-.5)*1.34,
          brightness*(.81+.4*f()),f()<.5?1:0,.16,k<3?1.28:0)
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
      // Keep one lower spray for every three upper ones. Start just
      // below the soil so the angled base still meets the ground.
      else if(i%3===1)m.spray(at(p,a,0,-.96),a+.21,3.1*t,6.9,10.2,.16,.52,0,.47)
    }
  }
}

export function specimen(kind,near){
  const m=new Plant(kind,near)
  if(!m.info.stem)groundCover(m)
  else if(kind==='scholar'||kind==='veteran'||kind==='plane'||kind==='willow')broad(m)
  else if(kind==='fruit'||kind==='oak')spreading(m)
  else if(kind==='tabuliformis')chinesePine(m)
  else if(kind==='pendula')pendula(m)
  else upright(m)
  return m.finish()
}
