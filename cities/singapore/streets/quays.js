// The two surveyed shorelines meet under the Esplanade bridges. Their
// water-side normal is (dz, -dx). Keep the geographic edge for collision
// and move only the projecting stair treads beyond it.
import * as T from 'three'
import {deck,tread,rise,lip,steps,quayPaving} from './quay-paving.js'
import {attachCivic} from './civic.js'
import {attachFullerton,parkGround,parkTrees as squareTrees,estateTile,parkTile} from '../places/fullerton/fullerton.js'
import {attachRiver} from './river.js'
import {attachKusu} from './kusu.js'
import earcut from 'three/src/extras/lib/earcut.js'
import {plate} from '../../../src/models/materials/stone.js'
import {canopyShade} from '../places/plants/flora-shade.js'
import {CityKit,hash,tau} from './kit.js'
import {landings,landing,landingHeight,islandSign} from '../transit/marine-piers.js'

const {abs,sin,cos,floor,hypot,ceil,min,max,round,atan2}=Math
const waterline=0x3e5048,mortar=0x878781,slate=0x666765,stone=0xb7b4a8
const inox=0x99a5a5,gleam=0xc2c9c7,patina=0x5a6c69,bronze=0x4c514a,teak=0x956748
const districts=new WeakMap()
const id=(x,z)=>floor(x/256)+floor(z/256)*4096

export {squareTrees}

function district(sg){
 let d=districts.get(sg)
 if(d)return d
 const {plaza,flight,top}=quayPaving(sg)
 const turf=new Map()
 for(let r=0;r<sg.quays.length;r++){
   const pts=sg.quays[r]
   let arc=0
   for(let j=0;j<pts.length-2;j+=2){
     const x=pts[j],z=pts[j+1],dx=pts[j+2]-x,dz=pts[j+3]-z
     const L=hypot(dx,dz)
     if(L<.05)continue
     const ux=dx/L,uz=dz/L,o=j>>1
     const stairs=r===1&&o===394,local=r===1&&o>=386&&o<400
     const f={x,z,ux,uz,L,arc,stairs,local,o,r}
     arc+=L
     if(x< -4410||x> -1690||z< -2050||z> -430)continue
     // Skip the artificial closing edges across open water. Inner slips
     // and the projecting viewing deck are too narrow for the usual apron.
     const A=x+dx*.5,B=z+dz*.5
     if(sg.land(A-uz*1.56,B+ux*1.56)<.69||sg.land(A+uz*1.45,B-ux*1.45)>.12)continue
     f.narrow=sg.land(A-uz*4.78,B+ux*4.78)<1.53
     const k=id(A,B)
     if(!turf.has(k))turf.set(k,[])
     turf.get(k).push(f)
   }
 }
 d={turf,flight,plaza,top,tri:earcut(plaza)}
 districts.set(sg,d)
 return d
}

export function attachQuays(sg){
 if(!sg.quays?.length)return
 const {top:quayFloor}=district(sg),piers=landings(sg)
 attachKusu(sg)
 attachCivic(sg)
 attachRiver(sg)
 attachFullerton(sg)
 sg.plazaY=(x,z,upTo)=>{
   if(x> -4150&&x< -3005&&z< -1232&&z> -1730){
     const top=sg.riverWalk?.top(x,z,upTo)
     if(top!=null)return top
   }
   if(x> -4196&&x< -3510&&z> -1830&&z< -1175){
     const y=sg.riverMarket?.top(x,z,upTo)
     if(y!=null)return y
   }
   if(x> -3160&&x< -2800&&z< -620&&z> -1580||x> -2620&&x< -1960&&z>433&&z<5770){
     const h=landingHeight(piers,x,z)
     if(h!=null)return h
   }
   if(z>5440&&z<5820&&x> -2695&&x< -2210)return sg.kusu?.top(x,z)
   if(x> -3160&&x< -3030&&z> -1339&&z< -1090){
     const terrace=sg.fullerton?.top(x,z,upTo)
     if(terrace!=null)return terrace
   }
   return quayFloor(x,z)
 }
}

