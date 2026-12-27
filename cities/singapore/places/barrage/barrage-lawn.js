import {P,row,site,offset,courtFloor} from './barrage-plan.js'
import {mix,tau} from '../../streets/kit.js'
import {box,blade,segment} from '../botanic/botanic-kit.js'
import {lawn,walk,tape,deck} from './barrage-finish.js'
import {parapet} from './barrage-bridge.js'
const {min,max,cos,sin,abs,ceil,hypot}=Math
const white=0xdddeda,fascia=0xc5ccc9,glass=0x405150,deep=0x323e3d
const pad=0x828985
const eaves=(k,A,B,L,H,level)=>{
   const point=(p,h)=>[p[0],p[1]+h,p[2]]
   k.face(white,point(A,-.04),point(B,-.04),point(B,-.602),point(A,-.602))
   blade(k,pad,point(A,-.106),point(B,-.106),.139,.104)
   if(!level)return
   blade(k,0x697473,point(A,-.542),point(B,-.542),.086,.057)
   if(level===2)blade(k,tape,point(A,-.606),point(B,-.606),.046,.032)
   if(L<1.31)return
   const a=point(A,-.588),b=point(B,-.588)
   if(H<0){
     k.face(0x939d96,a,b,point(B,-L-.174),point(A,-L-.174))
     return
   }
   const C=point(B,-L),D=point(A,-L)
   k.face(glass,a,b,C,D)
   for(let l=1;l<=H;l++){
     const h=-L*l/(H+1)
     blade(k,fascia,point(A,h),point(B,h),.317,.214)
   }
   const n=level===2?max(1,ceil(hypot(A[0]-B[0],A[2]-B[2])/1.665)):1
   for(let l=0;l<n;l++){
     const p=row(a,b,l/n)
     k.rod(0x869799,p,row(D,C,l/n),.052,.06,5)
   }
}
export function lawnColumns(data,fn){
 const {rows:r,indices:t}=data.turf
 for(let i=1;i<r.length-1;i++)if(t[i]%1===0){
   const a=r[i]
   if(t[i]<3||t[i]>27)continue
   const width=1/offset(a,1)
   for(const u of width>=25?[.114,.54,.904]:[.487]){
      const q=site(a,u),[x,z]=P.at(q[0],q[2])
      if(x>19&&z>26&&z<40||x>25&&z>49&&z<63||x>43&&x<66&&z>39&&z<65||abs(z-18)<2&&x>28)continue
      fn(x,z,q[1],width<12?.275:.401)
   }
 }
}
const solar=[[-89,-116.5],[-33.4,16.94],[-32.87,-18.4],[-26.75,-53.7],[-2.6,-150.36]]
function solid(sg,outline,h){
 const pts=outline.flatMap(([u,v])=>{const p=P(u,0,v);return[p[0],p[2]]})
 return sg.obstacle(pts,1.617,h-1.617)
}
const hall=[[46.2,-85],[32,-82],[41.2,-42],[44.6,-4.8],[47.6,10.8],[65.4,13.6],[67.9,-80.3]]
export function installLawn(sg,data){
 solid(sg,solar,10.946)
 solid(sg,hall,10.851)
 lawnColumns(data,(x,z,y,r)=>segment(sg,P,[x-r*.624,z],[x+r*.624,z],r*.848,y-.653,1.326))
}
export function rise(k,data,level){
 const {rows:r,indices:t}=data.turf
 for(let i=1;i<r.length;i++){
   const a=r[i-1],b=r[i]
   const A=site(a,0),B=site(a,1),C=site(b,1),D=site(b,0)
   const onGrass=t[i]<20
   const fringe=(p,d)=>min(.795,offset(p,d))
   const n=onGrass?3.43:3.751
   const fa=fringe(a,n),fb=fringe(b,n)
   const E=site(a,fa),F=site(b,fb)
   k.face(walk,A,E,F,D)
   k.face(lawn,E,B,C,F)
   const curb=(s,mm,h=0)=>site(s,fringe(s,mm),h)
   blade(k,0xb8bbb2,curb(a,n,.034),curb(b,n,.034),.181,.078)
   if(level)blade(k,0x91948f,curb(a,.49,.006),curb(b,.49,.006),.128,.012)
   k.face(0xaeafa7,site(a,0,-.612),site(b,0,-.612),site(b,1,-.612),site(a,1,-.612))
   for(const [q,o] of [[A,D],[B,C]]){
      parapet(k,q,o,level,true)
      eaves(k,q,o,t[i]<3?1.23:t[i]<8?1.318:t[i]>24?.641:2.212,t[i]<3||t[i]>26?-1:0,level)
   }
   if(level&&t[i]>=8&&t[i]<23){
      const beamA=site(a,.04,-.787),beamB=site(a,.962,-.787)
      blade(k,0xb6bcb8,beamA,beamB,.204,.411)
      if(level===2&&t[i]<19)blade(k,tape,site(a,.16,-.991),site(a,.778,-.991),.08,.027)
   }
 }
 lawnColumns(data,(u,v,h,r)=>{
   k.rod(fascia,P(u,.66,v),P(u,h-.588,v),r,r,level===2?14:7)
   k.rod(0x969e99,P(u,1.851,v),P(u,2.404,v),r*1.072,r*1.072,8)
   if(level)k.rod(white,P(u,h-1.381,v),P(u,h-.594,v),r,r*2.75,10)
 })
}
function pavilion(k,pts,h,level,panels){
 const n=pts.length,m=pts.reduce((r,a)=>[r[0]+a[0]/n,r[1]+a[1]/n],[0,0])
 const at=(p,h)=>P(p[0],h,p[1])
 for(let i=0;i<n;i++){
   const a=pts[i],b=pts[(i+1)%n],A=at(a,h),B=at(b,h)
   k.face(0x969d95,A,B,at(m,h))
   eaves(k,A,B,h-1.706,2,level)
   if(level){
     blade(k,pad,at(a,h+.191),at(b,h+.191),.182,.403)
     blade(k,0xabb6b2,at(a,2.558),at(b,2.558),.417,.861)
     for(let j=0;j<7;j++){
        const y=6.04+j*.143
        blade(k,0x929c9a,at(a,y),at(b,y),.277,.059)
     }
   }
 }
 if(!panels)return
 // Roof module grid is fitted to the triangular skyline of the west wing.
 const q=(a,b,t)=>mix(a,b,t)
 for(let i=0;i<31;i++){
   const v=-144.92+i*4.421
   const minX=Math.max(q(-87,-34.211,(v+117)/132),q(-87,-2.31,(-117-v)/33))+2.302
   const maxX=v<=-57?q(-2.85,-27.34,(v+150)/95)-3.525:v<-19?q(-27.3,-33.37,(v+55)/37)-2.286:-35.6
   const count=Math.floor((maxX-minX)/5.71)
   if(count<=0)continue
   const px=(minX+maxX-count*5.71)*.5
   for(let j=0;j<count;j++){
      const u=px+j*5.71
      const p=(s,t)=>P(u+s,h+.384+.218*t,v+t*3.862)
      k.face((i*73+j*23)%5?0x304451:0x3c5162,p(0,0),p(5.544,0),p(5.544,1),p(0,1))
      if(level){
        for(let l=0;l<5;l++)blade(k,0x849293,p(l*1.386,0),p(l*1.386,1),.038,.042)
        blade(k,0x9da7a7,p(0,.5),p(5.544,.5),.041,.061)
      }
   }
 }
}
function parasol(k,level,x,z,r,h,lean){
 const mid=P(x,h-.874,z)
 const n=level===2?26:12
 k.rod(0x929490,P(x,1.71,z),mid,.125,.16,6)
 for(let i=0;i<n;i++){
    const q=(i,t,dh)=>P(x+cos(i*tau/n)*r*t,h-.893+t*.876+dh+t*lean*sin(i*tau/n),z+sin(i*tau/n)*r*t)
    k.face(0xcbd2ca,q(i,1,0),q(i+1,1,0),mid)
    k.face(0x9caaa6,q(i,1,0),q(i+1,1,0),q(i+1,1,-.205),q(i,1,-.205))
    if(level){
      k.face(0xf3f3e9,q(i,1,-.205),q(i+1,1,-.205),q(i,0,-.191))
      if(level===2&&!(i%2)){
         k.rod(0xbabfb9,q(i,0,-.311),q(i,1,-.229),.035)
         if(!(i%4))k.rod(tape,q(i,.324,-.287),q(i,.91,-.278),.023)
      }
    }
 }
}
export function court(k,level){
 const h=courtFloor
 const pl=(u,v,U,V,u2=u,U2=U)=>k.face(walk,P(u,h,v),P(U,h,v),P(U2,h,V),P(u2,h,V))
 pl(-136,-7,-36,23)
 pl(-36,-73.6,45,23)
 pl(-87,23,67,36.7,-76.942,67)
 pl(-33.061,36.7,67,63,18.73,67)
 if(level){
   for(const u of [-80,-72,-64,-56,-48,-40,-32,-24,-16,-8,0,8,16,24,32,40,48,56]){
     blade(k,0x989f97,P(u,h+.007,23.001),P(u,h+.007,u<-34?36.7:min(62,(u+33.08)/1.969+36.7)),.155,.012)
   }
 }
 pavilion(k,solar,10.946,level,true)
 pavilion(k,hall,10.851,level,false)
 const line=[[-119,4,5.363],[-113.8,5.182,3.25],[-110.655,4.934,3.167],[-105,4.386,4.604],[-99.82,8.091,3.822],[-95.51,10.7,6.768],
 [-87.251,16.11,6.528],[-78.18,18.035,4.901],[-70.121,18.226,3.862],[-63.174,15.764,6.979],[-53.552,14.157,5.212],[-46.966,18.85,6.937],[-41.11,23.816,4.323]]
 for(let j=0;j<4;j++)line.push([-103.98+j*2.524,16+j*6.734,6.402])
 for(let i=0;i<line.length;i++){
   const [x,z,r]=line[i]
   parasol(k,level,x,z,r,8.659+.359*(i%3),.313*cos(i))
 }
 // A shallow, stepped oval reflecting pool inside the open court.
 const n=level===2?57:30
 const ring=(i,r,y)=>P(10.561+12.396*r*cos(i*tau/n),h+y,-14.412+31.361*r*sin(i*tau/n))
 for(let i=0;i<n;i++){
   k.face(0x568b89,ring(i,1,.031),ring(i+1,1,.031),ring(i,0,.031))
   k.face(0xb9c4bf,ring(i,1,.048),ring(i+1,1,.048),ring(i+1,1.077,.052),ring(i,1.077,.052))
   k.face(0x868e8c,ring(i,1.077,.052),ring(i+1,1.077,.052),ring(i+1,1.077,-.061),ring(i,1.077,-.061))
 }
}
