// The shear cut has two different scales. Larger tips sit on the
// original three-dimensional sprigs. Branches and closely overlapped
// secondary leaflets have their own relief map for oblique light.
import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'

let clippings
export function myrtle(){
 // The packed version avoids evaluating the offline generator on
 // first approach and is sampled with the same bottom-up convention.
 if(typeof __SURFACES__!=='undefined')return plate('myrtle')
 if(clippings)return clippings
 const N=1024,mask=N-1,{floor,cos,sin,abs,max,sqrt,PI}=Math
 const data=new Uint8ClampedArray(N*N*4)
 let seed=41589365
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function dab(x,y,a,length,width,base,tip,h,back){
   const c=cos(a),s=sin(a),w=width*1.29
   const dx=c*length,dy=s*length
   const lim0=floor(y+Math.min(0,dy)-w),lim1=floor(y+max(0,dy)+w)+1
   const minX=floor(x+Math.min(0,dx)-w),maxX=floor(x+max(0,dx)+w)+1
   const stem=h<0,hue=.152*(rand()-.45),kink=rand()-.5
   for(let Y=lim0;Y<=lim1;Y++){
     let u=((minX-x)*c+(Y-y)*s)/length
     let v=(-(minX-x)*s+(Y-y)*c)/width
     for(let X=minX;X<=maxX;X++,u+=c/length,v-=s/width){
        if(u<0||u>1)continue
        const arch=u*(1-u)
        const local=v-arch*(hue*4.3+2.031*kink*(u-.63))
        // A tapered base, a short drip tip and an off-centre midrib.
        const shape=stem?1:(1.663+1.309*u)*sqrt(arch)*(1.-.561*u*u*u)*(1.-.195*abs(kink*u))
        if(abs(local)>shape)continue
        const j=4*((X&mask)+(Y&mask)*N)
        if(back){
          data[j]*=.471
          data[j+1]*=.491
          data[j+2]*=.552
          continue
        }
        if(stem){
          data[j]=base;data[j+1]=base*.858;data[j+2]=base*.421;data[j+3]=80
          continue
        }
        const fleck=.967+.077*rand()
        const rib=Math.max(0,1-abs(local)*8.414)*(1.-.83*u)
        const edge=shape-abs(local)
        const axis=6.18*u-1.723*abs(local)+.622*local*local+.217*local
        const vein=max(0,1-abs((axis+2)%1-.5)*9.)*(1.-.75*abs(local))
        const shoulder=local>0?.142:-.034
        const value=(base+tip*u)*fleck*(.729+.232*edge+shoulder+.296*rib+.107*vein+.036*local)
        data[j]=value*(.534+hue+.147*u+.119*rib)
        data[j+1]=value
        data[j+2]=value*(.413-hue*.79+.092*local)
        data[j+3]=h+edge*34+u*18+vein*3+rib*6+local*6
     }
   }
 }
 for(let i=0;i<N*N*4;i+=4){
   data[i]=13;data[i+1]=27;data[i+2]=12;data[i+3]=9
 }
 for(let layer=0;layer<4;layer++){
    const count=[194,179,131,84][layer]
    for(let j=0;j<count;j++){
       const x=rand()*N,y=rand()*N
       const a=rand()*2*PI,c=cos(a),s=sin(a)
       const l=46+rand()*88
       const lum=(.68+rand()*.56)*[53,76,93,124][layer]
       dab(x,y,a,l,1.61+rand()*1.474,lum*.847,0,-1,false)
       const n=floor(3+3*rand())
       for(let k=0;k<n;k++){
          const d=(k+.5)*l/n
          const X=x+c*d,Y=y+s*d
          for(let t=0;t<2;t++){
             const A=a+(t*2-1)*(.447+.93*rand())*(1.36-.891*d/l)
             const length=(.69+.641*rand())*(33+5*layer)
             const width=length*(.169+.084*rand())
             const v=lum*(.817+rand()*.32)
             dab(X-1.059,Y-2.97,A,length,width*1.067,v*.24,0,0,true)
             dab(X,Y,A,length,width,v*.753,v*.387,layer*44+31,false)
          }
       }
    }
 }
 clippings=new T.DataTexture(new Uint8Array(data.buffer),N,N,T.RGBAFormat)
 clippings.wrapS=clippings.wrapT=T.RepeatWrapping
 clippings.generateMipmaps=true
 clippings.minFilter=T.LinearMipmapLinearFilter
 clippings.magFilter=T.LinearFilter
 clippings.anisotropy=4
 clippings.needsUpdate=true
 return clippings
}

