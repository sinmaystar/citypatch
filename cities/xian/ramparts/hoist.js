import {paint} from './materials.js'
import {tablet} from './tablet.js'

const {PI,cos,sin,atan2}=Math
const base=paint(0xb4ad9e,5,.235),mortar=paint(0x706e69,1,.062)
const iron=paint(0x3b3e45,9,.16),honey=paint(0x977846,10,.61)
const grey=paint(0x494e62,9,.414)
// Both chains descend to the last timber at the south landing.
const reach=14.06,sag=.798
const axis=-63,capital=16.246

function suspension(north,y,bridgeY,half,dir){
 const anchor=north+.385+reach
 const start=y+11.92,end=bridgeY(anchor)+.823
 return t=>[axis+dir*(half+(3.761-half)*(1-t)),start+(end-start)*t-sag*sin(PI*t),north+.385+reach*t]
}

export function installHoist(data,place,north,bridgeY,half){
 const y=bridgeY(north)
 function prism(x,z,w,d,h,under=0){
  data.obstacle([x-w,z-d,x+w,z-d,x+w,z+d,x-w,z+d],y,h,under)
 }
 const chains=[]
 for(const dir of [-1,1]){
  const x=axis+dir*5,u=x-dir*.61
  prism(x,north,.592,.592,capital)
  const f=data.obstacle([u-.803,north+.64,u+.803,north+.64,u+.803,north+3.71,u-.803,north+3.71],y-.03,2.15)
  f.roofY=(_,v)=>y+2.12-.461*Math.abs(v-north-2.175)
  const link=suspension(north,y,bridgeY,half,dir)
  const [a,h,z]=link(1)
  data.obstacle([a-.178,z-.211,a+.178,z-.211,a+.178,z+.211,a-.178,z+.211],bridgeY(z),1.04)
  // The sagging chains clear most of the walk. Only the iron near
  // the last links should impede somebody crossing in mid-air.
  for(let i=0;i<14;i++){
   const [x,top,v]=link(i/14),[u,bottom,w]=link((i+1)/14)
   prism((x+u)*.5,(v+w)*.5,.153,(w-v)*.5+.023,top-y+.102,Math.max(0,bottom-y-.102))
  }
  chains.push({link,dir,rise:y+11.92-h})
 }
 prism(axis,north,8.79,.386,12.305,11.548)
 prism(axis,north,7.873,.386,9.28,8.526)
 prism(axis,north,5.084,.334,11.553,9.251)
 place([axis,y,north],{kind:'drawbridge',north,y,chains})
}

function capstan(k,foot,u){
 const lid=paint(0x565861,9,.26),edge=paint(0x2a2a30,9,.14)
 const x=u-Math.sign(u)*.61
 const q=(a,h,z)=>foot(x+a,h,2.175+z)
 k.box(base,...q(0,.536,0),1.572,1.211,3.07)
 k.box(mortar,...q(0,1.118,0),1.617,.125,3.059)
 k.box(iron,...q(0,1.292,0),1.49,.284,2.92)
 for(const sign of [-1,1]){
  const z=sign*1.535
  k.face(lid,q(-.803,1.411,z),q(.803,1.411,z),q(.803,2.12,0),q(-.803,2.12,0))
  const v=.782*sign
  k.face(edge,q(v,1.39,1.51),q(v,1.39,-1.51),q(v,2.103,0))
  k.rod(edge,q(v,1.41,z),q(v,2.12,0),.045,.045)
  k.rod(edge,q(-.806,1.41,z),q(.806,1.41,z),.05,.05)
  if(k.fine)for(const a of [-.507,.507]){
   k.rod(iron,q(a,1.451,z),q(a,1.638,.678*z),.047,.034)
   k.box(edge,...q(a,1.457,.975*z),.158,.054,.146)
  }
 }
 k.rod(iron,q(-.821,2.127,0),q(.821,2.127,0),.048,.048)
 if(k.fine)for(let i=0;i<5;i++)k.box(edge,...q(0,.31+.145*i,1.539),1.281,.079,.045)
}

