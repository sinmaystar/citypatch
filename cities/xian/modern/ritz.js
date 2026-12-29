import {frame,front,at,oval,rectangle,footprint,roundCorners} from './plan.js'
import {coolers} from './business.js'
import {METAL,PRISM,HOTEL,LOBBY,WARM,PORCELAIN,GRANITE,JEWEL,LACQUER,SOFFIT} from './finishes.js'

const {PI,cos,sin,hypot,round}=Math
const angle=PI+.5106,axis=frame(-4581,3985,angle)
const pos=(u,v)=>at(axis,u,v)
const box=(u,v,w,d)=>rectangle(...pos(u,v),w,d,angle)
const pale=0xe1dfd8,dark=0x3b3940,glazing=0x75868a,steel=0xb4b4ad,gold=0xffcf73,brass=0xbd945d

function sculpture(site){
  const u=3.3,v=44.7,[x,z]=pos(u,v),base=site.data.land(x,z)+.1-site.y+.43
  site.block(oval(x,z,3.44,28),0,base)
  site.block(box(u,v,5.07,1.16),base,base+2.83)
  site.pool(x,z,9.2,.78,.55)
  return p=>{
    const n=p.level>0?44:23,m=p.level>0?12:7
    const rim=oval(x,z,3.44,n)
    p.skin(rim,base-.65,rim,base,METAL,0x302823)
    p.trim(rim,base-.14,.061,brass)
    p.slab(x,z,1.22,.61,base,base+.15,0x393126,METAL,angle)
    const k=p.pos.length/3
    const vertex=([x,z],i,j)=>p.vertex(x,site.y+base,z,0,1,0,LACQUER,0x272321,i,j)
    vertex([x,z],0,0)
    for(let i=0;i<n;i++){
      const a=PI/n-2*PI*i/n-angle
      vertex(rim[i],3.44*cos(a),3.44*sin(a))
      p.indices.push(k,k+1+i,k+1+(i+1)%n)
    }
    const point=(i,j)=>{
      const a=i*2*PI/n,b=j*2*PI/m,r=.625*cos(b)
      const h=base+1.367+(.893+r*.756)*sin(a)
      return p.p(pos(u+(2.04+r)*cos(a),v+.562*sin(b)),h)
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      p.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),JEWEL,0xb48649)
    }
  }
}

function canopy(site){
  const roof=roundCorners(box(-2,28.56,28.2,15.67),3.46,4)
  const door=oval(...pos(-2,21.9),2.25,20)
  site.block(roof,5.02,5.64)
  site.block(door,0,5.01)
  const posts=[]
  for(const u of [-12.85,8.85])for(const v of [24.6,31.84]){
    posts.push([u,v])
    site.block(box(u,v,.92,.94),0,5.4)
    site.pool(...pos(u,v),5,.463,.56)
  }
  site.pool(...pos(-2,29),17.41,.897,.86)
  return p=>{
    p.prism(roof,5.02,5.64,METAL,steel)
    p.trim(roof,5.61,.14,dark)
    p.prism(door,-.7,5.04,LOBBY,glazing,1,1.36)
    for(const [u,v] of posts){
      const a=pos(u,v)
      p.link(a,-.31,a,5.23,.91,dark,METAL,.91)
      const rod=pos(u,v+.66)
      p.link(rod,1.63,rod,3.64,.166,gold,WARM)
      p.slab(...a,1.078,1.02,4.61,4.98,brass,METAL,angle)
    }
    if(p.level<1)return
    for(const i of [-1,1])for(let j=0;j<3;j++){
      const u=-2+i*(10.3+1.19*j)
      const elbow=pos(u,32.9-j*.68)
      p.link(pos(u,21),4.964,elbow,4.964,.104,gold,WARM,.063)
      p.link(elbow,4.964,pos(u-i*2.81,35.65-j*.68),4.964,.104,gold,WARM,.063)
    }
    for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
      const pos1=pos(-2+i*2.58,23.2+j*4.74)
      p.link(pos1,4.94,pos1,5.02,.146,gold,WARM)
    }
    for(const u of [-5.61,1.61])p.link(pos(u,21.3),.31,pos(u,21.3),4.99,.212,brass)
    p.trim(door,4.54,.21,brass,METAL,.71)
    p.trim(door,.3,.14,steel)
    p.trim(door,4.11,.13,gold,WARM)
    for(const point of door)p.link(point,-.17,point,4.15,.073,brass)
    for(const u of [-8.2,-5.6,1.6,4.2]){
      const a=pos(u,21.38)
      p.link(a,-.43,a,5.05,.117,steel)
      for(const s of [-1,1]){
        const handle=pos(u+s*.166,21.55)
        p.link(handle,.41,handle,1.82,.061,brass)
      }
    }
  }
}

