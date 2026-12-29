import {CityKit,hash,tau} from '../../../src/models/structures/kit.js'
import {circle,edge,mouths,start,tangent} from '../geo/roundabout.js'
import {bitumen,granite,luminous} from '../render/finishes.js'
import {blossoms} from './flowers.js'
import {drawCorners} from './southCorner.js'

const {sin,cos,abs,min,max,floor,PI}=Math
const {x:cx,z:cz,inner,outer,r}=circle
const white=0xe5e4d3,gold=0xe3ab3f
const segment=(a,r,h)=>[cx+cos(a)*r,h,cz+sin(a)*r]
const toward=(a,d,l,h)=>[cx+d*cos(a)-l*sin(a),h,cz+d*sin(a)+l*cos(a)]
const belt=(k,c,a,b,r,u,h,y=h)=>{
  k.face(c,segment(a,r,h),segment(b,r,h),segment(b,u,y),segment(a,u,y))
}

function parterre(soil,stones,iron,lights,y,level){
  const n=level>=2?320:level===1?184:96
  const colors=[0x922a4f,0xf8d36c,0xac243c,0xfaca48,0x9c2242]
  const shade=[0x474738,0x4d5347,0x41453d,0x52524b]
  const stair=-PI/2
  function profile(angle){
    const t=1/max(abs(cos(angle)),abs(sin(angle)))
    const start=t*19.85+.62
    const end=39.98+.23*cos(4*angle)
    return Array.from({length:6},(_,i)=>start+(end-start)*i/5)
  }
  const rise=(r,i)=>y+.242+max(0,(41-r)*.018)+.023*sin(i*36.43)+.019*sin(i*3.752)
  for(let i=0;i<n;i++){
    const a=stair+i*tau/n,b=a+tau/n,m=(a+b)/2
    const next=profile(b),here=profile(a)
    const delta=min(abs(sin(m)),abs(cos(m)))
    const opening=sin(m)<0&&abs(cos(m))<.19
    const color=shade[floor(hash(17,i)*shade.length)]
    const foot=delta<.087||opening
    const p=segment(a,17.5,y+.157),q=segment(b,17.5,y+.157)
    stones.face(0xa39b85,[cx,y+.157,cz],p,q)
    belt(stones,foot?0xa29883:0x665840,a,b,17.5,inner-.23,y+.158)
    if(!foot){
      for(let j=0;j<5;j++){
        const h=(d,k)=>segment(d,k,rise(k,k+sin(d)*4))
        const p=h(a,here[j]),q=h(b,next[j]),r=h(b,next[j+1]),s=h(a,here[j+1])
        soil.face(colors[j],p,q,r,s,.88+.16*hash(j,i))
        if(!j)soil.face(0x405024,p,q,[q[0],y+.159,q[2]],[p[0],y+.159,p[2]])
        if(j===4)soil.face(0x4b611d,s,r,[r[0],y+.159,r[2]],[s[0],y+.159,s[2]])
        if(delta<.118||opening||sin(m)<0&&abs(cos(m))<.224){
          for(const [A,B] of [[p,s],[r,q]])soil.face(0x3a521a,A,B,[B[0],y+.159,B[2]],[A[0],y+.159,A[2]])
        }
      }
      const h=y+.513+.018*sin(a*56)
      belt(soil,0x42591f,a,b,40.45,40.77,y+.16,h)
      belt(soil,0x6e872d,a,b,40.77,41.9,h,h+.012)
      belt(soil,0x425b1a,a,b,41.9,42.21,h+.01,y+.159)
      belt(soil,0x477025,a,b,42.21,43.9,y+.194)
      belt(soil,0x455713,a,b,43.9,44.16,y+.176,y+.388)
      belt(soil,0x70832d,a,b,44.16,45.49,y+.388,y+.413)
      belt(soil,0x445c19,a,b,45.49,45.64,y+.411,y+.16)
    }else if(level>0){
      belt(stones,0x57534b,a,b,42,42.2,y+.163)
      belt(stones,0x57534b,a,b,44.3,44.5,y+.163)
    }
    belt(stones,color,a,b,inner-.28,inner,y+.22)
    belt(stones,0x323733,a,b,inner,inner,y+.22,y+.02)
    if(level>0&&i%4===1){
      const [x,,z]=segment(m,42.77,y)
      iron.box(0x3b4240,x,y+.354,z,.28,.32,.24,m)
      lights.box(0xffd682,x,y+.523,z,.21,.04,.16,m)
    }
  }
  // Short strips of grazing light pick up the masonry and the first bed.
  if(level>=1)for(let k=0;k<4;k++)for(const station of [-13.6,-8.2,-4.4,4.4,8.2,13.6]){
    const a=k*PI/2,[x,,z]=toward(a,19.48,station,y)
    iron.box(0x2c2f25,x,y+.245,z,.3,.19,.53,a)
    lights.box(0xffc878,x,y+.353,z,.17,.042,.41,a)
  }
}

