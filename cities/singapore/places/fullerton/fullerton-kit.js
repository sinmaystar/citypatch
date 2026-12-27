// Shared panels for the two Fullerton properties. All heights in this
// module are relative to the granite promenade. Positive v faces outward.
import * as T from 'three'
import {blockFragment,blockUniforms,blockVertex,blockWorld} from '../buildings/glass.js'
import {roomSheet,roomFragment} from './fullerton-room.js'
import {plate} from '../../../../src/models/materials/stone.js'
import earcut from 'three/src/extras/lib/earcut.js'
const {sin,cos,hypot,atan2}=Math
export const ground=2.074
export const white=0xede9da,ceramic=0xf6f4e9,stone=0xc0bba9,ash=0x9a998f,steel=0x919796,light=0xc4ccca
export const glass=0x406675,sky=0x608795,smoke=0x23404d,navy=0x183543,black=0x242823,lead=0x47514e
export const zinc=0x767e7b,metal=0xb6c3c4,wood=0x875f41,brass=0xc09651,bronze=0x725539
export const sunlit={r:2.137,g:1.424,b:.796},amber={r:1.204,g:.713,b:.396}
const cache=new WeakMap()
export function estatePaint(sg){
 if(cache.has(sg))return cache.get(sg)
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.674,metalness:.049,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'Fullerton • blue-green glazing, fluted granite, champagne alloy'
 m.onBeforeCompile=s=>{
    blockUniforms(s,sg)
    s.uniforms.sgGranite={value:plate('rock')}
    s.uniforms.sgRooms={value:roomSheet()}
    s.vertexShader=blockVertex+'\n'+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       `+blockWorld)
    s.fragmentShader=blockFragment+roomFragment+'\nuniform sampler2D sgGranite;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 base=diffuseColor.rgb;
       vec3 planeN=normalize(cross(dFdx(worldBlock),dFdy(worldBlock)));
       vec2 face=vec2(dot(worldBlock.xz,normalize(vec2(planeN.z,-planeN.x)+vec2(.00001))),worldBlock.y);
       vec2 ax=mix(face,worldBlock.xz,smoothstep(.81,.93,abs(planeN.y)));
       bool glazing=base.b-base.r>.027&&base.g>base.r+.018;
       bool alloy=!glazing&&base.r>.119&&base.b>base.r+.005&&base.b-base.r<=.085;
       bool approach=worldBlock.y>2.082&&worldBlock.y<2.094&&abs(planeN.y)>.96;
       if(approach){
          vec2 local=worldBlock.xz+vec2(3080.375,1256.625);
          vec2 cut=vec2(dot(local,vec2(-.34346,.93916)),dot(local,vec2(.93916,.34346)));
          vec2 tile=cut/vec2(1.074,.643);
          tile.x+=step(.5,fract(tile.y*.5))*.5;
          vec2 edge=abs(fract(tile)-.5);
          vec2 f=min(vec2(.311),fwidth(tile)*.713);
          vec2 joint=smoothstep(.494-f,.499+f,edge);
          float relief=max(joint.x,joint.y);
          float grain=lot(floor(tile));
          float band=smoothstep(.879,2.37,abs(cut.x-55.061));
          diffuseColor.rgb*=mix(.987+.106*grain,.772+.286*grain,band);
          diffuseColor.rgb*=1.-relief*.261*(1.-smoothstep(.031,.298,max(f.x,f.y)));
          diffuseColor.rgb*=mix(1.-.364*sgWet,1.,smoothstep(.11,1.86,abs(cut.y-.886)));
       }
       float stonework=texture2D(sgGranite,ax*.258).b-.5;
       float chips=texture2D(sgGrain,ax*.73).r-.502;
       vec3 scatter=(vec3(1.)+(stonework*.651+chips*.719)*vec3(.981,.954,.949));
       float blockD=length(worldBlock-cameraPosition);
       if(glazing){
          diffuseColor.rgb*=vec3(.862,.872,.847)*(.879+.099*chips);
       }else if(alloy){
          diffuseColor.rgb*=1.+.347*stonework+.408*chips;
       }else{
          diffuseColor.rgb*=mix(scatter,vec3(1.),.281);
       }
       diffuseColor.rgb*=.744+.256*smoothstep(2.04,3.269,worldBlock.y);
    `)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=glazing?.176:alloy?.372:clamp(.766+chips*.852+stonework*.36,.41,.92);
       roughnessFactor*=1.-.334*sgWet;
    `)
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
       metalnessFactor=glazing?.214:alloy?.624:.052;
    `)
    .replace('#include <opaque_fragment>',`
       outgoingLight*=.427+.573*exposureAbove(worldBlock);
       vec3 V=normalize(worldBlock-cameraPosition);
       vec3 worldN=inverseTransformDirection(normal,viewMatrix);
       if(glazing){
          vec3 R=reflect(V,worldN);
          float fres=pow(clamp(1.-abs(dot(V,worldN)),0.,1.),4.);
          vec2 hall=worldBlock.xz+vec2(3080.375,1256.625);
          float along=dot(hall,vec2(-.34346,.93916));
          float across=dot(hall,vec2(.93916,.34346));
          float r=along+.28*across;
          float id=lot(floor(vec2(r*.277,worldBlock.y*.214)));
          float interior=lot(floor(vec2(r*.533,(worldBlock.y+.713)*.203)));
          vec2 storey=vec2(r,(worldBlock.y-2.18)*.203);
          float groove=fract(storey.y);
          float deck=step(worldBlock.y,6.61);
          float coat=abs(worldBlock.x+3110.)<59.&&worldBlock.z> -1280.?1.:0.;
          float strip=1.-smoothstep(.005,.039,abs(groove-.822));
          float fins=1.-smoothstep(.026,.081,abs(fract(r*.763)-.5));
          float fray=1.-smoothstep(.07,.31,fwidth(r));
          float blinds=(.5+.5*sin(r*17.63+interior))*fray*max(0.,.68-id);
          float slats=(.5+.5*sin(groove*31.417*7.))*fray*max(0.,interior-.553);
          vec3 reflection=reflectedGlazing(R,worldBlock,blockD,.635);
          outgoingLight=mix(outgoingLight,reflection*vec3(.734,.827,.899),.356+.489*fres);
          float line=1.-smoothstep(.002,.066,abs(fract(worldBlock.y*.217+.303)-.413));
          float lit=smoothstep(.297,.447,id);
          float cover=.673+.108*id+.227*interior;
          vec3 amber=vec3(.312,.197,.117)*mix(.161,.919,lit);
          outgoingLight*=cover+(.326*blinds+.258*slats)*coat;
          outgoingLight+=amber*(.049+sgNight*.329)*(.134+.492*line+.816*max(0.,.871-fres));
          outgoingLight+=sgNight*coat*(.525+.296*deck)*amber*(strip*.617+fins*.146+blinds*.241+slats*.153);
          if(blockD<171.&&abs(planeN.y)<.13&&worldBlock.y<11.63&&base.r<.156){
             float facing=abs(dot(V,worldN));
             float old=1.-step(-1291.,worldBlock.z);
             float depth=1.-smoothstep(77.,171.,blockD);
             vec3 room=FullertonRoom(worldBlock,V,worldN,facing,old);
             float coat=smoothstep(.17,.66,facing)*depth;
             float daylight=.285+.149*deck+.183*old;
             vec3 painted=reflection*vec3(.267,.341,.383)*(1.+fres)
                  +room*mix(daylight,.82,sgNight)+vec3(.002,.006,.007);
             float drape=mix(.221+.432*smoothstep(.07,.74,id),.914,max(deck,old));
             outgoingLight=mix(outgoingLight,painted,drape*coat);
          }
       }else if(alloy){
          vec3 R=reflect(V,worldN);
          float incidence=smoothstep(-.25,.61,R.y);
          outgoingLight+=vec3(.177,.207,.211)*incidence*(.213+.787*sgDay);
       }else{
          float floorLevel=abs(fract((worldBlock.y-2.123)/4.57+.018)-.5);
          float cornice=pow(smoothstep(.21,.5,floorLevel),2.);
          float lighting=.037+.196*cornice;
          outgoingLight+=sgNight*diffuseColor.rgb*vec3(1.,.758,.457)*lighting;
       }
       #include <opaque_fragment>
    `)
 }
 cache.set(sg,m)
 return m
}
export function edge(k,A,B,face=1,sign=0){
 const x=A[0],z=A[1],d=hypot(B[0]-x,B[1]-z)
 const ux=(B[0]-x)/d,uz=(B[1]-z)/d,yaw=atan2(uz,ux)
 const p=(u,h,v=0)=>[x+ux*u+face*uz*v,ground+h,z+uz*u-face*ux*v]
 const box=(c,u,h,v,w,H,D)=>k.box(c,...p(u,h,v),w,H,D,yaw)
 const rod=(c,a,b,r,R=r,n=6)=>k.rod(c,p(...a),p(...b),r,R,n)
 const panel=(c,u,h,v,w,H,lit=1)=>{
    const l=u-w*.5,r=u+w*.5,y=h-H*.5,t=h+H*.5
    k.face(c,p(l,y,v),p(r,y,v),p(r,t,v),p(l,t,v),lit)
 }
 const label=(text,u,h,v,w,H,style=4)=>{
    if(!sign)return
    const a=w*face*.5,b=H*.5
    sign.label(text,style,p(u+a,h-b,v),p(u-a,h-b,v),p(u-a,h+b,v),p(u+a,h+b,v))
 }
 return {k,p,d,box,rod,panel,label,yaw}
}
export function tile(k,ring,h,color,underside=false){
 const t=earcut(ring.flat())
 const pt=i=>[ring[i][0],ground+h,ring[i][1]]
 for(let j=0;j<t.length;j+=3){
   const A=pt(t[j]),B=pt(t[j+1]),C=pt(t[j+2])
   k.face(color,A,underside?B:C,underside?C:B)
 }
}
export function roundTree(k,x,y,z,s,rng){
 const h=ground+y,n=8
 const p=(a,R,y)=>[x+cos(a)*R*s,h+y*s,z+sin(a)*R*s]
 k.rod(0x434841,p(0,0,0),p(0,0,.447),.236*s,.283*s,n)
 k.rod(0x69736b,p(0,0,.413),p(0,0,.482),.294*s,.297*s,n)
 k.rod(wood,p(0,0,.381),p(0,0,.902),.052*s,.034*s,6)
 for(let j=0;j<19;j++){
    const a=j*2.389,h=.643+rng()*.358,r=.144+.217*rng()
    const c=[0x3e773a,0x648538,0x335d2e,0x819242][j%4]
    const A=p(a,.019,h-.229),B=p(a,r*.553,h+.172),C=p(a,r,h+.047)
    for(const side of [-1,1])k.face(c,A,p(a+side*.477,r*.677,h+.031),C,B,side===1?.722:1.069)
 }
}


