// Bukit Timah. Natural paths, raised relief treads, sagging ropes, an
// open summit shelter and the granite elevation stone. All sit on the
// surveyed way coordinates, independent of the terrain LOD and camera.
import * as T from 'three'
import {CityKit,hash} from './kit.js'
import {grain} from '../../../src/models/materials/stone.js'

const {atan2,min,max,hypot,abs,sin,cos,ceil,floor}=Math
const steel=0x999d94,ebony=0x57463b,edge=0x372e2a,sisal=0xbdb4a1,algae=0x62604a
export const peak=[-11755.006,-8810.677]
export const inClearing=(x,z)=>abs(x+11753)<22&&abs(z+8807)<17&&((x+11753)/19)**2+((z+8807)/14)**2<1
export const upland=(x,z)=>x> -13508&&x< -10773&&z> -10677&&z< -7894
export function naturePath(sg,f){
 if(f.type!==20||f.flags&34)return false
 const x=f.x,z=f.z
 if(!upland(x,z))return false
 return sg.cover(x,z)===4||/Dairy Farm Loop|Summit Path|Jungle Fall|Seraya|Reneges|South View Path|Catchment Path/.test(f.name)
}

function trailhead(kit,labels,name,x,y,z,nx,nz){
 const yaw=atan2(nz,nx)
 const p=(u,h,t)=>[x+nx*u+nz*t,y+h,z+nz*u-nx*t]
 const box=(c,u,h,t,w,H,d)=>kit.box(c,...p(u,h,t),w,H,d,yaw)
 box(0x4f3a2a,0,.979,0,.137,2.208,.137)
 box(0x7d5941,0,2.107,0,.161,.058,.158)
 box(0x747364,0,.167,0,.224,.423,.226)
 box(0x452e1f,.313,1.761,0,1.418,.279,.102)
 box(0x594332,.111,1.447,0,1.014,.238,.099)
 for(const side of [-1,1]){
   const tag=(text,a,h,w,H,d)=>labels.label(text,3,p(a-w*side,h-H,d*side),p(a+w*side,h-H,d*side),p(a+w*side,h+H,d*side),p(a-w*side,h+H,d*side))
   tag(name,.326,1.765,.669,.119,-.081)
   tag('Nature Reserve',.126,1.448,.471,.094,-.081)
 }
 box(0xbd3d25,0,1.087,0,.145,.141,.144)
 box(0xbba67a,0,1.205,0,.145,.067,.145)
}

