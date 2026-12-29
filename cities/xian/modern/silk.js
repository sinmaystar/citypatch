import {at,frame,footprint,front,rectangle} from './plan.js'
import {crane} from './crane.js'
import {BEACON,CONCRETE,COOL,GLASS,GRAVEL,LOUVRE,METAL,NETTING,PRISM,WARM} from './finishes.js'

const {ceil,hypot,PI}=Math
const x=-16170.7,z=130,glassTop=73.7,steelTop=203.3
const dark=0x474944,steel=0x89877d,concrete=0xaaa89e,orange=0xeb9434,blue=0x1075b3
const stone=0x777469,ice=0xc9d0cc

// Use the surveyed projecting corners for the steel outline. Floors above
// the fifteenth are separate slabs so a flight between visible bays works.
function skeleton(site,skin){
  const columns=[],interval=(steelTop-glassTop)/27
  for(let i=0;i<skin.length;i++){
    const [u,v]=skin[i],[a,b]=skin[(i+1)%skin.length],n=ceil(hypot(u-a,v-b)/9.6)
    for(let j=0;j<n;j++){
      const point=[u+(a-u)*j/n,v+(b-v)*j/n]
      columns.push(point)
      site.block(rectangle(...point,.91,.91),glassTop,steelTop+.67)
    }
  }
  const step=i=>glassTop+interval*i
  for(let i=1;i<=27;i++)site.block(skin,step(i)-.58,step(i))
  const wrap=skin.map(([u,v])=>[x+(u-x)*1.037,z+(v-z)*1.037])
  for(let i=0;i<wrap.length;i++){
    const j=(i+1)%wrap.length
    site.block([wrap[i],wrap[j],skin[j],skin[i]],step(24),steelTop+2.58)
  }
  return p=>{
    for(const q of columns)p.link(q,glassTop-.25,q,steelTop+.67,.91,steel)
    for(let i=1;i<=27;i++){
      const y=step(i)
      p.skin(skin,y-.58,skin,y,METAL,steel)
      p.cap(skin,y,i===27?stone:0x383737)
      p.cap(skin,y-.58,0x55504b,true)
      if(p.level<0)continue
      if(i%3===0)p.trim(skin,y-.64,.79,dark,METAL,.29)
      if(p.level>0){
        for(const u of [-12,0,12]){
          p.link([x+u,z-30],y-.74,[x+u,z+19],y-.74,.55,steel,METAL,.56)
        }
      }
    }
    for(const i of [3,16]){
      const h=step(i)
      for(let j=0;j<columns.length;j++){
        const a=columns[j],b=columns[(j+1)%columns.length]
        p.link(a,h+(j%2)*interval*2,b,h+(1-j%2)*interval*2,.87,dark)
        if(p.level>0)p.link(a,h+interval*2,b,h+interval*2,1.13,steel)
      }
    }
    p.skin(wrap,step(24),wrap,steelTop+2.58,NETTING,blue,3,2.35)
    for(const y of [step(24),steelTop+2.54])p.trim(wrap,y,.475,ice)
    if(p.level>0){
      for(let i=0;i<wrap.length;i++){
        const a=wrap[i],b=wrap[(i+1)%wrap.length],n=ceil(hypot(a[0]-b[0],a[1]-b[1])/5)
        for(let j=0;j<n;j++){
          const q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]
          p.link(q,step(23),q,steelTop+3.19,.24,steel)
        }
      }
    }
  }
}

function hoarding(site){
  const width=133,depth=120
  const fence=rectangle(x,z,width,depth)
  const door=frame(x,z-depth/2,PI)
  site.yard(x,z,width,depth,0,GRAVEL,0xa39b88)
  for(let i=0;i<4;i++){
    const wall=front(fence[i],fence[(i+1)%4],0)
    const w=i%2?depth:width,a=Math.atan2(wall.s,wall.c)
    site.solid(rectangle(wall.x,wall.z,w,.256,a),0,2.66,METAL,0x456677,1,1,0xa6b4b7)
    if(i===2)continue
    for(let j=-1;j<=1;j++)site.pool(...at(wall,w*.291*j,-1.2),10.61,.89,.45)
  }
  site.yard(x,z-depth/2-8,47.38,15.98)
  site.pool(x,z-depth/2-2.81,15.95,.83,.39)
  const gate=rectangle(x,z-depth/2,15.4,.746)
  site.solid(gate,0,5.48,LOUVRE,0x3c4d54)
  site.solid(rectangle(x,z-depth/2,16.17,.98),5.48,7.44,METAL,0x184561)
  for(const i of [-1,1])site.post(x+10*i,z-depth/2-1.76,5.92)
  return p=>{
    if(p.level<0)return
    const run=(u,d=0)=>at(door,u,d)
    p.sign(frame(x,z-depth/2-.525,PI),'silk',5.64,14.9,1.68)
    p.sign(frame(x,z-depth/2-.43,PI),'safety',2.58,8.14,1.05)
    p.link(run(-6.88,.6),7.44,run(6.88,.6),7.44,.162,0xeefaff,COOL)
    for(const s of [-1,1]){
      const q=at(door,7.42*s,.36)
      p.link(q,-.48,q,5.46,.69,ice)
      p.link(at(door,7.23*s,.56),.52,at(door,7.23*s,.56),5.29,.27,orange)
    }
    if(p.level<1)return
    p.trim(fence,2.6,.46,ice)
    p.trim(fence,.32,.43,concrete)
    for(let i=0;i<4;i++){
      const wall=front(fence[i],fence[(i+1)%4],0)
      const n=23,w=i%2?depth:width
      for(let j=0;j<n;j++){
        const u=w*(j/n-.5),pos=at(wall,u,0)
        if(i===2&&Math.abs(u)<8)continue
        p.link(pos,-.39,pos,2.82,.285,ice)
        if(j%6===0){
          p.link(pos,2.73,at(wall,u,-.74),3.39,.094,steel)
          p.link(at(wall,u-.415,-.78),3.38,at(wall,u+.415,-.78),3.38,.254,0xffecbb,WARM)
        }
      }
    }
  }
}