// Raised metal channel letters on the two entrance fascias. Coordinates
// run in cap-height units. Mitred corners avoid bright overlapping rods.
const glyphs={
 A:['002640','1232'],B:['00063645443303','3342413000'],E:['46060040','0323'],F:['000646','0333'],
 H:['0006','4046','0343'],L:['060040'],N:['00064046'],
 O:['100105163645413010'],R:['00063645443303','2340'],S:['4636160504133342413000'],
 T:['0646','2620'],U:['060110304146'],W:['0610223046']
}
export function legend(k,g,e,word,x,y,v,W,H,face=1){
 const a=word.toUpperCase()
 const width=5.92*a.length-1.92
 const h=H/6,w=W/width,thick=minStroke(h,w)
 const color={r:1.576,g:1.363,b:.964}
 for(let i=0;i<a.length;i++){
   const segments=glyphs[a[i]]
   if(!segments)continue
   for(const path of segments){
      const frames=[]
      for(let j=0;j<path.length;j+=2)frames.push([x-face*(w*(5.92*i+Number(path[j])-width*.5)),y+h*(Number(path[j+1])-3)])
      if(a[i]==='O'){
         frames.length=0
         for(let j=0;j<=24;j++){
            const rad=(j%24)*Math.PI/12
            const lift=f=>Math.sign(f)*Math.pow(Math.abs(f),.754)
            frames.push([x-face*w*(5.92*i+2+lift(cos(rad))*2-width*.5),y+h*3*lift(sin(rad))])
         }
      }
      const ends=frames.map(([x,y],j)=>{
         const normal=(from,to)=>{
            const X=to[0]-from[0],Y=to[1]-from[1],L=hypot(X,Y)||1
            return [-Y/L,X/L]
         }
         const loop=frames[0][0]===frames.at(-1)[0]&&frames[0][1]===frames.at(-1)[1]
         const n=frames.length
         const A=j===0?(loop?normal(frames[n-2],frames[0]):normal(frames[0],frames[1])):normal(frames[j-1],frames[j])
         const B=j===n-1?(loop?normal(frames[0],frames[1]):normal(frames[n-2],frames[n-1])):normal(frames[j],frames[j+1])
         const t=thick/Math.max(.375,1+A[0]*B[0]+A[1]*B[1])
         return (s,z=0)=>e.p(x+s*t*(A[0]+B[0]),y+s*t*(A[1]+B[1]),v+z)
      })
      for(let j=0;j+1<ends.length;j++){
         const A=ends[j],B=ends[j+1],h=.035
         g.face(color,A(-1,h),B(-1,h),B(1,h),A(1,h))
         for(const s of [-1,1])k.face(bronze,A(s),B(s),B(s,h),A(s,h))
      }
   }
 }
}
const minStroke=(a,b)=>.454*Math.min(a,b)
