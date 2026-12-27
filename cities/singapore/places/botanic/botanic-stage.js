import {box,blade,frame,install,segment} from './botanic-kit.js'
import {hash,occupied,tau} from '../../streets/kit.js'
import {contains} from '../../map/data.js'
import * as T from 'three'
const {sin,cos,PI,abs,hypot,max,min,floor}=Math
const black=0x242928,iron=0x4f5957,bronze=0x83785d
function landing(sg,id,base){
 const f=sg.ways[id]
 const [x,z,X,Z]=f.pts
 const vx=X-x,vz=Z-z,d=hypot(vx,vz),dx=vx/d,dz=vz/d,nx=-dz,nz=dx
 const dy=max(.75,sg.land(X,Z)+.065)-base
 const pos=(s,y=0,u=0)=>[x+vx*s+nx*u,base+dy*s+y,z+vz*s+nz*u]
 f.civic='Symphony'
 f.civicY=(a,b)=>base+dy*min(1,max(0,((a-x)*dx+(b-z)*dz)/d))
 const end=id===202331?1-1.366/d:1
 function model(k,hi){
   blade(k,iron,pos(0,-.144),pos(1,-.144),2.14,.227)
   if(!hi)blade(k,0x806c58,pos(0,-.021),pos(1,-.021),2.124,.044)
   else{
      const count=Math.round(d/.162)
      for(let i=0;i<count;i++){
         const j=i/count,l=(i+.993)/count
         k.face([0x856954,0x77634d,0x806955][i%3],pos(j,0,.997),pos(l,0,.997),pos(l,0,-.997),pos(j,0,-.997))
      }
   }
   const n=Math.ceil(d/1.627)
   for(const a of [-1,1]){
      for(let i=0;i<=n;i++)k.rod(iron,pos(end*i/n,-.106,a),pos(end*i/n,1.009,a),.038,.038,5)
      for(let j=0;j<4;j++)k.rod(j===3?0x996b4b:bronze,pos(0,.254+j*.251,a),pos(end,.254+j*.251,a),j===3?.043:.017)
   }
 }
 for(const a of [-1,1]){
    const A=pos(0,0,a),B=pos(end,0,a)
    segment(sg,frame(0,min(A[1],B[1]),0),[A[0],A[2]],[B[0],B[2]],.045,1.07+abs(dy))
 }
 return model
}
export function concert(sg){
 const p=frame(-7451.627,1.296,-4285.234,-.184)
 const f=sg.buildings[116853],arr=f.pts,ring=[]
 for(let i=0;i<arr.length;i+=2)ring.push(new T.Vector2(arr[i],arr[i+1]))
 const faces=T.ShapeUtils.triangulateShape(ring,[])
 const links=[202330,202331].map(i=>landing(sg,i,p.y))
 install(sg,p,116853,3.143,10.462,(u,v)=>max(3.673,min(10.422,5.879+v*.337-.014*u*u)))
 function floorY(x,z,up){
   if((x-p.x)**2+(z-p.z)**2<280&&contains(f,x,z)&&up>=p.y-.004)return p.y
 }
 // The windbreak and the acoustic backdrop are solid. Leave both short
 // gangways open for loading and for the player's walk to the apron.
 for(const a of [-1,1]){
   segment(sg,p,[a*4.832,-5.461],[a*10.296,-2.376],.318,3.113)
   segment(sg,p,[a*4.832,-5.461],[a*3.341,-6.71],.288,3.124)
 }
 segment(sg,p,[-3.347,-6.71],[3.347,-6.71],.305,3.12)
 const rim=[]
 for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   const dx=b.x-a.x,dz=b.y-a.y,length=hypot(dx,dz)
   if(p.at((a.x+b.x)*.5,(a.y+b.y)*.5)[1]<-5.6)continue
   rim.push({a,b,length,nx:-dz/length,nz:dx/length})
 }
 function plant(beds){
   for(const {a,nx,nz,length,b} of rim){
     const n=Math.ceil(length/.91)
     for(let i=0;i<n;i++){
        const t=(i+.5)/n,x=a.x+(b.x-a.x)*t,z=a.y+(b.y-a.y)*t
        const h=hash(x,z,909),d=.45+.32*h,X=x+nx*d,Z=z+nz*d
        if(occupied(sg,X,Z,.42))continue
        const k=h<.34?24:h<.59?25:h<.72?23:h<.86?7:4
        const size=.73+.48*hash(X,Z,347)
        beds.push([X,.355,Z,k,tau*h,size,size*(.71+.35*h),h*5|0,112])
        if(h>.43)beds.push([x+nx*.21,.393,z+nz*.21,h>.79?7:24,tau*(h+.21),size*.86,size*.82,2,112])
     }
   }
 }
 function model(k,l){
   const hi=l>1
   for(const g of links)g(k,l)
   const rv=(i,h=0)=>[arr[i*2],p.y+h,arr[i*2+1]]
   for(const [a,b,c] of faces)k.face(0x635a52,rv(c),rv(b),rv(a))
   for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     k.face(0x665c4e,rv(i),rv(i,-3.333),rv(j,-3.333),rv(j))
     blade(k,0xb9b7aa,rv(i,-.072),rv(j,-.072),.142,.103)
   }
   for(const {a,b,length,nx,nz} of rim){
     const n=Math.ceil(length/1.33)
     for(let i=0;i<n;i++){
        const q=(t,r,h)=>[a.x+(b.x-a.x)*t+nx*r,h,a.y+(b.y-a.y)*t+nz*r]
        const left=i/n,right=(i+1)/n,lip=.72+.19*hash(a.x,a.y,i)
        const [X,,Z]=q((left+right)*.5,lip,0)
        if(occupied(sg,X,Z,.38))continue
        k.face(0x5d5840,q(left,0,.399),q(right,0,.399),q(right,lip,.288),q(left,lip,.288))
        k.face(0x494733,q(left,lip,.288),q(right,lip,.288),q(right,lip+.13,-.18),q(left,lip+.13,-.18))
        if(l>0){
          const h=.028+.091*hash(a.x,a.y,13+i),m=(left+right)*.5
          k.face(0x6e6653,q(left,lip,.292),q(m,lip+.057,.291+h),q(right,lip,.29),null,.791)
        }
     }
   }
   // The zinc roof wraps one continuous leaf. Fine raised seams follow
   // the ribs while the deep edge reads as a single fascia from the lawn.
   const count=8,n=[4,6,9][l],m=[5,9,14][l],N=count*n
   function shell(i,j,h=0){
      const a=(i/N-.5)*2.962,t=j/m,s=sin(a),c=cos(a)
      const X=(1.33+t*(11.22+.46*c))*s
      const Z=-6.78+t*(21.16*c-.72)-1.25*sin(PI*t)*c
      const H=3.735+(.616+4.164*c)*t+1.031*sin(PI*t*.79)-.27*t**10
      return p(X,H+h,Z)
   }
   for(let i=0;i<N;i++){
     const metal=[0x7b8789,0x818c8f,0x859093,0x7e8b8f][floor(i/n)%4]
     for(let j=0;j<m;j++){
        k.face(metal,shell(i,j),shell(i+1,j),shell(i+1,j+1),shell(i,j+1))
        k.face(0xe0ddd0,shell(i,j,-.277),shell(i,j+1,-.277),shell(i+1,j+1,-.277),shell(i+1,j,-.277))
     }
     k.face(0x414646,shell(i,m),shell(i+1,m),shell(i+1,m,-.223),shell(i,m,-.223))
     k.face(0xcac9bb,shell(i,m,-.223),shell(i+1,m,-.223),shell(i+1,m,-.277),shell(i,m,-.277))
   }
   for(const i of [0,N])for(let j=0;j<m;j++)
      k.face(0x4c5151,shell(i,j),shell(i,j+1),shell(i,j+1,-.277),shell(i,j,-.277))
   const ribs=[n,n*2,n*3,n*4,n*5,n*6,n*7]
   for(const i of ribs){
     for(let j=0;j<m;j++){
       k.rod(0x626d6e,shell(i,j,.003),shell(i,j+1,.003),.032,.032,5)
       if(l)k.rod(0x626863,shell(i,j,-.318),shell(i,j+1,-.318),.047,.047,5)
     }
     const [x,y,z]=shell(i,0,-.316),u=(i/N-.5)*2.36
     const stem=[p(u,.078,-6.42),p(u*1.065,1.53,-6.56),p(u*1.14,2.83,-6.67),[x,y,z]]
     for(let j=0;j<stem.length-1;j++)k.rod(iron,stem[j],stem[j+1],.061,.051,6)
   }
   if(l)for(const ratio of [.39,.59,.79,.892]){
      const j=ratio*m
      for(let i=n;i<(count-1)*n;i+=Math.ceil(n/2)){
         const i1=min((count-1)*n,i+Math.ceil(n/2))
         k.rod(0x383f3d,shell(i,j,-.438),shell(i1,j,-.438),.025,.025,5)
         if(hi){
           const [x,y,z]=shell((i+i1)*.5,j,-.438)
           k.rod(black,[x,y,z],[x,y-.148,z+.041],.074,.086,7)
           k.rod(0xe7dcc6,[x,y-.143,z+.04],[x,y-.155,z+.043],.061,.066,7)
         }
      }
   }
   // Lower rear petal shelters the service area behind the central stem.
   const rear=(i,t,h=0)=>{
      const a=(i/.5-1)*1.46,c=cos(a)
      return p((1.1+t*5.35)*sin(a),3.30+t*(.994+c*1.584)+h,-6.1-t*(.73+5.2*c))
   }
   for(let i=0;i<24;i++){
      const a=i/24,b=(i+1)/24
      for(let j=0;j<5;j++){
         const t=j/5,u=(j+1)/5
         k.face(0x768183,rear(a,t),rear(b,t),rear(b,u),rear(a,u))
         k.face(0xcac7b8,rear(a,t,-.186),rear(a,u,-.186),rear(b,u,-.186),rear(b,t,-.186))
      }
      k.face(0x444947,rear(a,1),rear(b,1),rear(b,1,-.186),rear(a,1,-.186))
   }
   const panels=[[-10.296,-2.376],[-4.832,-5.461],[-3.341,-6.71],[3.347,-6.71],[4.832,-5.461],[10.296,-2.376]]
   const crown=[3.51,3.65,3.66,3.66,3.65,3.51]
   for(let i=1;i<panels.length;i++){
      const [a,b]=panels[i-1],[u,v]=panels[i],dx=u-a,dz=v-b
      const q=(t,h,s)=>p(a+dx*t,h,b+dz*t+s)
      const c=i===3?0xcecdc3:0xd0cec0
      for(let j=0;j<8;j++){
         const bend=t=>.251-.914*t**2.28
         const t=j/8,v=(j+1)/8,A=crown[i-1],B=crown[i]
         k.face(c,q(0,A*t,bend(t)),q(1,B*t,bend(t)),q(1,B*v,bend(v)),q(0,A*v,bend(v)))
      }
      blade(k,0x97988b,q(0,.066,.255),q(1,.066,.255),.155,.115)
   }
   for(const side of [-1,1]){
     if(!l)continue
     // Compact suspended line arrays and their two flown brackets.
     const head=shell(side<0?n:N-n,m-2,-.261)
     const [x,y,z]=head
     k.rod(black,head,[x,y-.688,z],.021)
     for(let j=0;j<5;j++){
       k.box(black,x,y-.689-j*.283,z,.829,.269,.611,p.angle)
       if(hi)for(const off of [-.25,.25])k.rod(0x474849,[x+off,y-.724-j*.283,z+.296],[x+off,y-.724-j*.283,z+.33],.091,.091,8)
     }
   }
   if(hi){
      for(let j=0;j<29;j++){
         const z=2.562+.258*j,w=9.88-.396*z
         blade(k,0x696058,p(-w,.004,z),p(w,.004,z),.252,.007)
      }
   }
 }
 return {p,model,floorY,plant}
}
