import * as T from 'three'
import {unpack,layers,bristles,geometry} from '../../src/models/animals/mesh.js'
import {deer,boar} from './bodies.js'
const {sin,cos,PI:pi,abs}=Math
const tau=pi*2
const {smoothstep}=T.MathUtils
const v=(...a)=>new T.Vector3(...a)
const cache=[]

function head({oval,sweep,surface},pig,stag){
 const B=2
 // A dark, moist muzzle sits above a lighter lower jaw. The membrane
 // inside each ear curves independently around its raised outer rim.
 if(pig){
   oval(0x443835,B,2,0,.446,-.982,.082,.057,.048,-.212,0,0,18)
   oval(0x574844,B,2,0,.447,-1.018,.074,.05,.015,-.223,0,0,19)
 }else{
   oval(0x241e1d,B,2,0,1.572,-1.434,.074,.045,.043,-.28,0,0,19)
   oval(0x2a221d,B,2,0,1.596,-1.431,.051,.021,.038,-.378)
 }
 for(const s of [-1,1]){
    const eye=pig?[.144,.61,-.714,.014,.011,.018]:[.103,1.758,-1.193,.018,.015,.024]
    const [x,y,z,w,h,d]=eye
    oval(0x382b21,B,7,s*(x-.003),y,z,w*1.12,h*1.42,d*1.37,-.141,0,s*.27,13)
    oval(0x171718,B,3,s*(x+.003),y,z,w,h,d,-.072,0,s*.308,15)
    oval(0x6b4826,B,3,s*(x+w*.84),y-.001,z-.009,w*.336,h*.78,d*.584,.19,0,s*.324,11)
    oval(0x151412,B,3,s*(x+w*1.055),y+.0002,z-.008,w*.216,h*.504,d*.513,.19,0,s*.327,10)
    oval(0xcac8ba,B,4,s*(x+w*1.19),y+.0046,z-.013,.0026,.0021,.0021,0,0,0,7)
    const lid=(t,upper)=>{
       const a=(t-.5)*pi,span=cos(a)
       return [s*(x+.001+w*.86*span),y+span*h*(upper?.836:-.764)-sin(a)*h*.096,z+sin(a)*d*1.247,.0021+.0016*span]
    }
    for(const upper of [true,false])sweep(upper?0x33251b:0x5e412a,B,7,Array.from({length:10},(_,j)=>lid(j/9,upper)),6)
    if(pig){
       oval(0x201d1c,B,2,s*.038,.447,-1.032,.0137,.019,.005,-.22,s*.114,0,10)
       sweep(0xb5a27b,B,2,[[s*.105,.425,-.808,.021],[s*.128,.422,-.833,.019],[s*.137,.438,-.856,.013],
          [s*.141,.464,-.853,.009],[s*.144,.492,-.837,.005],[s*.144,.507,-.82,.001]],9)
       sweep(0x261e1b,B,1,[[s*.058,.412,-.967,.003],[s*.077,.412,-.927,.004],[s*.095,.415,-.859,.004],[s*.107,.421,-.831,.002]],6)
    }else{
       oval(0x100f10,B,3,s*.0375,1.577,-1.468,.0165,.006,.004,.12,-s*.39,-s*.067)
       sweep(0x37291f,B,1,[[s*.042,1.531,-1.438,.0015],[s*.069,1.538,-1.397,.0024],
         [s*.067,1.544,-1.349,.002],[s*.064,1.556,-1.296,.0007]],6)
       sweep(0x4c3726,B,1,[[s*.103,1.764,-1.157,.003],[s*.112,1.773,-1.182,.003],
         [s*.108,1.773,-1.202,.003],[s*.086,1.767,-1.229,.002]],7)
    }
    const ear=s<0?4:5
    const base=pig?v(.142*s,.748,-.522):v(.08*s,1.796,-1.004)
    const length=pig?.114:.194,lift=pig?.162:.133,reach=pig?.054:.112
    const point=(u,t,inside=true)=>{
       const b=(2*t-1),fan=sin(pi*u)**.632
       const el=(pig?.084:.089)*fan*b
       const x=s*(base.x*s+u*length-el*(pig?.781:.519))
       const y=base.y+lift*u+(pig?.56:.834)*el+.016*sin(pi*u)
       const cup=.046*(1-b*b)*fan
       const z=base.z+u*reach+cup+(inside?0:.018*fan)
       const color=inside?(abs(b)>.72?0x795038:pig?0x573729:0x9c765b):0x59402d
       return [v(x,y,z),.71+.25*sin(pi*t)+.119*u,color]
    }
    for(const inside of [true,false])
       surface(0x735340,ear,0,12,14,(u,t)=>point(u,t,inside),false,(s>0)===inside)
    for(const b of [0,1])sweep(0x59412f,ear,1,Array.from({length:14},(_,j)=>[...point(j/13,b)[0].toArray(),.001+.009*sin(j/13*pi)]),7)
    for(let j=0;j<6;j++){
       const a=.19+j*.087
       const p=point(a,.13)[0],q=point(a+.079,.252)[0];q.z-=.02
       sweep(0x977352,ear,0,[[...p.toArray(),.0019],[...q.toArray(),.0003]],4)
    }

    if(!stag)continue
    // Broad three-tined antlers. Each beam widens at the burr and fork,
    // tapering into a polished tip. The two sides are subtly asymmetric.
    const beam=path=>path.map(([x,y,z,r,shade=1])=>[s*x,y+(s===1?0:.021*smoothstep(y,2.17,2.61)),z,r,r*.91,shade])
    const stock=0x8c7451
    sweep(stock,2,5,beam([
      [.073,1.833,-1.097,.039,.63],[.084,1.894,-1.077,.038,.72],[.089,1.924,-1.063,.048,.85],
      [.091,1.948,-1.057,.043],[.106,1.997,-1.034,.041],[.123,2.039,-1.013,.036],
      [.146,2.092,-.966,.032],[.175,2.159,-.895,.033],[.204,2.222,-.839,.032,.96],
      [.238,2.305,-.791,.027],[.268,2.388,-.753,.024],[.298,2.467,-.734,.021],
      [.315,2.543,-.747,.018,1.13],[.308,2.603,-.777,.01,1.43],[.297,2.641,-.812,.0017,1.72]]),13,.104)
    sweep(stock,2,5,beam([[.106,1.993,-1.026,.031,.8],[.122,2.024,-1.072,.028],
       [.144,2.062,-1.121,.023],[.159,2.135,-1.175,.017,1.2],[.153,2.182,-1.202,.011,1.48],[.142,2.211,-1.204,.001,1.64]]),10,.078)
    sweep(stock,2,5,beam([[.21,2.247,-.821,.028],[.225,2.31,-.84,.023],
       [.224,2.384,-.863,.019],[.211,2.451,-.892,.014,1.29],[.19,2.497,-.929,.007,1.56],[.177,2.524,-.948,.001,1.8]]),10,.086)
    for(let j=0;j<11;j++){
       const a=j*tau/11
       oval(0x765b3b,2,5,s*(.09+.038*cos(a)),1.929+.003*cos(4*a),-1.063+.037*sin(a),.012,.009,.012,0,0,0,7)
    }
 }
}

