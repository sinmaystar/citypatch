// Pontoons, laminar manifolds, glass prism and timber apron at the bay.
// Geometry is in stage coordinates. The 1:1 layout is shared with the
// ballistic particles and with the interpolated walking surfaces.
import * as T from 'three'
import {CityKit,tau,random} from '../../streets/kit.js'
import {weatherUniforms} from '../../render/weather.js'
import {arc,rear,lamps,brass,height,top} from './spectra-plan.js'
const {max,min,cos,sin,PI,hypot,atan2,ceil,floor,sqrt}=Math
const frame=0x49535a,chrome=0xa1a5a3,shadow=0x242a30,salt=0x77776d,lip=0xc1bbb0,rubber=0x192228
const finish=(r,m)=>new T.MeshStandardMaterial({vertexColors:true,metalness:m,roughness:r,side:T.DoubleSide})
function beam(k,c,a,b,r,n=6){k.rod(c,a,b,r,r,n)}
function cylinder(k,c,x,y,z,h,r,R=r,n=8){
 const a=[x,y,z],b=[x,y+h,z]
 k.rod(c,a,b,r,R,n)
 let prev
 for(let j=0;j<=n;j++){
    const t=j*tau/n,next=[x+R*cos(t),y+h,z+R*sin(t)]
    if(j)k.face(c,b,next,prev)
    prev=next
 }
}
function segment(k,c,a,b,width,h,y){
 const [x,z]=a,[X,Z]=b,L=hypot(x-X,z-Z)
 k.box(c,(x+X)/2,y,(z+Z)/2,L+.032,h,width,atan2(Z-z,X-x))
}
function timber(sg){
 const m=finish(.614,.028)
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,weatherUniforms(sg))
   s.vertexShader='varying vec3 vTeak;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vTeak=position;`)
   s.fragmentShader=`
   varying vec3 vTeak;
   uniform float sgWet;
   float fibre(vec2 p){
      vec2 i=floor(p),v=fract(p);v=v*v*(3.-2.*v);
      vec4 k=vec4(0.,1.,67.,68.)+dot(i,vec2(1.,67.));
      vec4 n=fract(sin(k)*4375.611);
      return mix(mix(n.x,n.y,v.x),mix(n.z,n.w,v.x),v.y);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 q=vTeak.xz;
     q.y-=.00416*(q.x-2.25)*(q.x-2.25);
     float grain=q.y+.031*fibre(q*vec2(1.3,12.));
     float t=fibre(vec2(q.x*1.87,grain*78.));
     float old=fibre(q*vec2(.131,.76));
     float w=1.-smoothstep(.002,.022,fwidth(grain));
     diffuseColor.rgb*=mix(.87,1.07,old)*(1.+.272*(t-.45)*w);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.167,.136,.104),old*.213);
     diffuseColor.rgb*=1.-.309*sgWet;
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor-=(.287+.085*t)*sgWet;
   `)
 }
 return m
}
function promenade(root,sg,deck){
 const {bank,near,water,left,right,edges,rise,run}=deck
 const steel=new CityKit(),wood=new CityKit(),solid=new CityKit(),bulbs=new CityKit(),glass=new CityKit()
 const rng=random(60068)
 const tone=[0xaa856a,0xa38169,0x936f58,0x957660,0xbc9d85,0xad896e,0xae8b70,0x997860,0xb19079]
 const rod=(a,b,r=.031,c=chrome)=>beam(steel,c,a,b,r)
 function rail(u,b,h,at,bare=false){
   const n=ceil((b-u)/1.838)
   const P=(j,k)=>{const x=u+(b-u)*j/n;return[x,h+k,at(x)]}
   for(let j=0;j<n;j++){
      rod(P(j,1.084),P(j+1,1.084),.038)
      if(!bare)for(let r=0;r<4;r++)rod(P(j,.165+r*.229),P(j+1,.165+r*.229),.009,frame)
      else steel.face(0x475057,P(j,.109),P(j+1,.109),P(j+1,.977),P(j,.977))
   }
   for(let j=0;j<=n;j++){
      rod(P(j,-.047),P(j,1.088),.032,salt)
      steel.box(frame,...P(j,.037),.136,.063,.136)
   }
 }
 for(const f of edges){
    const l=max(left,f.a.u),r=min(right,f.b.u),mid=f.mid
    const pieces=f.stairs?[[l,mid-1.905],[mid+1.905,r]]:[[l,r]]
    for(const [a,b] of pieces){
       if(f.i>68&&f.i<73)rail(a,b,top,bank)
       rail(a,b,height,u=>near(u)-.542,true)
    }
    if(!f.stairs)continue
    const a=mid-1.905,b=mid+1.905
    const surface=(u,j,h)=>[u,h,near(u)-run*j]
    for(let j=0;j<6;j++){
       const h=top-rise*(j+1),g=j===0?top+.017:h+rise
       solid.face(0x524238,surface(a,j,h),surface(b,j,h),surface(b,j,g),surface(a,j,g))
       for(let k=0;k<3;k++){
          const t=j+k/3
          wood.face(tone[2+k],surface(a,t,h),surface(b,t,h),surface(b,t+.333,h),surface(a,t+.333,h))
       }
       rod(surface(a,j,g),surface(b,j,g),.012,lip)
    }
    for(const u of [a+.037,b-.037]){
       for(const t of [-.57,2.4,6.45]){
          const h=top-rise*max(0,min(6,t))
          rod(surface(u,t,h-.16),surface(u,t,h+1.047),.037)
       }
       for(const h of [.386,.67,1.047]){
          rod(surface(u,-.62,top+h),surface(u,0,top+h))
          rod(surface(u,0,top+h),surface(u,6,height+h))
          rod(surface(u,6,height+h),surface(u,7.413,height+h))
       }
    }
 }
 const n=42,P=(u,p,h)=>[u,h,water(u)+(near(u)-water(u))*p]
 for(let i=0;i<48;i++){
    const a=left+i*1.875,b=a+1.875
    // Backing is continuous below the small gaps between real boards.
    solid.face(0x4c3c31,P(a,0,height-.018),P(b,0,height-.018),P(b,1,height-.018),P(a,1,height-.018))
    for(const v of [0,1]){
       solid.face(0x4d5149,P(a,v,.192),P(b,v,.192),P(b,v,height),P(a,v,height))
       rod(P(a,v,.346),P(b,v,.346),.126,rubber)
       rod(P(a,v,height-.063),P(b,v,height-.063),.068,salt)
    }
    for(const f of [.055,.822])if(i%3===0)rod(P(a,f,-2.721),P(a,f,.879),.223,frame)
    for(let j=0;j<n;j++){
       const u=j/n+.00029,v=(j+1)/n-.00029
       wood.face(tone[floor(rng()*tone.length)],P(a+.002,u,height),P(b-.002,u,height),P(b-.002,v,height),P(a+.002,v,height))
    }
 }
 rail(left,right,height,u=>water(u)+.138)
 for(const u of [left,right]){
   const a=water(u)+.125,b=near(u)-.529
   for(const h of [.219,.491,.751,1.081])rod([u,height+h,a],[u,height+h,b],h<1?.017:.036)
   for(let j=0;j<=5;j++){
      const z=a+(b-a)*j/5
      rod([u,height,z],[u,height+1.08,z],.031)
   }
 }
 // Moving-head projectors sit in transparent weather covers on short
 // brackets cantilevered over the water.
 for(let i=-9;i<=9;i++){
    const x=i*4.738,z=water(x)-.636,y=height+.089
    const tilt=atan2(water(x+.5)-water(x-.5),1)
    wood.box(0x856a53,x,y-.104,z+.134,.981,.115,1.305,tilt)
    for(const side of [-1,1])rod([x+side*.287,.484,z+.649],[x+side*.287,y-.142,z-.276],.047)
    cylinder(steel,0xbfbeb2,x,y-.056,z,.177,.243,.225,14)
    cylinder(steel,shadow,x,y+.118,z,.102,.198,.199,14)
    cylinder(steel,rubber,x,y+.22,z,.143,.143,.129,12)
    beam(steel,frame,[x,y+.306,z],[x,y+.408,z-.142],.113,10)
    beam(bulbs,0xaeccdf,[x,y+.413,z-.142],[x,y+.423,z-.158],.094,12)
    const at=(j,k)=>{
       const a=j*tau/14,b=k*Math.PI/12
       return [x+.219*cos(a)*cos(b),y+.194+.293*sin(b),z+.219*sin(a)*cos(b)]
    }
    for(let j=0;j<14;j++)for(let k=-1;k<6;k++)glass.face(0x99b4c5,at(j,k),at(j,k+1),at(j+1,k+1),at(j+1,k))
 }
 const cover=finish(.137,.329)
 cover.transparent=true;cover.opacity=.221;cover.depthWrite=false
 const glassMesh=glass.put(root,'Spectra / projector domes',false,cover)
 glassMesh.renderOrder=4
 solid.put(root,'Spectra / lower deck',true,finish(.8,.079))
 wood.put(root,'Spectra / teak apron',true,timber(sg))
 steel.put(root,'Spectra / apron guard and underwater lights',true,finish(.381,.515))
 return bulbs.put(root,'Spectra / lamp lenses',false,finish(.152,.203))
}
function icon(root,k){
 const panels=new CityKit()
 const grid=(y,r,index,t=0)=>[r*cos(tau*(index+t)/8),y,r*sin(tau*(index+t)/8)]
 const colours=[0x364657,0x314054,0x39465a,0x484f58,0x4a5561,0x2f4256]
 let piece=0
 function sheet(...points){
    panels.face(colours[(piece*37+floor(piece/7))%6],...points)
    for(let j=0;j<points.length;j++)beam(k,0x63717c,points[j],points[(j+1)%points.length],.022)
    piece++
 }
 for(let i=0;i<8;i++){
    const a=j=>grid(.826,1.201,j,.5),b=j=>grid(8.311,2.273,j,.5),c=j=>grid(10.914,1.683,j)
    sheet(a(i),b(i),b(i+1),a(i+1))
    sheet(b(i),c(i+1),b(i+1));sheet(c(i),c(i+1),b(i))
    sheet(c(i),[0,12.826,0],c(i+1))
    beam(k,0x445266,a(i),b(i),.034)
 }
 const glass=finish(.188,.559)
 const prism=panels.put(root,'Spectra / laminated prism',true,glass)
 cylinder(k,rubber,0,.507,0,.31,1.727,1.683,16)
 return prism
}

