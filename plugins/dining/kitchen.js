// Tabletop scale is centimetres here. The final transform is in metres.
// Pottery is turned from a profile. Food uses smooth swept meshes so an
// oblique glance reveals the underside of the shell, grains and shrimp.
import * as T from 'three'
import {plate as timberScan} from '../../src/models/materials/stone.js'
import {CityKit,random,tau} from '../../src/models/structures/kit.js'
import {Cook} from '../../src/models/structures/cook.js'
const {sin,cos,PI,sqrt,abs}=Math
const signed=(u,e)=>Math.sign(u)*abs(u)**e
const jade=0x20645f,cream=0xefe4cc,white=0xfff5de,blue=0x244e62,spice=0xca3f18
const sesame=0xfee09b,oil=0xe38825,soy=0x422319,green=0x609333
function crock(k,x,z,r,lift,color,band,base=0,n=52){
 const bottom=r*(lift/r>.3?.54:.684)
 k.curve(color,x,z,[[.0001,base],[bottom*.91,base,.664],[bottom,base+.196,.7],
  [bottom,base+.349,.816],[r-.084,base+lift-.271],[r,base+lift-.063],[r-.13,base+lift],[r-.245,base+lift-.037],
  [r-.329,base+lift-.183],[bottom-.113,base+.704,.893],[.0001,base+.523,.815]],n)
 k.curve(band,x,z,[[r-.003,base+lift-.151],[r+.013,base+lift-.047],[r-.138,base+lift+.021],
   [r-.243,base+lift-.012],[r-.334,base+lift-.151]],n)
}
function seeds(k,x,y,z,w,d,n,C,variance=.04){
 for(let j=0;j<n;j++){
   const a=k.rng()*tau,r=sqrt(k.rng())
   k.oval(C,x+w*cos(a)*r,y+k.rng()*variance,z+d*sin(a)*r,.161,.057,.073,tau*k.rng(),1,5,3)
 }
}
function coriander(k,x,y,z,n,r){
 const rand=k.rng
 for(let i=0;i<n;i++){
   const a=rand()*tau,u=x+cos(a)*r*rand(),v=z+sin(a)*r*rand(),h=y+.021*rand()
   const C=rand()<.43?0x6d9e27:0x4c852d
   for(let j=-1;j<=1;j++){
      const b=a+j*.984
      k.oval(C,u+.296*cos(b),h+.043*j,v+.296*sin(b),.437,.058,.264,b,.778,7,4,-.238+.33*rand())
   }
   k.rod(green,[u,h,v],[u-.645*cos(a),h-.11,v-.645*sin(a)],.051,.041,4)
 }
}
function condiment(bowl,k,x,z,c,r){
 crock(bowl,x,z,r,2.058,cream,blue,0,24)
 k.disc(c,x,1.61,z,r-.578)
 if(c!==soy)seeds(k,x,1.648,z,r-.848,r-.848,11,c===spice?0xf79627:0xa4955e)
}
function chicken(bowl,food,oilK,side){
 crock(bowl,0,0,14.378,2.076,white,jade)
 bowl.curve(jade,0,0,[[13.344,1.68],[13.478,1.734]],54)
 // A shallow irregular soy-and-sesame reduction gathers beneath the chicken.
 for(let i=0;i<7;i++)oilK.oval(i%2?0xa75c25:0xa2571e,3.315+sin(i)*1.361,.826,-4.512+i*1.974,4.856,.127,3.062,.21,.88,21,5)
 for(let i=0;i<17;i++)oilK.oval(0xd29545,1.81+5.49*food.rng(),.912,-6.71+14*food.rng(),.248,.023,.193,tau*food.rng(),1,7,4)
 const rng=food.rng
 // A mound of fragrant rice. Position whole grains on its visible shell.
 const x=-3.95,z=-1.742,r=5.914
 food.oval(0xf4dfb0,x,1.352,z,r,5.421,r,.142,.886,26,14)
 for(let j=0;j<1623;j++){
   const t=rng(),s=rng()*tau,rr=(r+.116*rng())*sqrt(1-t*t)**.886
   const u=x+rr*signed(cos(s),.886),v=z+rr*signed(sin(s),.886)
   food.oval([0xffedbd,0xffe9bd,0xecce93,0xffefc9][j&3],u,1.378+5.455*t**.886,v,.277,.113,.104,s+tau*rng(),1,5,3,rng()*.877-.41)
 }
 // Cucumber skin, pale interior and translucent seed centres.
 for(let j=0;j<4;j++){
   const u=3.41+j*1.873,v=-8.748+j*1.519,h=1.286+j*.236
   food.oval(0x3b702f,u,h,v,2.738,.353,2.123,.53,.878,16,6,.123)
   food.oval(0xcdd982,u-.084,h+.234,v,2.511,.188,1.946,.53,.866,15,5,.126)
   food.oval(0xe9eab7,u-.068,h+.343,v,1.527,.131,1.193,.53,.854,13,5,.119)
 }
 for(let j=0;j<7;j++){
    const u=4.963+.68*cos(j*.992),v=-4.596+j*1.845,h=1.745+.165*j
    const a=.352-.101*j
    food.oval(0xffdcbd,u,h,v,3.23+.648*sin(j*.577),1.075,1.234,a,.787,19,8,-.178+.097*sin(j))
    food.oval(0xffe2a9,u,h+.934,v-.24,3.291+.648*sin(j*.577),.363,1.159,a,.747,16,6,-.135+.038*cos(j))
    oilK.oval(0xeabd74,u,h+1.171,v-.54,3.128+.621*sin(j*.577),.158,.773,a,.811,17,5,-.125)
    seeds(food,u,h+1.329,v-.31,2.6,.64,7,sesame)
 }
 coriander(food,4.673,3.846,2.172,13,2.243)
 for(let i=0;i<11;i++){
    const u=2.8+rng()*4.45,v=-2.845+rng()*7.241,h=3.106+.096*(v+3.5)
    food.oval(0x6f9339,u,h,v,.777,.115,.094,5.328+rng(),.672,7,4)
 }
 condiment(side,oilK,-10.278,-14.824,spice,3.267)
 condiment(side,oilK,-2.786,-16.63,0xdec06e,3.25)
 condiment(side,oilK,4.498,-16.914,soy,3.162)
}
function laksa(bowl,food,oilK,side){
 crock(bowl,0,0,12.828,7.776,0xe6ebd9,0x28566f)
 bowl.curve(0x9f3c30,0,0,[[12.038,6.653],[12.193,6.875]],48)
 bowl.curve(blue,0,0,[[11.612,6.067],[11.663,6.128]],48)
 oilK.disc(0xdf7a20,0,6.877,0,11.91)
 const rng=food.rng
 for(let j=0;j<236;j++){
   const a=rng()*tau,r=sqrt(rng())*11.38,u=r*cos(a),v=r*sin(a)
   const d=.077+.314*rng()
   oilK.disc(j%4?0xf3a634:0xb93812,u,6.886+.011*rng(),v,d,.012,7)
 }
 // Curled rice noodles, tofu puffs and a halved egg.
 for(let i=0;i<30;i++){
   const a=rng()*tau,r=1.245+9.571*rng()
   const pt=t=>[cos(a+t)*r+sin(t*4.34)*.585,6.93+.268*cos(t*5.731+i),sin(a+t)*r+.61*sin(t*3.731)]
   for(let j=0;j<17;j++)food.rod(0xffdb93,pt(j*.112),pt((j+1)*.112),.153,.16,5)
 }
 for(let i=0;i<3;i++)food.oval(0xd99439,-7.811+i*3.846,7.445,-5.23-i*1.563,1.913,1.239,1.427,-i*.428,.573,12,6,i*.124)
 food.oval(0xfaf5db,4.629,7.464,-4.771,3.079,1.147,2.448,.43,.946,21,10,.221)
 food.oval(0xf0a01c,4.382,8.314,-4.912,1.575,.511,1.478,.432,.932,19,8,.223)
 // Each prawn follows a crescent, tapering from shoulder to tail.
 for(const [x,z,a] of [[-5.258,3.211,-.923],[2.305,3.694,.725],[7.189,1.805,.362]]){
   const p=t=>[x+2.243*cos(t+a),7.724+.209*sin(t),z+2.422*sin(t+a)]
   for(let j=0;j<7;j++){
      const t=-1.62+j*.506,r=1.293-.091*j
      food.oval(j%2?0xffad7c:0xef7c4e,...p(t),r*1.127,r*.853,r*.694,t+a,.757,11,6)
      food.oval(0xffd1ab,...p(t+.173),r*1.007,r*.871,r*.486,t+a,.723,9,6)
   }
   const tip=p(1.965)
   for(const s of [-1,1])food.oval(0xd75135,...tip,1.227,.319,.422,a-1.351+s*.362,.741,9,5)
 }
 coriander(food,-.187,8.84,.727,15,2.518)
 condiment(side,oilK,-10.328,-13.184,spice,3.308)
}
function crab(bowl,food,oilK,side){
 crock(bowl,0,0,14.94,4.023,0x283538,0x936f4f)
 oilK.disc(0xbd3f16,0,3.616,0,14.121)
 const rng=food.rng
 for(let j=0;j<181;j++){
    const a=tau*rng(),r=13.58*sqrt(rng())
    food.oval(j%5?0xde5721:0xf3a143,r*cos(a),3.65,r*sin(a),.564,.124,.239,a,.713,6,4)
 }
 // Orange-red mud crab. Broad carapace with a finely toothed rim,
 // jointed legs and closed pincers in a shallow pan of chilli gravy.
 for(let s of [-1,1]){
   for(let i=0;i<4;i++){
     const P=[s*(4.6-.29*i),4.106,-3.94+i*1.676]
     const Q=[s*(8.66+.676*i),5.937,-7.173+i*2.683]
     const R=[s*(8.754+.771*i),3.801,-9.368+i*2.726]
     food.rod(0xd84612,P,Q,.934,.618,8)
     food.oval(0xe35921,...Q,.937,.721,.616,.212,1,10,6)
     food.rod(0xda4719,Q,R,.666,.216,7)
     food.oval(0xffac62,Q[0],Q[1]+.361,Q[2],.637,.368,.262,0,1,8,5)
   }
   food.rod(0xee5618,[s*5.121,4.661,1.119],[s*11.833,5.214,4.163],1.361,1.026,10)
   oilK.oval(0xe44d0e,s*8.72,5.477,6.061,3.586,2.062,2.097,-s*.915,.793,18,10,.118)
   food.oval(0xc63a0d,s*6.412,5.646,8.515,2.487,1.164,1.316,-s*.336,.764,13,7)
   food.rod(0x892b10,[s*5.7,5.443,8.816],[s*2.301,4.722,9.637],1.215,.127,9)
   food.rod(0xb9340d,[s*7.62,6.248,6.945],[s*3.863,6.172,7.094],1.113,.132,9)
   for(let j=0;j<4;j++)food.oval(0xff8c40,s*(7.38+.666*j),6.978,7.82-.574*j,.373,.264,.298,0,.773,8,5)
 }
 oilK.skin(0xd93a0d,52,21,(u,v)=>{
    const t=(v-.5)*PI,r=cos(t)**.801
    const l=sin(u),b=cos(u)
    const fringe=1.+.061*cos(26*u)*r**8
    const m=.924-.149*l+.044*sin(6*u)
    const h=5.216+3.268*signed(sin(t),.814)+.293*r*r*cos(u*6)+.052*cos(u*8)
    return [7.933*r*signed(b,.826)*m*fringe,h,-1.082+5.686*r*signed(l,.809)*fringe,
      .701+.433*v+.174*sin(u*7+.766)*r+.091*sin(u*19+.566)*r]
 })
 for(const s of [-1,1]){
   food.oval(0xbf3710,s*2.615,5.836,3.753,1.158,.678,.654,s*.21,.91,13,6)
   oilK.oval(0x592e1b,s*2.614,6.151,4.128,.377,.387,.311,s*.314,.94,12,8)
   for(let j=0;j<7;j++){
     let v=-4.52+j*1.153
     const u=s*(8.261-.087*v*v)
     food.oval(0xeee0b0,u,5.385,v,.416,.37,.455,.485,.827,8,5)
   }
 }
 for(const s of [-1,1])for(let i=0;i<8;i++){
    const t=.245+i*.135,c=cos(t),u=sin(t)
    food.rod(0xe35214,[s*6.87*u,6.314,-1.136+4.918*c],[s*8.405*u,5.567,-1.136+6.377*c],.626,.059,6)
 }
 for(let i=0;i<115;i++){
    const a=rng()*tau,r=sqrt(rng())*.88,c=cos(a)*r,d=sin(a)*r
    const h=5.236+3.228*sqrt(1-abs(c)**2.46-abs(d)**2.46)**.812
    oilK.oval(i%2?0xf45c1a:0xc7380b,c*7.777,h,d*5.693-1.117,.11,.066,.087,0,1,5,3)
 }
 coriander(food,-.833,8.589,-1.431,21,2.535)
 crock(side,-7.863,-16.112,5.931,1.897,cream,jade)
 for(let i=0;i<3;i++){
    const x=-10.557+i*2.648,z=-16.152-i*.271,h=2.281+.297*i
    food.oval(0xc57823,x,h,z,1.963,1.752,2.619,.247,.642,14,8,-.211)
    food.oval(0xe89935,x,h+.983,z,1.81,.931,2.411,.247,.726,15,8,-.211)
 }
}
export function course(index){
 const root=new T.Group(),plate=new Cook(23),food=new Cook(94),gravy=new Cook(75),side=new Cook(114)
 ;[chicken,laksa,crab][index](plate,food,gravy,side)
 const dish=plate.part(root,'Hand-thrown plate',0)
 const rim=side.part(root,'Condiments',0)
 const meat=food.part(root,'Fresh ingredients',1)
 const liquid=gravy.part(root,'Broth and garnish',2)
 return {root,dish,rim,meat,liquid}
}
export function tea(){
 const root=new T.Group(),k=new Cook(83),tea=new Cook(9),glass=new Cook(137)
 crock(k,0,0,5.114,.945,cream,jade)
 glass.curve(0xb7e2e6,0,0,[[.002,.725],[3.316,.725],[3.393,2.041],[3.838,13.842],[3.784,14.021],[3.639,13.984],[3.265,1.514],[.002,1.497]],40)
 tea.curve(0x995627,0,0,[[.0001,1.22],[3.263,1.22,.677],[3.601,11.639,1.02],[3.607,12.289,1.248],[0,12.236,1.312]],36)
 for(let i=0;i<5;i++)tea.oval(0xdba268,1.836*cos(i*tau/5),12.48,1.785*sin(i*tau/5),1.241,.85,1.092,i*.714,.562,9,6,.18*i)
 tea.rod(0xf1ead9,[-.142,10.71,.312],[2.16,18.637,-.848],.153,.153,7)
 for(let j=0;j<73;j++){
    const t=k.rng()*tau,r=13.264*k.rng(),R=3.375+.039*r
    glass.oval(0xe5ecf5,R*cos(t),r+.778,R*sin(t),.095,.187,.1,0,1,6,4)
 }
 k.part(root,'Kopi saucer',0)
 tea.part(root,'Iced tea',2)
 glass.part(root,'Condensation',5)
 return root
}
export function cutlery(){
 const g=new T.Group(),k=new Cook(881),s=new Cook(739)
 for(let i=0;i<2;i++){
   const x=3.45+.754*i
   k.rod(0x694428,[x,1.117,-9.745],[x,.253,11.482],.145,.278,8)
   k.rod(0xd3af66,[x,.391,8.384],[x,.378,8.684],.283,.283,8)
 }
 k.oval(0xc9daca,3.83,.446,-8.511,1.644,.429,.711,0,.687,11,6)
 s.oval(0xb9c6c1,0,.627,-5.23,1.71,.487,3.276,.016,.892,16,9)
 s.oval(0x787f79,0,.922,-5.29,1.553,.209,2.953,.016,.916,15,7)
 s.rod(0xccd4d1,[0,.727,-2.516],[0,.389,8.484],.356,.457,7)
 s.oval(0xc6cdca,0,.357,8.711,.69,.218,1.872,0,.741,9,6)
 k.part(g,'Rosewood chopsticks',0)
 s.part(g,'Steel tableware',3)
 return g
}