function extremities({sweep,oval},rig,pig){
 for(let i=0;i<4;i++){
    const b=9+i*4,s=i%2?1:-1,[x,y,z]=rig.legs[i>>1][3]
    const tune=pig?.867:1
    for(const toe of [-1,1]){
       const u=x*s+.0195*tune*toe
       sweep(0x312a23,b,1,[
        [u,y+.008,z,.012,.017,.59],[u,y*.74,z-.004,.019,.034,.91],
        [u,y*.31,z-.019,.019,.053,1.17],[u+.002*toe,.006,z-.029,.019,.061,1],
        [u+.002*toe,.002,z-.028,.015,.058,.593],[u,.002,z-.009,.001,.004,.381]
       ],10,.044)
       if(pig)oval(0x382d25,b,1,u,y*.648,z+.035,.014,.024,.013,-.216,0,0,8)
    }
 }
 if(pig){
    sweep(0x413328,3,0,[[0,.683,.582,.023],[0,.683,.639,.021],[.008,.634,.691,.016],
      [.002,.553,.694,.01],[-.002,.458,.688,.011],[-.023,.382,.682,.016],[-.03,.333,.667,.001]],8,.14)
 }else{
    sweep(0x37291e,3,0,[[0,1.196,.696,.051,.041],[0,1.16,.759,.079,.061],
      [0,1.054,.823,.082,.059],[0,.946,.819,.064,.038],[.014,.891,.813,.026,.031],[.022,.864,.808,.001,.002]],13,.133)
 }
}

export function bodyMesh(species){
 if(cache[species])return cache[species]
 const pig=species===2,{rig,data}=pig?boar:deer
 const store=unpack(data),sculpt=layers(store)
 bristles(store,sculpt,pig,species===0)
 head(sculpt,pig,species===0)
 extremities(sculpt,rig,pig)
 return cache[species]={rig,geometry:geometry(store)}
}
