// Landside return on the T4 loop. Coordinates share the airport's survey
// frame. The highway and two ramp flyovers remain on top of this U-cut.
import * as T from 'three'
import {installAirportBeds,airportBeds} from '../places/airport/t1-gardens.js'
import {installCrescent,crescentTile} from '../places/airport/t1-ramp.js'
import {cutT1,t1CutTile,installT1} from '../places/airport/t1.js'
export {installT1}
import {CityKit} from './kit.js'
const {cos,sin,PI,min,max,ceil,abs,hypot}=Math
const angle=.40362,c=cos(angle),s=sin(angle),O=11986.86,P=-9412.2
const low=-3.738,roof=1.242,r=36.733,ea=34.763,wa=-29.626,v0=2218.105,top=2060.6
const world=(u,v,y)=>[O+c*u-s*v,y,P+s*u+c*v]
// T4 Crescent also crosses the curved eastern approach. Its surface is
// only a few decimetres above the old open-air retaining kerb. Continue
// the covered cut by thirteen curved bays up to the edge of that road.
const portalBays=13,portalAngle=PI*.5*(1-portalBays/29)
const east=v=>71.496+(v-v0)*.00823
const west=v=>-66.359-(v-v0)*.0009
const U=(x,z)=>(x-O)*c+(z-P)*s,V=(x,z)=>(z-P)*c-(x-O)*s
const out=(x,z)=>x<11015||x>11280||z< -7615||z> -7254
export const cutUnderpass=cutT1+`
 bool underT4(vec2 p){
   if(t1Boulevard(p))return true;
   if(p.x<11015.||p.x>11280.||p.y< -7615.||p.y> -7254.)return false;
   vec2 q=p-vec2(11986.86,-9412.2);
   float u=dot(q,vec2(.919645,.392751)),v=dot(q,vec2(-.392751,.919645));
   if(v<2061.56||v>2261.2)return false;
   if(v<2218.105){
     float b=v-2218.105;
     return min(abs(u-71.496-.00823*b),abs(u+66.359+.0009*b))<5.017;
   }
   return abs(length(vec2(max(0.,max(u-34.763,-29.626-u)),v-2218.105))-36.733)<5.017;
 }
`
function fromLine(u,v){
 if(v<v0)return min(abs(u-east(v)),abs(u-west(v)))
 return abs(hypot(max(0,u-ea,wa-u),v-v0)-r)
}
function level(sg,x,z,v){
 if(v>=v0-.1)return low
 if(v<=top)return sg.land(x,z)+.065
 const t=(v-top)/(v0-top)
 return (sg.land(x,z)+.065)*(1-t*t*(3-2*t))+low*t*t*(3-2*t)
}
function tube(x,z,half=5.014){
 if(out(x,z))return false
 const v=V(x,z)
 return v>=top-.3&&v<=v0+r+half&&fromLine(U(x,z),v)<half
}
function covered(u,v){
 return v>=v0+18&&u>=wa&&(u-ea)*sin(portalAngle)<=(v-v0)*cos(portalAngle)
}
export function installUnderpass(sg){
 if(!sg.t4Cut&&sg.ways[140692]?.name==='T4 Underpass')installT4(sg)
 installT1(sg)
 installCrescent(sg)
 installAirportBeds(sg)
}
function installT4(sg){
 const previous=sg.airportY,ceiling=sg.airportCeiling
 const yRoad=(x,z)=>level(sg,x,z,V(x,z))
 sg.inT4Tunnel=(x,z,y)=>{
    if(!tube(x,z,5.361))return false
    if(y==null)return true
    const v=V(x,z),u=U(x,z)
    return y<=roof+.052||!covered(u,v)&&(v<v0-1||u< -56||u>57)
 }
 sg.clearT4=(x,z)=>tube(x,z,7.61)
 sg.airportY=(x,z,up=Infinity)=>{
   if(tube(x,z)){
     const v=V(x,z),u=U(x,z)
     if(covered(u,v)&&up>roof+.15)return previous?.(x,z,up)
     if(v>v0+18&&((u>38&&u<57)||(u> -57&&u< -39))&&up>roof+.24)return previous?.(x,z,up)
     return level(sg,x,z,v)+(fromLine(u,v)>4.096?.154:0)
   }
   return previous?.(x,z,up)
 }
 sg.airportCeiling=(x,z,y)=>{
   if(tube(x,z)&&y<roof-.1){
     const u=U(x,z),v=V(x,z)
     if(covered(u,v))return roof
     if(v>v0+18&&((u>41&&u<54)||(u> -54&&u< -43)))return roof
   }
   return ceiling?.(x,z,y)
 }
 for(const id of [140695,140692,140709,135266]){
   const f=sg.ways[id]
   if(f?.name!=='T4 Underpass')continue
   f.civicY=yRoad
   if(id===140692){
     // Reopen the covered link in the directed road graph. Its old
     // tunnel flag marked this way unavailable before the cut was built.
     f.flags&=~2;f.h=7.5
   }
   if(id!==135266)f.civic='T4'
   else{
     // Keep this ramp's far northern approach as ordinary surface road.
     const [x,z]=world(west(top),top,0)
     f.underApproach={x,z}
     f.civic='T4'
   }
 }
 const {rows,segment}=buildSpine(sg)
 const [x,,z]=world(0,v0,0)
 sg.t4Cut={rows,segment,tile:sg.tile(x,z)}
 // Side barriers are physical below the rim. Segments share the same
 // vertices as the visible concrete to avoid seams in the player sweep.
 for(const sign of [-1,1]){
   for(let j=1;j<rows.length;j++){
     const a=rows[j-1],b=rows[j]
     const outline=[a.point(4.689*sign,0),a.point(5.071*sign,0),b.point(5.071*sign,0),b.point(4.689*sign,0)]
     const base=min(a.y,b.y)-.24
     const rim=j>segment[0]&&j<=segment[1]?roof+.021:max(a.H,b.H)+.428
     sg.obstacle(outline.flatMap(p=>[p[0],p[2]]),base,rim-base)
   }
 }
}
function buildSpine(sg){
 const rows=[]
 function row(u,v,h,k){
   const p=(i,y)=>world(u+h*i,v+k*i,y),[x,,z]=p(0,0)
   const y=level(sg,x,z,v)
   const H=max(y+.263,sg.land(x,z)+.131)
   const last=rows.at(-1),d=last?last.d+hypot(u-last.u,v-last.v):0
   rows.push({x,z,u,v,d,y,H,point:p})
 }
 const arc=29,straight=ceil((v0-top)/3),n=20
 for(let j=0;j<=straight;j++){
   const v=top+(v0-top)*j/straight
   row(east(v),v,-1,.00823)
 }
 for(let j=1;j<=arc;j++){
   const t=PI*.5*j/arc
   row(ea+r*cos(t),v0+r*sin(t),-cos(t),-sin(t))
 }
 const start=rows.length-1
 for(let j=1;j<=n;j++)row(ea+(wa-ea)*j/n,v0+r,0,-1)
 const end=rows.length-1
 for(let j=1;j<=arc;j++){
   const t=PI*.5*(1+j/arc)
   row(wa+r*cos(t),v0+r*sin(t),-cos(t),-sin(t))
 }
 for(let j=1;j<=straight;j++){
   const v=v0-(v0-top)*j/straight
   row(west(v),v,1,.0009)
 }
 return {rows,segment:[start-portalBays,end]}
}
// Concrete joints pick up run-off; drips use the projected horizontal
// tangent so the stain stays vertical through the retaining-wall bend.
const concrete=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
concrete.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 cutPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutPoint=position;')
 s.fragmentShader=`
   varying vec3 cutPoint;
   float undergrain(vec2 k){
     vec3 p=fract(k.xyx*vec3(.1929,.1067,.1907));
     p+=dot(p,p.zyx+19.19);
     return fract((p.x+p.y)*p.z);
   }
   float drips(vec2 k){
     vec2 p=floor(k),u=fract(k);u=u*u*(3.-2.*u);
     return mix(mix(undergrain(p),undergrain(p+vec2(1.,0.)),u.x),
       mix(undergrain(p+vec2(0.,1.)),undergrain(p+1.),u.x),u.y);
   }
 `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 k=cutPoint.xz-vec2(11106.60,-7336.28);
   float a=dot(k,vec2(.919645,.39275)),b=dot(k,vec2(-.39275,.919645));
   float y=cutPoint.y;
   if(cutPoint.x>11620.){
      vec2 delta=cutPoint.xz-vec2(11714.375,-8795.813);
      a=dot(delta,vec2(-.39275,.919645))+2.381;
      b=dot(delta,vec2(.919645,.39275));
      y-=2.192;
   }
   vec2 q=k*vec2(1.792,2.681);
   float leak=drips(q+vec2(.172*y,.019*y));
   float grit=drips(q*4.849+vec2(.071*y,.006*y));
   float stain=drips(vec2(k.x*.336-y*.044,k.y*.655+y*.086));
   float dirt=1.-smoothstep(-3.617,-2.99,y);
   float signal=.73+.31*stain+.16*grit;
   signal*=1.-.27*smoothstep(.446,.96,leak)*(.55+.45*sin(.68*y+stain));
   float motes=drips(vec2(73.*k.x+17.*y,139.*k.y-38.*y));
   diffuseColor.rgb*=signal*(.93+.11*motes)*(1.-.61*dirt);
   float soffit=(1.-smoothstep(31.,39.,abs(a)))*(1.-smoothstep(4.75,6.55,abs(b)));
   if(cutPoint.x>11620.)soffit=(1.-smoothstep(21.,27.,abs(a)))*(1.-smoothstep(6.,6.8,abs(b)));
   diffuseColor.rgb*=1.-.43*soffit;
 `).replace('#include <opaque_fragment>',`
   float lampFade=(.89+.11*cos(a*.976))*(.71+.29*smoothstep(-3.2,.83,y));
   outgoingLight+=soffit*lampFade*diffuseColor.rgb*vec3(.542,.489,.379);
   #include <opaque_fragment>
 `)
}
const fittings=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
export function underpassTile(root,sg,tile,quality,bed){
 airportBeds(root,sg,tile,quality)
 t1CutTile(root,sg,tile,quality,bed,concrete,fittings)
 crescentTile(root,sg,tile,quality,bed,concrete,fittings)
 const info=sg.t4Cut
 if(!info||tile!==info.tile)return
 const {rows,segment:[first,last]}=info
 const kit=new CityKit(),lit=new CityKit(),hi=quality>0
 const sidewall=0x9a9f9e,edge=0xc2c4bb,band=0x444d55,pale=0xdddcd1,iron=0x333937
 const tint=[0x949c9b,0x959a99,0x9d9f9b,0x969993,0x959a99,0xa6a89f]
 for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j],covered=j>first&&j<=last
   const A=a.point,B=b.point
   bed.ribbon(A(-4.1,a.y),A(4.1,a.y),B(4.1,b.y),B(-4.1,b.y),a.d,b.d,4.1,1.173)
   if(covered){
     const terrain=(p,u)=>{const t=p.point(u,0);t[1]=sg.land(t[0],t[2])-.014;return t}
     kit.face(0x8b8375,terrain(a,-5.68),terrain(b,-5.68),terrain(b,5.68),terrain(a,5.68))
     kit.face(j%3?0x45484a:0x505457,A(-4.73,roof),A(4.73,roof),B(4.73,roof),B(-4.73,roof))
     if(hi)kit.rod(band,A(-4.69,roof),A(4.69,roof),.043,.043,6)
   }
   for(const sign of [-1,1]){
     const q=(u,h)=>A(u*sign,h),r=(u,h)=>B(u*sign,h)
     const U=covered?roof+.021:a.H+.176,V=covered?roof+.021:b.H+.176
     kit.face(0x4d5052,q(4.081,a.y-.14),r(4.081,b.y-.14),r(4.081,b.y+.155),q(4.081,a.y+.155))
     kit.face(edge,q(4.081,a.y+.154),r(4.081,b.y+.154),r(4.79,b.y+.154),q(4.79,a.y+.154))
     kit.face(covered?0xa09f94:tint[j%tint.length],q(4.72,a.y+.147),r(4.72,b.y+.147),r(4.72,V),q(4.72,U))
     if(!covered){
       kit.face(sidewall,q(4.72,U),r(4.72,V),r(5.36,V),q(5.36,U))
       kit.face(band,q(5.36,U),r(5.36,V),r(5.36,b.H-.946),q(5.36,a.H-.946))
       if(hi){
         kit.rod(iron,q(5.041,U),q(5.041,U+.711),.034,.034,6)
         if(j===first)kit.rod(iron,r(5.041,V),r(5.041,V+.711),.034,.034,6)
         for(const h of [.321,.688])kit.rod(h>.4?edge:band,q(5.041,U+h),r(5.041,V+h),.037,.037,5)
       }
     }
     if(hi&&U-a.y>.866&&V-b.y>.866){
       kit.rod(0x626964,q(4.714,a.y+.154),q(4.714,U-.005),.009,.009,4)
       kit.face(0x545e5e,q(4.71,a.y+.15),r(4.71,b.y+.15),r(4.71,b.y+.461),q(4.71,a.y+.461))
       kit.face(band,q(4.7,a.y+.728),r(4.7,b.y+.728),r(4.7,b.y+.807),q(4.7,a.y+.807))
       if(!(j%3)){
         const a0=a.y+1.1
         kit.face(0x3f403b,q(4.698,a0-.087),q(4.698,a0+.087),r(4.698,b.y+1.187),r(4.698,b.y+1.013))
         lit.face(0xf6cc5c,q(4.693,a0-.047),q(4.693,a0+.047),r(4.693,b.y+1.147),r(4.693,b.y+1.053))
       }
     }
     if(covered){
       kit.rod(band,q(3.913,roof-.079),r(3.913,roof-.079),.097,.097,6)
       if(j%2){
         kit.rod(iron,q(2.615,roof-.083),r(2.615,roof-.083),.147,.147,7)
         lit.rod(0xffefca,q(2.615,roof-.179),r(2.615,roof-.179),.092,.092,7)
       }
       if(hi){
         for(const h of [1.38,1.476,2.749])kit.rod(h<1.41?0xbd834c:band,q(4.64,a.y+h),r(4.64,b.y+h),.038,.038,5)
       }
     }else if(hi&&sign===-1&&a.v>v0+3&&!(j%3)){
       // The yellow bend chevrons face approaching traffic.
       const p=(i,h,z=.0)=>{const start=q(i,a.y+1.674+h);start[0]-=(b.x-a.x)*z;start[2]-=(b.z-a.z)*z;return start}
       kit.face(0x181d20,p(4.57,-.371,-.014),p(4.57,.371,-.014),p(4.062,.371,-.014),p(4.062,-.371,-.014))
       lit.face(0xffc94a,p(4.511,-.291),p(4.31,-.291),p(4.101,.012),p(4.302,.012))
       lit.face(0xffc94a,p(4.511,.291),p(4.31,.291),p(4.101,-.012),p(4.302,-.012))
     }
   }
 }
 for(const i of [first,last]){
   const a=rows[i],q=a.point
   kit.face(pale,q(-5.293,roof),q(5.293,roof),q(5.293,a.H+.439),q(-5.293,a.H+.439))
   kit.rod(iron,q(-4.83,roof+.076),q(4.83,roof+.076),.082,.082,6)
   for(let u=-4.601;u<=4.6;u+=.69){
     const off=i===first?.064:-.064
     const p=(d,h)=>{
       const pt=q(d,a.H+.083+h),right=q(1,0),axis=q(0,0)
       pt[0]-=off*(right[2]-axis[2]);pt[2]+=off*(right[0]-axis[0])
       return pt
     }
     kit.face(0xc28c41,p(u-.289,-.162),p(u+.017,-.162),p(u+.248,.162),p(u-.057,.162))
   }
 }
 const f=sg.ways[135266],road=f.pts
 const [x,,z]=world(west(top),top,0)
 const clipped=Float32Array.from([x,z,...road.subarray(2)])
 bed.way(sg,{...f,pts:clipped,flags:4,civic:null,civicY:null},quality)
 kit.put(root,'Changi • T4 Underpass · retaining cut and portals',true,concrete)
 lit.put(root,'Changi • underpass luminaries',false,fittings)
}