// The stone joints are in metres. Filter each edge independently at grazing
// angles so the paving recedes into a single warm tone across the reservoir.
let paving
function stonework(){
 if(paving)return paving
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.834,metalness:.022,side:T.DoubleSide})
 const scan=plate('sand'),rock=plate('rock')
 m.customProgramCacheKey=()=> 'quay granite '+!!scan+' '+!!rock
 m.onBeforeCompile=s=>{
   if(scan)s.uniforms.bayGrain={value:scan}
   if(rock)s.uniforms.bayStone={value:rock}
   s.vertexShader='varying vec3 quayPt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      quayPt=position;`)
   s.fragmentShader=`
    varying vec3 quayPt;
    uniform sampler2D bayGrain;
    uniform sampler2D bayStone;
    float inlay(float d,float radius,float aa){
      aa=max(.00083,aa);
      return min(1.,radius/aa)*(1.-smoothstep(max(0.,radius-aa),radius+aa,abs(d)));
    }
    float marble(vec2 a){
      vec3 n=fract(a.xyx*vec3(.1031,.1030,.0973));
      n+=dot(n,n.yzx+33.33);
      return fract((n.x+n.y)*n.z);
    }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 at=quayPt.xz+vec2(3060.,1303.);
    vec2 p=mat2(.99428,.1068,-.1068,.99428)*at;
    vec2 gap=clamp(fwidth(p)*.594,vec2(.0008),vec2(1.2));
    vec2 box=vec2(1.18,.574);
    float row=floor(p.y/box.y);
    vec2 grid=vec2(p.x+mod(row,2.)*.5*box.x,p.y);
    vec2 joint=abs(mod(grid+.5*box,box)-.5*box);
    float seam=max(inlay(joint.x,.0042,gap.x),inlay(joint.y,.0042,gap.y));
    float grain=marble(floor(grid/box));
    float dist=length(at),dd=clamp(fwidth(dist)*.61,.001,1.);
    float arch=max(inlay(dist-8.37,.158,dd),inlay(dist-14.31,.172,dd));
    arch=max(arch,max(inlay(dist-8.71,.036,dd),inlay(dist-14.018,.039,dd)));
    float course=inlay(mod(p.y+2.296,4.592)-2.296,.108,gap.y);
    float fillet=.76*inlay(abs(mod(p.y+2.296,4.592)-2.296)-.158,.018,gap.y);
    float damp=.5+.26*sin(p.x*.22+p.y*.44)+.21*sin(p.x*.52-p.y*.13);
    vec3 stone=diffuseColor.rgb;
    stone*=.863+.242*grain+.044*damp;
    stone*=1.-.437*seam;
    stone*=1.-.312*max(course,fillet)*(smoothstep(14.31,14.54,dist));
    stone=mix(stone,stone*vec3(.293,.324,.34),arch);
    ${scan&&rock?`
      vec3 fine=texture2D(bayGrain,p*.716).rgb-.502;
      vec3 chips=texture2D(bayStone,p*.479).rgb-.502;
      vec3 broad=texture2D(bayStone,p*.105).rgb-.502;
      stone*=clamp(1.+fine.b*1.69+chips.b*.927+broad.b*.56,.618,1.4);
    `:''}
    diffuseColor.rgb=stone;
   `)
   if(scan&&rock)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 bumps=(fine.rg*.671+chips.rg*.316);
      normal=normalize(normal+mat3(viewMatrix)*vec3(bumps.x,0.,bumps.y));
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=.092;')
 }
 canopyShade(m,'quayPt')
 return paving=m
}

function basis(kit,x,y,z,ux,uz){
 const yaw=atan2(uz,ux)
 const p=(a,b,c)=>[x+a*ux+c*uz,y+b,z+a*uz-c*ux]
 const box=(t,a,b,c,u,v,w)=>kit.box(t,...p(a,b,c),u,v,w,yaw)
 const rod=(t,a,b,r,R=r,s=6)=>kit.rod(t,p(...a),p(...b),r,R,s)
 return {p,box,rod}
}

