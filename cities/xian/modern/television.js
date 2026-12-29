import {frame,at,footprint,oval,rectangle} from './plan.js'
import {METAL,PRISM,GLASS,LOBBY,SHAFT,CABIN,LIMESTONE,COOL,WARM,BEACON} from './finishes.js'

const {PI,cos,sin,sqrt}=Math
const white=0xe5e3d8,steel=0xaab2b4,bronze=0xb58a5e,blue=0x427eac

function diagrid(p,lower,lo,upper,hi,kind,tint,size){
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length
    const a=lower[i],b=lower[j],c=upper[i],d=upper[j]
    p.face(p.p(a,lo),p.p(b,lo),p.p(c,hi),null,kind,tint,8,9)
    p.face(p.p(d,hi),p.p(c,hi),p.p(b,lo),null,kind,tint,8,9)
    p.link(a,lo,c,hi,size,steel)
    p.link(b,lo,c,hi,size,white)
  }
}

function aerial(p,ring){
  const {level}=p
  const bands=[[168,190,3.28],[190,211,2.93],[211,233,1.35],[233,241,1.12],[241,249,.64]]
  for(const [lo,hi,r] of bands){
    const outer=ring(r)
    p.prism(outer,lo,hi,lo>=241?BEACON:METAL,lo>=241?0xda5539:white)
    if(level< -1)continue
    p.prism(ring(r+.42),lo,lo+.55,METAL,0x667485)
    for(let i=0;i<8;i+=level<1?2:1){
      const foot=outer[i]
      p.link(foot,lo,foot,hi,.21,blue,COOL)
      if(level<1)continue
      for(let y=lo+1;y<hi-1;y+=3.6){
        const end=outer[(i+1)%8]
        p.link(foot,y,end,y,.073,steel)
        if(r>2)p.link(foot,y,end,y+2.8,.097,steel)
      }
    }
  }
  if(level>=0)for(const pos of ring(1.6))p.link(pos,230,pos,235,.42,steel)
}