function chain(k,p,u,{link:at,rise:fall,dir:side}){
 const n=k.fine?94:11
 for(let i=0;i<n;i++){
  if(!k.fine){k.rod(iron,at(i/n),at((i+1)/n),.069,.071,5);continue}
  const t=(i+.5)/n,s=i%2===0?-1:1
  const [x,y,z]=at(t)
  const slope=fall+sag*PI*cos(PI*t)
  const pitch=atan2(-slope,reach)
  const link=j=>{
   const a=j*PI/3
   return [[.142,.071,.019],[.142,.071,-.019],[.092,.027,0]].map(([r,w,v])=>{
    const b=.707*(w*sin(a)+s*v),d=.707*(s*w*sin(a)-v),c=r*cos(a)
    return [x+b,y+c*sin(pitch)+d*cos(pitch),z+c*cos(pitch)-d*sin(pitch)]
   })
  }
  let l=link(0)
  for(let j=1;j<=6;j++){
   const r=link(j)
   for(let m=0;m<3;m++)k.face(iron,l[m],r[m],r[(m+1)%3],l[(m+1)%3])
   l=r
  }
 }
 const [x,y,z]=at(1)
 const post=(r,h,d)=>[x+r,y+h,z+d]
 k.box(iron,...post(0,-.413,0),.273,.851,.321)
 k.box(iron,...post(0,-.779,0),.367,.125,.423)
 if(!k.near)return
 const sleeve=paint(0x555458,9,.24),rim=paint(0x25272b,9,.15)
 const axle=(r,h,z)=>p(u-side*(1.53-r),h,z)
 k.rod(iron,axle(.075,10.59,.342),axle(.558,10.59,.342),.165,.165,9)
 for(const a of [.146,.428]){
  k.rod(rim,axle(a,10.59,.342),axle(a+.098,10.59,.342),.324,.324,12)
  k.rod(sleeve,axle(a+.037,10.59,.342),axle(a+.065,10.59,.342),.341,.341,12)
 }
 const stay=s=>p(u-side*(1.613-s*1.57),10.77-3.829*s,.428+s*.121)
 k.rod(iron,stay(0),stay(1),.041,.041,6)
 k.rod(sleeve,stay(.647),stay(.779),.079,.083,8)
 k.rod(rim,stay(.627),stay(.649),.111,.095,7)
 k.rod(rim,stay(.779),stay(.8),.095,.111,7)
 k.rod(iron,p(u,6.86),stay(1),.16,.091,9)
 for(const t of [-1,1]){
  k.box(rim,...post(t*.166,-.158,-.075),.061,.58,.436)
  k.rod(sleeve,post(t*.151,-.019,-.075),post(t*.269,-.019,-.075),.087,.084,7)
 }
}

function cloudEnd(k,p,dir,beam,height,scale){
 const navy=paint(0x303545,8,.219)
 const point=(u,v,d)=>p(dir*(beam+u*scale),height+v*scale,d)
 const volume=(u,v,w,h,d)=>k.box(navy,...point(u,v,d),w*scale,h*scale,.584)
 volume(-.08,0,.32,.59,0)
 const lip=(t,d)=>point(.33+.61*cos(t),.34*sin(t)+.11*cos(t),d)
 for(let i=0;i<16;i++){
  const a=i*PI/8,b=(i+1)*PI/8
  k.face(navy,lip(a,-.27),lip(a,.27),lip(b,.27),lip(b,-.27))
  for(const face of [-.27,.27]){
   k.face(navy,point(.33,0,face),lip(a,face),lip(b,face))
  }
 }
 const curl=t=>point(.32+.53*(1.-t)*cos(-2.87+10.47*t),.29*(1.-t)*sin(-2.87+10.47*t),.312)
 for(let i=0;i<22;i++)k.rod(iron,curl(i/22),curl((i+1)/22),.068*scale,.061*scale,5)
}

