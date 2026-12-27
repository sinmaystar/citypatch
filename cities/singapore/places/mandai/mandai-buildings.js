// A tropical reserve contains covered animal enclosures, sheds and
// open-sided gathering spaces. OSM gives plan, use and sometimes storeys.
// Do not infer a housing block from the area of the roof.
import * as T from 'three'
import {contains} from '../../map/data.js'
import {hash} from '../../streets/kit.js'
const {min,max,abs,sqrt,ceil,sin,cos,atan2,hypot,PI}=Math
const plywood=0x986747,log=0x60442d,ties=0x534334,slate=0x504e47
export function place(x,z,angle,y){
 const a=cos(angle),b=sin(angle)
 const p=(u,v,h=0)=>[x+a*u+b*v,y+h,z+b*u-a*v]
 p.at=(x1,z1)=>[a*(x1-x)+b*(z1-z),b*(x1-x)-a*(z1-z)]
 p.x=x;p.z=z;p.angle=angle;p.y=y
 return p
}
export function post(sg,p,x,z,r,h=3.87,base=0){
 const [u,y,v]=p(x,z,base)
 return sg.obstacle([u-r,v-r,u+r,v-r,u+r,v+r,u-r,v+r],y,h)
}
export function bound(sg,p,a,b,c,e,w=.054,h=1.057,base=0){
 const L=hypot(c-a,e-b)||1
 const u=(e-b)*w/L,v=(a-c)*w/L
 return sg.obstacle([p(a-u,b-v),p(c-u,e-v),p(c+u,e+v),p(a+u,b+v)].flatMap(t=>[t[0],t[2]]),p.y+base,h)
}
export function pitched(k,p,cx,cz,a,b,Y,rise,roof,beam,level,soffit=0x996d46){
 const q=(u,v,h=0)=>p(cx+u,cz+v,Y+h)
 const A=q(-a,-b),B=q(a,-b),C=q(a,b),D=q(-a,b),R=q(a-b,0,rise),L=q(-a+b,0,rise)
 const rod=(color,start,end,r)=>k.rod(color,start,end,r,r,level<2?4:7)
 for(const [a,b,c,d,shade] of [[A,B,R,L,.94],[C,D,L,R,1],[D,A,L,null,.906],[B,C,R,null,.883]]){
    k.face(roof,a,b,c,d,shade)
    if(!level)continue
    const low=t=>[t[0],t[1]-.168,t[2]]
    k.face(soffit,low(a),low(b),low(c),d&&low(d),shade*.821)
    k.face(beam,a,b,low(b),low(a))
    rod(beam,b,c,.099)
    if(!d||level<2)continue
    const N=ceil(hypot(b[0]-a[0],b[2]-a[2])/.921)
    for(let j=1;j<N;j++){
       const t=j/N
       const X=a.map((x,i)=>x+(b[i]-x)*t)
       const U=c.map((x,i)=>x+(d[i]-x)*(1-t))
       rod(beam,low(X),low(U),.051)
       rod(roof,X,U,.029)
    }
 }
 rod(beam,L,R,.132)
 if(level>1){
   const count=ceil(b/.316)
   for(let j=1;j<count;j++){
     const t=j/count
     const row=(k,p)=>k.map((x,i)=>x+(p[i]-x)*t)
     for(const [x,v,w,z] of [[A,B,L,R],[C,D,R,L],[A,D,L,L],[B,C,R,R]]){
        rod(roof,row(x,w),row(v,z),.018)
     }
   }
 }
}
function rectangle(f){
 let area=Infinity,r
 const pts=f.pts
 for(let i=0;i<pts.length;i+=2){
    const j=(i+2)%pts.length
    let a=pts[j]-pts[i],b=pts[j+1]-pts[i+1]
    const L=hypot(a,b)
    if(L<.12)continue
    a/=L;b/=L
    let s=Infinity,t=-Infinity,u=Infinity,v=-Infinity
    for(let l=0;l<pts.length;l+=2){
       const A=a*pts[l]+b*pts[l+1],B=b*pts[l]-a*pts[l+1]
       s=min(A,s);t=max(A,t);u=min(B,u);v=max(B,v)
    }
    const size=(t-s)*(v-u)
    if(size>=area||!size)continue
    const turn=v-u>t-s
    const x=a*(s+t)*.5+b*(u+v)*.5,z=b*(s+t)*.5-a*(u+v)*.5
    r={a:max(t-s,v-u)*.5,b:min(t-s,v-u)*.5,x,z,angle:atan2(b,a)+(turn?PI*.5:0)}
    area=size
 }
 return r
}
function survey(sg,f){
 const rect=rectangle(f)
 if(!rect)return
 const {a,b,x,z,angle}=rect
 const gallery=/Amphitheat|Ampitheat|^Animal Playground/.test(f.name)
 const shelter=f.type===5||gallery||/Pavilion|Gallery|Kampung/.test(f.name)
 const footprint=[],pts=f.pts
 let low=Infinity
 for(let i=0;i<pts.length;i+=2){
   const x=pts[i],z=pts[i+1],j=(i+2)%pts.length
   if(x===pts[j]&&z===pts[j+1])continue
   footprint.push(new T.Vector2(x,z))
   low=min(low,sg.land(x,z))
 }
 if(footprint.length<3)return
 const y=sg.base(f),seed=hash(x,z,417)
 const eave=gallery?5.84:shelter?3.24+min(.81,b*.059):f.type===2?5.24+seed*1.64:3.332+seed*.77
 const rise=gallery?3.83:min(4.247,b*(shelter?.495:.367))
 const p=place(x,z,angle,y)
 const colors=[0x534a3e,0x64564a,0x636151,0x544f46,0x5f594c,0x514841,0x84614a]
 const roof=colors[seed*colors.length|0]
 const floor=min(y-.537,low-.53)
 f.h=eave+rise
 f.flags|=1
 if(shelter)f.bot=eave-.242
 f.roofY=(x,z)=>{
    const [s,v]=p.at(x,z)
    return y+eave+rise*min(1,max(0,min(a-abs(s),b-abs(v))/b))
 }
 const triangles=T.ShapeUtils.triangulateShape(footprint,[])
 const spans=[]
 for(let j=0;j<footprint.length;j++){
    const v=footprint[j],q=footprint[(j+1)%footprint.length]
    const len=v.distanceTo(q),panels=ceil(len/(gallery?6.7:shelter?4.997:3.211))
    const u=(q.x-v.x)/panels,w=(q.y-v.y)/panels
    for(let i=0;i<panels;i++){
       const X=v.x+i*u,Z=v.y+i*w
       const side=(XX,ZZ,Y)=>[XX,Y,ZZ]
       const H=f.roofY(X,Z),h=f.roofY(X+u,Z+w)
       const open=shelter&&len>1.289
       const pillar=(len>1.441||!i&&j%3===0)&&(!open||!sg.road(X,Z,1.2,true))
       spans.push({x:X,z:Z,u,w,len:len/panels,top:side(X,Z,H),end:side(X+u,Z+w,h),pillar})
       if(pillar&&shelter)sg.obstacle([X-.122,Z-.122,X+.122,Z-.122,X+.122,Z+.122,X-.122,Z+.122],floor,H-floor)
    }
 }
 return {f,p,a,b,roof,eave,rise,footprint,triangles,spans,floor,shelter,gallery,seed}
}
function hut(k,o,level){
 const {f,p,a,b,eave,rise,roof,spans,triangles,footprint,floor,shelter,gallery,seed}=o
 const height=(s,v)=>eave+rise*min(1,max(0,min(a-abs(s),b-abs(v))/b))
 const tone=gallery?0xa49778:seed<.277?0xb69f75:seed<.77?0x9a7353:0x827058
 // Clip the four slopes to the footprint. The original outline can be
 // concave or wrap around an open court. A rectangular lid would seal it.
 const planes=[(s,v)=>a-s,(s,v)=>a+s,(s,v)=>b-v,(s,v)=>b+v]
 for(const ids of triangles){
    const tri=ids.map(id=>p.at(footprint[id].x,footprint[id].y))
    for(const A of planes){
       let t=tri
       for(const B of planes){
          if(A===B)continue
          if(!t.length)break
          const clipped=[]
          for(let i=0;i<t.length;i++){
             const q=t[i],r=t[(i+1)%t.length]
             const x=A(...q)-B(...q),y=A(...r)-B(...r)
             if(x<=0)clipped.push(q)
             if(x*y<0){
                const v=x/(x-y)
                clipped.push([q[0]+v*(r[0]-q[0]),q[1]+v*(r[1]-q[1])])
             }
          }
          t=clipped
       }
       if(t.length<3)continue
       const pts=t.map(([u,v])=>p(u,v,height(u,v)))
       for(let i=2;i<pts.length;i++){
          k.face(roof,pts[0],pts[i-1],pts[i])
          if(shelter&&level){
             const low=q=>[q[0],q[1]-.154,q[2]]
             k.face(tone,low(pts[0]),low(pts[i]),low(pts[i-1]),null,.754)
          }
       }
    }
 }
 for(const {x,z,u,w,len,top,end,pillar} of spans){
    if(len<.019)continue
    const s=w/len,r=-u/len
    const at=(t,h,d=0)=>[x+u*t+s*d,p.y+h,z+w*t+r*d]
    const base=(d)=>[d[0],floor,d[2]]
    if(!shelter)k.face(tone,top,end,base(end),base(top),.823)
    if(!level)continue
    if(pillar){
       const c=gallery?0x493428:0x553e2e
       k.rod(c,base(top),top,shelter?.126:.086,shelter?.119:.083,level===1?4:8)
       if(level===2&&shelter){
          k.rod(0x796955,base(top),at(0,.452),.178,.164,7)
          k.rod(c,at(0,eave-1.115),at(.266,eave-.181),.059,.071,5)
          k.rod(c,at(0,eave-1.115),at(0,eave-.106,.751),.049,.052,5)
       }
    }
    k.rod(log,top,end,.134,.133,5)
    if(len<.63||shelter)continue
    const baseH=eave*.252,head=eave*.833
    const m=min(.229,.109/len)
    for(const sign of [-1,1]){
       const q=sign*.029
       const c=seed<.476?0x303835:0x303d3d
       k.face(c,at(m,baseH,q),at(1-m,baseH,q),at(1-m,head,q),at(m,head,q))
    }
    if(level===2){
       k.rod(ties,at(0,.279),at(1,.279),.059,.061,4)
       const n=ceil(len/.856)
       for(let j=1;j<n;j++)k.rod(log,at(j/n,baseH),at(j/n,head),.028,.028,4)
       for(const t of [.374,.686,.825]){
          k.rod(0x6b4f35,at(0,t*eave),at(1,t*eave),.059,.062,4)
       }
       for(const sign of [-1,1]){
          const d=sign*.407
          k.face(roof,at(0,head+.121),at(0,head-.021,d),at(1,head-.021,d),at(1,head+.121))
       }
    }
 }
}
export function reserveBuildings(sg,custom){
 const set=new Map(),list=[]
 const put=(tile,q)=>{
   if(!set.has(tile))set.set(tile,[])
   set.get(tile).push(q);list.push(q)
 }
 for(let j of [24895,24897,24898, ...Array.from({length:7},(_,i)=>24900+i),
               ...Array.from({length:57},(_,i)=>25691+i),
               ...Array.from({length:17},(_,i)=>26689+i),27400]){
    const f=sg.buildings[j]
    if(!f||f.flags&1||custom.has(j)||f.type===4&&j!==24895||j===25700)continue
    if(f.x< -10221||f.x> -9274||f.z< -14600||f.z> -13760)continue
    const q=survey(sg,f)
    if(q)put(sg.tile(f.x,f.z),q)
 }
 return {
    list,
    clear(x,z){
       for(const q of list){
          const f=q.f
          if(f.left<x&&f.right>x&&f.top<z&&f.bottom>z&&contains(f,x,z))return true
       }
       return false
    },
    draw(tile,k,level){
       for(const q of set.get(tile)||[])hut(k,q,level)
    }
 }
}