export function plant(root,sg,deck){
 const lenses=promenade(root,sg,deck)
 const k=new CityKit(),j=new CityKit()
 const prism=icon(root,k)
 // Each float follows its surveyed support. The cross in plan is a
 // pipe route at the waterline, not a pair of elevated footbridges.
 k.box(frame,0,.089,0,11.63,.886,11.988,.273)
 k.box(rubber,0,.532,0,11.54,.076,11.89,.273)
 const pod=(u,v,b,h=.711,s=.22)=>{
    cylinder(k,shadow,u,b,v,h*.416,s*1.069,s,9)
    const y=b+h*.442
    beam(j,rubber,[u,y,v-.071],[u,y+.161,v+.196],s*.914,10)
    beam(j,0x4d595d,[u,y+.167,v+.199],[u,y+.228,v+.314],s*.821,11)
    beam(j,0x95b7c9,[u,y+.23,v+.322],[u,y+.234,v+.336],s*.68,9)
 }
 for(let i=0;i<10;i++){
    const a=i*PI/5+.277
    pod(5.17*cos(a),5.187*sin(a),.572,.922,.219)
 }
 k.box(0xe9e9d7,.11,.21,15.51,6.154,.616,4.519,.055)
 for(let side of [-1,1]){
    segment(k,shadow,rear[1],rear[side<0?0:2],1.517,.303,.078)
    segment(k,rubber,[rear[1][0],rear[1][1]],[side*20.6,8.04],1.266,.448,.152)
    for(let j=0;j<22;j++){
       const t=j/22
       const u=side*t*70-.566,z=26.46+t*62.06
       cylinder(k,salt,u,.199,z,.127,.162,.094,6)
       if(j===4||j===15){
          cylinder(k,0xd6d7cc,u,.045,z,.737,2.316,1.508,8)
          cylinder(k,0xc4c7bd,u,.782,z,.071,1.66,1.684,8)
       }
    }
 }
 for(const [i,[x,z]] of lamps.entries()){
    if(i%2){
      k.box(frame,x,.034,z,4.128,.566,4.075,i===1?.19:-.23)
      k.box(shadow,x,.348,z,3.757,.178,3.814)
      for(const dx of [-1.14,-.418,.379,1.087])for(const dz of [-.51,.541])pod(x+dx,z+dz,.438)
    }else{
      const angle=atan2(x,z)
      for(let t=0;t<3;t++){
         const p=j=>[x+3.059*cos(angle+j*tau/3),z+3.059*sin(angle+j*tau/3)]
         segment(k,0xd7d6cd,p(t),p(t+1),.254,.43,.078)
      }
      k.box(rubber,x,.329,z,4.078,.951,2.029,-angle*.467)
      k.box(frame,x,.832,z,4.121,.089,2.186,-angle*.467)
    }
 }
 for(let dx of [-2.18,2.18])pod(.11+dx,15.51,.534,1.082,.348)
 cylinder(k,0xe4e4dc,.11,.499,15.51,1.066,2.169,1.585,6)
 const manifold=(x,z)=>{
    for(let j=0;j<12;j++){
       const a=j*tau/12,b=(j+1)*tau/12,p=(t,r)=>[x+cos(t)*r,.261,z+sin(t)*r]
       for(const r of [.674,1.446])beam(k,0x9d987d,p(a,r),p(b,r),.052)
       if(j%3===0)beam(k,frame,p(a,.674),p(a,1.448),.069)
       const u=p(a,1.436)
       cylinder(k,0xb6ad8b,u[0],.275,u[2],.187,.087,.054)
    }
    cylinder(k,salt,x,.161,z,.223,.164,.084)
 }
 for(let v of [-1.998,1.998])for(let i=-10;i<10;i++){
    const x=4.854*i,b=4.854*(i+1)
    const a=[x,.079,arc(x)+v],B=[b,.079,arc(b)+v]
    beam(k,frame,a,B,.246,9)
    beam(j,rubber,[x,.112,a[2]-.317],[b,.112,B[2]-.317],.087)
    if(v>0)beam(k,frame,[x,.116,a[2]-4],a,.092)
    for(let n=0;n<3;n++){
       const u=x+4.854*n/3
       cylinder(j,0x929593,u,.187,arc(u)+v,.166,.082,.05,6)
    }
 }
 for(const x of brass)manifold(x,arc(x))
 const fixed=k.put(root,'Spectra / pontoons, pipes and fittings',true,finish(.653,.287))
 const detail=j.put(root,'Spectra / jet fittings',false,finish(.419,.358))
 return {detail,prism,lenses,fixed}
}