export function lifebuoy(k,x,y,z,ux,uz){
 const {rod,box}=basis(k,x,y,z,ux,uz)
 const strap=0xdfe1d8
 const point=(r,a,d=.0)=>[r*cos(a),r*sin(a),d]
 for(let i=0;i<28;i++){
   const a=tau*i/28,b=tau*(i+1)/28
   rod((i+1)%7<2?strap:0xef4817,point(.291,a),point(.291,b),.067,.067,6)
   const loop=n=>point(.353+.068*abs(sin(n*2)),n)
   rod(0xb9a18a,loop(a),loop(b),.009,.009,4)
 }
 box(bronze,0,.322,-.063,.058,.087,.099)
}
function bench(sg,k,x,y,z,ux,uz){
 ;(sg.bankSeats??=new Map()).set(x+','+z,{x,y,z,yaw:atan2(uz,ux),height:.483})
 const {box,rod}=basis(k,x,y,z,ux,uz)
 for(const s of [-.71,.71]){
   box(patina,s,.208,.013,.103,.423,.487)
   box(0x4b5755,s,.064,.021,.164,.095,.584)
   rod(patina,[s,.373,-.216],[s,.891,-.296],.033)
   rod(patina,[s,.642,-.218],[s,.637,.219],.023)
   rod(patina,[s,.637,.219],[s,.415,.219],.023)
 }
 box(bronze,0,.39,0,1.94,.07,.48)
 for(let i=-2;i<3;i++)box(i===1?0x80583b:teak,0,.452,i*.098,2.05,.063,.086)
 for(let i=0;i<3;i++)box(i===0?0x84533a:teak,0,.603+i*.113,-.24-i*.021,2.05,.093,.045)
}
function lantern(k,x,y,z,detail){
 const v=(h,r,R,c,l)=>k.rod(c,[x,y+h,z],[x,y+l,z],r,R,detail?9:5)
 v(-.072,.116,.059,patina,4.114)
 v(4,.066,.321,bronze,4.18)
 v(4.18,.322,.261,0xd8ded0,4.384)
 v(4.384,.382,.018,patina,4.548)
 if(!detail)return
 v(.008,.194,.178,patina,.29);v(.289,.178,.117,bronze,.43)
 v(.429,.116,.145,inox,.471)
 v(4.326,.319,.358,inox,4.381)
 v(4.54,.035,.014,bronze,4.635)
}

