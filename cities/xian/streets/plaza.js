import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import {northHatching,shoulderOffset,southHatching,southSplits,westHatching} from './apron-markings.js'
import {ringLines} from './ring-lines.js'
import {drawDisplays} from './lamps.js'
import {raisedBeds} from './sprigs.js'
import {CityKit,hash,tau} from '../../../src/models/structures/kit.js'
import {circle,edge,mouths,start,tangent,turnout} from '../geo/roundabout.js'
import {bitumen,granite,luminous} from '../render/finishes.js'
import {blossoms} from './flowers.js'
import {drawCorners} from './southCorner.js'
import {flowerEdge,servicePath,bedHeight} from '../geo/parterre.js'

const {sin,cos,abs,min,max,floor,PI}=Math
const {x:cx,z:cz,inner,outer,r}=circle
const white=0xe5e4d3,gold=0xe3ab3f
const segment=(a,r,h)=>[cx+cos(a)*r,h,cz+sin(a)*r]
const toward=(a,d,l,h)=>[cx+d*cos(a)-l*sin(a),h,cz+d*sin(a)+l*cos(a)]
const belt=(k,c,a,b,r,u,h,y=h)=>{
  k.face(c,segment(a,r,h),segment(b,r,h),segment(b,u,y),segment(a,u,y))
}

function hedge(soil,a,b,y,inner,outer,height,i,n){
  const near=inner<43
  const top=near?0x495c26:0x536737,base=near?0x363e18:0x30461e
  const tint=.855+.092*sin((a+b)*8)+.167*hash(i,inner)
  const line=(angle,j)=>{
    const v=y+height+.054*hash(j%n,outer)-.027
    const left=inner+.04*hash(j%n,33)
    const right=outer-.039*hash(j%n,26)
    const p=(r,h)=>segment(angle,r,h)
    return [p(left,y+.157),p(left+.046,v-.119),p(left+.158,v),
      p(right-.145,v+.034),p(right-.05,v-.106),p(right,y+.157)]
  }
  const p=line(a,i),q=line(b,i+1)
  for(let j=0;j<5;j++){
    soil.face(j===0||j===4?base:top,p[j],q[j],q[j+1],p[j+1],j===2?tint:.86*tint)
  }
  if(servicePath(a-PI/n)||servicePath(b+PI/n)){
    const row=servicePath(a-PI/n)?p:q
    soil.face(base,row[0],row[1],row[4],row[5])
    soil.face(top,row[1],row[2],row[3],row[4])
  }
}