function stockyard(site){
  const cabins=[]
  for(const side of [-1,1]){
    const plan=rectangle(x+side*52.23,z+13,8.14,48.42)
    site.solid(plan,0,6.89,GLASS,0x7c8e94,2,2.83,0x4f82a2)
    cabins.push(plan)
  }
  const stacks=[]
  for(let i=0;i<4;i++){
    const u=x+24+i*6.19,v=z-45.6
    const base=site.data.land(u,v)-site.y+.1
    site.block(rectangle(u,v,4.18,16.66),0,base+1.58)
    stacks.push({u,v,base})
  }
  const shed=rectangle(x-26,z+45,21,6.48)
  site.solid(shed,0,4.39,LOUVRE,0x6090a1)
  return p=>{
    if(p.level<0)return
    for(const plan of cabins){
      p.trim(plan,3.6,.814,ice,METAL,1.12)
      p.trim(plan,6.83,1.17,blue,METAL,.387)
      if(p.level===2){
        for(const i of [1,3]){
          const wall=front(plan[i],plan[(i+1)%4])
          for(let j=-8;j<=8;j++){
            const point=at(wall,j*2.99,0)
            p.link(point,-.61,point,6.88,.192,ice)
          }
        }
      }
    }
    for(const {u,v,base} of stacks){
      const color=u<x+31?0xa58a72:0x67544b
      p.slab(u,v,4.18,16.66,base,base+1.44,color)
      if(p.level>0){
        for(let i=0;i<12;i++)p.slab(u-1.9+.34*i,v,.26,16.66,base+1.44,base+1.58,color)
        for(const s of [-1,1])p.slab(u,v+5.37*s,4.27,.134,base,base+1.62,orange)
      }
    }
  }
}

export function silk(site,f){
  const ring=footprint(f),shaft=rectangle(x,z,32.73,29.48)
  site.solid(ring,0,glassTop,PRISM,0x344962,15,1.76)
  site.solid(shaft,glassTop,285.6,CONCRETE,concrete,43,4.13)
  const framing=skeleton(site,ring)
  const left=crane(site,x-11,z-7.25,-2.74,300,323.67,.832,0xc53622)
  const right=crane(site,x+11,z+6.49,.42,300,318.82,1.18,0xe79a21)
  const gate=hoarding(site),yard=stockyard(site)
  const cap=rectangle(x,z,34.4,31.21)
  site.solid(cap,285.6,300,NETTING,0x2587a6,3,2.13,stone)
  for(const s of [-1,1]){
    site.solid(rectangle(x+11*s,z+6.9*s,5.58,5.74),300,300.96,METAL,concrete)
    site.solid(rectangle(x+7*s,z-8.1*s,8.11,2.66),300,302.51,LOUVRE,s>0?0xa65034:0x527f9e)
  }
  site.detail=p=>{
    framing(p)
    p.trim(cap,299.94,.35,ice)
    for(const point of cap)p.link(point,299.92,point,301.08,.392,0xff271d,BEACON)
    left(p)
    right(p)
    if(p.level<0)return
    for(const y of [4.8,9.7,24.6,49.11,glassTop])p.trim(ring,y,.48,steel)
    for(const point of ring)p.link(point,-.5,point,glassTop,.83,concrete)
    for(const y of [285.6,291.75,297.23])p.trim(cap,y,.316,ice)
    p.trim(shaft,265.34,.89,steel)
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)p.slab(x+12*s,z-2.38*s,5.66,.82,300+i*.136,300.081+i*.136,steel)
    }
    if(p.level===2){
      for(const i of [0,2]){
        const wall=front(shaft[i],shaft[i+1],.38)
        for(let j=-12;j<=12;j++){
          const point=at(wall,j*1.31,-.47)
          p.link(point,299.32,point,301.07+(j%4)*.29,.061,dark)
        }
      }
    }
    yard(p)
    gate(p)
  }
}