function walk(k,fixtures,labels,sg,f,signed){
 const a=f.pts,steps=!!(f.flags&16),bridge=!!(f.flags&1)
 const width=max(.591,f.h*.5),summit=f.name==='Summit Path'
 const timber=steps||bridge
 const rail=timber||f.name&&!(f.flags&8)
 if(!rail)return
 const arm=summit?.025:.032
 let prev,run=0,last=0
 const post=(section,s)=>{
   const {p}=section
   const u=(width+.035)*s
   const h=p(u,0)
   h[1]=max(section.y-.28,min(section.y+.335,sg.land(h[0],h[2])+.046))
   const tip=p(u,.993)
   const foot=p(u,min(-.216,h[1]-section.y-.398))
   if(summit){
     k.rod(steel,foot,tip,.037,.037,7)
     k.rod(0x655f51,p(u,-.196),p(u,.113),.072,.071,6)
   }else{
     const y=section.y
     k.box(ebony,h[0],(tip[1]+foot[1])*.5,h[2],.109,tip[1]-foot[1],.116,section.yaw)
     fixtures.box(edge,h[0],y+.936,h[2],.12,.068,.128,section.yaw)
     fixtures.box(0x907960,h[0],y+.997,h[2],.111,.017,.113,section.yaw)
   }
   if(bridge)k.rod(0x67503a,p(u,-.116),[foot[0],min(h[1],sg.land(h[0],h[2]))-.28,foot[2]],.099,.114)
   return p(u,summit?.992:.907)
 }
 let wires=[]
 const stake=section=>{
   const points=[]
   for(const s of [-1,1]){
     if(!timber&&s<0)continue
     const q=post(section,s)
     const other=wires[points.length]
     if(other){
       const d=hypot(q[0]-other[0],q[2]-other[2])
       if(summit){
          k.rod(steel,other,q,.033,.033,7)
          if(d>1.4)k.rod(steel,[other[0],other[1]-.521,other[2]],[q[0],q[1]-.521,q[2]],.017,.017,5)
       }else{
         let p=other
         for(let i=1;i<=5;i++){
           const t=i/5,H=other[1]+t*(q[1]-other[1])-.224*min(3.071,d)*t*(1-t)
           const b=[other[0]+t*(q[0]-other[0]),H,other[2]+t*(q[2]-other[2])]
           fixtures.rod(sisal,p,b,arm,arm,5);p=b
         }
       }
     }
     points.push(q)
   }
   last=run;wires=points
 }
 for(let j=0;j<a.length;j+=2){
   const x=a[j],z=a[j+1],b=max(0,j-2),t=min(a.length-2,j+2)
   const D=a[t]-a[b],E=a[t+1]-a[b+1],L=hypot(D,E)
   if(!L)continue
   const nx=-E/L,nz=D/L
   const base=prev,len=prev?hypot(x-prev.x,z-prev.z):0
   const y=sg.roadY(f,x,z)
   const n=base?max(1,ceil(max(len/(timber?.398:1.288),abs(y-base.y)/.152))):1
   for(let i=1;i<=n;i++){
     const v=i/n,X=base?base.x+(x-base.x)*v:x,Z=base?base.z+(z-base.z)*v:z
     const u=base?base.nx+(nx-base.nx)*v:nx,w=base?base.nz+(nz-base.nz)*v:nz
     const Y=sg.roadY(f,X,Z)
     const p=(d,h)=>[X+d*u,Y+h,Z+d*w],yaw=atan2(w,u)
     const section={x:X,z:Z,nx:u,nz:w,y:Y,p,yaw}
     run+=len/n
     if(!prev&&f.name&&!signed.has(f.name)){
       const q=p(width+1.159,0)
       if(sg.land(q[0],q[2])>.3&&!sg.inside(q[0],q[2])){
         trailhead(k,labels,f.name,q[0],sg.land(q[0],q[2]),q[2],u,w)
         signed.add(f.name)
       }
     }
     if(prev&&timber){
       const H=max(prev.y,Y)+.041
       const at=(f,d,h)=>f.p(d,H+h-f.y)
       const A=at(prev,-width,0),B=at(prev,width,0),C=at(section,width,0),F=at(section,-width,0)
       const tint=hash(X,Z)
       k.face(tint<.17?0x876d51:tint<.47?0x856849:0x907356,A,B,C,F)
       const edgeY=-max(.142,abs(Y-prev.y)+.073)
       k.face(0x58463a,A,B,at(prev,width,edgeY),at(prev,-width,edgeY))
       k.face(0x5c493c,C,F,at(section,-width,edgeY),at(section,width,edgeY))
       for(const s of [-1,1]){
         const d=width*s
         k.face(0x665144,at(prev,d,-.193),at(section,d,-.193),at(section,d,0),at(prev,d,0))
       }
       const from=Y>=prev.y?prev:section,to=Y>=prev.y?section:prev
       const point=(d,t)=>{
         const r=at(from,d,.003),q=at(to,d,.003)
         return [r[0]+(q[0]-r[0])*t,H+.004,r[2]+(q[2]-r[2])*t]
       }
       const line=steps&&(run<.8||len/n*(n-i)<.55&&j+2>=a.length)?0xe0b746:0x62503e
       fixtures.face(line,point(-width,.018),point(width,.018),point(width,.119),point(-width,.119))
     }
     const ending=j+2>=a.length&&i===n
     if(!prev||run-last>(timber?2.317:3.113)||ending&&run-last>.531)stake(section)
     prev=section
   }
 }
}

// Exact shelter footprint. Hips at the two shorter ends run into a
// central ridge. Weatherboards are raised very slightly over each other.
function shelter(m,sg,f,labels){
 const a=f.pts,x=f.x,z=f.z,y=sg.base(f)
 const p=(i,d,h)=>[x+(a[2*i]-x)*d,y+h,z+(a[2*i+1]-z)*d]
 const crest=[[-11755.123,y+4.041,-8806.507],[-11750.475,y+4.041,-8801.294]]
 const mix=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,u[2]+(v[2]-u[2])*t]
 const ends=[0,1,1,1,0,0]
 for(let i=0;i<6;i++){
   const j=(i+1)%6,A=p(i,1.047,2.504),B=p(j,1.047,2.504),C=crest[ends[j]],D=crest[ends[i]]
   m.face(0x594437,A,B,C,D)
   m.face(edge,A,B,p(j,1.047,2.351),p(i,1.047,2.351))
   const yaw=atan2(B[2]-A[2],B[0]-A[0])
   const base=p(i,.822,0)
   m.box(0x524238,base[0],y+1.081,base[2],.176,3.252,.176,yaw)
   m.box(0x827767,base[0],y+.144,base[2],.288,.457,.296,yaw)
   m.rod(ebony,p(i,.821,1.852),mix(A,B,.23),.084,.093,5)
   m.rod(ebony,p(j,.821,1.852),mix(A,B,.77),.084,.093,5)
   m.rod(0x5e4739,A,D,.112,.087,7)
   for(let h=0;h<11;h++){
     const t=h/11,s=(h+1)/11
     const q=mix(A,D,t),r=mix(B,C,t),b=mix(B,C,s),e=mix(A,D,s)
     q[1]+=.056;r[1]+=.056;b[1]+=.018;e[1]+=.018
     m.face(h%3===0?0x584d42:0x51473c,q,r,b,e)
   }
   if(i!==0&&i!==3)continue
   for(const t of [.173,.311,.632,.824]){
     const q=mix(p(i,.674,.178),p(j,.674,.178),t)
     m.box(0x766659,...q,.138,.567,.466,yaw)
   }
   for(const t of [.245,.722]){
     const q=mix(p(i,.677,.451),p(j,.677,.451),t)
     m.box(0x895f41,...q,2.143,.102,.474,yaw)
   }
 }
 m.rod(ebony,crest[0],crest[1],.126,.126,7)
 for(let i=0;i<6;i++){
   const j=(i+1)%6
   m.face(0x999688,[x,y+.061,z],p(i,.924,.061),p(j,.924,.061))
   m.face(0x7c766a,p(i,.924,.061),p(j,.924,.061),p(j,.924,-1.142),p(i,.924,-1.142))
 }
}