function parterre(soil,stones,iron,lights,y,level,root,u){
  const n=level>=2?384:level===1?192:96
  const colors=[0xd5a731,0x9c1a2a,0xe5b236,0xb3252f,0xd65c21]
  const shade=[0x474738,0x4d5347,0x41453d,0x52524b]
  const stair=-PI/2
  function profile(angle){
    const [start,end]=flowerEdge(angle)
    const roll=.051*sin(4*angle-.093)+.026*cos(8*angle)
    const positions=[0,.231+roll,.44+roll,.636+roll,.87+roll*.61,1]
    return positions.map(t=>start+(end-start)*t)
  }
  if(level===2)raisedBeds(root,y,profile,colors,u)
  const rise=(r,i)=>y+bedHeight(r)+.024*sin(i*36.43)+.02*sin(i*3.752)
  for(let i=0;i<n;i++){
    const a=stair+i*tau/n,b=a+tau/n,m=(a+b)/2
    const next=profile(b),here=profile(a)
    const color=shade[floor(hash(17,i)*shade.length)]
    const foot=servicePath(m)
    const p=segment(a,17.5,y+.157),q=segment(b,17.5,y+.157)
    stones.face(0xa39b85,[cx,y+.157,cz],p,q)
    belt(stones,foot?0xaaa28f:0x665840,a,b,17.5,inner-.23,y+.158)
    if(!foot){
      for(let j=0;j<5;j++){
        const h=(d,k)=>segment(d,k,rise(k,k+sin(d)*4))
        const p=h(a,here[j]),q=h(b,next[j]),r=h(b,next[j+1]),s=h(a,here[j+1])
        soil.face(colors[j],p,q,r,s,.894+.122*hash(j,i))
        if(!j)soil.face(0x405024,p,q,[q[0],y+.159,q[2]],[p[0],y+.159,p[2]])
        if(j===4)soil.face(0x4b611d,s,r,[r[0],y+.159,r[2]],[s[0],y+.159,s[2]])
        const side=(A,B)=>stones.face(0x867665,A,B,[B[0],y+.159,B[2]],[A[0],y+.159,A[2]])
        if(servicePath(m-tau/n))side(p,s)
        if(servicePath(m+tau/n))side(r,q)
      }
      hedge(soil,a,b,y,40.57,42.17,.676,i,n)
      belt(soil,0x436024,a,b,42.17,44.01,y+.178)
      hedge(soil,a,b,y,44.01,45.49,.443,i,n)
    }else if(level>0){
      belt(stones,0x57534b,a,b,42,42.2,y+.163)
      belt(stones,0x57534b,a,b,44.3,44.5,y+.163)
    }
    belt(stones,color,a,b,inner-.28,inner,y+.22)
    belt(stones,0x323733,a,b,inner,inner,y+.22,y+.02)
    if(level>0&&!foot&&i%(n/48)===0){
      const [x,,z]=segment(a,42.93,y)
      iron.box(0x3b4240,x,y+.251,z,.273,.14,.303,a)
      iron.box(0x4c534f,x,y+.365,z,.094,.29,.141,a)
      iron.box(0x262c2a,x,y+.503,z,.248,.22,.416,a)
      const [u,,v]=segment(a,42.798,y)
      lights.box(0xffd682,u,y+.522,v,.031,.164,.366,a)
      if(level===2){
        const at=(d,t,h)=>toward(a,42.93+d,t,y+h)
        for(const side of [-1,1]){
          const pin=side*.224
          iron.rod(0x47514e,at(0,pin,.518),at(.008,side*.113,.294),.014)
          iron.rod(0x85867b,at(0,side*.207,.52),at(0,side*.238,.52),.023)
          const cable=at(.127,side*.124,.398)
          const elbow=at(.169,side*.123,.218)
          iron.rod(0x1a1b1c,cable,elbow,.008)
          iron.rod(0x1a1b1c,elbow,at(.243,side*.222,.16),.008)
        }
        for(let k=-6;k<=6;k++){
          const t=k*.027
          iron.face(0x414744,at(.124,t,.416),at(.154,t,.433),at(.154,t,.582),at(.124,t,.603))
        }
        iron.face(0x434745,at(-.121,-.21,.616),at(-.121,.21,.616),
          at(-.205,.21,.635),at(-.205,-.21,.635))
      }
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
function hatching(k,i,y,middle){
  const a=i*PI/2
  const old=0xcea966
  const line=(p,q,u,v,w,shade=1)=>{
    const len=Math.hypot(u-p,v-q)
    if(len<.025)return
    const dx=w*.5*(v-q)/len,dz=w*.5*(u-p)/len
    const at=(x,z)=>toward(a,x,z+middle,y)
    k.face(old,at(p+dx,q-dz),at(u+dx,v-dz),at(u-dx,v+dz),at(p-dx,q+dz),shade)
  }
  if(i===1)return southHatching(line)
  if(i===2)return westHatching(line)
  if(i===3)return northHatching(line)
  const near=64.37,end=73.92,gap=1.14
  for(const sign of [-1,1]){
    // Reserve room for the swept inside lane on each bend.
    const [base,tip]=sign<0?[7.46,3.12]:[10.12,5.25]
    line(near,1.17*sign,near-.76,base*sign,.163)
    line(near-.76,base*sign,end,tip*sign,.2)
    line(near,1.17*sign,end,tip*sign,.18)
    for(let t=.059;t<.99;t+=gap/(end-near)){
      const x=near+(end-near)*t
      const l=1.17+(tip-1.17)*t,r=base+(tip-base)*t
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
      const stripe=w=>at(w-shoulderOffset(mouth,d),.095)
      return {at,stripe,inside:point(d,inside*side,turnout)}
    }
    let a=section(start)
    for(let j=1;j<=count;j++){
      const d=start+(mouth.end-start)*j/count
      const b=section(d)
      road.face(0x595959,a.inside,b.inside,b.at(0,turnout),a.at(0,turnout))
      if(level>0){
        road.face(white,a.stripe(-.07),b.stripe(-.07),b.stripe(.07),a.stripe(.07))
        stone.face(0x8f877b,a.at(0,.041),b.at(0,.041),b.at(0,.18),a.at(0,.18))
        stone.face(0xb5ae9e,a.at(0,.18),b.at(0,.18),b.at(.294,.147),a.at(.294,.147))
        stone.face(0x7a7166,a.at(.294,.147),b.at(.294,.147),b.at(.294,-.02),a.at(.294,-.02))
        if(j===count)stone.face(0x8f877b,b.at(0,.041),b.at(0,.18),b.at(.294,.147),b.at(.294,-.02))
      }
      a=b
    }
  }
  if(level>0){
    ringLines(road,data,i)
    if(i===1)southSplits(road,data)
    hatching(road,i,y+.097,mouth.middle)
  }
}

function trafficCircle(road,stone,hardware,lights,y,level,data){
  const n=level>0?264:96
  const y0=y+.083
  for(let i=0;i<4;i++)approach(road,stone,i,y,level,data)
  for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n,m=(a+b)/2
    const distance=min(abs(sin(m)),abs(cos(m)))
    belt(road,0x595959,a,b,inner-.028,outer,y0)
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
  parterre(soil,stone,iron,lights,y,level,root,u)
  drawDisplays(root,y,level,u)
  drawCorners(data.southCorner,iron,soil,level)
  if(level>=1){
    const emitters=root.userData.emitters??=[]
    for(let i=0;i<40;i++){
      const [x,,z]=segment((i+.25)*tau/40,43.36,y)
      emitters.push({x,z,y,r:11.6,k:0,gain:.67})
    }
  }
  road.put(root,'Bell Tower roundabout',false,asphaltMaterial(bitumen(u,true),data,'terrain'))
  stone.put(root,'Island paving',false,asphaltMaterial(granite(u,true),data,'terrain'))
  soil.put(root,'Seasonal flower beds',true,blossoms(u))
  iron.put(root,'Edge lamps',level===2)
  lights.put(root,'Island footlights',false,luminous(u,3.15))
}