function podium(p,ring){
  p.skin(ring,-.83,ring,5.4,LOBBY,0x625955,1,1.45)
  p.skin(ring,5.4,ring,10.77,PORCELAIN,pale)
  p.skin(ring,10.77,ring,13.89,PRISM,0x43454c)
  p.skin(ring,13.89,ring,20.5,PORCELAIN,pale)
  p.cap(ring,20.5,0x878885)
  if(p.level<0)return
  for(const y of [5.38,10.76,13.88,20.43])p.trim(ring,y,.323,dark,METAL,.251)
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],w=hypot(a[0]-b[0],a[1]-b[1]),n=round(w/3.26)
    const f=front(a,b,.182)
    if(w<6)continue
    for(let k=0;k<n;k++){
      const u=((k+.5)/n-.5)*w
      for(const y of [5.77,14.34]){
        const width=(k%3===1||k%5===2)?.79:.336,h=k%4?3.87:3.06
        const lo=p.site.y+y
        p.panel(f,u-width-.097,u+width+.097,lo-.12,lo+h+.12,-.113,METAL,0x39373e)
        p.panel(f,u-width,u+width,lo,lo+h,-.044,LOBBY,0xa08b78)
        if(p.level>0)p.panel(f,u-width,u+width,lo+h*.683,lo+h*.711,0,METAL,0x545053)
      }
    }
  }
}

export function ritz(site,f){
  const base=footprint(f)
  site.block(base,0,20.5)
  site.yard(...pos(4,24),155,69,angle)
  site.yard(...pos(57,-19),48,17,angle)
  for(const u of [-63,-51,-39,-27,-15,15,27,39,51,63,75]){
    site.hedge(...pos(u,53.44),8.1,3.25,angle,'plane')
    site.post(...pos(u-3,50.1),3.4)
  }
  for(const u of [-57,-41,-25,20,31]){
    site.hedge(...pos(u,28.74),8.1,2.64,angle+PI/2,'ginkgo')
    site.post(...pos(u,34.6))
  }
  const roof=canopy(site),jewel=sculpture(site)
  const main=box(.12,5.81,48.6,24.57)
  const side=[[-45,20.3],[-23.34,20.3],[-23.34,-9.2],[-37,-29.18],[-45,-23.6]].map(([u,v])=>pos(u,v))
  site.solid(main,20.5,73.87,HOTEL,0xb0b6af,13,5.61)
  site.solid(side,20.5,67.23,HOTEL,0x9fa8a8,12,4.34)
  site.solid(box(22.35,6.4,9.31,27.2),20.5,74.04,GRANITE,dark,13,3.13)
  site.solid(box(-27.1,15.73,11.34,12.46),20.5,69.4,GRANITE,dark,12,4.87)
  site.solid(box(-34.21,-1.65,24.81,49.53),67.23,75.08,GRANITE,dark,3,4.61)
  site.solid(box(-43.6,16.42,6.94,14.14),20.5,67.31,GRANITE,dark,12,4.86)
  site.solid(box(-3.3,15.81,61.02,14.81),73.87,84.13,GRANITE,dark,3,5.05)
  site.solid(box(1.21,8.56,46.61,16.3),82.1,88.6,GRANITE,0x363942,2,4.17)
  for(let i=0;i<8;i++){
    const [x,z]=pos(-34.28,-22.63+i*5.45)
    site.trees.push({x,z,y:site.y+75,kind:'shrub',h:1.13+.73*sin(i*.35)})
  }
  for(const u of [-19,16.47])site.solid(box(u,21.12,5,3.2),0,20.86,GRANITE,0x302e36,4,3.87)
  site.detail=p=>{
    podium(p,base)
    for(const [ring,lo,h,n] of [[main,20.5,73.87,13],[side,20.5,67.23,12]]){
      if(p.level<0)continue
      for(let i=1;i<=n;i++){
        const y=lo+(h-lo)*i/n
        p.trim(ring,y,.367,pale,METAL,.309)
      }
    }
    p.sign(frame(...pos(-3.55,23.32),angle),'ritz',80.61,32.7,3.04,0xc5e9ff)
    if(p.level<0)return
    roof(p)
    jewel(p)
    p.link(pos(-22.24,19.8),73.67,pos(17.66,19.8),73.67,2.69,0x71685b,SOFFIT,.23)
    p.link(pos(-22.8,21.9),20.51,pos(-22.8,21.9),69.56,.31,brass)
    for(let i=0;i<12;i++){
      const y=22+i*3.88
      p.link(pos(-30.1,22.08),y,pos(-25.72,22.08),y,.23,i%4===0?gold:dark,i%4===0?WARM:METAL,.46)
    }
    if(p.level>0){
      for(let i=-3;i<=3;i++){
        const u=-2.8+i*5.63
        p.link(pos(u,18.37),20.53,pos(u,18.37),73.54,.112,steel)
      }
      const rail=box(-34,-1.6,24.35,48.12)
      p.trim(rail,76.31,.106,steel)
      p.trim(box(-3.31,15.81,60.54,14.41),85.18,.139,steel)
      for(let i=0;i<20;i++){
        const a=pos(i*3.16-33.48,23.02)
        p.link(a,84.1,a,85.19,.074,steel)
      }
      for(let i=0;i<17;i++){
        const a=pos(-46.35,i*2.93-24.59)
        p.link(a,75,a,76.36,.074,steel)
      }
      p.slab(...pos(-34.28,-3.46),1.91,40.78,75.07,75.51,0x625147,METAL,angle)
      for(const a of rail)p.link(a,75,a,76.31,.127,steel)
      coolers(p,...pos(54,14),20.51,5,angle)
      coolers(p,...pos(-55,7),20.51,3,angle)
    }
  }
}