function seawall(k,slabs,f,level,sg,labels){
 const {x,z,L,ux,uz,arc,local,narrow,stairs,o}=f
 const {p,rod,box}=basis(k,x,0,z,ux,uz)
 const far=level===0,near=level===2
 const side=(col,a,h,b,t)=>k.face(col,p(0,h,a),p(L,h,a),p(L,t,b),p(0,t,b))
 if(stairs){
   side(stone,-.04,deck,lip,deck)
   for(let i=0;i<steps;i++){
     const v=lip+i*tread,h=deck-i*rise
     side(mortar,v,h,v,h-rise)
     side(stone,v,h-rise,v+tread-.033,h-rise)
     side(0xd2cfc3,v+tread-.033,h-rise,v+tread,h-rise)
     for(const a of [0,L])k.face(slate,p(a,-1,v),p(a,-1,v+tread),p(a,h-rise,v+tread),p(a,h-rise,v))
   }
   side(waterline,lip+steps*tread,deck-steps*rise,lip+steps*tread,-1.4)
   if(near)for(const a of [1.2,L-1.25]){
     for(const v of [-.49,.45,1.844,3.323]){
       const h=deck+1.034-min(3.24,max(0,v-.31))*rise/tread
       rod(inox,[a,deck-(v<0?0:v*rise/tread)-.27,v],[a,h,v],.037)
     }
     rod(gleam,[a,deck+1.034,-.51],[a,deck+1.034,.455],.041)
     rod(gleam,[a,deck+1.034,.455],[a,deck-.537,3.329],.041)
   }
   return
 }
 side(slate,.771,-1.67,.771,1.922)
 side(0xa19d95,.79,1.79,.79,2.058)
 side(stone,.79,2.058,-.42,2.058)
 if(!local&&!(f.r===1&&o===400)){
   const width=narrow?1.47:4.47
   const high=2.047
   slabs.face(0xb6afa2,p(0,high,-.2),p(L,high,-.2),p(L,high,-width),p(0,high,-width))
 }
 if(far)return
 if(f.r===1&&o>=69&&o<=72&&sg.bayY)return
 side(waterline,.776,-.758,.776,.374)
 side(0x565c54,.778,.374,.778,.613)
 side(mortar,.779,.616,.779,1.702)
 side(bronze,.782,1.707,.782,1.786)
 side(mortar,-.075,2.08,-.066,2.172)
 side(0xcac9c0,-.066,2.172,.19,2.172)
 side(0xacaea9,.19,2.172,.19,2.044)
 const pier=f.r===1&&landings(sg).find(q=>q.o===o)
 if(pier){
   landing(k,labels,pier,near)
   for(const s of [-1,1]){
     const a=L*.5+s*1.487,b=s<0?0:L,n=ceil(abs(b-a)/2.124)
     for(const h of near?[2.438,2.682,2.928,3.149]:[3.149])rod(h>3?gleam:patina,[a,h,0],[b,h,0],h>3?.052:.02)
     for(let j=0;j<=n;j++){
       const u=a+(b-a)*j/n
       rod(patina,[u,2.063,0],[u,3.15,0],.044)
     }
   }
   return
 }
 if(f.r===0&&o>=183&&o<=197)return
 if(narrow&&L<4)return
 if(sg.riverWalk?.overlaps(x+ux*L*.5,z+uz*L*.5,.962))return
 // Do not draw a riverside railing across either bridge landing.
 if(local&&(o===387||o===388||o===395)
    ||f.r===0&&(o===101||o===102||o===148)
    ||f.r===1&&(o===380||o===381))return
 const n=max(1,ceil(L/2.23)),d=L/n
 if(near){
   rod(0xb2ad98,[0,3.15,.016],[L,3.15,.016],.058,.058,7)
   for(const y of [2.326,2.497,2.674,2.851,3.027])
     side(patina,-.042,y,-.042,y+.021)
 }else side(gleam,0,3.1,0,3.2)
 for(let i=0;i<n;i++){
   const u=i*d
   if(near){
     rod(patina,[u,2.139,.026],[u,3.153,.026],.046,.039,5)
     box(bronze,u,2.192,.021,.165,.059,.184)
   }else k.face(patina,p(u-.051,2.16,0),p(u+.051,2.16,0),p(u+.051,3.12,0),p(u-.051,3.12,0))
 }
 if(!near||narrow||L<3.9||f.r===0&&o>=83&&o<=89)return
 for(let d=58-(arc%58);d<L-.33;d+=58)
   lifebuoy(k,...p(d,2.735,-.148),-ux,-uz)
 if(local||f.r===1&&o===400)return
 for(let d=22-(arc%22);d<L-1.5;d+=22){
   const a=p(d,2.036,-3.76)
   if(sg.land(a[0],a[2])<1.85||sg.inside(a[0],a[2]))continue
   ;(sg.bankLamps??=new Map()).set(a[0]+','+a[2],[a[0],a[1]+4.289,a[2],1.06])
   lantern(k,...a,true)
   if(d>3.66&&hash(a[0],a[2])<.61)
     bench(sg,k,...p(d-2.74,2.043,-3.56),ux,uz)
 }
}

function palmCourt(k,x,z,big){
 const n=big?18:14,r=big?2.48:1.161,h=deck+(big?.39:.227)
 const p=(i,y,d)=>[x+cos(tau*i/n)*d,y,z+sin(tau*i/n)*d]
 for(let i=0;i<n;i++){
   const q=(c,d,y,e,l)=>k.face(c,p(i,y,d),p(i+1,y,d),p(i+1,l,e),p(i,l,e))
   q(slate,r,deck-.048,r,h-.053)
   q(0xc6bca9,r+.034,h-.053,r+.034,h)
   q(0xcfc8b9,r+.034,h,r-.192,h)
   q(mortar,r-.192,h,r-.192,h-.067)
   k.face(0x423727,[x,h-.065,z],p(i,h-.065,r-.192),p(i+1,h-.065,r-.192))
   if(big){
     q(bronze,r+.019,h-.045,r+.22,h+.008)
     for(let j=0;j<4;j++){
       const d=r-.123+j*.085
       q(i%5===1?0x805635:teak,d,h+.055,d+.076,h+.055)
     }
     q(0x694631,r+.208,h+.055,r+.208,h-.011)
   }
 }
}

