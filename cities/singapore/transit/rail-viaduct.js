import * as T from 'three'
import {CityKit} from '../streets/kit.js'
import {END,DECK,railPoint,across,along} from './rail-data.js'
const {abs,min,max,sin,cos,hypot,floor,round}=Math
const sidewall=0x959993,web=0x747e7c,slab=0x777f7f,steel=0xb0b5b2,rust=0x6d5444,gravel=0x5c5d57
const black=0x232b2b,ivory=0xe5e5dc,alum=0x899394,green=0x699281
const light=0xf5e5bf
let concrete
function trackway(){
 if(concrete)return concrete
 const m=concrete=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'Singapore rail beds 5'
 m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 railBed;varying vec3 railUV;varying vec3 slabPt;\n'+s.vertexShader
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       railUV=railBed;slabPt=position;`)
   s.fragmentShader=`varying vec3 railUV;varying vec3 slabPt;
     float chips(vec2 p){
       vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
       a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
     }
     float seam(float x,float t){
       float w=max(.001,fwidth(x));return  min(1.,t/w)*(1.-smoothstep(max(0.,t-w),t+w,abs(fract(x+.5)-.5)));
     }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float detail=1.-smoothstep(32.,99.,length(cameraPosition-slabPt));
     float mode=floor(railUV.z+.5);
     vec2 p=railUV.xy;
     vec2 noiseP=slabPt.xz+slabPt.y*vec2(.576,.714);
     if(mode==1.){
       float chip=chips(floor(p*19.2));
       float wood=1.-smoothstep(1.08,1.34,abs(p.x));
       float sleeper=seam(p.y*1.493,.159)*wood;
       float clampB=seam(abs(p.x)*.64-.456,.081)*sleeper;
       diffuseColor.rgb*=1.+(chip-.5)*.704*detail;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.254,.256,.239),sleeper);
       diffuseColor.rgb*=1.-.653*clampB;
     }else if(mode==2.){
       // Ceramic module grid of the station concourse.
       vec2 q=p*1.669;
       float tile=chips(floor(q));
       float speck=chips(floor(q*165.));
       diffuseColor.rgb*=.932+.099*tile+detail*(speck-.5)*.149;
       diffuseColor.rgb*=1.-.357*max(seam(q.x,.009),seam(q.y,.009));
     }else if(mode==3.){
       vec2 d=fract(p*14.)-.5;
       diffuseColor.rgb*=1.+.175*(1.-smoothstep(.219,.323,length(d)))*detail;
     }else if(mode==6.){
       float pool=1.-smoothstep(.041,.336,abs(fract((p.y-10.)/28.+.5)-.5));
       diffuseColor.rgb*=.44+.52*pool+.136*chips(floor(p*4.));
       diffuseColor.rgb*=1.-.337*max(seam(p.y*.54,.024),seam(p.x*.82,.016));
     }else{
       diffuseColor.rgb*=.969+.043*chips(floor(noiseP*.47))+.104*(chips(floor(noiseP*14.))-.5)*detail;
     }
   `).replace('#include <opaque_fragment>',`
     if(mode==4.)outgoingLight=diffuseColor.rgb*1.206;
     if(mode==5.)outgoingLight*=.33;
     #include <opaque_fragment>`)
 }
 return m
}
export class TrackKit extends CityKit{
 uv=[]
 face(color,a,b,c,d,shade=1){
   super.face(color,a,b,c,d,shade)
   for(let k=0;k<(d?4:3);k++)this.uv.push(0,0,this.mode||0)
 }
 surface(color,a,b,c,d,x,X,z,Z,kind){
   super.face(color,a,b,c,d)
   this.uv.push(x,z,kind,X,z,kind,X,Z,kind,x,Z,kind)
 }
 putRail(root,name,cast){
   if(!this.p.length)return null
   const m=this.put(root,name,cast,trackway())
   m.geometry.setAttribute('railBed',new T.Float32BufferAttribute(this.uv,3))
   m.layers.enable(5)
   return m
 }
}
function frame(k,f,X,Y,Z,c,width,h,l){
 k.box(c,...railPoint(f,X,Z,Y),width,h,l,f.yaw)
}
function webBeam(k,p,q,c,a,h,b,H,A=a,B=b){
 k.face(c,p(a,h),p(b,H),q(B,H),q(A,h))
}
function shell(k,p,q,t,d,e,top=5.57){
 let last
 const s=t?2.638:2.559
 for(const [u,h] of [[-s,-.56],[-s,3.783],[-2.219,4.586],[-1.303,5.15],[0,top],[1.303,5.15],[2.219,4.586],[s,3.783],[s,-.56]]){
    if(last){
      if(abs(last[0]-u)<.001&&abs(u)>2.56)k.surface(0x455050,p(last[0],last[1]),p(u,h),q(u,h),q(last[0],last[1]),last[1],h,d,e,6)
      else webBeam(k,p,q,t?0x333d3d:0x515c5c,last[0],last[1],u,h)
    }
    last=[u,h]
 }
 for(const a of [-1,1]){
   webBeam(k,p,q,0x849092,a*(s-.092),.258,a*(s-.092),.522)
   webBeam(k,p,q,black,a*(s-.071),1.836,a*(s-.071),1.957)
   webBeam(k,p,q,black,a*(s-.071),2.087,a*(s-.071),2.136)
   if(e-d>.623){
     const X=a*(s-.151)
     k.rod(0x819090,p(X,1.557),p(X,3.188),.061,.061,4)
     for(const y of [1.892,2.12])k.rod(0xabb4a8,p(a*(s-.187),y),p(a*(s-.036),y),.044,.044,4)
   }
 }
}
function ribbon(k,p,q,d,e,tunnel,near,mid,open=true){
 k.surface(gravel,p(-2.28,-.181),p(2.28,-.181),q(2.28,-.181),q(-2.28,-.181),-2.28,2.28,d,e,1)
 if(!mid)return
 for(const s of [-1,1]){
   const a=s*.7175
   webBeam(k,p,q,steel,a-.051,.001,a+.051,.001)
   if(!near)continue
   for(const t of [-1,1]){
     webBeam(k,p,q,rust,a+t*.026,-.17,a+t*.026,-.035)
     webBeam(k,p,q,steel,a+t*.053,-.045,a+t*.053,.003)
     webBeam(k,p,q,rust,a+t*.092,-.172,a+t*.028,-.103)
   }
 }
 // Running rails are 1435 mm apart. The power rail has a separate
 // protective hood on the side away from the passenger doors.
 const a=open?1.434:-1.434
 webBeam(k,p,q,ivory,a-.134,.229,a+.134,.229)
 webBeam(k,p,q,alum,a+.131,.228,a+.131,.04)
 webBeam(k,p,q,web,a-.131,.228,a-.131,.04)
 if(near)webBeam(k,p,q,black,a-.047,.033,a-.047,-.158)
}
function section(k,line,d,e,level){
 const a=line.at(d),b=line.at(e)
 const m=(d+e)*.5,tube=line.tunnel(m),station=line.stop(m,line.span)
 const near=level===2,mid=level>=1
 const internal=station?.inner
 const top=station&&!internal?station.envelope-.072:a.w+2.568
 const wide=station&&!internal?station.envelope-.072:b.w+2.568
 const p=(u,h)=>railPoint(a,u,0,h)
 const q=(u,h)=>railPoint(b,u,0,h)
 if(!station){
   k.face(slab,p(-top,-.234),p(top,-.234),q(wide,-.234),q(-wide,-.234))
   k.face(0x646b67,p(-top*.574,-1.831),p(top*.574,-1.831),q(wide*.574,-1.831),q(-wide*.574,-1.831))
 }
 if(tube&&!station)k.mode=5
 for(const s of [-1,1]){
   const A=(u,h)=>p(s*a.w+u,h),B=(u,h)=>q(s*b.w+u,h)
   ribbon(k,A,B,d,e,tube,near,mid,s>0)
   if(station){
     // The two troughs need only support the rails. The island concourse
     // is a separate mesh with a real aperture for its street stair.
     const band=station.side?2.219:2.325
     k.face(web,A(-band,-.245),A(band,-.245),B(band,-.245),B(-band,-.245))
     k.face(0x6c746f,A(-band,-1.647),A(band,-1.647),B(band,-1.647),B(-band,-1.647))
     for(const u of [-band,band])webBeam(k,A,B,sidewall,u,-1.647,u,-.247)
     continue
   }
   if(tube&&!station)shell(k,A,B,true,d,e)
   const r=(c,u,h,v,H)=>webBeam(k,p,q,c,s*(top-u),h,s*(top-v),H,s*(wide-u),s*(wide-v))
   r(sidewall,0,-.233,0,-.743)
   r(web,0,-.741,top*.356,-.821)
   r(0x858c87,top*.356,-.82,top*.426,-1.832)
   if(tube||station)continue
   r(0xa7a8a0,0,-.319,0,.483)
   r(0x9d9e97,0,.483,.188,.483)
   r(0x858780,.188,.483,.188,-.266)
   if(mid){
     r(0x605e56,.339,-.065,.339,.277)
     r(0xb4b5a8,.851,.281,.325,.281)
     r(0x676b65,.851,-.119,.851,.282)
     for(const h of [.743,1.094])r(0x888f8d,.065,h,.065,h+.069)
     if(near){
       for(const f of [0,.5]){
         const u=p(s*(top-.066),.42),v=q(s*(wide-.066),.42)
         k.box(steel,u[0]+f*(v[0]-u[0]),u[1]+.344+f*(v[1]-u[1]),u[2]+f*(v[2]-u[2]),.077,.752,.077)
       }
     }
   }
 }
 k.mode=0
}
function support(k,sg,part,level){
 const {f,route,d}=part
 const stop=route.stop(d,route.span+2)
 if(part.tunnel||stop?.inner)return
 const span=stop?.envelope??(f.w+2.58)
 if(part.skipped)return
 for(const delta of part.built?[part.delta]:[0,-3.8,4.1,-8.72,8.72]){
   const a=delta?route.at(d+delta):f
   const X=stop?[-.537*span,.537*span]:[0]
   let clear=true
   if(!part.built)for(const x of X){
     const [u,_,v]=railPoint(a,x,0)
     const road=sg.road(u,v,12)
     if(road&&road.d<road.f.h*.5+1.06&&abs(road.y-a.y)<a.y+1||sg.inside(u,v)){clear=false;break}
     if(stop?.stair&&abs(x-stop.stairX)<2.13&&d-stop.d>-27&&d-stop.d<1){clear=false;break}
   }
   if(!clear)continue
   part.delta=delta
   const y=a.y-2.025
   const hole=stop?.stair
   if(hole&&abs(d-stop.d+13)<16.381){
     const left=-span*.635,right=-left,port=stop.stairX-1.601,star=stop.stairX+1.601
     if(port>left)frame(k,a,(port+left)*.5,-1.931,0,0xa3a49c,port-left,.514,2.716)
     if(star<right)frame(k,a,(star+right)*.5,-1.931,0,0xa3a49c,right-star,.514,2.716)
   }else frame(k,a,0,-1.931,0,0xa3a49c,span*1.271,.514,2.716)
   for(const x of X){
     const [X,_,Z]=railPoint(a,x,0)
     const height=y-sg.land(X,Z)+.419
     if(height<=.16)continue
     const w=stop?1.628:1.99
     k.box(0xacaea8,X,y-height*.5,Z,w,height,2.287,a.yaw)
     frame(k,a,x,-2.437,0,0x989a93,w+.497,.677,2.542)
     if(level){
       for(const s of [-1,1]){
         const p=(u,h,z)=>railPoint(a,x+s*u,z,h)
         for(const t of [-1,1])k.face(0xa7a9a6,p(.616,-2.005,t*1.079),p(2.936,-2.005,t*1.079),p(1.093,-3.744,t*1.079),p(.709,-3.744,t*1.079))
         k.face(0x8c928a,p(2.936,-2.005,-1.079),p(2.936,-2.005,1.079),p(1.093,-3.744,1.079),p(1.093,-3.744,-1.079))
       }
     }
     if(!part.built&&height>1.51){
       const poly=[]
       for(const [dx,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
         const [px,_,pz]=railPoint(a,x+dx*w*.5,dz*1.143)
         poly.push(px,pz)
       }
       const obstacle=sg.obstacle(poly,y-height,height)
       obstacle.pier=true
     }
   }
   part.built=true;break
 }
 if(!part.built)part.skipped=true
}
export function trackTile(root,sg,id,level){
 const list=sg.rail.parts.get(id)
 if(!list)return
 const above=new TrackKit(),beds=new Map()
 for(const a of list){
   const {route,d,next,i}=a
   let k=above
   if(route.sub){
      // Underground alignments share no outside view with the terrain.
      // Avoid generating invisible horizon tiles for six extra platforms.
      if(!level)continue
      if(!beds.has(route))beds.set(route,new TrackKit())
      k=beds.get(route)
   }
   const END=route.span
   const N=level===2?5:level?3:1
   const cuts=Array.from({length:N+1},(_,j)=>i+(next-i)*j/N)
   for(const o of route.stations)for(const h of [o.d-END,o.d+END])if(h>i&&h<next)cuts.push(h)
   for(const p of route.tunnels)for(const h of p)if(h>i&&h<next)cuts.push(h)
   cuts.sort((a,b)=>a-b)
   for(let j=1;j<cuts.length;j++)if(cuts[j]-cuts[j-1]>.009)section(k,route,cuts[j-1],cuts[j],level)
   support(k,sg,a,level)
   if(a.tunnel&&!a.station&&level){
     const f=a.f
     for(const side of [-1,1]){
       const x=side*(f.w+2.41)
       frame(k,f,x,2.692,0,0x2c3132,.174,.316,3.167)
       k.mode=4;frame(k,f,x-side*.072,2.69,0,0xb6c2a7,.156,.069,1.752);k.mode=0
       frame(k,f,x,1.593,0,green,.029,.395,.914)
     }
   }
 }
 above.putRail(root,'MRT • elevated guideway, power rail and tunnel',level===2)
 for(const [line,k] of beds){
   const m=k.putRail(root,'MRT • '+line.id+' alignment',false)
   m?.layers.set(line.layer)
 }
}

