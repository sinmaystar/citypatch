
// Kusu • Da Bo Gong, the lagoon pavilion and sheltered landing.
// Axes use the same projected metre grid as the OSM approaches. The
// overlapping bridge loops in the source are used as a single walkable
// platform, with individual structural piers and a continuous walking top.
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {CityKit,tau,hash} from './kit.js'
const {abs,sin,cos,max,min,atan2,hypot,ceil,round,PI}=Math
const bone=0xe1dece,ash=0x9e9e92,grey=0x676d67,red=0xb0201e,wine=0x741816
const amber=0xd99737,saffron=0xffc057,teak=0x82513a,tile=0xb96443,shadow=0x4e3329
const green=0x166145,ridge=0x368261,yellow=0xf9c533,black=0x262e29
const well=[-2467.125,5680.375]
const pi=.41664
const temple=[-2460.195,5712.704]
const entry=[-2476.64,5718.339]
const porch=[-2558.63,5665.765]
const dock=[-2585.5,5691.55]
const arches=[
 // start x,z,deck y, end x,z,deck y, width, roof
 [-2531.4,5657.56,3.541,-2517,5660.5,2.263,3.481],
 [-2517,5660.5,2.263,-2473.195,5678.4,2.263,3.191],
 [-2461.747,5682.84,2.263,-2449.616,5687.596,2.263,3.191],
 [-2449.616,5687.596,2.263,-2428.125,5699.875,2.263,3.191],
 [-2428.125,5699.875,2.263,-2419.42,5702.75,3.686,3.475],
 [-2469.196,5685.801,2.263,-2476.25,5704.625,2.981,3.231],
 [-2476.25,5704.625,2.981,-2479.16,5712.397,3.547,3.231],
 [-2588.673,5687.57,1.818,-2570,5671.327,1.937,4.852,1],
 [-2570,5671.327,1.937,-2555.2,5662.47,4.206,5.393,2],
 [-2645.398,5611.438,1.901,-2627.667,5593.187,2.915,4.18,1],
]
const here=(x,z)=>x> -2695&&x< -2210&&z>5470&&z<5810
const fit=(a,b,x)=>min(1,max(0,(x-a)/(b-a)))
function span(x,z,y,X,Z,Y,w,passage){
 const d=hypot(X-x,Z-z),fx=(X-x)/d,fz=(Z-z)/d
 const p=(u,v,h=0)=>[x-fz*u+fx*v,y+(Y-y)*fit(0,d,v)+h,z+fx*u+fz*v]
 return {x,z,y,fx,fz,d,w:w*.5,p,passage,yaw:atan2(fx,-fz)}
}
const walks=arches.map(a=>span(...a))
function floorArea(k,x,z){
 if(k==='well')return (x-well[0])**2+(z-well[1])**2<8.31**2?2.274:undefined
 const X=k==='temple'?temple:entry,dx=x-X[0],dz=z-X[1]
 const u=abs(dx*cos(pi)+dz*sin(pi)),v=abs(dx*sin(pi)-dz*cos(pi))
 if(k==='temple'?u<13.83&&v<8.861:u<11.152&&v<5.923)return k==='temple'?3.542:3.547
}
function top(sg,x,z){
 if(!here(x,z))return
 let y
 if(abs(x+2466)<39&&z>5669&&z<5738)y=floorArea('well',x,z)??floorArea('temple',x,z)??floorArea('porch',x,z)
 if(y==null)for(const a of walks){
   const dx=x-a.x,dz=z-a.z
   const u=abs(dx*a.fz-dz*a.fx),v=dx*a.fx+dz*a.fz
   if(u>a.w+.093||v<-.232||v>a.d+.238)continue
   y=a.p(0,v)[1];break
 }
 if(y!=null)return max(y,sg.land(x,z)+.017)
}
function pointObstacle(sg,x,z,y,r,h){
 const p=[]
 for(let i=0;i<8;i++)p.push(x+r*cos(tau*i/8),z+r*sin(tau*i/8))
 sg.obstacle(p,y,h)
}
function curb(sg,p,q,r,H){
 const a=q[0]-p[0],b=q[2]-p[2],d=hypot(a,b)
 const dx=-b*r/d,dz=a*r/d
 sg.obstacle([p[0]-dx,p[2]-dz,p[0]+dx,p[2]+dz,q[0]+dx,q[2]+dz,q[0]-dx,q[2]-dz],min(p[1],q[1])-.132,H+.132+abs(p[1]-q[1]))
}
export function attachKusu(sg){
 if(sg.kusu||!sg.blocks||!sg.obstacle)return
 const records=[],skip=new Set()
 for(let j=21;j<=22;j++)for(let i=-11;i<=-9;i++){
   const t=sg.tile(i*256+1,j*256+1)
   for(const f of t.buildings){
     if(!here(f.x,f.z)||f.flags&1||f.portIcon)continue
     if(f.type===5&&abs(f.x+2612)>3)continue
     f.flags|=1;skip.add(f);records.push(f)
   }
   for(const f of t.ways){
     if(!here(f.x,f.z)||!(f.flags&1)||f.type!==20)continue
     f.flags|=2;skip.add(f)
   }
 }
 if(!skip.size)return
 // Local removal only. Preserve unrelated ways and compact obstacle bins.
 for(let j=84;j<=91;j++)for(let i=-43;i<=-34;i++){
   const key=i+j*4096
   for(const bins of [sg.walls,sg.bridges]){
     const arr=bins.get(key)
     if(arr&&arr.some(f=>skip.has(f)))bins.set(key,arr.filter(f=>!skip.has(f)))
   }
 }
 sg.kusu={records,top:(x,z)=>top(sg,x,z)}
 sg.kusu.clear=(x,z)=>{
   if(!here(x,z))return false
   if(top(sg,x,z)!=null)return true
   for(const a of walks){
     const u=(x-a.x)*a.fx+(z-a.z)*a.fz,v=(x-a.x)*a.fz-(z-a.z)*a.fx
     if(u> -1.72&&u<a.d+1.81&&abs(v)<a.w+1.623)return true
   }
   if(z>5652&&z<5673&&x> -2571&&x< -2526)return true
   for(const f of records)if(x>f.left-1.219&&x<f.right+1.219&&z>f.top-1.219&&z<f.bottom+1.219)return true
   return false
 }
 for(const sign of [-1,1]){
   const a=walks[0]
   curb(sg,a.p(sign*1.463,3.233),a.p(sign*3.591,3.233),.201,3.898)
 }
 for(const a of walks)for(const s of [-1,1]){
   if(a.passage===2)continue
   const start=a.passage===1?2.192:1.47,end=a.d-1.531
   curb(sg,a.p((a.w-.081)*s,start),a.p((a.w-.081)*s,end),.063,1.051)
 }
 pointObstacle(sg,...well,2.274,1.938,1.748)
 for(const [x,z] of [temple,entry]){
   const {p}=frame(null,x,3.54,z,pi)
   const half=x===temple[0]?9.742:7.55,d=x===temple[0]?5.166:2.942
   for(const sign of [-1,1])curb(sg,p(sign*half,0,-d),p(sign*half,0,d),.122,4.916)
   curb(sg,p(-half,0,-d),p(half,0,-d),.116,4.916)
   for(const sign of [-1,1])curb(sg,p(sign*1.659,0,d),p(sign*half,0,d),.121,4.021)
   curb(sg,p(-2.414,0,-d+1.87),p(2.414,0,-d+1.87),.534,1.662)
 }
 for(const f of records)if(f.z<5650||f.x> -2416){
   if(f.type===5)continue
   const yaw=atan2(f.pts[3]-f.pts[1],f.pts[2]-f.pts[0])
   const {p}=frame(null,f.x,sg.land(f.x,f.z),f.z,yaw)
   const scale=f.name.includes('Hawker')?10.8:1.813
   for(const u of [-scale,scale])for(const v of [-scale*.788,scale*.788]){
     const [x,y,z]=p(u,0,v)
     pointObstacle(sg,x,z,y-.527,.141,4.191)
   }
 }
}
function frame(k,x,y,z,yaw){
 const c=cos(yaw),s=sin(yaw)
 const p=(u,h,v)=>[x+c*u+s*v,y+h,z+s*u-c*v]
 const box=(C,u,h,v,w,a,d)=>k.box(C,...p(u,h,v),w,a,d,yaw)
 const rod=(C,A,B,r,R=r,n=6)=>k.rod(C,p(...A),p(...B),r,R,n)
 const face=(C,A,B,D,E,t)=>k.face(C,p(...A),p(...B),p(...D),E?p(...E):undefined,t)
 return {k,p,box,rod,face}
}
function panel(F,labels,text,style,u,h,v,w,d){
 const {p,box}=F
 box(0x31190d,u,h,v,w+.096,d+.096,.098)
 for(const side of [-1,1]){
   const a=u+side*w*.5,b=u-side*w*.5,V=v+.051*side
   labels.label(text,style,p(a,h-d*.5,V),p(b,h-d*.5,V),p(b,h+d*.5,V),p(a,h+d*.5,V))
 }
}