export function television(site){
  const x=-106,z=7027
  const ring=(r,a=PI/8)=>oval(x,z,r,8,r,a)
  const stages=[[0,7,24],[7,16,29],[16,22,25],[22,80,7.25],[80,131,5.94],
    [131,137,12.7],[137,157,15.75],[157,161,11.8],[161,164,6],[164,168,15.7],
    [168,190,3.28],[190,211,2.93],[211,233,1.35],[233,249,.93]]
  for(const [lo,hi,r] of stages)site.block(ring(r),lo,hi)
  site.yard(x,z+13,82,102)
  site.yard(x,z+80,38,32)
  for(const side of [-1,1])for(const i of [-1,0,1]){
    site.hedge(x+side*34,z+25*i,9,2.6,PI/2,'pine')
    site.hedge(x+side*23,z+47+11*i,7,2.8)
  }
  for(const side of [-1,1]){
    for(let i=-1;i<=2;i++)site.post(x+side*27,z+i*22+1)
    for(const i of [1,2])site.post(x+side*14,z+39+25*i)
    site.pool(x,z+side*25,14,.62,.46)
    site.solid(rectangle(x,z+side*24.7,13.8,5.13),3.85,4.3,METAL,steel)
  }
  site.detail=p=>{
    const a=ring(24),b=ring(29,0),c=ring(23,-PI/8)
    p.prism(a,-1.2,4.6,LOBBY,0x42636f,1,1.8)
    diagrid(p,a,4.6,b,13,PRISM,0x386580,.45)
    diagrid(p,b,13,c,22,GLASS,0x476985,.47)
    p.trim(b,13.02,.71,0x475b66,METAL,.95)
    if(p.level>0)for(let i=0;i<8;i++){
      const j=(i+1)%8
      for(let s=0;s<6;s++){
        const y=12.65+.142*s
        p.link(b[i],y,b[j],y,.82,steel,METAL,.061)
      }
    }
    p.cap(c,22,0x90918c)
    if(p.level>=0){
      for(const [shape,lo,hi] of [[a,4.6,4.88],[b,12.2,13.4],[c,21.8,22]]){
        p.trim(shape,lo,.53,white,METAL,.37)
        p.trim(shape,hi,.24,0xffde9c,WARM,.135)
      }
      for(const angle of [0,PI]){
        const f=frame(x,z,angle)
        p.sign(frame(...at(f,0,22.29),angle),'tower',2.63,14.5,1.29)
        for(const i of [20.5,23.6,26.9])p.link(at(f,-6.72,i),3.81,at(f,6.72,i),3.81,.11,0xffe7a8,WARM)
        for(const i of [-1,1]){
          p.link(at(f,5.4*i,22.18),7.2,at(f,5.4*i,26.86),4.2,.11,steel)
          for(let j=-3;j<=3;j++){
            const u=j*1.29+i*.44
            p.link(at(f,u,22.34),.71,at(f,u,22.34),1.65,.043,bronze)
          }
        }
        for(let i=-4;i<=4;i++){
          const pt=at(f,i*1.29,22.22)
          p.link(pt,-.48,pt,2.81,.106,bronze)
        }
      }
    }
    const base=ring(7.25),neck=ring(4.68)
    p.skin(base,22,neck,131,SHAFT,0xe6e3d9,1,10)
    if(p.level>=0)for(let i=0;i<8;i++){
      const a=base[i],b=neck[i]
      p.link(a,22,b,131,.09,0xc4c4c0)
      if(i%2)continue
      for(let j=0;j<8;j++){
        const r=7.25-(8+13*j)*2.57/109
        const [u,v]=ring(r*.924,0)[i],y=30+j*13
        const axis=frame(u,v,(i*2-4)*PI/8)
        p.link(at(axis,-.32,0),y,at(axis,.32,0),y,.2,0x343e48,METAL,1.02)
      }
    }
    const skirt=ring(12.7),cabin=ring(15.8,0)
    p.trim(neck,130.3,.33,0x4c718a)
    p.skin(neck,131,skirt,137,COOL,0x95c7e8)
    diagrid(p,skirt,137,cabin,157,CABIN,blue,.31)
    p.skin(cabin,157,ring(7.8),161,METAL,0x768186)
    p.trim(skirt,137,.49,white)
    p.trim(cabin,157,.43,white)
    p.prism(ring(6.2),160.4,164,METAL,steel)
    p.prism(ring(15.7),164,165.2,METAL,0x76858b)
    p.trim(ring(15.7),168,.15,white)
    if(p.level>=0){
      const fence=ring(15.7)
      for(let i=0;i<8;i++){
        const a=fence[i],b=fence[(i+1)%8]
        for(let j=0;j<8;j++){
          const point=[a[0]+(b[0]-a[0])*j/8,a[1]+(b[1]-a[1])*j/8]
          p.link(point,165,point,168,.11,steel)
        }
        p.link(ring(6.2)[i],160.5,a,164,.33,steel)
        p.link(a,166.6,b,166.6,.075,white)
        p.link(a,164,b,164,.195,0x77e0ff,COOL)
      }
    }
    aerial(p,ring)
  }
}

export function museum(site,f){
  const ring=footprint(f)
  site.solid(ring,0,13.2,LIMESTONE,0xe3d9c3,1,1,0x67805a)
  site.yard(-102,7140,34,34)
  site.yard(-102,7171,25,28)
  site.yard(-100,7232,26,24)
  for(const sign of [-1,1]){
    site.post(-102+sign*14,7141)
    site.post(-102+sign*9,7168)
    site.hedge(-102+sign*12,7130,4,1.5,0)
  }
  for(let i=-8;i<=8;i++){
    const a=i*.224,x=-101.4+sin(a)*41,z=7169.9+cos(a)*41
    site.trees.push({x,z,y:site.y+13.1,kind:'shrub',h:1.81+.52*cos(i*2)})
  }
  site.detail=p=>{
    p.trim(ring,13.22,.32,white)
    for(const r of [35,44]){
      const arc=Array.from({length:31},(_,i)=>[(r+1)*sin(i*.132-1.98)-101.4,(r+1.95)*cos(i*.132-1.98)+7168.1])
      for(let i=0;i<30;i++)p.link(arc[i],13.25,arc[i+1],13.25,1.43,0xbcad94,METAL,.13)
    }
    if(p.level<0)return
    p.trim(ring,12.82,.23,0xffe1a3,WARM)
    // The southern facade follows the surveyed crescent, with separate
    // light sources and lettering held clear of the curved stonework.
    for(let i=-9;i<=9;i++){
      const a=i*.142,x=-101.4+sin(a)*50.7,z=7169.9+cos(a)*50.7
      const f=frame(x,z,-a)
      p.link(at(f,-.63,.09),3.3,at(f,.63,.09),3.3,.65,0x302d30,METAL,3.4)
      p.link(at(f,-.78,.23),1.2,at(f,.78,.23),1.2,.86,0xffc881,WARM,.16)
    }
    for(let i=0;i<6;i++){
      const a=(i-2.5)*.073
      const f=frame(-101.4+50.72*sin(a),7169.9+50.72*cos(a),-a)
      p.sign(f,'moon',7.8,3.7,3.3,0x39281a,i/6,(i+1)/6)
    }
  }
}