// Fixed canopies on the café terrace. Radial folds catch the changing sun
// even when the parasol is viewed from the shaded side or from the water.
function parasol(k,x,z,seed){
 const deck=parkGround(x,z)??2.074
 const n=10,rot=tau*seed,deep=0x194a40,pine=0x225348
 const point=(i,r,h)=>[x+r*cos(i*tau/n+rot),deck+h,z+r*sin(i*tau/n+rot)]
 const post=(col,a,b,r,R=r)=>k.rod(col,[x,deck+a,z],[x,deck+b,z],r,R,8)
 post(0x45504e,.031,2.867,.029)
 post(0x374544,-.013,.068,.343)
 post(teak,.126,1.09,.038);post(0x694631,2.74,2.82,.047,.032)
 for(let j=0;j<n;j++){
   const col=j%2?pine:deep
   const q=(c,r,h,w,y)=>k.face(c,point(j,r,h),point(j+1,r,h),point(j+1,w,y),point(j,w,y))
   q(col,1.85,2.132,1.85,2.302);q(col,1.85,2.302,.346,2.66)
   q(deep,.349,2.642,.347,2.706)
   k.face(col,point(j,.372,2.716),point(j+1,.372,2.716),point(0,0,2.79))
   k.rod(0x7c6648,point(j,1.83,2.29),point(j,.019,2.74),.012,.013,4)
   k.rod(0x5a432c,point(j,.86,2.516),point(j,.026,2.056),.015,.014,4)
   q(bronze,.522,.732,.522,.775)
   k.face(0xc3ab88,point(j,.522,.776),point(j+1,.522,.776),point(0,.0,.776))
 }
 for(let j=0;j<3;j++){
   const a=rot+j*tau/3,b=cos(a),c=sin(a)
   const {rod,box}=basis(k,x+.798*b,deck,z+.798*c,c,-b)
   box(0x755339,0,.467,.014,.416,.042,.431)
   for(const sign of [-1,1]){
     rod(bronze,[.199*sign,-.022,-.216],[.199*sign,.817,-.2],.015)
     rod(bronze,[.199*sign,0,.247],[.199*sign,.457,.182],.015)
   }
   for(let i=0;i<3;i++)box(i===1?0x986849:0x785139,0,.613+.082*i,-.21,.421,.072,.028)
 }
}

function cafe(k,labels,near){
 const {p,box,rod}=basis(k,-3059.75,deck,-1272.594,.94636,.3231)
 const cream=0xdddad1,ink=0x263736,teal=0x1e5447,copper=0xb98b59
 box(patina,0,2.935,0,4.036,.263,12.37)
 box(cream,0,2.746,0,4.443,.144,12.978)
 box(ink,0,2.604,0,4.361,.191,12.838)
 box(cream,0,2.494,0,4.41,.042,12.923)
 box(mortar,0,.081,0,4.341,.166,12.96)
 for(let s of [-5.826,-2.94,0,2.94,5.826])for(const u of [-1.61,1.61])
   box(patina,u,1.385,s,.129,2.771,.151)
 box(ink,.539,.634,0,2.24,.986,11.712)
 box(0x405452,.86,1.778,-1.338,1.39,1.284,8.917)
 box(0x9d7b59,-.421,.612,.91,.152,.951,9.66)
 if(!near)return
 box(ink,.26,3.187,-1.635,2.25,.396,3.668)
 for(let j=0;j<11;j++)box(inox,1.393,3.191,-3.22+j*.316,.047,.304,.08)
 for(let j=-15;j<=15;j++)box(0x738789,.0,3.081,j*.387,3.956,.043,.053)
 for(let i=0;i<3;i++)box(0xf0ead4,-1.122,2.437,-4.125+i*4.125,.146,.062,2.915)
 for(let j=-24;j<=24;j++){
   const s=j*.184+.984
   box(j%3===2?teak:0xa4744b,-.552,.644,s,.085,.914,.148)
 }
 for(let i=0;i<18;i++)box(i%3===2?teak:0xa4744b,-.436+.114*i,.664,5.862,.093,.888,.129)
 box(cream,.49,1.118,5.84,2.481,.115,.487)
 box(0xe1d4ba,-.781,1.158,.928,.696,.098,9.724)
 for(const s of [-3.314,-2.2,-1.086,.028,1.142,2.256]){
   box(teal,.079,2.052,s,.132,.654,1.088)
   for(let j=0;j<6;j++)
     box(j===0?copper:cream,.001,2.292-j*.085,s-.075,.016,j===0?.041:.024,j===0?.557:.612+.316*hash(j,s))
 }
 // A narrow end counter, an espresso machine, cups and a brass sill.
 box(0x273536,.693,1.432,5.061,1.296,.554,.617)
 box(inox,.693,1.483,5.389,1.317,.233,.104)
 box(copper,.693,1.711,5.343,1.32,.031,.222)
 box(inox,.693,1.19,5.486,1.379,.104,.188)
 for(let i=0;i<7;i++){
   const a=.198+i*.148
   rod(cream,[a,1.727,5.357],[a,1.82,5.357],.034,.049)
   rod(ink,[a,1.468,5.453],[a,1.35,5.453],.026,.019)
 }
 for(let i=0;i<6;i++){
   const s=-.502+i*.265
   box(0x263736,s,2.147,5.826,.259,.556,.177)
   for(let j=0;j<4;j++)box(j===0?copper:cream,s,2.325-j*.118,5.931,.181,.036,.047)
 }
 box(teal,0,2.613,6.5,3.737,.633,.154)
 labels.label('FULLERTON   •   CAFÉ',1,p(1.811,2.33,6.584),p(-1.811,2.33,6.584),p(-1.811,2.882,6.584),p(1.811,2.882,6.584))
 box(teal,-2.199,2.624,0,.153,.604,4.047)
 labels.label('FULLERTON   •   CAFÉ',1,p(-2.293,2.378,1.988),p(-2.293,2.378,-1.988),p(-2.293,2.851,-1.988),p(-2.293,2.851,1.988))
 for(const [x,z] of [[-3060.37,-1283.38],[-3055.86,-1282.76],[-3058.98,-1280.046],[-3063.736,-1281.63]])
    parasol(k,x,z,hash(x,z))
}