// Swept hips built as ruled surfaces with a concave eaves section. Tile
// courses follow the fan of the hip. Projecting rib ends catch direct light.
function roof(F,H,w,d,lift,level,glazed=false){
 const {box,rod,face}=F
 const near=level===2
 const W=w*.5,D=d*.5,L=max(.021,W-D*(glazed?.711:.78))
 const enamel=glazed?green:tile,cap=glazed?ridge:0xd48254,beam=glazed?wine:shadow
 const rise=(x,u,t)=>lift*(1-t)*(1-(glazed?.453:.122)*t)+(glazed?(.172+.487*t)*x**6:.024*x**4)*min(1,d/4)+u
 const tris=level?4:2
 for(let j=0;j<4;j++){
   const side=j<2?1:-1,edge=j%2===1,span=edge?d:w
   const n=near?ceil(span/.354):level?max(4,ceil(span/1.3)):4
   const point=(a,t,r=0)=>edge?[side*(L+(W-L)*t),H+rise(abs(a),r,t),D*a*t]:
      [(L+(W-L)*t)*a,H+rise(abs(a),r,t),D*t*side]
   for(let i=0;i<n;i++){
     const a=-1+2*i/n,b=a+2/n
     const tint=.813+.233*hash(i,j,901)
     for(let h=1;h<=tris;h++){
       const t=(h-1)/tris,v=h/tris
       face(enamel,point(a,t),point(b,t),point(b,v),point(a,v),tint)
       if(near&&!edge){
         const A=point(a,t,.024),B=point(a,v,.024)
         rod(cap,A,B,.032,.049,4)
       }
     }
     face(beam,point(a,1,-.231),point(b,1,-.231),point(b,1),point(a,1))
     if(level)rod(cap,point(a,1,-.028),point(b,1,-.028),.045)
     if(glazed&&level)rod(amber,point(a,1,-.18),point(b,1,-.18),.026)
   }
   if(!edge)for(const s of [-1,1]){
     for(let h=1;h<=tris;h++)rod(cap,point(s,(h-1)/tris,.053),point(s,h/tris,.053),.119,.103)
     if(glazed){
       const A=point(s,1,.086),B=[A[0]+s*.426,A[1]+.21,A[2]+side*.404]
       rod(ridge,A,B,.123,.081)
       rod(amber,B,[B[0]+s*.164,B[1]+.45,B[2]+side*.206],.084,.018)
     }
   }
 }
 rod(cap,[-L,H+lift+.113,0],[L,H+lift+.113,0],.143,.143,8)
 for(const sign of [-1,1]){
   box(beam,0,H-.262,sign*(D-.514),w-1.027,.251,.214)
   box(beam,sign*(W-.514),H-.262,0,.214,.251,d-1.027)
   if(glazed){
     let a=[0,H+lift+.211,0]
     for(let i=1;i<=12;i++){
       const t=i/12,b=[sign*(L+.991)*t,H+lift+.204+.871*t**5,0]
       rod(i===12?amber:cap,a,b,.111,i===12?.028:.12);a=b
     }
   }
 }
 if(!level)return
 const n=ceil((w-1.1)/2.36)
 for(let j=0;j<=n;j++){
    const x=(w-1.082)*(j/n-.5)
    box(teak,x,H-.216,0,.153,.151,d-.62)
    for(const s of [-1,1])rod(beam,[x,H-.241,s*(D-.591)],[x,min(H+lift*.49-.267,H+lift*.515*fit(W,L,abs(x))-.26),0],.083,.069,4)
 }
}
function lantern(F,x,y,z,small=false){
 const {rod}=F,R=small?.159:.277
 rod(black,[x,y+.96,z],[x,y-.63,z],.017)
 const col=[0x71211b,0xb51f16,0xdd311f,0xc52011,0x8b140f,0xd98616]
 for(let j=0;j<6;j++){
   const A=(j/6-.5)*PI,B=A+PI/6
   rod(col[j],[x,y+sin(A)*R*1.22,z],[x,y+sin(B)*R*1.22,z],R*cos(A),R*cos(B),10)
 }
 for(const s of [-1,1])rod(amber,[x,y+R*1.105*s,z],[x,y+R*1.249*s,z],R*.49,R*.42,8)
 rod(yellow,[x,y-R*1.29,z],[x,y-R*2.297,z],.029,.045)
}
function rails(k,a,level){
 const {p,d,w,passage}=a,near=level===2
 const n=max(1,ceil(d/(near?2.37:4.19)))
 const metal=passage?0x8d9b97:bone
 for(const s of [-1,1]){
   const u=s*(w-.084)
   const v=p(s*w,-.173),q=p(s*w,d+.173)
   k.face(ash,v,q,p(s*w,d+.173,-.448),p(s*w,-.173,-.448))
   k.face(0x6b6861,p(s*w,-.172,-.457),p(s*w,d+.172,-.457),p(0,d+.172,-.457),p(0,-.172,-.457))
   if(passage===2)continue
   if(level)for(const t of [.675,d-.648]){
     k.rod(metal,p(u,t,-.061),p(u,t,1.083),.084,.084,6)
     k.rod(metal,p(u,t,1.035),p(u,t,1.159),.112,.061,6)
   }
   for(let j=0;j<=n;j++){
     const t=d*j/n
     if(j%2===0){
       k.rod(0x918c7c,p(u*.831,t,-6.84),p(u*.831,t,-.269),.218,.237,level?7:4)
       k.rod(grey,p(u*.831,t,-.344),p(0,t,-.34),.196,.196,4)
     }
     if(!level||j===0||j===n)continue
     k.rod(metal,p(u,t,.038),p(u,t,1.041),.063,.062)
     if(near&&!passage)k.rod(ash,p(u,t,.043),p(u,t,.257),.123,.091,4)
   }
   for(const y of near?[.216,.491,.765,1.071]:[1.071]){
      const R=y>1?.077:.034
      k.rod(y>1&&passage?0x724b33:metal,p(u,.675,y),p(u,d-.648,y),R,R,level?5:3)
   }
   if(near&&!passage)for(let j=1;j<n;j++){
     const t=d*j/n
     k.rod(ash,p(u,t,.084),p(u,t,1.063),.122,.122,4)
   }
 }
 const paved=passage?0xad9d89:0xbcb7ab
 const count=near?ceil(d/(passage?.322:.74)):1
 for(let j=0;j<count;j++){
   const a=j*d/count,b=(j+1)*d/count
   k.face(paved,p(-w,a-.0019),p(w,a-.0019),p(w,b),p(-w,b),.926+.091*hash(w,a))
   if(near)k.face(0x736c62,p(-w,a,.005),p(w,a,.005),p(w,a+.014,.005),p(-w,a+.014,.005))
 }
 if(passage!==1)return
 const cols=ceil(d/4.33)
 const F=frame(k,a.x+a.fx*d*.5,max(a.y,p(0,d)[1])+3.072,a.z+a.fz*d*.5,a.yaw-PI*.5)
 roof(F,.411,d+.481,w*2+.571,1.267,level)
 for(let j=0;j<=cols;j++){
   const t=j*d/cols,v=p(0,t)[1]
   for(const s of [-1,1]){
     const u=s*(w-.218)
     const h=max(a.y,p(0,d)[1])-v+3.359
     k.rod(shadow,p(u,t,-.191),p(u,t,h),.127,.127,4)
     k.rod(ash,p(u,t,-.171),p(u,t,.352),.168,.149,4)
     if(level)k.rod(teak,p(u,t,h-.87),p(u-s*.884,t,h-.104),.087,.088,4)
   }
 }
}
function rotunda(k,level,labels){
 const Y=2.274,side=8.526
 const F=frame(k,well[0],Y,well[1],.3865)
 const {box,face,rod,p}=F
 const radial=(j,r,h)=>[r*cos(j*PI/4),h,r*sin(j*PI/4)]
 for(let i=0;i<8;i++){
   const A=(r,h)=>radial(i+.5,r,h),B=(r,h)=>radial(i+1.5,r,h)
   face(0xb5b3a4,[0,0,0],A(side,0),B(side,0))
   face(ash,A(side,-.473),B(side,-.473),B(side,.014),A(side,.014))
   for(const [r,h] of [[6.347,-6.86],[7.948,-6.45]]){
     rod(0x818575,A(r,h),A(r,-.213),.261,.26,level?8:4)
     if(r>7)continue
     rod(bone,A(r,-.181),A(r,.329),.291,.263,8)
     rod(red,A(r,.329),A(r,3.762),.172,.163,10)
     rod(wine,A(r,3.481),B(r,3.481),.186,.186,4)
     if(level)for(const H of [.297,.512,3.151,3.342])rod(amber,A(r,H),A(r,H+.054),.178,.181,9)
   }
   if(level)for(const t of [0,.2,.4,.6,.8]){
     const ax=A(side-.241,0),bx=B(side-.241,0)
     if((i===1||i===3||i===7)&&(t===.4||t===.6))continue
     const q=(v,h)=>[ax[0]+(bx[0]-ax[0])*v,h,ax[2]+(bx[2]-ax[2])*v]
     rod(bone,q(t,0),q(t,1.038),.066)
     if((i===1||i===3||i===7)&&(t===.2))continue
     for(const h of [.226,.601,1.044])rod(bone,q(t,h),q(t+.2,h),h>1?.062:.037)
   }
   for(let layer=0;layer<2;layer++){
    const r=layer?4.732:7.718,lo=layer?5.137:3.823,lift=layer?2.15:1.361
    const pt=(u,t,y=0)=>{
      const R=r*(1-t)+t*(layer?.096:3.931)
      const a=A(R,0),b=B(R,0)
      const h=lo+lift*t*(.517+.483*t)+y+.456*(1-t)*(2*u-1)**4
      return [a[0]+(b[0]-a[0])*u,h,a[2]+(b[2]-a[2])*u]
    }
    const n=level===2?17:5
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      for(let v=0;v<3;v++){
        face(green,pt(a,v/3),pt(b,v/3),pt(b,(v+1)/3),pt(a,(v+1)/3),.816+.294*hash(i,j))
        if(level===2)rod(ridge,pt(a,v/3,.024),pt(a,(v+1)/3,.024),.047,.034,4)
      }
      face(wine,pt(a,0),pt(b,0),pt(b,0,-.19),pt(a,0,-.19))
      if(level)rod(amber,pt(a,0,-.036),pt(b,0,-.036),.029)
    }
    for(let v=0;v<3;v++)rod(ridge,pt(0,v/3,.065),pt(0,(v+1)/3,.065),.098)
    const A0=pt(0,0,.061),B0=radial(i+.5,r+.351,A0[1]+.238)
    rod(ridge,A0,B0,.127,.067);rod(amber,B0,radial(i+.5,r+.489,A0[1]+.551),.067,.013)
   }
   if(level===2)lantern(F,...A(5.996,2.976))
 }
 rod(ridge,[0,7.048,0],[0,7.554,0],.406,.154,12)
 rod(amber,[0,7.547,0],[0,8.131,0],.184,.031,12)
 // The pink lotus is the basin, with two offset ranks of raised petals.
 rod(grey,[0,-.15,0],[0,.398,0],2.063,1.874,24)
 rod(0xc59078,[0,.382,0],[0,.538,0],1.914,1.941,24)
 rod(0xaba179,[0,.529,0],[0,.963,0],1.151,1.334,24)
 for(let i=0;i<26;i++){
   const j=i%13,a=(j+(i>12?.5:0))*tau/13,L=i>12?1.552:1.875
   const leaf=(u,t)=>{
     const b=a+u*.245*(1-t*t),r=L*(.64+.415*t-.126*u*u)
     return [r*cos(b),.52+t*(i>12?1.431:.986)-.11*abs(u),r*sin(b)]
   }
   for(const s of [-1,1])for(let t=0;t<4;t++)face(i>12?0xf4bbc5:0xcc697d,leaf(0,t/4),leaf(s,t/4),leaf(s,(t+1)/4),leaf(0,(t+1)/4),.743+t*.151)
 }
 if(level)panel(F,labels,'WISHING WELL',3,0,3.123,5.912,2.462,.398)
}


