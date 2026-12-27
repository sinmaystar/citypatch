import * as T from 'three'
import {CityKit,hash,tau} from '../structures/kit.js'
import {drawCourts,drawNets} from './surfaces.js'
import {courtSceneryMaterial} from './scenery.js'
const {sin,cos,min,max,PI}=Math
const cream=0xe2e5da,steel=0x899395,iron=0x384042,orange=0xd54516,red=0xb54136
function frame(k,q,side=1){
 const p=(u,h,v)=>{
   const a=q.point(u,v*side,h)
   return [a.x,a.y,a.z]
 }
 const block=(c,u,h,v,w,y,l)=>k.box(c,...p(u,h,v),w,y,l,q.yaw)
 const tube=(c,a,b,w,n=6)=>k.rod(c,p(...a),p(...b),w,w,n)
 return {p,block,tube}
}
function basket(k,q,side,near){
 const {block,tube}=frame(k,q,side),b=q.length*.5,pole=b+.225,board=b-1.2,hoop=b-1.575
 const white=0xeff2e9,mark=0x1c2d38
 const paint=hash(q.x,q.z,92)<.48?0x3c6066:0x697c85
 block(steel,0,.032,pole,.372,.061,.391)
 block(paint,0,1.652,pole,.196,3.301,.183)
 block(paint,0,3.26,b-.474,.151,.143,1.502)
 tube(paint,[0,2.139,pole],[0,3.219,board+.148],.058)
 block(white,0,3.425,board+.025,1.8,1.05,.05)
 for(const u of [-.869,.869])block(mark,u,3.425,board-.003,.051,1.041,.009)
 for(const h of [2.93,3.92])block(mark,0,h,board-.003,1.77,.049,.009)
 for(const u of [-.27,.27])block(mark,u,3.275,board-.004,.049,.45,.009)
 for(const h of [3.075,3.475])block(mark,0,h,board-.004,.58,.049,.009)
 block(orange,0,3.03,board-.08,.166,.062,.155)
 block(orange,0,3.02,board-.023,.209,.148,.044)
 let last
 const ring=near?32:14
 for(let i=0;i<=ring;i++){
   const a=tau*i/ring,at=[.234*cos(a),3.041,hoop+.234*sin(a)]
   if(i)tube(orange,last,at,near?.009:.016,near?7:4)
   last=at
 }
 if(!near)return
 for(const side of [-1,1]){
   const u=side*.521
   block(paint,u,3.414,board+.071,.048,.875,.056)
   for(const t of [-1,1]){
      tube(paint,[0,3.254,b-.374],[u,3.417+.375*t,board+.077],.029)
      tube(steel,[.136*side,.052,pole+.146*t],[.136*side,.098,pole+.146*t],.023)
   }
   tube(iron,[.071*side,3.018,board-.152],[.158*side,3.04,hoop+.169],.008)
   tube(orange,[.071*side,2.969,board-.055],[.116*side,3.041,hoop+.202],.013)
 }
 // Twelve hooks, four diamond courses, narrower at the exit.
 const radii=[.23,.199,.159,.136,.133,.146],heights=[3.028,2.94,2.828,2.74,2.657,2.606]
 const point=(i,j)=>{
    const a=(i+(j%2)*.5)*PI/6,r=radii[j]
    return [cos(a)*r,heights[j],hoop+sin(a)*r]
 }
 for(let i=0;i<12;i++){
   const a=point(i,0)
   tube(iron,[a[0],3.04,a[2]],a,.004,4)
   for(let j=1;j<6;j++)for(const s of [0,j%2?-1:1])tube(cream,point(i,j-1),point(i+s,j),.00326,3)
 }
}
function racket(k,q,near){
 const {block,tube}=frame(k,q),w=q.net.halfWidth,tennis=q.kind==='tennis'
 const paint=tennis?0x355245:hash(q.x,q.z,47)<.61?0x315f67:0x844b3f
 for(const side of [-1,1]){
   const u=side*w,h=q.net.postHeight
   tube(steel,[u,-.042,0],[u,.031,0],.107,8)
   tube(paint,[u,.03,0],[u,h,0],.038,8)
   tube(cream,[u,h-.047,0],[u,h,0],.041,8)
   for(const h0 of [.093,.431,.896])tube(cream,[u,h0*h-.028,0],[u,h0*h+.024,0],.039,8)
   if(near){
     for(const t of [.188,.795,.957])tube(steel,[u,h*t-.03,0],[u,h*t+.018,0],.042,8)
     tube(iron,[u,h-.224,0],[u+side*.095,h-.224,0],.013)
     tube(steel,[u+side*.095,h-.224,0],[u+side*.095,h-.282,.05],.009)
     block(cream,u-side*.016,(q.net.bottom+h)*.5,0,.027,h-q.net.bottom,.012)
   }
 }
 if(near)return
 let last
 const n=6
 for(let i=0;i<=n;i++){
   const a=(i*2/n-1)*w,y=q.net.top(a)
   if(i){
     for(const s of [-1,1]){
        const p=(x,h)=>framePoint(q,x,h,s*.0037)
        k.face(cream,p(a,y),p(last.u,last.y),p(last.u,last.y-.0375),p(a,y-.0375))
     }
     if(near)tube(iron,[a,q.net.bottom,.003],[last.u,q.net.bottom,.003],.005,4)
   }
   last={u:a,y}
 }
 if(near&&tennis)block(cream,0,.457,0,.052,.914,.012)
}
function framePoint(q,u,h,v){
 const p=q.point(u,v,h)
 return [p.x,p.y,p.z]
}
function workout(k,q,near){
 const {block,tube}=frame(k,q)
 const w=min(2.84,q.w*.614),l=min(2.41,q.l*.625),v=.184*q.l
 const yellow=0xf0b132,paint=hash(q.x,q.z,25)<.54?0x3e7685:0x638080
 for(const s of [-1,1]){
    for(const z of [-.572,.572]){
      tube(paint,[s*.562,0,v+z],[s*.562,1.353,v+z],.067)
      tube(yellow,[s*.562,1.32,v+z],[s*.562,1.374,v+z],.074)
      tube(iron,[s*.562,0,v+z],[s*.562,.09,v+z],.104)
    }
    tube(yellow,[s*.562,1.339,v-.572],[s*.562,1.339,v+.572],.035)
 }
 if(!near)return
 for(let i=0;i<4;i++)tube(steel,[-.553,.26+i*.278,v+.56],[.553,.26+i*.278,v+.56],.025)
 for(const s of [-1,1]){
    const u=s*w
    tube(paint,[u,-.02,-l],[u,1.481,-l],.068)
    tube(yellow,[u,1.447,-l],[u,1.505,-l],.076)
    tube(yellow,[u-.341,1.114,-l],[u+.341,1.114,-l],.024)
    for(const a of [-.195,.195]){
      tube(steel,[u,1.029,-l],[u+a,.217,-l+.311],.031)
      block(iron,u+a,.207,-l+.357,.161,.058,.357)
      block(yellow,u+a,.179,-l+.357,.183,.023,.371)
    }
 }
}
function playground(k,q,near){
 const {block,tube,p}=frame(k,q),v=.184*q.l
 const roof=hash(q.x,q.z,718)<.58?0xb94727:0x1c7a82,paint=0xe0af38
 for(const u of [-.603,.603])for(const z of [-.63,.63]){
   tube(0x42767c,[u,-.056,v+z],[u,2.763,v+z],.063)
   tube(iron,[u,-.03,v+z],[u,.128,v+z],.078)
 }
 block(0x405b64,0,1.204,v,1.297,.123,1.369)
 for(let i=0;i<4;i++){
    const a=PI*.5*i+PI*.25,b=a+PI*.5
    k.face(roof,p(0,3.311,v),p(1.19*cos(a),2.61,v+1.19*sin(a)),p(1.19*cos(b),2.61,v+1.19*sin(b)))
 }
 for(const u of [-.603,.603]){
   block(paint,u,1.708,v,.083,.891,1.252)
   tube(roof,[u,2.169,v-.63],[u,2.169,v+.63],.044)
 }
 const run=min(3.716,q.l+v-.244)
 let last
 for(let i=0;i<=10;i++){
    const t=i*.1,h=1.267-1.067*t*t*(3-2*t),z=v-.546-(run-.546)*t
    if(i){
       k.face(paint,p(-.371,h,z),p(.371,h,z),p(.371,last.h,last.z),p(-.371,last.h,last.z))
       for(const u of [-.371,.371]){
         k.face(roof,p(u,h,z),p(u,h+.151,z),p(u,last.h+.151,last.z),p(u,last.h,last.z))
         if(near)tube(roof,[u,h+.152,z],[u,last.h+.152,last.z],.032,5)
       }
    }
    last={h,z}
 }
 for(const s of [-1,1])tube(roof,[s*.413,0,v+1.452],[s*.413,1.484,v+.627],.036)
 for(let j=0;j<6;j++)tube(paint,[-.425,.2*j+.16,v+1.36-.111*j],[.425,.2*j+.16,v+1.36-.111*j],.041)
}
function benches(k,q,model,near){
 const {tube,p,block}=frame(k,q)
 const blue=hash(q.x,q.z,781)<.818?0x2d74ac:0x448a8a
 for(const {u,v,low,side} of q.seats){
   const line=(x,h,z)=>p(u+side*x,low+h,v+z)
   block(iron,u,low+.327,v,.142,.081,2.219)
   for(const s of [-1,1]){
      block(steel,u,low+.139,v+s*.804,.122,.367,.124)
      block(iron,u,low+.021,v+s*.804,.301,.043,.199)
   }
   for(let i=0;i<4;i++){
      const t=(i-1.5)*.555
      const bed=[[-.234,.407],[-.179,.455],[.044,.436],[.128,.456],[.183,.51],[.226,.731],[.237,.812],[.271,.834]]
      for(let j=1;j<bed.length;j++){
         const [x0,h0]=bed[j-1],[x1,h1]=bed[j]
         const w=near&&j===bed.length-1?.224:.249
         k.face(blue,line(x0,h0,t-.249),line(x0,h0,t+.249),line(x1,h1,t+w),line(x1,h1,t-w),j<3?1.083:.872)
      }
      if(!near)continue
      for(const s of [-1,1]){
         tube(iron,[u+side*.181,low+.378,v+t+.13*s],[u+side*.234,low+.741,v+t+.13*s],.021)
         block(steel,u,low+.381,v+t+.13*s,.372,.038,.034)
      }
      const a=q.point(u,v+t,low)
      ;(model.bankSeats??=new Map()).set(a.x+','+a.z,{...a,yaw:Math.atan2(-q.rx*side,q.rz*side),height:.447,single:true})
   }
 }
 for(const {u,v,low,h,side,reach} of q.masts){
   const top=low+h
   tube(steel,[u,low-.068,v],[u,top+.219,v],.071,near?9:5)
   tube(iron,[u,low,v],[u,low+.457,v],.096)
   tube(steel,[u,top+.117,v],[u-reach*side,top+.117,v],.053)
   tube(steel,[u,top-.617,v],[u-reach*side*.711,top+.113,v],.027)
   for(const s of [-1,1]){
      block(iron,u-reach*side,top+.128,v+s*.224,.479,.184,.414)
      block(cream,u-reach*side,top+.017,v+s*.224,.437,.041,.377)
   }
   if(!near)continue
   block(iron,u,low+1.009,v,.168,.517,.199)
   block(steel,u-.088*side,low+1.009,v,.018,.441,.152)
   for(let i=-3;i<=3;i++)block(steel,u-reach*side+i*.052,top+.236,v,.025,.044,.794)
 }
}
const hardware=new WeakMap()
function hardwareMaterial(model){
 if(hardware.has(model))return hardware.get(model)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 courtSceneryMaterial(model.courts,'hardware',mat,s=>{
   s.uniforms.courtAfter=model.uniforms.sgNight
   s.fragmentShader='uniform float courtAfter;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float retro=smoothstep(.5,.8,min(diffuseColor.g,diffuseColor.b));
     float edge=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
     totalEmissiveRadiance+=courtAfter*diffuseColor.rgb*(.116+.221*retro+.226*edge);
   `)
 })
 hardware.set(model,mat)
 return mat
}
export function drawCourtTile(root,model,list,level=2){
 if(!list||level===0)return
 drawCourts(root,model,list)
 const k=new CityKit(),near=level===2
 for(const q of list){
   // The slab wraps down to the reshaped ground, including at oblique edges.
   const r=q.kind==='fitness'||q.kind==='play'?min(1.61,q.w*.442):.054
   let last
   for(let i=0;i<4;i++)for(let j=0;j<=(r>.1?6:1);j++){
      const a=(i+j/(r>.1?6:1))*PI*.5
      const x=(i===0||i===3?1:-1)*(q.w-r)+r*cos(a),z=(i<2?1:-1)*(q.l-r)+r*sin(a)
      const low=framePoint(q,x,-.217,z),high=framePoint(q,x,0,z)
      if(last)k.face(0x97978b,last.low,last.high,high,low)
      last={low,high}
   }
   k.face(0x97978b,last.low,last.high,framePoint(q,q.w,0,q.l-r),framePoint(q,q.w,-.217,q.l-r))
   if(q.seats)benches(k,q,model,near)
   if(q.hoops.length)for(const h of q.hoops)basket(k,q,h.side,near)
   else if(q.net)racket(k,q,near)
   else if(q.kind==='fitness')workout(k,q,near)
   else if(q.kind==='play')playground(k,q,near)
 }
 k.put(root,'Community • sports',true,hardwareMaterial(model))
 if(near)drawNets(root,model,list)
}