function summit(stone,k,labels,sg){
 const [x,z]=peak,y=sg.land(x,z),nx=-.246,nz=.969
 const p=(d,h,r)=>[x+nx*d+nz*r,y+h,z+nz*d-nx*r]
 const rock=[
  [-1.543,-.174],[-1.442,.804],[-1.163,1.151],[-.817,1.333],
  [.383,1.397],[1.082,1.275],[1.413,1.002],[1.598,-.206]
 ]
 const front=([d,h],r=.422)=>p(d,h,r-.141*h)
 const back=([d,h],i)=>p(d*1.143+.043,h*1.037,-.131+.144*sin(i*2.173))
 const rear=([d,h],i)=>p(d*.983-.138,h*.742,-.813+.067*cos(i*3.286))
 for(let i=0;i<rock.length;i++){
   const j=(i+1)%rock.length
   const a=rock[i],b=rock[j]
   stone.face(0x786c64,front([0,.53]),front(a),front(b))
   stone.face(i%2?0x786961:0x695f58,front(a),front(b),back(b,j),back(a,i))
   stone.face(0x817264,back(a,i),back(b,j),rear(b,j),rear(a,i))
   stone.face(0x746459,rear(a,i),rear(b,j),p(-.039,.274,-1.116))
 }
 const carved=(name,h,w,l)=>labels.label(name,4,front([w,h],.427),front([-w,h],.427),front([-w,h+l],.427),front([w,h+l],.427))
 carved('BUKIT TIMAH SUMMIT',.862,1.042,.299)
 carved('163.63 m',.532,.471,.275)
 carved('N 1°21′16.85″   E 103°46′34.95″',.241,.928,.197)
 const corner=(i,j)=>p(i*.552+.094*sin(4.721*i+2.143*j),.064+.004*cos(i*j),j*.398+.081*cos(j*3.471+i))
 for(let i=-4;i<4;i++)for(let j=-4;j<5;j++){
   const c=hash(i,j),t=c<.23?0x9d9386:c<.56?0xaba394:0xb4ab9f
   const ring=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)]
   const center=ring[0].map((a,k)=>(a+ring[2][k])*.5)
   const inset=ring.map(q=>[q[0]+.022*(center[0]-q[0]),q[1],q[2]+.022*(center[2]-q[2])])
   stone.face(t,...inset)
 }
 for(let s of [-1,1]){
   const q=p(2.949*s,0,-.141)
   k.rod(ebony,[q[0],y-.144,q[2]],[q[0],y+.954,q[2]],.053,.053)
   k.box(0x78624b,q[0],y+.711,q[2],.262,.373,.082,atan2(nz,nx))
 }
}
let planks,stonework
function finish(kind){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 return grain(m,kind,kind==='wood'?.798:.802)
}
export function trailFurniture(kit,labels,root,sg,tile,level){
 if(!level||!upland(tile.x+128,tile.z+128))return
 const k=new CityKit(),signed=new Set()
 for(const f of tile.ways)if(naturePath(sg,f))walk(k,kit,labels,sg,f,signed)
 for(const f of tile.buildings)if(f.name==='Summit Hut')shelter(k,sg,f,labels)
 if(tile.id===floor(peak[0]/256)+4096*floor(peak[1]/256)){
   const stone=new CityKit()
   summit(stone,kit,labels,sg)
   stone.put(root,'Singapore • Bukit Timah summit',true,stonework??=finish('rock'))
 }
 if(k.p.length)k.put(root,'Singapore • trail timber',level===2,planks??=finish('wood'))
}