// The pairs of chevrons flare from the islands to follow the circular
// lane. Worn ochre bands leave the middle of each approach unpainted.
function hatching(k,a,y,middle){
  const old=0xcea966
  const line=(p,q,u,v,w,shade=1)=>{
    const len=Math.hypot(u-p,v-q)
    if(len<.025)return
    const dx=w*.5*(v-q)/len,dz=w*.5*(u-p)/len
    const at=(x,z)=>toward(a,x,z+middle,y)
    k.face(old,at(p+dx,q-dz),at(u+dx,v-dz),at(u-dx,v+dz),at(p-dx,q+dz),shade)
  }
  const near=64.37,end=73.92,gap=1.14
  for(const sign of [-1,1]){
    line(near,1.17*sign,near-.76,13.64*sign,.163)
    line(near-.76,13.64*sign,end,5.84*sign,.2)
    line(near,1.17*sign,end,5.84*sign,.18)
    for(let t=.059;t<.99;t+=gap/(end-near)){
      const x=near+(end-near)*t
      const l=1.17+4.67*t,r=13.64-7.8*t
      line(x,l*sign,x-.76*(1-t),r*sign,.391,.68+.28*hash(t*124,a))
    }
    line(near+.67,sign*.26,end-.22,sign*.624,.125)
    line(near+.31,0,near+.67,sign*.26,.125)
    line(end-.22,sign*.624,end+1.35,sign*.428,.125)
  }
}

function approach(road,stone,i,y,level,data){
  const mouth=mouths[i],angle=i*PI/2
  const point=(d,l,h)=>{
    const [x,,z]=toward(angle,d,l,y)
    return [x,data.grade(x,z)+h,z]
  }
  const count=level>0?30:12
  for(const side of [-1,1]){
    function section(d){
      const l=edge(mouth,d,side)
      const at=(offset,dy)=>point(d,l+offset*side,dy)
      const inside=Math.sqrt(max(0,(outer-1.73)**2-d*d))
      return {at,inside:point(d,inside*side,.058)}
    }
    let a=section(start)
    for(let j=1;j<=count;j++){
      const d=start+(mouth.end-start)*j/count
      const b=section(d)
      road.face(0x646263,a.inside,b.inside,b.at(0,.058),a.at(0,.058))
      if(level>0){
        road.face(white,a.at(-.53,.095),b.at(-.53,.095),b.at(-.39,.095),a.at(-.39,.095))
        stone.face(0x8f877b,a.at(0,.041),b.at(0,.041),b.at(0,.18),a.at(0,.18))
        stone.face(0xb5ae9e,a.at(0,.18),b.at(0,.18),b.at(.294,.147),a.at(.294,.147))
        stone.face(0x7a7166,a.at(.294,.147),b.at(.294,.147),b.at(.294,-.02),a.at(.294,-.02))
      }
      a=b
    }
    if(level!==2)continue
    for(let j=0;j<4;j++){
      const at=(d,u)=>point(d,mouth.middle+side*5.12+u,.097)
      const t=79.53+j*2.87
      road.face(0xefe5cd,at(t,-.075),at(t,.075),at(t+1.43,.075),at(t+1.43,-.075))
    }
  }
  if(level>0)hatching(road,angle,y+.097,mouth.middle)
}