// A close-up material for the table only. Use board-local coordinates
// so the longitudinal grain follows both the player and the serving tray.
export function joinery(table){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.512,metalness:.015,side:T.DoubleSide})
 const roll=timberScan('wood')
 if(!roll)return m
 m.customProgramCacheKey=()=>table?'Dining • timber':'Dining • teak'
 m.onBeforeCompile=s=>{
    s.uniforms.teakScan={value:roll}
    s.vertexShader='varying vec3 diningP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      diningP=position;`)
    s.fragmentShader='varying vec3 diningP; uniform sampler2D teakScan;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 slat=`+(table?'vec2(diningP.z,diningP.x)':'diningP.xz')+`;
      slat+=diningP.y*vec2(.064,.41);
      float bPer=`+(table?'8.065':'33.66')+`;
      float band=floor(slat.x*bPer+.5);
      vec2 uv=vec2(.393+.077*(fract(slat.x*bPer+.5)-.5),slat.y*.473+band*.327);
      vec3 scan=texture2D(teakScan,uv).rgb-.5;
      float cedar=slat.x*474.+1.138*sin(slat.y*27.+band)+.421*cos(band+slat.y*79.)+1.175*scan.r;
      float striations=sin(cedar)+.519*cos(cedar*1.932)-.771*cos(cedar*.327+band);
      float warmth=.42*scan.b+.669*scan.r+.146*scan.g;
      float tint=clamp(1.+warmth*1.243+.087*striations,.541,1.513);
      diffuseColor.rgb*=tint;
    `+(table?`
      vec2 local=vec2(diningP.z,-diningP.x);
      float teaContact=length(local-vec2(-.264,-.234));
      vec2 boardContact=abs(local-vec2(.171,-.283)) - vec2(.133,.030);
      float mContact=length(max(boardContact,vec2(0.)));
      float ao=.45*(1.-smoothstep(.033,.074,teaContact));
      ao+=.58*(1.-smoothstep(.002,.069,mContact));
      diffuseColor.rgb*=1.-ao*smoothstep(.702,.728,diningP.y);
    `:`
      vec2 fp=diningP.xz-vec2(-.061,.037);
      float dish=length(fp);
      float utensils=length((diningP.xz-vec2(.171,.039))*vec2(8.,1.));
      float edge=max(abs(diningP.x)*.9,abs(diningP.z));
      float occl=.536*(1.-smoothstep(.093,.165,dish))+.251*(1.-smoothstep(.067,.184,utensils));
      occl+=.331*smoothstep(.191,.212,edge);
      diffuseColor.rgb*=1.-occl;
    `)).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.511+warmth-.071*striations,.31,.648);`)
 }
 return m
}


export function spoonful(id){
 const root=new T.Group(),k=new Cook(17)
 const c=[0xf6dfad,0xce7327,0xcc5319][id]
 k.oval(c,0,1.19,-5.174,1.393,.51,2.443,.023,.812,9,5)
 if(!id){
   for(let j=0;j<61;j++){
     const a=k.rng()*tau,r=sqrt(k.rng())
     k.oval(0xffedb8,r*1.244*cos(a),1.478+.216*(1-r),-5.1+r*1.947*sin(a),.248,.109,.114,k.rng()*tau,1,6,4)
   }
 }else{
   seeds(k,0,1.583,-5.041,1.108,1.609,29,id===1?0xf6cb8a:0xffab52)
   coriander(k,-.143,1.719,-5.087,2,.118)
 }
 k.part(root,'Tasting spoon',1)
 return root
}
