// Procedural sand, rock, seagrass, branching corals and harbour structures.
// All geometry in a patch shares one indexed draw and one lighting program.
import * as T from 'three'
import {aquatic} from './fish-water.js'
import {plate as scan} from '../materials/stone.js'
const {sin,cos,PI,floor,min,max,abs,sqrt,hypot,exp}=Math
const tau=2*PI
const sand=0,stone=1,branch=2,leaf=3,sponge=4,plate=5,shell=6,wood=7,concrete=8
const greens=[0x728c37,0x677735,0x829742,0x7a863b,0xa49d48,0x93a358]
const greensDeep=[0x859549,0x748133,0x937e42,0x887338,0x7d8346]
const corals=[0xa17c5c,0xc79e67,0xb18566,0x8f6946,0x94664a,0xa5624c]
const hues=[0x7d725c,0x777261,0x6d7264,0x807665,0x615d51]
const color=(c,g)=>{
 const v=Math.min(254,(c>>16)*g)<<16
 return v+(Math.min(254,(c>>8&255)*g)<<8)+(Math.min(254,(c&255)*g)|0)
}
// Each streamed tile occupies a stable atlas slot, so all patches share a
// material. Project the actual boulder and plant positions into a scalar
// irradiance field. Small pebbles and shells are finer than the terrain grid.
function groundAtlas(size,across){
 const width=size*across,data=new Uint8Array(width*width)
 const texture=new T.DataTexture(data,width,width,T.RedFormat)
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.generateMipmaps=false
 const mark=(i,j,shadows,x0,z0,w,h)=>{
   const u=((i%across+across)%across)*size
   const v=((j%across+across)%across)*size
   for(let row=v;row<v+size;row++)data.fill(255,width*row+u,width*row+u+size)
   const dx=(size-1)/w,dz=(size-1)/h
   for(const [x,z,r,strength] of shadows){
     const mx=u+(x-x0)*dx,mz=v+(z-z0)*dz
     const rx=max(.573,r*dx),rz=max(.573,r*dz*.872)
     const left=max(u,floor(mx-2*rx)),top=max(v,floor(mz-2*rz))
     const right=min(u+size-1,mx+2*rx),bottom=min(v+size-1,mz+2*rz)
     for(let Z=top;Z<=bottom;Z++){
       const t=((Z-mz)/rz)**2
       for(let X=left;X<=right;X++){
         const d=((X-mx)/rx)**2+t
         if(d<4){
           const k=width*Z+X
           data[k]=max(37,data[k]*(1-strength*exp(-1.1*d)))
         }
       }
     }
   }
   texture.needsUpdate=true
   return [(u+.5)/width,(v+.5)/width,(size-1)/width]
 }
 return {texture,mark}
}
function material(uniforms,shade){
 const rough=scan('rock'),bottom=scan('sand'),cut=scan('basalt')
 return new T.ShaderMaterial({uniforms:{...uniforms,
   rockSample:{value:rough||uniforms.waves.value},bottomSample:{value:bottom||uniforms.waves.value},deposition:{value:shade.texture},
   basaltSample:{value:cut||uniforms.waves.value},scans:{value:rough&&bottom&&cut?1:0}},side:T.DoubleSide,
   vertexShader:`
     attribute vec4 reefTint,part;
     varying vec3 albedo,normalW,pointW;
     varying vec4 detail;
     uniform float waterTime;
     uniform vec2 phaseOrigin;
     void main(){
       vec3 p=(modelMatrix*vec4(position,1.)).xyz;
       vec3 n=mat3(modelMatrix)*normal;
       float kind=part.x;
       if(kind==3.){
         float angle=waterTime*1.36+((p.x+phaseOrigin.x)*2.36+(p.z+phaseOrigin.y)*.715);
         float bend=part.w*.158*part.z*part.z;
         p.x+=bend*(sin(angle+part.z)+.64);
         p.z+=bend*.44*sin(angle*.51);
         n.x+=.34*cos(angle)*part.z;
       }
       normalW=n;
       albedo=pow((reefTint.xyz+.055)/1.055,vec3(2.4))*reefTint.w;
       pointW=p;detail=part;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     ${aquatic}
     varying vec3 albedo,normalW,pointW;
     varying vec4 detail;
     uniform sampler2D rockSample,bottomSample,basaltSample,deposition;
     uniform float scans;
     void strata(vec3 p,inout vec3 n,inout vec3 color){
       vec3 a=texture2D(rockSample,p.zy).rgb-.50196;
       vec3 b=texture2D(rockSample,p.xz).rgb-.50196;
       vec3 c=texture2D(rockSample,p.xy).rgb-.50196;
       vec3 q=abs(n);q*=q;q*=q;q/=max(.001,q.x+q.y+q.z);
       vec3 m=vec3(.0,a.g,a.r)*q.x+vec3(b.r,.0,b.g)*q.y+vec3(c.r,c.g,.0)*q.z;
       float val=dot(vec3(a.b,b.b,c.b),q);
       vec3 pores=texture2D(basaltSample,(p.xz+p.y*.441)*1.518).rgb-.50196;
       color*=clamp(1.+(3.83*val+1.96*pores.b)*scans,.176,1.893);
       n+=scans*(3.84*m+vec3(pores.r,pores.g,pores.r)*1.56);
     }
     float pores(vec2 grid){
       float zoom=1.-smoothstep(.37,1.82,length(fwidth(grid)));
       vec2 p=fract(grid)-.5;
       float r=length(p);
       float shade=1.-smoothstep(.082,.292,r);
       float highlight=smoothstep(.316,.39,r)*(1.-smoothstep(.4,.491,r));
       return zoom*(.164*highlight-.573*shade);
     }
     float penumbra(vec3 p,vec4 occluder,float heading){
       if(occluder.w<.01)return 0.;
       float gap=occluder.z-p.y;
       float softness=max(.0,gap/occluder.w-.44);
       vec2 d=(p.xz-occluder.xy-sunLine*(p.y-occluder.z))/max(.02,occluder.w);
       float a=cos(heading),b=sin(heading);
       d=mat2(a,b,-b,a)*d;
       return .556*exp(-4.21*d.x*d.x-38.*d.y*d.y/(1.+softness)-.46*softness)*smoothstep(.01,.071,gap);
     }
     void main(){
       vec3 p=pointW;
       vec3 n=normalize(normalW);
       vec3 eye=normalize(cameraPosition-p);
       if(dot(n,eye)<0.)n=-n;
       vec3 tint=albedo;
       vec2 st=p.xz+phaseOrigin;
       float kind=floor(detail.x+.5);
       vec2 uv=st+vec2(.73,.319)*p.y;
       vec3 g=texture2D(waves,uv*.45).rgb;
       vec4 grain=texture2D(waves,uv*1.84);

       if(kind==0.){
         // Grazing sand ripples, a windward crest and an eroded lee face.
         float turn=st.x*21.3+st.y*7.6+1.13*cos(2.14*st.y+st.x)+3.9*texture2D(waves,st*.064).g;
         float swell=sin(turn)+.39*sin(2.*turn+.55);
         float broken=.21+.79*smoothstep(.116,.835,g.g);
         n.x+=swell*.132*broken+grain.b*.184-.091;
         n.z+=.061*swell+.07*(grain.g-.5);
         tint*=.82+.182*g.g+.221*g.b+.128*swell*broken+.29*(grain.b-.5);
         vec3 grains=texture2D(bottomSample,st*.738).rgb-.50196;
         vec3 crushed=texture2D(basaltSample,st*1.29).rgb-.50196;
         n+=scans*vec3(3.92*grains.r+.93*crushed.r,.0,3.92*grains.g+.93*crushed.g);
         tint*=clamp(1.+scans*(3.81*grains.b+.784*crushed.b),.241,1.74);
         float debris=texture2D(waves,uv*.897).b;
         tint*=1.-.37*smoothstep(.778,.985,debris)*smoothstep(.41,.74,g.g);
         float contact=texture2D(deposition,detail.yz).r;
         tint*=contact;
         tint*=1.-penumbra(p,fishShadow,schoolAngles.x);
         tint*=1.-penumbra(p,companionA,schoolAngles.y);
         tint*=1.-penumbra(p,companionB,schoolAngles.z);
       }else if(kind==1.||kind==7.||kind==8.){
         vec3 coarse=texture2D(waves,uv*.176).rgb;
         float basalt=.58*coarse.g+.24*g.r+.18*grain.g;
         float lichen=smoothstep(.355,.678,basalt);
         if(kind==1.)tint=mix(tint,vec3(.123,.118,.039),.47*lichen);
         if(kind==7.)tint*=.7+.43*smoothstep(.29,.62,sin(87.*detail.y+9.*g.g)+.7);
         if(kind==8.)tint=mix(tint,vec3(.052,.066,.037),.78*smoothstep(.53,.91,lichen));
         tint*=.559+.42*g.g+.27*grain.b+.19*g.r;
         n+=vec3(grain.r-.22,g.g-.5,grain.a-.5)*.38;
         strata(vec3(st.x,p.y,st.y)*.795,n,tint);
         float waterline=max(0.,waterY-p.y);
         tint*=.754+.28*smoothstep(.229,.877,waterline);
         float incrust=texture2D(waves,uv*1.56).a;
         float chalk=smoothstep(.712,.841,incrust)*smoothstep(.24,.559,coarse.g);
         tint=mix(tint,vec3(.354,.257,.168)*(.739+.62*grain.g),chalk*.791);
       }else if(kind==3.){
         float vein=abs(detail.y-.5);
         float veins=1.32-.21*smoothstep(.031,.134,vein)+.089*sin(29.*detail.y);
         tint*=veins*(.843+.49*detail.z)*(.636+.588*g.g+.19*grain.b);
         float stain=smoothstep(.63,.78,g.r+grain.r*.21)*smoothstep(.32,.9,detail.z);
         tint=mix(tint,tint*vec3(1.02,.73,.54),stain);
       }else if(kind==2.||kind==4.||kind==5.){
         vec2 cells=(detail.yz*vec2(1.19,1.)+vec2(g.g-.46)*.032)*max(2.,detail.w);
         cells.x+=.5*mod(floor(cells.y),2.);
         float relief=pores(cells);
         vec3 scatter=texture2D(basaltSample,uv*1.323).rgb-.50196;
         tint*=1.+scans*scatter.b*.726;
         float ridge=sin(107.*detail.y+4.*g.g);
         tint*=1.+relief+.341*(g.b-.5)+.221*(grain.a-.5);
         if(kind==4.)tint*=.812+.267*ridge+.22*grain.g;
         if(kind==5.)tint*=.935+.144*sin(124.*detail.z+4.*g.g);
         n.x+=relief*.251+.21*(g.r-.22);
         n+=scans*vec3(scatter.r,scatter.r+.17*scatter.b,scatter.g)*1.76;
       }else{
         tint*=.87+.24*abs(sin(28.*detail.y));
       }
       n=normalize(n);
       vec3 L=normalize(vec3(sunLine.x,1.,sunLine.y));
       float facing=max(0.,dot(n,L));
       float sky=max(0.,n.y);
       float light=lightNet(p);
       float sun=.639+.41*shaft(rayColumn(p))+.14*sin(.71*st.x-.62*st.y+.179*waterTime);
       float dark=clamp(.31+sky*.31+.18*max(0.,n.z),.24,.7);
       vec3 fill=vec3(.302,.531,.654)*dark;
       float transmit=kind==3.?(.316+.27*abs(dot(n,L))):.0;
       vec3 lit=tint*(fill+solar(p)*(sun+1.371*light)*(.098+transmit+facing*1.06));
       lit+=.066*vec3(.72,.96,.81)*light*(.144+.856*facing);
       gl_FragColor=vec4(finishWater(medium(lit,p)),1.);
       #include <colorspace_fragment>
     }`
 })
}
class BedKit{
 constructor(random,base,habitat,macro=false){
   this.r=random;this.base=base;this.habitat=habitat
   this.macro=macro
   this.P=[];this.C=[];this.U=[];this.index=[]
   this.shades=[]
 }
 pick(list){return list[floor(list.length*this.r())]}
 vertex(x,y,z,c,k,u=0,v=0,w=0,ao=1){
   this.P.push(x,y,z)
   this.C.push(c>>16,c>>8&255,c&255,max(10,min(255,ao*255)))
   this.U.push(k,u,v,w)
 }
 grid(n,m,fn){
   const first=this.P.length/3
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     fn(i/n,j/m,i,j)
     if(i&&j){
       const k=first+i*(m+1)+j
       this.index.push(k-m-2,k-1,k-m-1,k-m-1,k-1,k)
     }
   }
 }
 build(mat){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(this.P,3))
   geo.setAttribute('reefTint',new T.Uint8BufferAttribute(this.C,4,true))
   geo.setAttribute('part',new T.Float32BufferAttribute(this.U,4))
   geo.setIndex(this.index)
   geo.computeVertexNormals();geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,mat)
   mesh.name='Sand ridges and epiphytes'
   return mesh
 }
 ground(x0,z0,w,h,n,m,shade,i=0,j=0){
   const dirty=['fresh','estuary'].includes(this.habitat)
   const warm=this.habitat==='reef'?0xc9b383:dirty?0x927955:0xb5a47c
   const [a,b,s]=shade.mark(i,j,this.shades,x0,z0,w,h)
   this.grid(n,m,(u,v)=>{
     const x=x0+u*w,z=z0+v*h
     const ripple=.62*sin(x*19.6+z*6.4+1.61*sin(z*1.89+x))+.35*sin(x*31.45+2.65*z)
     const depth=this.base(x,z)+(n/w>3?.008*ripple:0)
     const tone=.914+.04*cos(.86*x+1.18*z)+.046*sin(x*4.2-z*1.6)
     this.vertex(x,depth,z,color(warm,tone),sand,a+s*u,b+s*v,0)
   })
 }
 // A low and deliberately irregular eroded shell. Shared seams keep the
 // granular shader and skylight responsive to actual facet slopes.
 stone(x,z,w,h,d,near=true,base=this.base(x,z),type=stone){
   const r=this.r,s=r()*tau
   const tint=this.pick(type===shell?[0xdbd3bb,0xe0d6b9,0xcfbd9b]:hues)
   const n=w>.25&&near?18:w>.08?9:7
   const m=w>.25&&near?9:w>.08?5:4
   this.grid(n,m,(u,v)=>{
     const a=u*tau,b=(v-.5)*3.112
     const k=1+.078*sin(a*3+s+v*5)+.093*cos(5*a-2*v+s*.7)+.053*sin(a*7+s-v)
     const span=cos(b)**.778*k
     const dx=cos(a)*span+.13*v
     const dz=sin(a)*span+.112*cos(b+.75*s)
     const y=base+h*(sin(b)*(.92+.08*span*sin(s+a*2+v))+cos(a+3*s)*span*.145)
     this.vertex(x+w*dx,y,z+d*dz,color(tint,.93+.16*cos(b+s+2*a)),type,u,v,n,.32+.68*v)
   })
   if(type!==shell||abs(this.base(x,z)-base)<w){
     this.shades.push([x+w*.083+h*.21,z+h*.225,w*1.16,.822])
     if(w>.112)this.shades.push([x+h*.353,z+h*.385,w*1.41,.475])
   }
 }
 stem(a,b,r,R,tint,type=branch,sides=5,highlight=1){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
   const L=max(.0001,hypot(x,y,z)),q=max(.0001,hypot(x,z))
   const ax=q<=.0001?1:z/q,az=q<=.0001?0:-x/q
   const bx=y*az/L,by=(z*ax-x*az)/L,bz=-y*ax/L
   this.grid(sides,1,(u,v)=>{
     const d=v?R:r,c=cos(u*tau)*d,s=sin(u*tau)*d
     const p=v?b:a
     this.vertex(p[0]+c*ax+s*bx,p[1]+s*by,p[2]+c*az+s*bz,color(tint,v?highlight:.86),type,u,v,11,v?1:.8)
   })
 }
 leaves(x,z,size,n=9){
   const r=this.r
   const tinted=this.habitat==='fresh'||this.habitat==='estuary'
   const c=this.pick(tinted?greens:greensDeep),Y=this.base(x,z),start=r()*tau
   for(let j=0;j<n;j++){
     const a=start+tau*(j/n+.098*r()),dx=sin(a),dz=cos(a)
     const L=size*(.39+r()*.78),width=(.0034+.013*L)*(.597+.814*r()),span=.167+.79*r()
     const off=(.011+.079*r())*(.644+.641*size)
     const X=x+off*dx,Z=z+off*dz,y=Y-.04
     const tint=color(c,.783+.413*r()),curve=1.046+1.713*r(),turn=2.73*r()
     this.grid(this.macro?2:1,this.macro?8:4,(u,v)=>{
       const t=curve*v
       const bend=L*(span*(1.-cos(t))/curve+.057*sin(5.3*v+a)*v)
       const w=width*(2*u-1)*(1-v**4*.891)
       const b=a+turn*v+v*1.36*sin(a+v*4.2)
       const h=L*((.388+.196*cos(a))*v+.578*sin(t)/curve)+.04*cos(v*PI+a)*v
       const drape=.046*v*v*sin(v*6.9+turn)
       this.vertex(X+dx*bend+w*cos(b)+drape,y+h-.206*abs(w),Z+dz*bend-w*sin(b),tint,leaf,u,v,L,.199+.801*sqrt(v))
     })
   }
   this.shades.push([x,z,size*.287,.667],[x+.162*size,z+.177*size,size*.331,.372])
 }
 fingers(x,y,z,size,n=12){
   const r=this.r,c=this.pick(corals),seed=r()*tau
   // Acropora colony, radial corallites and a pale axial growing tip.
   // Each polyp grows up and out from a common encrusting plate.
   const count=this.macro?n*3:n*2
   const digit=(X,Y,Z,angle,reach,l,w,baby)=>{
     const dirX=cos(angle),dirZ=sin(angle)
     const a=.09*size*reach*(baby?.47:1)
     const stem=color(c,.79+.311*r())
     const flick=.648*size*(r()-.5)
     const steps=this.macro?[0,.243,.631,.863,.954,.989,1]:[0,.61,.944,.991,1]
     this.grid(this.macro?6:4,steps.length-1,(u,q,i,j)=>{
       const v=steps[j]
       const phase=tau*u+angle
       const radius=w*(1.-.186*v-.803*v**37)*(.951+.084*cos(3*phase+v*3.31))
       const lean=a*(2*v-v*v)+l*.088*sin(v*3.1)+.49*flick*v*v
       const tint=color(stem,1+.521*v**4)
       this.vertex(X+dirX*lean+radius*cos(phase),Y+l*v,Z+dirZ*lean+radius*sin(phase),tint,branch,u,v,13,.47+.517*sqrt(v))
     })
   }
   for(let j=0;j<count;j++){
     const angle=j*2.39996+seed,t=sqrt(j/count),d=size*t*.487
     const X=x+d*sin(angle),Z=z+d*cos(angle)
     const Y=y-size*.331
     const L=size*(.623-.176*t+.269*r()),width=size*(.037+.033*r())
     digit(X,Y,Z,PI*.5-angle,1.41*t,L,width,false)
     if(this.macro||j%3===1){
       const turn=angle+1.64
       digit(X+.69*width*cos(turn),Y+.51*L,Z+.69*width*sin(turn),turn,.893,L*.392,width*.623,true)
     }
   }
 }
 vase(x,y,z,r,h){
   const tint=this.pick([0x865545,0x8e684d,0x775340,0x965840,0x845444])
   const sections=[[.78,-.1],[.89,.08],[1.01,.24],[1.08,.53],[1.04,.72],[.931,.89],[.821,1],[.723,1.017],[.654,.977],[.575,.817],[.51,.579],[.053,.414]]
   this.grid(this.macro?31:18,sections.length-1,(u,v,i,j)=>{
     const a=tau*u
     const rim=.056*sin(a*3)+.038*cos(7*a)
     const [w,k]=sections[j]
     const radius=r*w*(1+.078*cos(7*a-v)+.043*sin(13*a))
     this.vertex(x+cos(a)*radius+.17*r*v,y+h*(k+rim*k),z+sin(a)*radius,color(tint,j<=7?1+.16*v:.54),sponge,u,v,37,j<=7?.48+.51*k:.217+.127*(11-j))
   })
 }
 tables(x,y,z,size,n=4){
   const r=this.r
   const tint=this.pick(corals)
   for(let j=0;j<n;j++){
     const a=j*2.4+r()*.54,R=size*(.41+.45*r()),dx=cos(a)*size*.31,dz=sin(a)*size*.31
     const stages=[[-.33,.014],[-.008,.193],[.044,.584],[.079,.954],[.11,1],[.128,.983],[.072,.762],[.044,.47],[.063,.011]]
     this.grid(this.macro?29:18,stages.length-1,(u,v,i,s)=>{
       const [lift,ratio]=stages[s],b=tau*u
       const q=R*ratio*(1+.122*sin(b*5+a)+.073*cos(8*b-a)+.054*cos(13*b+2*a))
       const h=size*(.083+.079*j+lift+.052*sin(4*b+a)*ratio+.129*cos(b+a)*ratio)
       this.vertex(x+dx+q*cos(b),y+h,z+dz+q*sin(b),color(tint,s===4?1.48:1.036),plate,u,v,64,s<=3?.325+.417*ratio:.604+.396*ratio)
     })
   }
 }
 fan(x,y,z,size,angle){
   const r=this.r
   const c=this.pick([0xae5836,0xaa7246,0xb65a41,0xc68651])
   const limb=(p,a,d,w,level)=>{
     const side=sin(a)*d
     const X=p[0]+cos(angle)*side+.046*d*sin(21*d+level)
     const Z=p[2]+sin(angle)*side+.183*d*cos(5*a+level)
     const b=[X,p[1]+d*cos(a),Z]
     const tone=color(c,1.24-.072*level+.14*r())
     this.stem(p,b,w,w*.728,tone,branch,4,1.081)
     if(!level)return
     const s=.293+.281*r()
     for(const q of [-1,1]){
       const bend=a*.758+s*q
       limb(b,bend,d*(.71+.175*r()),w*.691,level-1)
     }
   }
   for(let i=0;i<3;i++)limb([x,y,z],(i-1)*.928,size*.34,size*.034,this.macro?5:3)
 }
 // Fallen twigs, tar-stained wood and root intersections at lake margins.
 timber(x,z,length,angle){
   const r=this.r,origin=this.base(x,z)
   const point=t=>[x+length*t*cos(angle),origin+(.056+.123*t+.076*sin(4*t))*length,z+length*t*sin(angle)+.14*length*t*t]
   const tint=0x68432a
   for(let i=0;i<5;i++){
     const a=i*.2,b=a+.2,radius=.054*length
     this.stem(point(a),point(b),radius*(1-.77*a),radius*(1-.77*b),tint,wood,8)
     const s=point(a+.076),theta=angle+(.39+r()*.73)*(i%2?-1:1)
     const tip=(f,h)=>[s[0]+f*cos(theta),s[1]+h,s[2]+f*sin(theta)]
     const m=tip(.148*length,.051*length),end=tip(.29*length,.149*length)
     this.stem(s,m,radius*.49,radius*.236,tint,wood,6)
     this.stem(m,end,radius*.24,radius*.064,tint,wood,5)
     const twig=[m[0]+.171*length*cos(theta+1.164),m[1]+.061*length,m[2]+.171*length*sin(theta+1.164)]
     this.stem(m,twig,radius*.193,radius*.04,0x795031,wood,4)
   }
 }
 shells(x,z,size){
   const r=this.r,rotate=tau*r(),s=sin(rotate),c=cos(rotate)
   const h=this.base(x,z),tint=this.pick([0xc6a987,0xcbbaa7,0xa47563,0xd4ccb8,0x8f6755])
   this.grid(18,3,(u,v)=>{
     const a=(u-.5)*2.19,D=size*v*(1.+.046*cos(18*PI*u))
     const dx=D*cos(a),dz=D*sin(a),rib=.078*cos(tau*9*u)
     const y=h+size*(.016+.267*sin(PI*v)-.054*v+rib*v*.493)
     this.vertex(x+dx*c-dz*s,y,z+dz*c+dx*s,color(tint,1.+rib),shell,u,v,2,.714+.281*v)
   })
   this.shades.push([x,z,size*1.37,.472])
 }
 thicket(x,z,w,near=true){
   const h=w*(.27+.64*this.r()),y=this.base(x,z)
   this.stone(x,z,w,h,w*.78,near,y)
   if(this.habitat!=='reef')return
   const digit=this.r()
   if(digit<.286)this.fingers(x,y+.933*h,z,w*.92,near?12:9)
   else if(digit<.474)this.tables(x,y+.713*h,z,w*.794,near?4:3)
   else if(digit<.604)this.vase(x,y+h*.763,z,w*.256,w*.662)
   else if(digit<.75)this.fan(x,y+h*.74,z,w*.771,this.r()*PI)
 }
}


function post(B,x,z,y,top,r,scale=1){
 const random=B.r
 B.stem([x,y-.11,z],[x,top,z],r*.98,r,0x6d7166,concrete,16)
 B.stem([x,top-.123*scale,z],[x,top-.056*scale,z],r*1.09,r*1.08,0x525847,concrete,16)
 B.shades.push([x,z,r*1.99,.74])
 for(let j=0;j<18;j++){
   const a=tau*random(),h=y+random()*.89*(top-y)
   const X=x+r*cos(a),Z=z+r*sin(a),R=r*(.044+.109*random())
   B.stone(X,Z,R,R*.95,R*.89,false,h,shell)
 }
}

export {groundAtlas,material,BedKit,post,concrete,stone,shell}