function hall(k,level,labels,front){
 const [x,z]=front?entry:temple
 const F=frame(k,x,front?3.547:3.542,z,pi)
 const {p,box,face,rod}=F
 const W=front?11.151:13.831,D=front?5.921:8.86
 const w=front?7.55:9.742,d=front?2.942:5.166,H=front?3.71:4.831
 box(ash,0,-.316,0,2*W,.588,2*D)
 box(0xcfbba7,0,-.031,0,2*W,.063,2*D)
 box(0x998e7a,0,-1.866,0,2*W-3.96,3.188,2*D-4.262)
 for(let j=-4;j<=4;j++)for(const s of [-1,1]){
   const u=(W-.613)*j*.25
   rod(0x93928a,[u,-6.886,s*(D-.467)],[u,-.399,s*(D-.467)],.236,.235,level?7:4)
   if(level&&j!==0)box(0xd0c1b2,u,.007,0,.019,.011,2*D)
 }
 // A shadowed open doorway in the front of each hall. Recessed gold
 // latticework along the sides is visible through the arcades.
 box(wine,0,H*.451,-d,w*2,H*.907,.237)
 if(level){
   for(const s of [-1,1]){
     for(let i=0;i<3;i++){
       const v=(i-1)*d*.63
       box(black,s*(w+.125),1.921,v,.113,1.827,d*.435)
       for(let j=-2;j<=2;j++)box(j%2===0?amber:wine,s*(w+.191),1.929,v+j*.081*d,.047,1.912,.049)
       for(const h of [1.011,1.928,2.863])box(amber,s*(w+.206),h,v,.041,.054,d*.441)
     }
     for(const h of [.319,.708,H-.77])box(h<.6?bone:amber,s*(w+.121),h,0,.074,h<.6?.401:.058,d*2+.23)
   }
   for(let i=-3;i<=3;i++){
     const x=i*w*.275
     box(red,x,1.937,-d-.127,.198,3.641,.251)
     box(amber,x,2.291,-d-.266,.058,2.443,.037)
     if(i!==3){
       const U=x+.1375*w
       box(0x5b3726,U,1.898,-d-.114,1.765,1.847,.112)
       for(let j=-3;j<=3;j++)box(0xb5965c,U+j*.233,1.882,-d-.178,.039,1.729,.037)
       for(const y of [1.043,1.884,2.733])box(0xc09a49,U,y,-d-.191,1.733,.047,.056)
       lantern(F,U,3.053,-d-.642,true)
     }
   }
   for(const h of [.211,.652,2.933])box(h<.3?bone:amber,0,h,-d-.216,w*2,.121,.039)
   const ux=front?12.76:-12.76,vx=front?11.808:-11.808
   const segment=(a,b,c,e)=>{
     const count=ceil(hypot(a-c,b-e)/1.553)
     for(let j=0;j<count;j++){
       const t=j/count,t2=(j+1)/count
       const u=a+(c-a)*t,v=b+(e-b)*t,U=a+(c-a)*t2,V=b+(e-b)*t2
       if(abs(.5*(u+U)-ux)<(front?14.142:11.521)&&abs(.5*(v+V)-vx)<(front?9.172:6.244))continue
       if(front&&v>5.5&&abs(u+4.83)<3.442)continue
       rod(bone,[u,0,v],[u,.971,v],.092,.091,4)
       for(const h of [.124,.482,.951])rod(h>.9?red:bone,[u,h,v],[U,h,V],h>.9?.063:.046,h>.9?.063:.046,5)
     }
   }
   for(const s of [-1,1]){
     segment(s*(W-.162),-D+.133,s*(W-.162),D-.133)
     segment(-W+.162,s*(D-.133),W-.162,s*(D-.133))
   }
 }
 box(0x82543d,0,-.012,0,w*2,.055,d*2)
 for(const s of [-1,1]){
   box(red,s*w,H*.451,0,.241,H*.907,d*2)
   box(red,s*(w+1.597)*.5,H*.451,d,w-1.597,H*.907,.234)
   box(wine,s*1.671,H*.401,d+.101,.266,H*.804,.363)
   box(amber,s*1.671,H*.401,d+.289,.091,H*.804,.031)
   for(const j of [-1,0,1]){
     const v=1.128*d*j
     rod(bone,[s*(w+.869),0,v],[s*(w+.869),.439,v],.324,.283,8)
     rod(red,[s*(w+.869),.403,v],[s*(w+.869),H-.236,v],.208,.199,10)
     box(wine,s*(w+.869),H-.32,v,.437,.18,1.286)
   }
   if(!level)continue
   const n=front?2:3
   for(let j=0;j<n;j++){
     const u=s*(3.119+(w-3.111)*(j/n))
     box(0x343127,u,1.916,d+.123,1.608,1.741,.127)
     for(const y of [1.061,2.802])box(amber,u,y,d+.172,1.769,.069,.131)
     for(let l=-3;l<=3;l++)box(amber,u+l*.243,1.918,d+.213,.054,1.76,.069)
     for(const a of [-1,1])for(let i=-1;i<=1;i++)
       rod(amber,[u+i*.438,1.332,d+.265],[u+i*.438+a*.499,1.916,d+.265],.029)
   }
 }
 for(const s of [-1,1])for(const j of [-1,0,1]){
   const u=s*(3.067+(j+1)*2.082)
   rod(red,[u,.069,d+1.04],[u,H-.192,d+1.04],.177,.161,9)
   if(level){
     for(const h of [.315,.491,H-.842,H-.642])rod(amber,[u,h,d+1.04],[u,h+.074,d+1.04],.193,.196,9)
     if(j!==1)lantern(F,u,H-.931,d+1.588)
   }
 }
 box(red,0,H-.651,d,w*2+.123,.879,.329)
 box(amber,0,H-.981,d+.207,w*2+.211,.085,.131)
 box(wine,0,H-.353,d+1.04,w*2+2.977,.376,.342)
 box(0x503b2d,0,H*.897,0,2*w+.23,.229,2*d+.34)
 box(black,0,.618,-d+1.87,4.837,1.209,1.097)
 box(amber,0,1.251,-d+1.87,4.893,.101,1.138)
 box(0x573222,0,1.341,-d+1.87,4.967,.143,1.213)
 if(level){
   panel(F,labels,front?'南 海 观 音':'大 伯 公 庙',3,0,H-.679,d+1.302,3.408,.769)
   for(let i=-4;i<=4;i++){
     const h=i%3===0?.529:.386
     rod(i%3===0?0x82613e:red,[i*.458,1.41,-d+1.876],[i*.458,1.41+h,-d+1.876],.109,.138,8)
     rod(saffron,[i*.458,1.41+h,-d+1.876],[i*.458,1.63+h,-d+1.876],.032,.008,6)
   }
 }
 roof(F,H,2*w+4.883,2*d+4.329,front?2.052:2.794,level,true)
 if(!front)roof(F,H+2.207,2*w+.038,d*1.6,2.085,level,true)
 // Paired flourishes run up the centre ridge. Each tail, horn and flame
 // is separate from the roof so its sky silhouette survives at a distance.
 if(level){
   const cap=H+(front?2.052:4.292)
   for(const s of [-1,1]){
     let prev
     for(let j=0;j<=23;j++){
       const t=j/23,x=s*(.617+t*(front?3.777:4.916))
       const y=cap+.514+.817*(1-t)+.237*cos(13*t)
       const P=[x,y,.173*sin(t*15)]
       if(prev)rod(j%5===0?amber:0x619668,prev,P,.127-.081*t,.127-.083*t)
       if(j%3===1)rod(amber,P,[x+.164*s,y+.321,.11],.046,.01)
       if(j===0){
         box(0x69945b,x,y,0,.481,.334,.343)
         rod(amber,P,[x-s*.217,y+.331,0],.069,.016)
         rod(0xd13819,[x,y-.056,0],[x-.421*s,y-.091,0],.121,.083)
       }
       prev=P
     }
   }
   rod(amber,[0,cap+.171,0],[0,cap+1.776,0],.164,.056)
   for(let j=0;j<6;j++){
     const a=j*PI/6,b=(j+1)*PI/6
     rod(0xd4481c,[0,cap+1.476-.359*cos(a),0],[0,cap+1.476-.359*cos(b),0],.357*sin(a),.357*sin(b),10)
   }
 }
}
function shelter(k,sg,f,level,labels){
 const yaw=atan2(f.pts[3]-f.pts[1],f.pts[2]-f.pts[0])
 const H=sg.land(f.x,f.z)
 const F=frame(k,f.x,H+.136,f.z,yaw)
 const {p,box,face,rod}=F
 const court=f.name.includes('Hawker'),tower=f.name.includes('Lifeguard')
 const covered=f.type===5
 const arrival=abs(f.x+2558)<3||abs(f.x+2629)<3
 const wide=court||arrival||abs(f.x+2288)<2
 if(covered){
   const length=31.76,start=[-2622,5588.7],end=[-2590.4,5589.877]
   const a=span(...start,sg.land(...start),...end,sg.land(...end),3.107)
   for(let j=0;j<6;j++){
     const mid=a.p(0,a.d*(j+.5)/6,3.411)
     const A=frame(k,...mid,a.yaw-PI*.5)
     roof(A,0,length/6+.141,3.593,.814,level)
     for(const s of [-1,1])for(const v of [-1,1])A.rod(teak,[s*2.389,-4.38,v*1.391],[s*2.389,-.096,v*1.391],.084)
   }
   return
 }
 const w=court?10.8:arrival?(f.x< -2600?5.61:7.492):wide?5.41:1.813,d=w*(arrival?.624:.788)
 const height=court?4.462:arrival?4.73:wide?3.96:tower?4.112:2.722
 const n=court?6:wide?4:1
 for(const s of [-1,1]){
   for(let i=0;i<=n;i++){
     const x=w*(2*i/n-1)
     const pos=p(x,0,d*s),lo=min(-.244,sg.land(pos[0],pos[2])-pos[1]-.233)
     rod(teak,[x,lo,s*d],[x,height-.128,d*s],.128,.123,4)
     rod(grey,[x,lo,s*d],[x,.313,s*d],.191,.194,4)
     if(level)rod(shadow,[x,height-.918,s*d],[x,height-.253,s*(d-.708)],.087,.078,4)
   }
   if(!wide){
     const y=tower?1.934:.317
     box(0x98714d,0,y,s*d*.819,2*w-.421,.114,.563)
     for(const sign of [-1,1])box(shadow,sign*1.071,y-.791,s*d*.82,.166,1.549,.222)
   }
 }
 if(tower){
   box(red,0,1.941,0,3.649,.196,2.855)
   for(const s of [-1,1]){
     box(bone,s*w,2.452,0,.114,.998,2*d)
     box(bone,0,2.452,s*d,2*w,.998,.114)
     box(red,0,2.723,s*d,2*w,.147,.133)
   }
 }
 if(court){
   // Round melamine tables and stools under the open-air hawker hall.
   if(level)for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
     const u=i*2.813,v=j*2.576,b=p(u,0,v),y=sg.land(b[0],b[2])-b[1]
     rod(grey,[u,y-.24,v],[u,y+.693,v],.067)
     const disk=(x,h,z,r)=>{
       rod(0xb0b3a3,[x,h-.071,z],[x,h,z],r,r,10)
       for(let k=0;k<10;k++)face(0xded5c3,[x,h,z],[x+r*cos(k*tau/10),h,z+r*sin(k*tau/10)],[x+r*cos((k+1)*tau/10),h,z+r*sin((k+1)*tau/10)])
     }
     disk(u,y+.762,v,.538)
     for(const s of [-1,1])for(const t of [-1,1]){
       const x=u+s*.632,z=v+t*.646
       rod(grey,[x,y-.139,z],[x,y+.402,z],.039)
       disk(x,y+.418,z,.201)
     }
   }
   panel(F,labels,'FOOD CENTRE',2,0,3.387,d,4.45,.823)
 }
 if(arrival&&level)panel(F,labels,'KUSU ISLAND',3,0,height-.85,d,3.927,.668)
 roof(F,height,2*w+1.391,2*d+1.328,court?3.85:wide?2.235:1.144,level)
}
export function kusuTile(root,labels,sg,tileData,level){
 const site=sg.kusu
 if(!site||tileData.id!==sg.tile(...well).id)return
 const k=new CityKit()
 for(const a of walks)rails(k,a,level)
 moonGate(k,sg,labels,level)
 rotunda(k,level,labels)
 for(const front of [false,true])hall(k,level,labels,front)
 for(const f of site.records)if(f.name!=='Da Bo Gong Temple'&&f.name!=='Wishing Well')shelter(k,sg,f,level,labels)
 const F=frame(k,...[dock[0],5.281,dock[1]],atan2(-.7815,-.624))
 roof(F,.072,11.46,6.73,1.922,level)
 k.put(root,'Kusu Island • Da Bo Gong and the lagoon',level===2,glaze())
}