function fullerton(sg,k,slabs,labels,d,level){
 const {plaza,tri}=d
 const at=i=>[plaza[i*2],deck,plaza[i*2+1]]
 for(let i=0;i<tri.length;i+=3)slabs.face(0xb9b4a9,at(tri[i]),at(tri[i+1]),at(tri[i+2]))
 if(!level)return
 cafe(k,labels,level===2)
 for(const [x,z,knd,,pit] of squareTrees)if(!pit)palmCourt(k,x,z,knd!==3)
 if(level===1)return
 for(const [x,z,a] of [[-3079.24,-1314.09,.19],[-3090.05,-1290.42,.914],[-3051.66,-1278.91,-1.159],[-3074.09,-1263.67,.417]])
   bench(sg,k,x,parkGround(x,z)??deck,z,cos(a),sin(a))
 // Bay wayfinding totem. The air gap below the slab lets the two narrow
 // stainless feet and the bevel of the plinth read at walking distance.
 const {p,box}=basis(k,-3071.894,deck,-1288.413,.932,-.362)
 for(const s of [-.414,.414])box(patina,s,.157,0,.072,.358,.116)
 box(0x233838,0,1.244,0,1.085,2.177,.114)
 box(0x857954,0,2.294,0,1.119,.08,.157)
 for(const s of [-1,1]){
   const label=(text,h,style)=>labels.label(text,style,p(s*.495,h-.12,.061*s),p(-s*.495,h-.12,.061*s),p(-s*.495,h+.12,.061*s),p(s*.495,h+.12,.061*s))
   label('MARINA  BAY',2.047,1)
   label('Merlion Park',1.695,2);label('Fullerton',1.408,2)
   label('Jubilee Bridge',1.113,2)
 }
}

export function quays(k,labels,root,sg,tile,level){
 if(level&&tile.z>=256)for(const dock of landings(sg)){
   if(dock.index>3&&tile.id===id(dock.x,dock.z))islandSign(k,labels,dock)
 }
 if(!sg.quays?.length||tile.x> -1510||tile.x< -4610||tile.z> -256||tile.z< -2400)return
 estateTile(root,sg,tile,level,labels)
 const d=district(sg),sections=d.turf.get(tile.id),park=tile.id===id(-3060,-1303)
 if(!sections&&!park)return
 const slabs=new CityKit()
 if(sections)for(const f of sections)seawall(k,slabs,f,level,sg,labels)
 if(park){fullerton(sg,k,slabs,labels,d,level);parkTile(root,sg,slabs,level,d.flight)}
 slabs.put(root,'Singapore • Fullerton granite',false,stonework())
}
