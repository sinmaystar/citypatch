// Container stacks and ship-to-shore cranes. The fore boom pivots at the
// quayside girder. A parked crane presents a different skyline to one with
// its trolley over a hatch. Both fit the same wheel gauge.
import {ShipKit,cream,iron,rubber,brass,alloy,glass,slate,white,red,orange,steel,finish} from '../../../src/models/vehicles/marine/mesh.js'
import {yardTiers} from './marine-yards.js'
import {planking} from '../../../src/models/vehicles/marine/craft.js'
import {hash,tau} from '../streets/kit.js'
const {min,max,sin,cos,abs,PI,floor}=Math
const navy=0x1b3346,primer=0x8c3028,pearl=0xdedfd6,smoke=0x373f45,lemon=0xd7b34a,green=0x477462,oxide=0x794139,
      cable=0x323c40,teal=0x168554,forest=0x227047,leaf=0x369968
const colors=[0x923329,0x97412f,0x30608a,0x5f8c91,0x206357,0x957843,0xb8bab1,0x9c5936,0x3c6572]
function freight(k,x,y,z,w,h,d,id){
 k.mode=finish.container
 k.box(colors[id%colors.length],x,y+h*.5,z,w,h,d)
 k.mode=0
}
function winch(k,x,y,z,h){
 k.spin(white,x,y,z,[[0,.52],[h*.51,.392],[h,.242]],7)
 k.box(pearl,x,y+h,z,.751,.422,7.613)
 k.rod(cable,[x,y+h-.133,z+3.071],[x,y+h+.336,z+3.071],.121)
 k.rod(slate,[x,y+h+.1,z-.713],[x,y+h+4.1,z-.713],.093)
}
function bridgeHouse(k,z,ship){
 const high=k.high,H=ship?35.14:24.563,h=ship?10.83:9.1
 const look=h+H
 k.box(pearl,0,h+H*.423,z,19.84,H*.85,17.8)
 k.box(0xb2c1bc,0,h+H*.886,z-.41,22.11,H*.096,17.642)
 k.box(white,0,look-2.386,z-3.165,33.32,.883,13.061)
 k.box(white,0,look-2.951,z-.325,25.94,1.261,16.851)
 k.box(glass,0,look-1.066,z-3.504,32.879,1.941,12.433)
 k.box(pearl,0,look+.102,z-3.531,33.217,.467,12.883)
 k.box(white,0,look+.717,z+1.56,5.681,1.424,4.895)
 for(const s of [-1,1]){
   k.box(pearl,s*16.168,look-1.122,z-3.408,.421,2.136,12.718)
   k.rod(pearl,[s*9.217,look-9.171,z-4.115],[s*14.927,look-2.421,z-4.115],.396)
   k.rod(steel,[s*10.126,look+.162,z-4.562],[s*10.126,look+3.579,z-4.562],.185)
   k.box(white,s*10.126,look+3.571,z-4.562,1.31,1.307,1.241)
   if(high){
     for(let j=0;j<7;j++)k.box(pearl,s*16.451,look-1.071,z-9.373+j*1.977,.117,1.944,.152)
     for(let j=1;j<=floor((H-5.48)/3.034);j++){
       const y=look-3.701-j*3.034
       k.box(0x788985,s*10.247,y,z,1.64,.183,17.933)
       for(let r=0;r<6;r++)k.box(glass,s*9.956,y+1.424,z-7.41+r*2.763,.137,1.039,1.151)
       for(let r=0;r<4;r++)k.box(glass,s*(1.543+r*2.149),y+1.424,z-8.93,1.189,1.044,.133)
       for(const R of [-1,1])k.box(white,s*10.973,y+1.46,z+R*8.243,.187,3.06,.227)
       k.box(white,s*10.929,y+1.043,z,.085,.084,17.915)
     }
     k.box(orange,s*12.081,h+3.13,z+.242,2.56,2.438,8.841)
     k.box(0xbb411a,s*12.081,h+2.546,z+.248,2.679,.21,8.991)
     for(const t of [-1,1])k.rod(white,[s*10.041,h+1.122,z+t*3.412],[s*12.461,h+5.561,z+t*3.412],.137)
     k.box(white,s*13.085,look+.476,z-8.791,4.389,.127,.237)
   }
 }
 if(high)for(let j=-9;j<=9;j++)k.box(pearl,j*1.687,look-1.118,z-9.732,.162,1.983,.14)
 const pipe=ship?z+17.47:z+13.27
 k.box(white,0,h+H*.396,pipe-.7,8.433,H*.793,7.291)
 k.box(ship?0xb45632:navy,0,h+H*.92,pipe-.646,8.462,H*.273,7.512)
 k.box(smoke,0,look+1.416,pipe-.646,8.554,1.894,7.576)
 for(const j of [-2,0,2])k.rod(rubber,[j,look+1.77,pipe-1.21],[j,look+3.523,pipe-1.2],.558)
 for(const s of [-1,1]){
   k.rod(white,[s*1.629,look+.83,z-.34],[s*.301,look+9.99,z-.406],.18,.098)
   k.rod(white,[s*4.21,look+6.304,z-.341],[0,look+6.304,z-.341],.136)
   k.rod(alloy,[s*7.201,look+.393,z-7.041],[s*7.201,look+6.917,z-7.041],.044)
 }
 k.box(white,0,look+10.079,z-.382,6.694,.197,.19)
 k.rod(rubber,[0,look+9.528,z-.387],[0,look+13.779,z-.387],.057)
}
function containers(k){
 const high=k.high
 // ISO forty-foot footprint. Closed stacks use one solid core, thin
 // exposed side walls, and corrugated steel rendered in local coordinates.
 for(let j=0;j<14;j++){
   const z=-100.87+j*12.561
   const n=j===0?8:j===1?10:j===2?12:13,tier=j===0?3:j===1?4:j%4===2?5:j%3?6:7
   const height=tier*2.586,width=n*2.462,y=11.379
   k.box(slate,0,11.101,z,width+.435,.541,12.37)
   if(!high){
     for(let r=0;r<3;r++){
       const h=floor((r+1)*tier/3)-floor(r*tier/3)
       freight(k,0,y+floor(r*tier/3)*2.586,z,width,h*2.586-.016,12.199,(j*7+r*11+2)%9)
     }
     continue
   }
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*2.462
     const h=tier-(hash(i,j)>.83?1:0)
     const outer=i===0||i===n-1||j===0||j===13
     if(!outer&&h>2)freight(k,x,y,z,2.422,(h-2)*2.586-.02,12.191,(i+j)%9)
     for(let r=outer?0:h-2;r<h;r++){
       const mode=floor(hash(i+j*131,r)*9)
       freight(k,x,y+r*2.586,z,2.422,2.562,12.191,mode)
       if(i===0||i===n-1){
         const a=x+(i===0?-1.214:1.214)
         k.box(0xe1ddae,a,y+r*2.586+1.868,z-5.431,.041,.396,.516)
       }
     }
   }
   for(const s of [-1,1])for(const dz of [-6.168,6.168])k.box(slate,s*(width*.5+.123),13.853,z+dz,.193,5.64,.106)
 }
}
function manifold(k){
 const high=k.high
 for(const s of [-1,1]){
   for(const [index,x] of [1.3,2.8,5.106,11.412].entries()){
     if(!high&&index%2)continue
     const a=[s*x,9.743,-74],b=[s*x,9.743,53]
     k.rod(x>9?lemon:pearl,a,b,.298,.298,high?7:4)
     if(high)for(let i=0;i<15;i++){
       const z=-71+i*8.47
       k.rod(steel,[s*x,9.743,z],[s*x,9.743,z+.199],.383,.383,6)
     }
   }
   for(let i=0;i<9;i++){
     const z=-68.73+i*15.1
     k.box(0x385f4b,s*7.687,9.41,z,2.31,.896,2.291)
     if(!high)continue
     k.spin(cream,s*7.687,9.918,z,[[0,.578],[.386,.587],[.47,.055]],9)
     k.rod(steel,[s*2.8,9.751,z],[s*7.613,9.751,z],.166)
     k.rod(white,[s*13.246,9.073,z],[s*13.246,10.441,z],.092)
     k.box(slate,s*13.246,10.479,z,1.306,.18,.831)
   }
   for(const z of [-26.34,-21.69,-17.04,-12.39,-7.74]){
     k.rod(0xcdcdbd,[s*5.304,10.533,z],[s*15.924,10.533,z],.322)
     k.rod(cream,[s*15.94,10.533,z],[s*16.362,10.533,z],.409)
   }
 }
 k.box(slate,0,10.76,-9.98,1.682,.251,123.92)
 for(const t of [-37,24]){
   winch(k,0,10.87,t,7.14)
   k.rod(0xe5e3cc,[0,15.157,t],[0,20.283,t-12.301],.277)
   k.rod(slate,[0,21.67,t],[0,20.283,t-12.301],.066)
 }
}
export function cargo(high,oil=false){
 const k=new ShipKit(high),L=oil?96.5:123.5,B=oil?16:17.325,h=oil?9.147:10.898
 const stations=[[-1,.017,3.47],[-.978,.313,3.36],[-.946,.533,3.02],[-.872,.774,1.674],[-.782,.892,.4],[-.658,.996,.22],[-.54,1,.22],[.61,1,.22],[.814,.986,.294],[.913,.944,.472],[1,.744,.782]]
 const shape=stations.map(([a,b,c])=>[L*a,B*b,h+c])
 const colors=oil?[primer,oxide,green]:[primer,navy,slate]
 planking(k,shape,[[.776,-7.72,0],[.939,-1.47,0,0x532a26],[.98,1.418,0,colors[0],5],[.989,1.651,0,0xb15336,5],
    [1,-.484,1,colors[1],5],[1,-.18,1,colors[2]],[1,0,1,pearl]],h,oil?green:slate)
 bridgeHouse(k,oil?63.616:82.48,!oil)
 k.rod(0xe5e0ca,[0,h,-L*.918],[0,h+13.211,-L*.918],.299,.171)
 k.rod(steel,[-3.942,h+10.124,-L*.918],[3.942,h+10.124,-L*.918],.147)
 k.box(pearl,0,h+1.088,-L*.91,14.56,2.112,8.757)
 k.box(white,0,h+3.151,L*.901,21.492,5.31,7.401)
 for(const s of [-1,1]){
   k.box(rubber,s*5.433,h+3.272,-L*.911,2.094,1.411,2.042)
   if(!high)continue
   const y=h*.627
   k.tags(oil?9:7,s,B+.044,y,-24.51,32.513,2.387)
   const anchor=[s*B*.682,h-2.5,-L*.901]
   k.ring(iron,...anchor,.863,.231,0,'x',14)
   k.rod(rubber,anchor,[anchor[0],h-4.497,anchor[2]],.287)
   for(let i=1;i<shape.length;i++){
     const [z,b,r]=shape[i],[Z,w,Y]=shape[i-1]
     for(const v of [.442,1.031])k.rod(pearl,[s*b,r+v,z],[s*w,Y+v,Z],.043,.043,3)
     const count=Math.ceil((z-Z)/6.274)
     for(let j=0;j<count;j++){
       const t=j/count,x=s*(w+t*(b-w)),a=Z+(z-Z)*t,bh=Y+(r-Y)*t
       k.rod(pearl,[x,bh-.132,a],[x,bh+1.083,a],.063,.063,4)
     }
   }
   for(let i=0;i<5;i++)k.box(white,s*(B+.014),1.858+i*.281,38.645,.117,.103,.869)
 }
 if(oil)manifold(k);else containers(k)
 return k.geometry()
}
export function crane(high,raised=false){
 const k=new ShipKit(high),angle=raised?1.328:.014
 const boom=(s,d,h=0)=>[s*6.532,51.274+sin(angle)*d+cos(angle)*h,-cos(angle)*d+sin(angle)*h]
 const girder=(c,p,q,r)=>k.rod(c,p,q,r,r,4)
 const arm=(s,a,b,r,c=forest)=>girder(c,boom(s,...a),boom(s,...b),r)
 for(const s of [-1,1]){
   const x=s*6.532
   for(const z of [0,32.4]){
     // Wheels, sill beam and inclined legs carry the load into the rails.
     const a=[s*13.448,1.02,z],b=[x,50.332,z*.868]
     k.box(0x1c342f,s*13.448,1.344,z,11.64,2.491,2.226)
     k.box(teal,s*13.448,3.039,z,11.795,1.122,2.551)
     girder(teal,a,b,1.823)
     girder(forest,[a[0],10.16,z],[x,50.41,15.013],.661)
     if(high){
       k.box(0xeab835,s*13.448,1.084,z,11.833,.963,2.331)
       for(let i=0;i<4;i++)k.rod(rubber,[a[0]-4.452+i*2.976,1.21,z-1.384],[a[0]-4.452+i*2.976,1.21,z+1.384],.716,.716,8)
     }
   }
   girder(forest,[s*11.77,13.823,.39],[s*11.77,13.823,31.092],1.386)
   girder(leaf,[x,48.751,-1],[x,88.253,1.393],1.359)
   girder(teal,[x,87.51,1.402],[x,50.064,15.676],1.039)
   girder(cable,[x,87.494,1.333],[x,53.698,47.036],.228)
   girder(cable,[x,87.494,1.333],boom(s,33,3),.227)
   girder(cable,[x,87.494,1.333],boom(s,67,3),.201)
   k.box(teal,x,50.925,27.262,1.83,3.93,56.763)
   arm(s,[0,-.72],[72.65,-.72],1.184,leaf)
   arm(s,[.111,2.831],[72.65,2.831],.856)
   if(high){
     for(let i=0;i<15;i++){
       arm(s,[i*4.833,i%2?2.789:-.411],[(i+1)*4.833,i%2?-.411:2.789],.289)
       if(i%2===0)girder(leaf,boom(-1,i*4.833),boom(1,i*4.833),.392)
     }
     for(const q of [.19,3])girder(white,[x*1.161,51.99+q,0],[x*1.161,51.99+q,51.322],.027)
     for(const q of [13,26,39])k.box(0x1c403e,x*1.028,53.122,q,.713,.913,13.8)
     for(let t=0;t<8;t++){
       const z=1.248+t*6.277
       k.box(leaf,0,51.337,z,13.093,.7,.62)
     }
     for(let i=0;i<4;i++)k.box(0x217b55,s*7.575,16.3+i*8.759,29.181,2.817,.612,6.511)
   }
 }
 k.box(forest,0,87.453,1.287,14.853,1.771,2.696)
 k.box(0xb1cec9,0,54.792,41.456,12.191,8.725,17.869)
 k.box(leaf,0,59.42,41.382,12.361,.83,18.112)
 k.box(white,0,54.928,49.147,13.231,4.896,1.739)
 k.box(teal,0,51.032,42.631,15.82,2.222,18.799)
 const trolley=raised?24.399:-35
 k.mode=raised?0:11
 k.box(forest,0,49.077,trolley,13.49,1.314,4.277)
 k.box(white,5.413,46.244,trolley,2.604,3.331,3.729)
 k.box(glass,5.484,46.241,trolley,2.731,1.897,3.824)
 k.mode=raised?0:12
 const level=raised?35.8:36.9
 for(const s of [-1,1])for(const d of [-1,1])girder(cable,[s*4.349,49,trolley+d*1.931],[s*4.07,level,trolley+d*1.031],.087)
 k.mode=raised?0:13
 k.box(lemon,0,level,trolley,12.174,1.328,2.838)
 if(!raised)k.box(0x975449,0,level-1.978,trolley,12.196,2.551,2.451)
 k.mode=0
 if(high){
   k.tags(12,1,6.141,55.792,41.07,7.639,2.417)
   k.tags(12,-1,6.141,55.792,41.07,7.639,2.417)
   for(let j=0;j<5;j++){
     const y=16.112+j*6.687
     girder(white,[7.552,y,26.55],[7.552,y+6.687,32.15],.137)
     girder(white,[7.552,y+6.687,32.15],[7.552,y+6.687,26.55],.214)
   }
 }
 // Wheel tracks follow the quay. The apron has a dark intertidal strip
 // and projecting rubber fenders at each of the vessel contact points.
 k.box(0x868781,0,-1.199,11,85,2.468,48.2)
 k.box(0x454d49,0,-1.55,-13.153,85,.716,.194)
 k.box(0x988d77,0,-.124,-13.156,85,.336,.287)
 for(const z of [0,32.4]){
   k.box(0x555959,0,.05,z,85,.079,.384)
   k.box(0x74797a,0,.087,z,85,.048,.133)
 }
 for(const s of [-1,1]){
   k.box(0x383f44,s*25.8,-.97,-13.282,1.227,1.944,.614)
   k.box(0x3b4240,s*26.1,.37,-11.438,.69,.853,1.011)
   k.box(lemon,s*26.1,.78,-11.438,.98,.186,1.29)
 }
 if(high){
   for(let x=-39;x<42;x+=4)k.box(0xd5ccaf,x,.047,18.3,2.568,.013,.128)
   for(const z of [-8.474,11.674,25])k.box(0xc5ad63,0,.047,z,85,.013,.174)
 }
 return k.geometry()
}
// A yard block is built from fifteen stacks. Its collision contour is
// registered from the same deterministic height field in wharves().
export function yard(high,variant){
 const k=new ShipKit(high)
 for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
   const x=i*12.528,z=j*12.483
   const h=yardTiers(variant,i,j)*2.586
   if(high){
     for(let t=0;t<4;t++)freight(k,x+(t-1.5)*2.947,-.042,z,2.898,h,12.167,floor(hash(i+variant*15,j+t*97)*9))
   }else freight(k,x,-.042,z,11.766,h,12.167,floor(hash(i+variant*15,j)*9))
 }
 if(high)for(const s of [-1,1]){
   k.box(0xd4baa2,s*18.934,.047,0,.12,.017,62.164)
   k.box(0xc4a444,0,.047,s*31.716,38.019,.017,.236)
 }
 return k.geometry()
}