function moonGate(k,sg,labels,level){
 const a=walks[0],t=3.233
 const F=frame(k,...a.p(0,t),a.yaw),{p,box,face,rod}=F
 // Round opening cut through both sides of the masonry. Its lower chord
 // is at the deck, preserving a clear passage for a walking camera.
 const n=level?48:20
 const point=(i,v,r=1.688,outer=false)=>{
   const angle=i*tau/n,dx=cos(angle),dy=sin(angle)
   if(outer)r=1.899/max(abs(dx),abs(dy))
   return [r*dx,1.285+r*dy,v]
 }
 for(let i=0;i<n;i++){
   const A=point(i,.219),B=point(i+1,.219)
   if(max(A[1],B[1])<0)continue
   face(wine,A,B,point(i+1,-.219),point(i,-.219))
   for(const s of [-1,1]){
     const v=s*.221
     face(red,point(i,v),point(i+1,v),point(i+1,v,0,true),point(i,v,0,true))
     if(level){
       rod(amber,point(i,v,1.739),point(i+1,v,1.739),.036)
       rod(wine,point(i,v,1.847),point(i+1,v,1.847),.053)
     }
   }
 }
 box(red,0,3.522,0,7.07,.69,.443)
 for(const side of [-1,1]){
   const u=side*2.741
   box(0xc43523,u,1.421,0,1.721,3.54,.439)
   box(0x98251b,side*3.522,1.617,0,.331,4.232,.633)
   box(ash,u,.133,0,1.839,.697,.581)
   for(const s of [-1,1]){
     box(0x381e13,u,1.91,s*.228,1.209,2.219,.063)
     for(let j=-3;j<=3;j++)box(0xd48845,u+.179*j,1.91,s*.271,.038,2.139,.039)
     for(let j=-5;j<=5;j++)box(0xac602e,u,1.91+.193*j,s*.285,1.141,.031,.039)
   }
   if(level)lantern(F,side*2.621,3.166,-.558)
 }
 panel(F,labels,'南 海 观 音',3,0,3.403,-.303,2.361,.483)
 roof(F,4.056,8.327,2.709,1.072,level,true)
}
let finish
function glaze(){
 if(finish)return finish
 const m=new T.MeshStandardMaterial({roughness:.778,metalness:.014,vertexColors:true,side:T.DoubleSide})
 const stone=plate('rock'),wood=plate('wood')
 if(!stone||!wood)return finish=m
 m.onBeforeCompile=s=>{
   s.uniforms.kusuRock={value:stone};s.uniforms.kusuWood={value:wood}
   s.vertexShader='varying vec3 kusuP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     kusuP=position;
   `)
   s.fragmentShader='varying vec3 kusuP; uniform sampler2D kusuWood,kusuRock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 kN=abs(normalize(cross(dFdx(kusuP),dFdy(kusuP))));
     vec2 ku=kN.y>.64?kusuP.xz:vec2(dot(kusuP.xz,vec2(.917,.401)),kusuP.y);
     vec3 kc=diffuseColor.rgb;
     float stone=texture2D(kusuRock,ku*.764).b-.498;
     float varnish=texture2D(kusuWood,ku*.429).b-.511;
     float timber=step(kc.b*2.1,kc.r);
     float grain=mix(stone,varnish,timber);
     float clay=step(kc.r*1.53,kc.g);
     float waterline=1.-smoothstep(.134,.611,kusuP.y+.14*stone);
     diffuseColor.rgb*=clamp(1.+grain*.937,.587,1.413)*(1.-waterline*.41);
     diffuseColor.rgb*=.985+.043*sin(ku.x*1.777-ku.y*2.181);
     diffuseColor.rgb+=vec3(.084,.051,.024)*max(0.,grain-.174);
   `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(mix(.834,.297,clay)+grain*.394,.179,.911);
   `)
 }
 return finish=m
}

