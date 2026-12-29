import {frame,at,front,oval,rectangle} from './plan.js'
import {entrance,landing,beacons,coolers} from './business.js'
import {METAL,GLASS,PRISM,LOBBY,FIN,LOUVRE,WARM} from './finishes.js'

const {PI,max,hypot,round}=Math
const silver=0xc2c6c2,gunmetal=0x455057,shadow=0x1a252c,steel=0x73848c


function notch(x,z,w,d,a,r){
  const axis=frame(x,z,a),ring=[]
  for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
    const u=w*.5*i,v=d*.5*j
    const corner=[at(axis,u,v-r*j),at(axis,u-r*i*.79,v-r*j*.79),at(axis,u-r*i,v)]
    ring.push(...(i*j<0?corner:corner.reverse()))
  }
  return ring
}

function ribs(p,ring,lo,hi,bay,tint=gunmetal){
  if(p.level<0)return
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=hypot(u-x,v-z)
    if(length<10)continue
    const n=round(length/bay)
    for(let k=0;k<=n;k+=p.level>0?1:n){
      const a=[x+(u-x)*k/n,z+(v-z)*k/n]
      if(k===0||k===n)p.link(a,lo,a,hi,.263,tint)
      else if(lo<25)p.link(a,lo,a,lo+19.4,.179,tint)
    }
  }
}

function plaza(site,x,z,w,d){
  site.yard(x,z,w,d)
  const offset=w/2-5,rows=max(1,round((w/2-15)/16))
  for(const s of [-1,1]){
    for(let i=0;i<rows;i++){
      const u=x+s*(15.3+i*15)
      site.hedge(u,z-d/2+4,9.8,3.08,0,'plane')
      site.post(u+s*4.61,z-d/2+6.7)
    }
    for(const v of [-24,-6,12,30]){
      site.hedge(x+offset*s,z+v,10.39,2.8,PI/2,'ginkgo')
      site.post(x+(offset-2.4)*s,z+v-4)
    }
    site.hedge(x+18.3*s,z+d/2-5,14.8,3.1)
  }
}

export function finance(site){
  const x=-6004.98,z=7358.76,a=.021
  const foot=notch(x,z,54.16,55.2,a,.91)
  const core=rectangle(x,z,45.2,45.2,a)
  const crown=rectangle(x,z,54.64,54.69,a)
  const axis=frame(x,z,a)
  site.reflect(x,z,54,55,350)
  site.block(foot,0,310.2)
  site.solid(core,310.2,318.5,LOUVRE,gunmetal)
  site.block(crown,318.5,349.13)
  site.block(oval(x,z,14.1,32),349,350)
  plaza(site,x,z,137,121)
  const frontDoor=entrance(site,front(foot[8],foot[9],0),27.5,11.6,6.38,null,silver)
  const backDoor=entrance(site,front(foot[2],foot[3],0),18.6,6.42,5.85,null,steel)
  site.detail=p=>{
    p.skin(foot,-.81,foot,9.45,LOBBY,0x425663,2,1.47)
    p.skin(foot,9.45,foot,310.2,FIN,0x8199a9,67,1.47)
    p.cap(foot,310.2,0x70838a)
    p.prism(crown,318.5,349.13,PRISM,0x6d818b,6,1.39,0x778287)
    ribs(p,foot,0,310.2,1.47)
    ribs(p,crown,318.5,349.18,1.39,steel)
    for(let i=0;i<4;i++){
      const edge=front(foot[i*3+2],foot[(i*3+3)%12],0)
      for(const h of [45.31,103.67,162.02,220.37,278.72]){
        for(const d of [-.99,.99])p.link(at(edge,-19.76,.08),h+d,at(edge,19.76,.08),h+d,.32,shadow,METAL,.81)
      }
      if(p.level<0)continue
      for(const u of [-19,-9,0,9,19]){
        const column=at(edge,u,-2.2)
        p.link(column,310.2,column,318.52,.82,steel)
      }
      p.link(at(edge,-25,-.5),311.6,at(edge,25,-.5),311.6,.145,silver)
      if(p.level>0){
        for(let u=-25;u<=25;u+=2.5){
          const point=at(edge,u,-.5)
          p.link(point,310.2,point,311.6,.082,silver)
        }
      }
    }
    landing(p,x,z,350,14.1)
    beacons(p,crown,349.13)
    if(p.level<0)return
    for(const s of [-1,1])coolers(p,...at(axis,0,19*s),349.13,7,a)
    p.trim(crown,318.72,.39,steel,METAL,.61)
    p.trim(foot,310.2,.31,silver,METAL,.43)
    p.trim(crown,348.8,.27,steel,METAL,.41)
    p.trim(foot,9.45,.395,gunmetal,METAL,.56)
    frontDoor(p)
    backDoor(p)
  }
}

