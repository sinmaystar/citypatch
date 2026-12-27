
// Singapore River heritage crossings. The watertight deck, timber or
// asphalt wearing course, ironwork and plaques share a surveyed frame.
import {CityKit,tau,hash} from './kit.js'
import {canopyShade} from '../places/plants/flora-shade.js'
import {plate} from '../../../src/models/materials/stone.js'
import * as T from 'three'
const {sin,cos,hypot,PI,max,min,abs,ceil,round,sqrt}=Math
const chalk=0xe0dfd5,zinc=0xc9c9c1,pale=0xd3d4c8,steel=0x969f9b,grey=0x858884
const dark=0x505654,grit=0xa9a79d,rail=0x34453e,stone=0xbab6a7,base=0x928f85
const patina=0x435448,brass=0xa08451,bronze=0x4c4132,opal=0xe9ebdc
const interp=(a,b,t)=>a+(b-a)*t
function local(k,B,labels,level){
 const {p,yaw}=B
 const P=(u,h,t)=>p(u,t,h)
 const box=(c,u,h,t,w,l,d)=>k.box(c,...P(u,h,t),w,l,d,yaw)
 const rod=(c,A,C,r,R=r,n=5)=>k.rod(c,P(...A),P(...C),r,R,n)
 const face=(c,A,C,D,E,tint)=>k.face(c,P(...A),P(...C),P(...D),E?P(...E):undefined,tint)
 // Rectangular sections, including square flanges with a contrasting web.
 // Use the local normal of the member rather than a fixed vertical depth.
 const girder=(c,A,C,w,h,flange=false)=>{
   const [u,y,t]=A,[v,Y,T]=C
   const du=v-u,dt=T-t,dh=B.y(v,T)+Y-y-B.y(u,t)
   const measure=hypot(du,dt)
   if(measure<.001){box(c,u,(y+Y)*.5,t,w,abs(Y-y),h);return}
   const l=hypot(measure,dh),dx=du/measure,dz=dt/measure
   const pt=(u,h,t,x,b)=>P(u+dz*x-dx*b*dh/l,h+b*measure/l,t-dx*x-dz*b*dh/l)
   const cap=(width,a,b,col)=>{
     const r=width*.5
     const q=[pt(...A,-r,a),pt(...A,r,a),pt(...A,r,b),pt(...A,-r,b)]
     const f=[pt(...C,-r,a),pt(...C,r,a),pt(...C,r,b),pt(...C,-r,b)]
     for(let j=0;j<4;j++){const m=(j+1)%4;k.face(col,q[j],f[j],f[m],q[m],j===0?.77:1)}
     k.face(col,q[0],q[1],q[2],q[3]);k.face(col,f[3],f[2],f[1],f[0])
   }
   if(flange&&level===2){
     const b=h*.5,r=min(h*.163,.0731)
     cap(w*.64,-b+r,b-r,c);cap(w,-b,-b+r,pale);cap(w,b-r,b,chalk)
   }else cap(w,-h*.5,h*.5,c)
 }
 const plaque=(name,u,h,t,w,d,sign,style=1)=>{
    box(bronze,u,h,t,w+.093,d+.086,.059)
    const a=u+w*.5*sign,b=u-w*.5*sign,v=t+.036*sign
    labels.label(name,style,P(a,h-.5*d,v),P(b,h-.5*d,v),P(b,h+.5*d,v),P(a,h+.5*d,v))
 }
 const sideTag=(name,u,h,t,w,d,sign)=>{
   box(dark,u,h,t,.079,d+.153,w+.243)
   const a=t-sign*w*.5,b=t+sign*w*.5,x=u+sign*.047
   labels.label(name,2,P(x,h-d*.5,a),P(x,h-d*.5,b),P(x,h+d*.5,b),P(x,h+d*.5,a))
 }
 return {k,B,box,P,rod,girder,face,plaque,sideTag,level,near:level===2}
}
let concrete
function material(){
 if(concrete)return concrete
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.678,metalness:.058})
 const surface=plate('rock'),asphalt=plate('asphalt')
 if(!surface||!asphalt)return concrete=m
 m.onBeforeCompile=s=>{
   s.uniforms.wallStone={value:surface};s.uniforms.riverGrit={value:asphalt}
   s.vertexShader='varying vec3 spanPt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     spanPt=position;
   `)
   s.fragmentShader='uniform sampler2D wallStone,riverGrit; varying vec3 spanPt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 wN=abs(normalize(cross(dFdx(spanPt),dFdy(spanPt))));
      vec2 sp=wN.y>.69?spanPt.xz:vec2(wN.x>wN.z?spanPt.z:spanPt.x,spanPt.y);
      float bore=texture2D(wallStone,sp*.471).b-.50;
      float grit=texture2D(riverGrit,sp*1.057+vec2(.757,.01)).b-.50;
      float damp=1.-smoothstep(.246,.982,spanPt.y+.207*bore);
      float streak=.5+.13*sin(sp.x*5.31)+.24*sin(sp.x*2.62+sp.y*.029);
      diffuseColor.rgb*=clamp(.954+grit*.771+bore*.289,.693,1.281);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.589,.521),damp*min(1.,.72+streak));
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=.272;')
 }
 canopyShade(m,'spanPt')
 return concrete=m
}
function lantern(F,u,h,t,s=.88,hang=false,white=false){
 const {rod,level}=F,C=white?dark:patina
 if(!level)return
 F.B.emitters?.push([...F.P(u,h+.397*s,t),s])
 const pt=a=>[u,h+a*s,t]
 const band=(a,b,r,R,C)=>rod(C,pt(a),pt(b),s*r,s*R,level===2?8:5)
 band(-.024,.121,.13,.214,C)
 band(.105,.189,.258,.251,C)
 band(.18,.604,.199,.304,opal)
 band(.591,.672,.367,.34,C)
 band(.67,.877,.317,.092,C)
 band(.875,1.033,.077,.017,C)
 if(level===2)for(let j=0;j<4;j++){
   const a=tau*(j+.5)/4
   rod(C,[u+cos(a)*s*.213,h+.158*s,t+sin(a)*s*.213],[u+cos(a)*s*.316,h+.61*s,t+sin(a)*s*.316],.021*s,.02*s,5)
 }
 if(hang)rod(C,pt(1.022),pt(1.657),.031*s)
}
function lamp(F,u,t,h=3.238,arms=false,lift=.121){
 const {level,rod,box}=F
 if(!level)return
 const part=(a,b,r,R,c)=>rod(c,[u,lift+a,t],[u,lift+b,t],r,R,F.near?9:5)
 part(-.151,.228,.184,.183,patina)
 part(.22,.407,.194,.153,bronze)
 part(.402,.962,.149,.097,patina)
 part(.941,h,.087,.055,patina)
 if(F.near){
   for(const y of [.33,.918,1.23,h-.67,h-.52,h-.136])part(y,y+.08,.116,.117,bronze)
   for(const s of [-1,1])box(0x536860,u+.112*s,lift+.551,t,.029,.424,.107)
 }
 lantern(F,u,h+lift,t,.927)
 if(arms)for(const sign of [-1,1]){
   const v=t+.632*sign
   rod(bronze,[u,h-.712+lift,t],[u,h-.395+lift,v],.031)
   rod(patina,[u,h-.466+lift,t],[u,h-.391+lift,v],.055)
   lantern(F,u,h-.395+lift,v,.739)
 }
}
function endBlock(F,u,t,w,d,height,shallow=false){
 const {box,level}=F
 if(shallow)box(0x98998f,u,.089,t,w+.231,.427,d+.241)
 else box(0x918c81,u,-1.167,t,w+.289,2.934,d+.312)
 box(grit,u,height*.5,t,w,height,d)
 for(const [h,m,r] of [[.219,.347,.179],[.442,.134,.122],[height-.313,.086,.056],[height-.153,.182,.147],[height,.069,.187]])
   box(h>.45?chalk:pale,u,h,t,w+m,r,d+m)
 if(level)for(let i=1;i<height/.428-1;i++)box(0x8c8c80,u,.137+.433*i,t,w+.017,.022,d+.019)
}
function fence(F,u,begin,end,ornate,side){
 const {rod,girder,level,B,near,face}=F
 const metal=ornate?rail:F.B.id==='Anderson'?pale:zinc
 const n=ceil((end-begin)/(near?2.337:4.672)),d=(end-begin)/n
 const h=B.curb?.121:.041
 for(let j=0;j<=n;j++){
   const t=begin+j*d,v=t+d
   if(level){
     rod(metal,[u,h-.037,t],[u,h+1.121,t],.062,.058,5)
     if(near)rod(grey,[u,h-.052,t],[u,h+.173,t],.108,.078,4)
   }
   if(j===n)break
   if(!level){face(metal,[u,h,t],[u,h,v],[u,h+.472,v],[u,h+.472,t]);continue}
   for(const y of near?[.109,.241,.949,1.114]:[.221,1.104])rod(metal,[u,h+y,t],[u,h+y,v],y>1?.056:.029)
   if(!near)continue
   if(ornate){
     const N=3
     for(let l=0;l<N;l++){
       const q=t+d*(l+.5)/N
       const pt=a=>[u,h+.598+.311*sin(a),q+cos(a)*d*.427/N]
       for(let b=0;b<8;b++)rod(rail,pt(tau*b/8),pt(tau*(b+1)/8),.021,.021,4)
       rod(rail,[u,h+.214,q],[u,h+.966,q],.019,.019,4)
     }
   }else if(B.id==='Esplanade'){
     for(let l=1;l<=2;l++)rod(steel,[u,h+.179,t+l*d/3],[u,h+1.105,t+l*d/3],.026)
     for(const y of [.526,.747])rod(steel,[u,h+y,t],[u,h+y,v],.021)
   }else for(let l=0;l<3;l++){
     const a=t+l*d/3,b=a+d/3
     rod(metal,[u,h+.218,a],[u,h+.963,b],.026,.026,4)
     rod(metal,[u,h+.217,b],[u,h+.964,a],.026,.026,4)
   }
 }
}
function support(F,t,s,breadth,depth=1.737){
 const {B,box,rod}=F,h=B.y(s,t)
 const bottom=max(4.661,h+3.251)
 box(0x8d9088,s,-(bottom+.639)*.5,t,breadth,bottom-.639,depth)
 box(0x5c685c,s,.117-h,t,breadth+.044,.561,depth+.04)
 box(base,s,-1.118,t,breadth+.424,.316,depth+.362)
 box(stone,s,-.958,t,breadth+.976,.323,depth+.461)
 for(const dir of [-1,1]){
   const u=s+dir*breadth*.5
   rod(0x989991,[u,-bottom,t],[u,-.981,t],depth*.499,depth*.499,8)
 }
}
function structure(F,paving){
 const {B,k,P,level,box,face,rod,near}=F
 const {w,start,end,curb,id,d}=B
 const es=id==='Esplanade',col=id==='Coleman',read=id==='Read'
 const parts=es?[0,35,68,105,173,209,247,290]:col?[10,30,58,75]:read?[4,22,41,d-10.241]:[3.75,d-3.75]
 const n=ceil((end-start)/(level?2.341:5.11))
 const underside=t=>{
   if(es||col||read){
     let radius=1
     for(let j=1;j<parts.length;j++)if(t<parts[j]&&t>=parts[j-1]){
       const a=parts[j-1],b=parts[j]
       radius=abs(2*(t-a)/(b-a)-1);break
     }
     return (es?.968:.737)+(es?1.871:1.077)*radius**2.31
   }
   return id==='Elgin'?.687:.61
 }
 for(let j=0;j<n;j++){
   const a=interp(start,end,j/n),b=interp(start,end,(j+1)/n)
   const h=underside(a),H=underside(b)
   // Span slab, edge mouldings, the splayed arch profile and soffit.
   for(const s of [-1,1]){
     const L=s*w,C=curb*s,inside=es?s*.576:0
     const u=es?s*(w-3.291):L
     face(0x928d83,[inside,-h,a],[inside,-H,b],[u,-H,b],[u,-h,a])
     face(0xaaa79b,[inside,-h,a],[inside,-H,b],[inside,-.023,b],[inside,-.023,a])
     face(0xc1c0b5,[u,-h,a],[u,-H,b],[L,-.487,b],[L,-.487,a])
     face(0xb3b1a6,[L,-.497,a],[L,-.497,b],[L,.069,b],[L,.069,a])
     face(chalk,[L,-.323,a],[L,-.323,b],[L,-.143,b],[L,-.143,a])
     if(curb){
       face(grit,[C,-.043,a],[C,-.043,b],[C,.131,b],[C,.131,a])
       face(chalk,[L,.041,a],[L,.041,b],[L,.129,b],[L,.129,a])
       const cols=near?ceil((w-curb)/1.626):1
       for(let q=0;q<cols;q++){
         const A=interp(C,L,q/cols),D=interp(C,L,(q+1)/cols)
         paving.footway(P(A,.119,a),P(D,.119,a),P(D,.119,b),P(A,.119,b),a,b,B)
       }
     }
     if(es){
       const t=s*1.624
       face(0x77786e,[inside,.125,a],[inside,.125,b],[t,.125,b],[t,.125,a])
       face(pale,[t,.117,a],[t,.117,b],[t,.318,b],[t,.318,a])
       face(zinc,[t,.319,a],[t,.319,b],[t-s*.213,.319,b],[t-s*.213,.319,a])
     }
     // Base below the painted ribbons. The low inset prevents grazing
     // z-fighting along crown changes and at the asymmetric slip road.
     if(B.slice){
       const point=(u,t)=>{const [x,,z]=P(u,0,t);return [x,z]}
       B.slice([point(inside,a),point(inside,b),point(C,b),point(C,a)],poly=>{
         const corners=poly.map(([x,z])=>[x,B.road(x,z)-.075,z])
         for(let i=2;i<corners.length;i++)k.face(0x565753,corners[0],corners[i-1],corners[i])
       })
     }else face(0x565753,[inside,-.075,a],[inside,-.075,b],[C||L,-.075,b],[C||L,-.075,a])
   }
   if(!col){
     const lanes=id==='Anderson'||read?1:2
     for(let q=0;q<lanes;q++){
       const A=read?-w:id==='Anderson'?-curb:q===0?-curb:es?1.632:.662
       const D=read?w:id==='Anderson'?curb:q===0?(es?-1.632:-.662):curb
       paving.ribbon(P(A,0,a),P(D,0,a),P(D,0,b),P(A,0,b),a,b,(D-A)*.5,
          read?4.264:id==='Anderson'?3.638:es?.338:1.263)
     }
     if(id==='Elgin')face(0x938e84,[-.693,.111,a],[-.693,.111,b],[.693,.111,b],[.693,.111,a])
   }
 }
 for(const t of parts){
   if(es){
     if(t<4||t>d-4)continue
     for(const s of [-1,1])support(F,t,s*10.013,12.741,2.254)
   }else if(col){
     for(const s of [-1,1])support(F,t,s*10.651,15.786,1.838)
   }else support(F,t,0,2*w-2.75,read?1.589:2.339)
 }
 for(const side of [-1,1]){
    const u=(w-.182)*side
    const ranges=read?[[start,d-6.102]]:es&&side<0?[[start,139.472],[142.219,end]]:col&&side<0?[[start,58.703],[76.164,end]]:[[start,end]]
    for(const [a,b] of ranges)fence(F,u,a,b,col,side)
 }
}


// Anderson's portals are paired rusticated pedestrian archways flanking
// the fluted central pier. The open keystone section is real geometry.
function portal(F,u,t,side,sign){
 const {rod,box,face,level,near,plaque}=F
 const r=1.346,H=2.683,R=1.863
 for(const s of [-1,1]){
   const x=u+1.851*s
   endBlock(F,x,t,1.052,1.423,4.978)
   if(level)for(const v of [-1,1]){
     const y=t+v*.734
     box(0x999689,x,1.818,y,.696,1.878,.063)
     box(0xc4beac,x,1.816,y+v*.049,.594,1.781,.041)
     if(near)for(const dx of [-.207,0,.207])box(0xafab9e,x+dx,1.821,y+v*.077,.058,1.732,.034)
   }
 }
 const n=level?15:9
 for(let j=0;j<n;j++){
   const a=j*PI/n,b=(j+1)*PI/n
   const pt=(a,h,d)=>[u+h*cos(a),H+h*sin(a),t+d]
   face(0x99978b,pt(a,r,-.711),pt(a,r,.711),pt(b,r,.711),pt(b,r,-.711))
   for(const s of [-1,1]){
     const d=s*.715,A=pt(a,r,d),B=pt(b,r,d)
     face(0xada99a,A,B,[B[0],4.9,t+d],[A[0],4.9,t+d])
     if(!level)continue
     const q=R+(j===7?.237:0)
     const v=abs(j-7)<1?.903:.798
     face(j%2?stone:pale,pt(a,r+.026,s*v),pt(b,r+.026,s*v),pt(b,q,s*v),pt(a,q,s*v))
     face(zinc,pt(a,q,s*v),pt(b,q,s*v),pt(b,q,d),pt(a,q,d))
     face(base,pt(a,r,d),pt(b,r,d),pt(b,r,s*v),pt(a,r,s*v))
     if(near)rod(grit,pt(a,r,s*v),pt(a,q,s*v),.016,.019,4)
   }
 }
 box(stone,u,4.721,t,4.274,.613,1.417)
 box(0xa7a393,u,5.019,t,4.854,.197,1.728)
 box(chalk,u,5.171,t,5.03,.143,1.846)
 box(stone,u,5.464,t,4.489,.48,1.465)
 box(pale,u,5.753,t,4.638,.121,1.692)
 if(level){
   plaque('ANDERSON BRIDGE',u,5.489,t+sign*.756,3.188,.376,sign,2)
   const x=u+side*1.838
   lamp(F,x,t,1.053,false,5.787)
 }
}
function anderson(F){
 const {B,box,face,girder,rod,level,near,plaque}=F
 const m=B.curb,N=14,d=B.d
 const route=j=>2.471+(d-4.942)*j/N
 const arc=j=>1.219+7.676*(1-(2*j/N-1)**2)
 const pt=(u,j,offset=0)=>[u,arc(j)+offset,route(j)]
 for(const sign of [-1,1]){
   const t=sign<0?1.94:d-1.94
   for(const side of [-1,1])portal(F,9.584*side,t,side,sign)
   endBlock(F,0,t,1.169,1.446,5.833)
   box(stone,0,6.028,t,1.083,.347,1.31)
   box(chalk,0,6.266,t,1.277,.147,1.521)
   if(level){
     for(const s of [-1,1]){
       const a=t+.761*s
       box(0x918f83,0,3.727,a,.933,2.747,.097)
       for(let i=-2;i<=2;i++)box(pale,.176*i,3.727,a+s*.061,.124,2.781,.097)
     }
     lamp(F,0,t,1.084,false,6.322)
     plaque('1910',0,1.949,t+sign*.764,.889,.41,sign,2)
     plaque('ANDERSON',0,1.382,t+sign*.764,1.037,.328,sign)
     for(const s of [-1,1])for(let i=0;i<4;i++){
       const u=s*(1.462+1.727*i),v=t+sign*1.52
       rod(rail,[u,-.037,v],[u,.872,v],.089,.062,7)
       rod(brass,[u,.72,v],[u,.79,v],.071,.071,7)
     }
   }
 }
 for(const u of [-m,0,m]){
   for(let j=0;j<=N;j++){
     const t=route(j),Y=arc(j)
     box(pale,u,Y*.505,t,.364,Y,.374)
     box(0xa4aba3,u,.622,t,.481,1.109,.529)
     if(level){
       for(const sign of [-1,1]){
         const v=u+.201*sign
         box(chalk,v,Y*.501,t,.063,Y,.484)
         if(!near)continue
         for(const h of [.741,1.643,Y-.518])for(const dt of [-.153,.158]){
           const w=v+.051*sign
           rod(steel,[v,h,t+dt],[w,h,t+dt],.032,.026,5)
         }
       }
       box(0xb6bbb6,u,Y-.131,t,.548,.817,.774)
       box(chalk,u,.984,t,.503,.127,.615)
     }
     if(j===N)continue
     const b=route(j+1)
     girder(0xb2b8b0,[u,.284,t],[u,.284,b],.481,.477,near)
     for(let l=0;l<2;l++)girder(pale,pt(u,j+l*.5),pt(u,j+(l+1)*.5),.427,.512,true)
     const inverted=j<N*.5
     const A=pt(u,j+(inverted?1:0),-.309),D=[u,.513,inverted?t:b]
     if(level){
       for(const v of [-.172,.172])girder(zinc,[u+v,A[1],A[2]],[u+v,D[1],D[2]],.082,.212)
       if(near){
         const seg=(l,v)=>[u+v,interp(A[1],D[1],l),interp(A[2],D[2],l)]
         const M=ceil(hypot(A[1]-D[1],b-t)/.384)
         for(let a=0;a<M;a++)rod(pale,seg(a/M,a%2?.173:-.173),seg((a+1)/M,a%2?-.173:.173),.036,.036,4)
       }
     }else girder(zinc,A,D,.287,.263)
     if(!near||u===0)continue
     // The lower handrail has a continuous diagonal iron lattice.
     for(const h of [.653,1.163])rod(pale,[u,h,t],[u,h,b],.052)
     for(let r=0;r<8;r++){
       const a=interp(t,b,r/8),c=interp(t,b,(r+1)/8)
       rod(zinc,[u,.651,a],[u,1.156,c],.023,.023,4)
       rod(chalk,[u,.651,c],[u,1.156,a],.023,.023,4)
     }
   }
 }
 for(let j=2;j<=N-2;j++){
    const y=arc(j),t=route(j)
    for(const side of [-1,1]){
      const u=m*side
      const P=(v,h)=>[u*v,y+h,t]
      girder(pale,P(0,-.624),P(1,-.624),.309,.249,true)
      girder(chalk,P(0,-.116),P(1,-.116),.382,.208)
      girder(zinc,P(0,-1.585),P(.22,-.658),.218,.153)
      girder(zinc,P(1,-1.585),P(.78,-.658),.218,.153)
      if(!level)continue
      if(near)for(let i=0;i<18;i++){
         const a=i/18,b=(i+1)/18
         rod(zinc,P(a,i%2?-.604:-.149),P(b,i%2?-.149:-.604),.039,.039,4)
      }
      if(j%2===1)lantern(F,u*.5,y-1.858,t,.791,true)
      if(j<N-2){
        const v=route(j+1),z=arc(j+1)
        rod(pale,P(0,-.088),[u,z-.085,v],.065)
        rod(pale,P(1,-.088),[0,z-.085,v],.065)
      }
    }
 }
}
function elgin(F){
 const {B,level,near,girder,box,rod,plaque,sideTag}=F
 const d=B.d,W=B.curb,N=16
 const t=j=>2.462+(d-4.924)*j/N
 const arch=j=>.916+7.913*(1-(2*j/N-1)**2)
 for(const u of [-W,0,W]){
   for(let j=0;j<=N;j++){
     const y=arch(j),v=t(j)
     box(pale,u,y*.514,v,.342,y,.481)
     if(level){
       for(const dir of [-1,1])box(chalk,u+dir*.201,y*.473,v,.077,y*.867,.521)
       box(zinc,u,.531,v,.598,.884,.763)
     }
     if(j===N)break
     for(let q=0;q<2;q++){
       const a=j+q*.5,b=a+.5
       girder(0xd0d0c3,[u,arch(a),t(a)],[u,arch(b),t(b)],.769,.786)
       if(level)for(const sign of [-1,1])
         girder(chalk,[u+.374*sign,arch(a)+.224,t(a)],[u+.374*sign,arch(b)+.224,t(b)],.088,.171)
     }
     girder(grit,[u,.326,v],[u,.326,t(j+1)],.619,.434)
   }
   for(const side of [-1,1]){
     const a=side>0?d-2.484:2.484
     endBlock(F,u,a,1.137,1.983,1.961)
     box(grit,u,2.236,a,1.008,.468,1.369)
     box(pale,u,2.542,a,1.229,.153,1.561)
     if(!level)continue
     // Bronze roundel inset on the stone pedestal, triple cast lanterns.
     const v=a+side*1.058
     rod(bronze,[u,1.438,v],[u,1.438,v+.051*side],.353,.334,18)
     rod(brass,[u,1.439,v+.053*side],[u,1.439,v+.087*side],.281,.272,18)
     rod(bronze,[u,1.439,v+.084*side],[u,1.439,v+.119*side],.24,.24,16)
     const r=v+.123*side
     for(let i=-2;i<=2;i++)rod(brass,[u+i*.034,1.314,r],[u+.027,1.587,r],.023,.027,4)
     lamp(F,u,a,1.536,true,2.618)
     plaque('1929',u,.738,v,.797,.281,side,1)
   }
 }
 for(let j=3;j<=N-3;j++){
   const y=arch(j),a=t(j)
   for(const s of [-1,1]){
     const u=s*W
     girder(pale,[0,y-.068,a],[u,y-.068,a],.553,.471)
     girder(chalk,[0,y-.761,a],[u*.127,y-.169,a],.443,.289)
     girder(chalk,[u,y-.761,a],[u*.873,y-.169,a],.443,.289)
   }
 }
 if(level)for(const s of [-1,1]){
   sideTag('ELGIN BRIDGE',s*(B.w+.086),-.153,d*.5,4.466,.619,s)
   for(let j=1;j<5;j++)lamp(F,s*(B.w-.326),d*j/5,2.836)
 }
}
function civicLamps(F){
 const {B,level,box,rod,near,sideTag}=F
 if(!level)return
 const {w,id,d}=B
 for(const side of [-1,1]){
   const u=(w-.327)*side
   if(id==='Coleman'||id==='Read'){
     sideTag(id==='Coleman'?'COLEMAN BRIDGE':'READ BRIDGE',side*(w+.072),-.183,d*.5,4.351,.642,side)
     const M=id==='Coleman'?5:3
     for(let j=0;j<=M;j++){
       const t=(d-(id==='Read'?9.813:5.86))*j/M+2.93
       if(id==='Coleman'&&side<0&&t>58.4&&t<76.1)continue
       endBlock(F,u,t,.812,.798,1.264,true)
       lamp(F,u,t,id==='Coleman'?3.451:2.529,id==='Coleman',1.278)
     }
   }else{
     for(let j=0;j<=8;j++){
       const t=11.833+(d-23.666)*j/8
       const x=(B.curb+.716)*side
       rod(steel,[x,.089,t],[x,9.021,t],.137,.067,7)
       rod(steel,[x,8.683,t],[x-2.551*side,9.167,t],.079,.056)
       B.emitters?.push([...B.p(x-2.641*side,t,9.019),3.29])
       box(zinc,x-2.641*side,9.142,t,1.093,.145,.341)
       if(near){
         box(opal,x-2.641*side,9.063,t,.895,.043,.281)
         box(rail,x,.438,t,.249,.691,.291)
       }
     }
   }
 }
}
export function spanTile(root,sg,tile,level,paving,labels){
 const list=sg.riverWalk?.blocks.get(tile.id)
 if(!list)return
 for(const B of list){
   const k=new CityKit(),F=local(k,B,labels,level)
   B.emitters=[]
   structure(F,paving)
   if(B.id==='Anderson')anderson(F)
   else if(B.id==='Elgin')elgin(F)
   else civicLamps(F)
   k.put(root,B.id+' Bridge • Singapore River',level===2,material())
 }
}