export function science(site){
  const x=-102.1,z=6853.6,deck=12.8
  const hall=rectangle(x,6884,45,105)
  site.solid(hall,0,deck,LIMESTONE,0xcec3ae)
  for(const side of [-1,1])site.solid(rectangle(x+17*side,6948,11,23),0,deck,LOBBY,0x70848b,3)
  for(let i=-3;i<5;i++){
    const y=26+i*4
    const r=sqrt(19**2-(i<0?i+1:i)**2*16)
    site.block(oval(x,z,r,20),y,i===4?45:y+4)
  }
  site.yard(x,6954.25,22,34.5)
  site.yard(x,6826,42,11)
  site.yard(x+27,6883,8.9,98)
  site.yard(x-27,6883,8.9,94)
  for(const side of [-1,1]){
    site.post(x+side*8,6958)
    site.hedge(x+side*8,6947,7,1.85,PI/2)
  }
  site.pool(x,6939,14,.51,.61)
  site.solid(rectangle(x,6939,14,5.15),4.38,4.79,METAL,steel)
  site.detail=p=>{
    p.prism(rectangle(x,6936.54,17,.14),-.32,10.86,LOBBY,0x517789,2,1.3)
    p.sign(frame(x,6936.7),'science',6.31,9,2.69)
    for(let i=-3;i<=3;i++){
      const u=i*2+x
      p.link([u,6936.65],-.39,[u,6936.65],4.4,.12,bronze)
      p.link([u,6936.7],4.34,[u,6941.4],4.34,.088,0xffdd8f,WARM)
    }
    const n=p.level<0?12:p.level<2?24:32
    let prev
    for(let i=0;i<=n/2;i++){
      const angle=PI*(2*i/n*.75-.25),r=19*cos(angle)
      const y=26+19*sin(angle)
      const ring=oval(x,z,r,n,r,-PI*i/n)
      if(prev){
        for(let j=0;j<n;j++){
          const k=(j+1)%n
          const a=p.p(prev.ring[j],prev.y),b=p.p(prev.ring[k],prev.y)
          const c=p.p(ring[k],y),d=p.p(ring[j],y)
          const light=(i+j)%3?0x8a999d:0x677379
          p.face(a,b,c,null,PRISM,light)
          if(i<n/2)p.face(c,d,a,null,PRISM,0x8997a0)
          if(p.level>=1){
            p.beam(a,b,.093,0x495766)
            if(i<n/2)p.beam(a,d,.092,0x3e4c58)
            p.beam(a,c,.099,steel)
          }
        }
      }
      prev={ring,y}
    }
    p.trim(hall,deck,.29,0xffe0ad,WARM)
    p.trim(hall,deck+.28,.4,steel,METAL,.54)
    p.trim(oval(x,z,16,24),deck+.14,.59,steel)
    if(p.level>=0)for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const v=6889+j*9
        p.slab(x+10*s,v,12,7,deck,deck+.24,0x5c686e)
        for(let k=-2;k<=2;k++)p.slab(x+10*s+k*2.22,v,1.99,6.2,deck+.24,deck+.46,0x527288)
      }
    }
    if(p.level>=0){
      for(const s of [-1,1]){
        const x1=x+22.54*s
        p.prism(rectangle(x1,6883,.21,95),2.7,8.3,GLASS,0x517489,2,2)
        p.sign(frame(x1+s*.16,6853,-s*PI/2),'science',9,10,2.71,0x42291d)
      }
    }
  }
}