export const topiary=`
 vec2 M=p.xz-vec2(59.,-46.);
 vec2 axis=vec2(.83038,.55719);
 vec2 local=vec2(dot(M,axis),dot(M,vec2(-axis.y,axis.x)));
 vec2 uv=(p.xz+vec2(108.,94.))/vec2(216.,168.);
 vec3 under=texture(jewelIrradiance,vec3(uv,6.)).rgb;
 vec2 fines=texture2D(sgGrain,p.xz*vec2(.41,.287)+vec2(.271,.364)*p.y).rg;
 float ft=max(0.,p.y-27.18);
 float grass=step(20.,p.z);
 float top=smoothstep(1.49,1.948,ft);
 float cover=clamp(.13+.464*smoothstep(.13,.795,ft)+.38*top,0.,1.);
 vec3 direct=max(vec3(.0),outgoingLight/max(raw,.047));
 if(cladding==33.){
    vec2 worldAxis=vec2(.54486,.83852),worldCross=vec2(-worldAxis.y,worldAxis.x);
    float across=abs(dot(n.xz,worldAxis));
    float along=step(.707,across);
    float up=step(.81,abs(n.y));
    float shift=mix(local.y,local.x,along);
    vec2 side=vec2(mix(local.x,local.y,along),ft)+vec2(.818,.374)*floor(shift*.61+.3);
    vec2 sheet=mix(side,local+vec2(1.213,.31),up);
    // Keep the displacement in the physical, orthonormal axes of each wall.
    vec3 S=vec3(worldAxis.x,0.,worldAxis.y);
    vec3 V=vec3(worldCross.x,0.,worldCross.y);
    vec3 tangent=mix(S,V,along*(1.-up));
    vec3 rising=mix(vec3(0.,1.,0.),V,up);
    vec2 grain=texture2D(sgGrain,sheet*.224).rg;
    vec2 wander=vec2(sin(sheet.x*2.04+.77*sheet.y),sin(sheet.y*3.87-2.31*sheet.x));
    vec2 woven=sheet*.823+.021*wander+.009*grain;
    vec2 dx=dFdx(woven),dy=dFdy(woven);
    float textureFade=1.-smoothstep(.0023,.0086,max(length(dx),length(dy)));
    vec2 slant=vec2(dot(tangent,eye),dot(rising,eye))*.0133/(.46+incidence);
    slant*=textureFade;
    vec2 st=woven+.32*slant;
    // Intersect a shallow relief shell. A fixed derivative avoids a changing
    // mip level / flashing leaves when the ray crosses a high-contrast edge.
    vec4 bud=textureGrad(myrtle,st,dx,dy);
    if(textureFade>.002){
       float lay=1.;
       vec2 stepUV=slant*.2;
       for(int k=0;k<5;k++){
          float remain=lay-bud.a;
          vec4 underLeaf=textureGrad(myrtle,st-stepUV,dx,dy);
          float crossLayer=clamp(remain/max(.002,.2+underLeaf.a-bud.a),0.,1.);
          st-=crossLayer*stepUV;
          bud=mix(bud,underLeaf,crossLayer);
          lay-=.2*crossLayer;
          if(crossLayer<.999)break;
       }
    }
    vec4 layered=texture2D(myrtle,vec2(woven.y,-woven.x)*1.472+vec2(.217,.513));
    vec3 colour=mix(bud.rgb,layered.rgb,.093+.228*grain.r);
    colour=pow(max(vec3(.0),colour),vec3(2.08));
    vec2 delta=vec2(.00173,0.);
    float x=textureGrad(myrtle,st+delta,dx,dy).a-textureGrad(myrtle,st-delta,dx,dy).a;
    float y=textureGrad(myrtle,st+delta.yx,dx,dy).a-textureGrad(myrtle,st-delta.yx,dx,dy).a;
    vec3 leafNormal=normalize(n-textureFade*clamp(tangent*x+rising*y,-.178,.178)*3.82);
    float front=dot(leafNormal,vec3(.598,.704,-.38));
    float depth=.745+.413*bud.a+.362*(grain.g-.49);
    float radius=.726+.657*cover+.511*top*up+.178*top;
    vec3 ambient=mix(vec3(.294,.314,.285),vec3(.677,.688,.641),cover);
    vec3 light=ambient*(.69+.481*sgDay)+.38*min(direct,vec3(2.24))+.21*front;
    light+=sgNight*vec3(.414,.364,.258)*(.261+.82*under.b);
    vec3 fresh=vec3(1.068,1.,1.02)+vec3(.285,.174,.047)*up;
    outgoingLight=colour*fresh*depth*radius*light;
    float polish=clamp((bud.a-.423)*2.58,0.,1.);
    vec3 h=normalize(eye+normalize(sgLightDir+vec3(.0,.59,.0)));
    float glint=.626*pow(max(0.,dot(leafNormal,h)),21.)+.272*(1.-incidence);
    outgoingLight+=vec3(.054,.062,.059)*glint*textureFade*polish*(.26+.74*sgDay);
 }else if(cladding==34.){
    vec2 grassline=vec2(dot(p.xz,vec2(.9297,-.3682)),dot(p.xz,vec2(.3682,.9297)));
    vec3 sprouts=texture2D(sgGrain,grassline*vec2(1.713,3.687)).rgb;
    vec3 dry=texture2D(sgGrain,grassline*.076).rgb;
    float weave=.774+.343*sprouts.x+.251*sprouts.y+.393*(dry.b-.43);
    float contact=smoothstep(.09,.68,ft);
    vec3 light=(vec3(.443,.51,.392)+.461*min(direct,vec3(2.2))+.229*sgDay+sgNight*.195);
    vec3 turf=raw*vec3(.735,.829,.575)*(weave+.151*fines.r);
    outgoingLight=turf*(.852+.159*contact)*light;
 }else{
    float soft=.819+.228*fines.r;
    vec3 subsurface=raw*vec3(.391,.347,.291)*soft;
    outgoingLight=(raw*.462+.394*outgoingLight+subsurface)*(.632+.228*cover+.291*grass);
 }
`

export const granitePavers=`
    vec2 local=p.xz-vec2(59.,-46.);
    vec2 q=vec2(dot(local,vec2(.83038,.55719)),dot(local,vec2(-.55719,.83038)));
    vec2 unit=q*6.231;
    vec2 j=min(fract(unit),1.-fract(unit));
    vec2 footprint=fwidth(q)*6.231;
    float cut=max(.001,min(j.x,j.y));
    float blur=max(footprint.x,footprint.y);
    float joints=(1.-smoothstep(.006,.024+.39*blur,cut))*(1.-smoothstep(.046,.38,blur));
    float random=.55+(lot(floor(unit))-.49)*(1.-smoothstep(.376,.99,blur));
    vec2 stone=texture2D(sgGrain,q*.847).rg;
    colour*=1.07+.562*random+.467*(stone.x-.51)+.213*tile.y-.559*joints;
`