function trafficCircle(road,stone,hardware,lights,y,level,data){
  const n=level>0?264:96
  const y0=y+.083
  for(let i=0;i<4;i++)approach(road,stone,i,y,level,data)
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n,m=(a+b)/2
    const distance=min(abs(sin(m)),abs(cos(m)))
    belt(road,0x646263,a,b,inner-.028,outer,y0)
    if(level<1)continue
    belt(road,0x28282a,a,b,inner,inner+.39,y0+.008)
    belt(road,0xc9ba84,a,b,inner+.47,inner+.59,y0+.011)
    if(distance>=sin(tangent)){
      belt(road,0xded8c7,a,b,outer-.48,outer-.36,y0+.009)
      belt(stone,0xa9a393,a,b,outer,outer,y+.015,y+.22)
      belt(stone,i%3===1?0x817f77:0x908d82,a,b,outer,outer+.32,y+.22)
      belt(stone,0x908d82,a,b,outer+.32,outer+.32,y+.22,y+.005)
      if(level>=2&&i%11===0){
        const [x,,z]=segment(m,outer-.62,y)
        hardware.box(0x393b38,x,y+.092,z,.42,.019,.75,m)
        for(let j=-4;j<=4;j++){
          const [u,,v]=toward(m,outer-.62,j*.076,y)
          hardware.box(0x191d1c,u,y+.105,v,.316,.012,.04,m)
        }
      }
    }
  }
  if(level<1)return
  for(let j=1;j<5;j++){
    const d=inner+j*(outer-inner)/5,count=Math.round(tau*d/8.7)
    for(let i=0;i<count;i++){
      const a=tau*(i+j*.21)/count
      belt(road,white,a,a+2.88/d,d-.074,d+.074,y0+.013)
    }
  }
  for(let i=0;i<4;i++){
    const a=PI/2*i
    for(let lane=-2;lane<=2;lane++){
      const theta=a+.78
      const radius=r+lane*3.55
      const at=(along,side)=>toward(theta,radius+side,-along,y0+.017)
      road.face(white,at(-2.32,-.112),at(-2.32,.112),at(1.28,.112),at(1.28,-.112))
      road.face(white,at(.84,-.48),at(.84,.48),at(2.3,0))
    }
    for(let j=-1;j<=1;j+=2){
      const b=a+j*(tangent+.018)
      const [x,,z]=segment(b,outer+.47,y)
      hardware.box(0x212831,x,y+.44,z,.16,.86,.15,b)
      lights.box(gold,x,y+.625,z,.163,.167,.152,b)
    }
  }
}

export function drawRoundabout(root,data,tile,level,u){
  if(tile.id!==data.tile(cx,cz).id||level< -1)return
  const y=data.grade(cx,cz)
  const road=new CityKit(),stone=new CityKit(),soil=new CityKit(),iron=new CityKit(),lights=new CityKit()
  trafficCircle(road,stone,iron,lights,y,level,data)
  parterre(soil,stone,iron,lights,y,level)
  drawCorners(data.southCorner,iron,soil,level)
  if(level>=1){
    const emitters=root.userData.emitters??=[]
    for(let i=0;i<40;i++){
      const [x,,z]=segment((i+.25)*tau/40,43.36,y)
      emitters.push({x,z,y,r:11.6,k:0,gain:.67})
    }
  }
  road.put(root,'Bell Tower roundabout',false,bitumen(u))
  stone.put(root,'Island paving',false,granite(u,true))
  soil.put(root,'Seasonal flower beds',true,blossoms(u))
  iron.put(root,'Edge lamps',level===2)
  lights.put(root,'Island footlights',false,luminous(u,3.15))
}