function crown(k,p,u,dir){
 const ring=(h,r,s,d)=>k.rod(iron,p(u,h),p(u,h+d),r,s,k.fine?16:8)
 ring(12.236,.403,.516,.134)
 ring(12.37,.523,.424,.092)
 ring(12.46,.412,.407,1.213)
 ring(13.63,.448,.515,.128)
 ring(13.748,.524,.237,.122)
 // Flared, pierced collar with two interleaved bands of relief.
 if(k.near){
  for(const hand of [-1,1]){
   const strand=t=>p(u+.414*cos(6*PI*t*hand),12.476+1.131*t,.414*sin(6*PI*t*hand))
   const steps=k.fine?56:24
   for(let i=0;i<steps;i++)k.rod(grey,strand(i/steps),strand((i+1)/steps),.046,.055,4)
  }
  for(let i=0;i<12;i++){
   const angle=i*PI/6
   const pin=(r,h)=>p(u+r*cos(angle),h,r*sin(angle))
   k.rod(grey,pin(.373,13.627),pin(.496,13.796),.073,.042,6)
  }
 }
 const bird=(d,h,z)=>p(u+dir*d,13.824+h,z)
 k.rod(iron,bird(0,0,-.034),bird(0,.467,0),.173,.228,8)
 k.rod(iron,bird(0,.452,0),bird(-.034,.732,.127),.232,.084,8)
 k.rod(grey,bird(-.034,.721,.127),bird(-.046,.969,.157),.088,.053,7)
 k.rod(iron,bird(-.047,.913,.157),bird(-.045,1.096,.204),.099,.071,7)
 k.rod(grey,bird(-.045,1.074,.201),bird(-.09,1.235,.112),.047,.013,6)
 k.rod(grey,bird(-.044,1.018,.191),bird(-.113,.998,.389),.077,.009,6)
 for(const s of [-1,1]){
  k.rod(grey,bird(.119*s,.488,.06),bird(.213*s,.263,-.281),.136,.037,6)
  k.rod(iron,bird(.092*s,.245,-.112),bird(.152*s,.067,-.437),.092,.021,6)
 }
}

export function drawbridge(k,{north,y,chains}){
 const foot=(u,h,z=0)=>[axis+u,y+h,north+z]
 const p=(u,h,z=0)=>foot(u,h+1.19,z)
 const timber=paint(0x424966,8,.35)
 k.glow(foot(0,.13,1),-4.4,.271,.133,.037)
 for(const [h,w] of [[7.71,14],[10.72,15.8]]){
  k.box(timber,...p(0,h),w,.717,.63)
  k.box(iron,...p(0,h+.339),w+.26,.086,.739)
  k.box(iron,...p(0,h-.342),w+.15,.055,.695)
  if(k.near)for(const dir of [-1,1]){
   cloudEnd(k,p,dir,w/2,h,1)
   if(k.fine){
    for(const u of [1.48,3.636,5.617]){
     k.box(iron,...p(dir*u,h,.336),.07,.673,.072)
     for(const t of [-.194,.194])k.rod(grey,p(dir*u,h+t,.365),p(dir*u,h+t,.411),.047,.032,6)
    }
    for(const t of [-.174,.071])k.box(iron,...p(dir*w*.25,h+t,.317),w*.5,.019,.014)
    for(const u of [5.44,5.91,6.38]){
     k.box(grey,...p(dir*u,h-.458),.562,.211,.428)
     cloudEnd(k,p,dir,u-.168,h-.553,.42)
    }
   }
  }
 }
 k.box(grey,...p(0,9.24),10.2,2.78,.36)
 tablet(k,p)
 for(const cable of chains){
  const {dir}=cable,u=dir*5
  if(k.level<0){k.rod(grey,foot(u,-.3),foot(u,capital),.54,.41,4);continue}
  k.glow(foot(u,1.41,.711),1.93)
  k.rod(grey,foot(u,-.3),p(u,12.45),.454,.368,12)
  for(const h of [.61,7.68,10.75,12.21])k.rod(iron,p(u,h-.19),p(u,h+.13),.515,.53,12)
  k.rod(base,foot(u,-.25),foot(u,1.84),.653,.558,8)
  crown(k,p,u,dir)
  chain(k,p,u,cable)
  capstan(k,foot,u)
  if(k.fine){
   for(const h of [7.71,10.72]){
    k.box(grey,...p(u,h,.395),.638,.889,.323)
    k.rod(honey,p(u,h,.554),p(u,h,.63),.124,.033,8)
    for(const s of [-1,1]){
     k.rod(iron,p(u,h-1.309),p(u+s*1.127,h-.262),.152,.095)
     if(s===dir||h<8.){
      k.rod(grey,p(u+s*.762,h-.71),p(u+s*1.113,h-.71),.12,.094)
      cloudEnd(k,p,s,u*s+.49,h-.932,.561)
     }
    }
   }
   k.rod(mortar,foot(u,1.682),foot(u,1.745),.629,.618,8)
   k.rod(iron,foot(u,.13),foot(u,.261),.73,.714,8)
  }
 }
}