export function railway(site){
  const x=-5872.42,z=7356.81,ring=notch(x,z,40.3,40.4,.006,2.18)
  const deck=rectangle(x,z,36.14,36.14)
  site.reflect(x,z,40,40,230)
  site.block(ring,0,216.5)
  site.solid(deck,216.5,221.8,LOUVRE,steel)
  site.block(oval(x,z,13.2,32),221.8,225)
  const entry=entrance(site,front(ring[8],ring[9],0),16.45,8.56,5.38,null,0x91897d)
  plaza(site,x,z,87,99)
  const ends=rectangle(x,z,34,34)
  for(const pos of ends)site.block(rectangle(...pos,5.96,5.96),216.5,230)
  site.detail=p=>{
    p.skin(ring,-.72,ring,20.36,LOBBY,0x748282,4,2.73)
    p.skin(ring,20.36,ring,216.5,GLASS,0x6e8c9e,47,1.48)
    p.cap(ring,216.5,steel)
    ribs(p,ring,20.36,216.5,1.48,steel)
    for(const y of [5.2,10,15,20.36])p.trim(ring,y,.37,silver,METAL,.56)
    p.prism(oval(x,z,10,16),221.8,224.2,LOUVRE,steel)
    landing(p,x,z,225,13.2)
    for(let i=0;i<4;i++){
      const edge=front(ring[i*3+2],ring[(i*3+3)%12],0)
      const n=p.level<0?8:32
      for(let j=0;j<=n;j++){
        const t=2*j/n-1,point=at(edge,t*17.96,0)
        p.link(point,216.38,point,223.2+6.8*t*t,p.level<0?.62:.342,steel)
      }
      for(const s of [-1,1]){
        p.link(at(edge,s*12.38,0),216.7,at(edge,s*17.96,0),216.7,.56,0xffe4bc,WARM)
        p.link(at(edge,s*12.38,0),226.2,at(edge,s*17.96,0),229.82,.48,steel)
      }
      p.link(at(edge,-17.96,.02),216.6,at(edge,17.96,.02),216.6,.44,gunmetal)
    }
    beacons(p,[ring[2],ring[5],ring[8],ring[11]],230)
    if(p.level<0)return
    p.sign(front(ring[2],ring[3],.45),'insurance',217,19.3,4.49)
    p.sign(front(ring[11],ring[0],.45),'insurance',217,19.3,4.49)
    entry(p)
  }
}

export function yongwei(site){
  const x=-6160,z=7602
  const podium=rectangle(x,z,64.05,66.18)
  const neck=rectangle(x,z,37.19,39.3)
  const lower=rectangle(x+.8,z+1,41.81,42.66)
  const middle=rectangle(x-1.7,z-1.48,46.33,45.15)
  const upper=rectangle(x+.85,z+.66,42.84,43.94)
  const top=rectangle(x,z,39.8,40.1)
  site.reflect(x,z,43,44,212)
  site.solid(podium,0,23.4,LOBBY,0x4d6068,5,2.37)
  site.solid(lower,23.4,76.21,GLASS,0x788e95,12,1.54)
  site.solid(neck,76.21,78.79,LOUVRE,gunmetal)
  site.solid(middle,78.79,144.31,FIN,0x5b7484,15,1.53)
  site.solid(upper,144.31,204.67,GLASS,0x879da6,15,1.52)
  site.solid(top,204.67,211.29,LOUVRE,steel)
  site.block(oval(x,z,12.9,32),211,212)
  const entry=entrance(site,front(podium[2],podium[3],0),23,7.83,5.44,null,0xbfa580)
  site.yard(x,z-6,96,99)
  for(const s of [-1,1]){
    for(const d of [-22,-5,12,29]){
      site.hedge(x+41*s,z+d,10.6,3.5,PI/2,'plane')
      site.post(x+38.3*s,z+d+4)
    }
    for(let i=0;i<2;i++)site.hedge(x+(17.1+14*i)*s,z-46,10.89,3.87)
    site.post(x+22.65*s,z-50.2)
  }
  site.detail=p=>{
    landing(p,x,z,212,12.9)
    beacons(p,top,211.29)
    p.trim(middle,78.78,.35,steel,METAL,1.04)
    p.trim(middle,144.34,.47,silver,METAL,.88)
    p.trim(podium,23.4,.67,silver,METAL,.55)
    for(const [a,b] of [[2,3],[0,1]]){
      const side=front(lower[a],lower[b],0)
      for(const sign of [-1,1]){
        const x=at(side,sign*17.9,.19)
        p.link(x,23.41,x,76.24,.52,gunmetal)
        const center=at(side,sign*19.62,.03)
        p.slab(...center,2.94,.46,23.41,76.23,shadow,PRISM)
      }
    }
    ribs(p,middle,78.79,144.31,1.53,shadow)
    if(p.level<0)return
    entry(p)
    ribs(p,podium,0,23.4,2.37,silver)
    const name=front(podium[2],podium[3],.46,.31)
    p.link(at(name,-12,-.38),21.57,at(name,12,-.38),21.57,.46,gunmetal,METAL,3.4)
    p.sign(name,'yongwei',19.9,23.2,3.42,0xea8139)
    for(const pos of [lower,upper])for(const v of pos)p.link(v,pos===lower?23.4:144.3,v,pos===lower?76.23:204.72,.265,steel)
    for(let i=0;i<4;i++){
      const f=front(top[i],top[(i+1)%4],.24)
      for(const y of [205,206.4,207.8,209.2,210.6])p.link(at(f,-20,0),y,at(f,20,0),y,.34,silver)
      for(let j=-10;j<=10;j++)p.link(at(f,2*j,0),204.7,at(f,2*j,0),211.23,.178,silver)
    }
    for(const s of [-1,1])coolers(p,x+s*26.1,z,23.4,6,PI/2)
  }
}

export function yongli(site){
  const x=-5896.11,z=7496.12
  const wing=rectangle(-5853.44,z,37.2,30.41)
  const tower=rectangle(x,z,48.9,30.37)
  const roof=rectangle(x,z,33.48,17.35)
  site.reflect(x,z,49,30,212)
  site.solid(wing,0,33.6,GLASS,0x7a8d92,8,1.43)
  site.solid(tower,0,8.45,LOBBY,steel,1,2.21)
  site.solid(tower,8.45,205.1,FIN,0x687f87,44,1.29)
  site.solid(roof,205.1,211.78,LOUVRE,steel)
  const entry=entrance(site,front(tower[2],tower[3],0),19.47,8.33,4.73,null,0xaaa298)
  site.yard(-5882.1,7483.7,88.64,58.13)
  for(const u of [-5916,-5876,-5861,-5846]){
    site.hedge(u,7463.2,7.4,3.52)
    site.post(u+3.9,7467)
  }
  site.detail=p=>{
    p.trim(tower,8.43,.45,silver)
    p.trim(tower,205.07,.51,steel)
    p.trim(wing,33.59,.52,silver)
    if(p.level>=0){
      entry(p)
      for(let y=4.2;y<33;y+=4.2)p.trim(wing,y,.35,steel,METAL,.57)
      for(const pos of tower)p.link(pos,8.5,pos,205.12,.485,silver)
      coolers(p,-5853,z,33.61,7)
    }
    for(const s of [-1,1]){
      const v=z+s*14.61
      p.link([x-24.25,v],211.74,[x+24.25,v],211.74,.51,steel)
      for(let j=-3;j<=3;j++){
        const w=x+j*7.8
        p.link([w,v],205.1,[w,v],211.84,.48,silver)
      }
    }
    for(let j=-6;j<=6;j++){
      const w=x+j*3.9
      p.link([w,z-14.6],211.84,[w,z+14.6],211.84,.34,silver)
    }
    beacons(p,tower,212)
  }
}
