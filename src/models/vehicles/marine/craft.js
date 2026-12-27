// Original passenger craft in metres. Local -Z is towards the bow.
import {tau,mix} from '../../structures/kit.js'
import {ShipKit,lifering,tyre,iron,rubber,brass,alloy,glass,slate,white,red,orange,rope,teak,oak,deep,cream,steel,finish} from './mesh.js'
const {abs,min,max,sin,cos,sqrt,PI}=Math
const green=0x12664d,scarlet=0xc5371c,yellow=0xe0a523,sea=0x1d4a70,navy=0x183346,paper=0xf3e7be

// A sequence of station lines contains all the breadths and gunwale
// heights used by the hull, deck, rail, strakes and registration boards.
function profile(shape,z,s=1){
 let a=shape[0],b=a
 for(let i=1;i<shape.length;i++){
   b=shape[i]
   if(z<=b[0])break
   a=b
 }
 const u=max(0,min(1,(z-a[0])/(b[0]-a[0]||1)))
 return [z,s*mix(a[1],b[1],u),mix(a[2],b[2],u)]
}
function rakeOffset(nose,z,d){
 const rake=nose< -50?2.814:nose< -9?1.129:nose< -6?.281:.756
 return rake*max(0,min(1,d))*max(0,1-(z-nose)/(-nose*.483))**1.97
}
function strip(k,shape,s,col,y0,y1,inset=0,mult=1){
 let a,b
 for(const [z,w,h] of shape){
   const Y=h*mult,x=s*(w-inset)
   const c=[x,Y+y0,z+rakeOffset(shape[0][0],z,-y0/h)],d=[x,Y+y1,z+rakeOffset(shape[0][0],z,-y1/h)]
   if(a)k.face(col,a,b,d,c)
   a=c;b=d
 }
}
export function planking(k,shape,lines,deck,c){
 const nose=shape[0][0]
 const p=([z,b,h],u,y,a,s)=>{
   const H=y+a*h,d=max(0,min(1,(h-H)/h))
   const offset=rakeOffset(nose,z,d)
   return [s*b*u,H,z+offset]
 }
 let prev
 for(const point of shape){
   if(prev){
     for(const s of [-1,1]){
       for(let i=1;i<lines.length;i++){
         const [u,y,a]=lines[i-1],[U,Y,A,t,treatment]=lines[i]
         k.mode=treatment||0
         k.face(t,p(prev,u,y,a,s),p(point,u,y,a,s),p(point,U,Y,A,s),p(prev,U,Y,A,s))
       }
     }
     k.mode=c===teak?finish.teak:0
     k.face(c,p(prev,1,deck,0,-1),p(prev,1,deck,0,1),p(point,1,deck,0,1),p(point,1,deck,0,-1))
     k.mode=0
   }
   prev=point
 }
 for(const t of [shape[0],shape.at(-1)])for(let i=1;i<lines.length;i++){
   const [u,y,a]=lines[i-1],[U,Y,A,col,mode]=lines[i]
   k.mode=mode||0
   k.face(col,p(t,u,y,a,-1),p(t,u,y,a,1),p(t,U,Y,A,1),p(t,U,Y,A,-1))
 }
 k.mode=0
}
function rail(k,shape,points,heights,vertical,top=.031,hand=alloy,col=steel){
 if(points[0]<shape[0][0]+.25){
   const z=points[0],[,x,h]=profile(shape,z),r=x*.953
   const y=h+heights.at(-1)
   for(const [j,H] of heights.entries()){
     const high=j===heights.length-1
     const path=Array.from({length:9},(_,i)=>{
       const a=PI*i/8
       return [r*cos(a),h+H,z-r*.599*sin(a)]
     })
     k.cable(high?hand:col,path,high?top:.013,k.high?8:4)
   }
   k.rod(col,[0,h-.018,z-r*.599],[0,y,z-r*.599],.029)
 }
 for(const s of [-1,1]){
   for(const [j,h] of heights.entries()){
     const a=points.map(z=>{
       const [Z,x,H]=profile(shape,z,s)
       return [x*.953,H+h,Z]
     })
     k.cable(j===heights.length-1?hand:col,a,j===heights.length-1?top:.013,k.high?7:4)
   }
   for(const z of vertical){
     const [,x,h]=profile(shape,z,s)
     k.rod(col,[x*.953,h-.056,z],[x*.953,h+heights.at(-1),z],.024,.024)
     if(k.high)k.box(iron,x*.953,h+.013,z,.08,.062,.096)
   }
 }
}
// A continuous laid line with three strands. It ends under the horns of
// the cleat rather than five detached toroidal loops floating above wood.
function mooringLine(k){
 const strands=3,samples=196
 for(let j=0;j<strands;j++){
   const path=[]
   for(let i=0;i<=samples;i++){
     const t=i/samples,a=t*5.23*tau+.71
     const r=.168+t*.013+.0035*sin(a*2.1)
     const h=1.109+.123*t
     const twist=tau*(t*34+j/3)
     path.push([-.413+(r+.0057*cos(twist))*cos(a),h+.0057*sin(twist),-5.794+(r*.902+.0057*cos(twist))*sin(a)])
   }
   k.cable([0x957954,0xb99a70,0xc7b393][j],path,.0068,4)
 }
 k.cable(rope,[[-.288,1.111,-5.684],[-.331,1.108,-5.613],[-.455,1.108,-5.509],[-.648,1.118,-5.458],[-.741,1.121,-5.432],[-.71,1.142,-5.41]],.012,6)
}
function cleat(k,x,y,z){
 k.box(steel,x,y+.011,z,.261,.019,.081)
 for(const s of [-1,1]){
   k.rod(iron,[x+s*.058,y+.009,z],[x+s*.061,y+.087,z],.021,.025,9)
   k.rod(alloy,[x,y+.084,z],[x+s*.133,y+.098,z],.024,.017,9)
   for(const t of [-1,1])k.spin(alloy,x+s*.101,y+.019,z+t*.023,[[0,.006],[.005,.006],[.006,0]],6)
 }
}
function lamp(k,x,y,z,c){
 k.spin(iron,x,y,z,[[0,.109],[.036,.117],[.047,.097]],14)
 k.spin(c,x,y,z,[[.047,.093],[.179,.093],[.204,.072],[.212,.015]],14)
 for(const h of [.082,.127,.166])k.ring(0x48524f,x,y+h,z,.094,.0036,0,'y',16)
 k.spin(steel,x,y,z,[[.188,.106],[.212,.105],[.226,.076],[.227,0]],14)
}
function wheel(k,x,y,z){
 k.ring(deep,x,y,z,.201,.019,0,'z',26)
 k.ring(brass,x,y,z,.191,.008,0,'z',22)
 for(let j=0;j<6;j++){
   const a=tau*j/6
   k.rod(brass,[x,y,z-.033],[x+.193*sin(a),y+.193*cos(a),z],.019,.014)
 }
 k.rod(iron,[x,y,z-.17],[x,y,z+.022],.04,.054,9)
 k.box(brass,x,y,z+.024,.06,.061,.011)
}
function seat(k,x,y,z,w,marine=false,high=true){
 const cushion=marine?0x31546c:0x704128
 const frame=marine?alloy:deep
 for(const s of [-1,1]){
   const X=x+s*w*.378
   k.box(frame,X,y+.209,z,.063,.416,.264)
   k.rod(frame,[X,y+.218,z+.153],[X,y+.891,z+.298],.03)
 }
 if(high){
   for(let i=0;i<4;i++)k.box(cushion,x,y+.389,z-.169+i*.111,w,.081,.097)
   for(let i=0;i<3;i++)k.box(cushion,x,y+.577+i*.118,z+.245+i*.02,w,.097,.051)
   k.box(frame,x,y+.878,z+.288,w+.049,.059,.065)
 }else{
   k.box(cushion,x,y+.39,z,w,.08,.42)
   k.box(cushion,x,y+.677,z+.251,w,.37,.061)
 }
}
function lantern(k,x,y,z){
 const n=k.high?10:6
 k.spin(0xc43322,x,y,z,[[-.138,.041],[-.101,.093],[-.038,.126],[.052,.126],[.099,.098],[.139,.036]],n)
 for(const d of [-.145,.145])k.spin(0xbb873a,x,y+d,z,[[-.016,.052],[.019,.053],[.02,0]],n)
 k.rod(orange,[x,y-.131,z],[x,y-.247,z],.014,.037)
 if(k.high)for(let j=0;j<6;j++){
   const a=j*tau/6,p=(r,h)=>[x+r*cos(a),y+h,z+r*sin(a)]
   k.cable(0x8f2419,[p(.044,-.139),p(.105,-.098),p(.128,-.032),p(.128,.044),p(.103,.101),p(.045,.14)],.004,3)
 }
}
function fortune(k,shape,s){
 const pt=(z,h,offset)=>{
   const p=profile(shape,z,s)
   return [p[1]+s*offset,p[2]+h,z]
 }
 for(const [c,h,r,w,t] of [[0x8f2619,-.326,.151,.334,.046],[cream,-.326,.122,.288,.049],[0x191d1b,-.327,.104,.136,.053],[white,-.289,.019,.028,.057]]){
   const centre=pt(-5.846,h,t)
   let prior
   for(let j=0;j<=16;j++){
     const a=j*tau/16
     const p=pt(-5.846+w*cos(a),h+r*sin(a),t)
     if(prior)k.face(c,centre,prior,p)
     prior=p
   }
 }
}
function canopy(k){
 const length=8.017,centre=.201,start=centre-length*.5
 const roof=(i,y,z)=>[1.68*i,2.394-.204*i*i+y,z]
 const n=k.high?14:6
 for(let i=0;i<n;i++){
   const a=i*2/n-1,b=(i+1)*2/n-1
   const p=(v,h,s)=>roof(v,h,centre+length*.5*s)
   k.face(i%3?oak:0x704330,p(a,0,-1),p(b,0,-1),p(b,0,1),p(a,0,1))
   k.face(deep,p(a,-.069,-1),p(b,-.069,-1),p(b,-.069,1),p(a,-.069,1))
   for(const s of [-1,1])k.face(deep,p(a,-.071,s),p(b,-.071,s),p(b,0,s),p(a,0,s))
   if(!k.high||a<-.782||b>.782)continue
   k.mode=finish.solar
   k.face(0x23364a,roof(a,.007,start+.146),roof(b,.007,start+.146),roof(b,.007,start+length-.146),roof(a,.007,start+length-.146))
   k.mode=0
   for(let j=0;j<=6;j++)k.rod(0x848888,roof(a,.013,start+.146+j*1.286),roof(b,.013,start+.146+j*1.286),.009,.009,4)
 }
 for(const s of [-1,1]){
   k.box(deep,s*1.621,2.13,centre,.138,.129,length+.088)
   k.box(brass,s*1.691,2.131,centre,.021,.026,length+.089)
   k.box(0xc58f54,s*1.598,2.041,centre,.091,.036,length-.081)
   for(let j=0;j<=5;j++){
     const z=start+.075+j*(length-.15)/5
     k.box(oak,s*1.548,1.414,z,.071,1.482,.082)
     if(!k.high)continue
     k.box(deep,s*1.548,1.044,z,.104,.354,.098)
     k.rod(oak,[s*1.536,1.825,z],[s*1.536,2.087,z+(j===5?-.307:.307)],.044,.044,5)
     if(j!==5&&j!==2)lantern(k,s*1.736,1.899,z+.787)
     for(const h of [1.108,1.975])k.box(brass,s*1.548,h,z,.092,.069,.103)
   }
   if(!k.high)continue
   for(const z of [-2.976,2.992])lifering(k,s*1.732,1.278,z,.259)
   k.box(oak,s*1.602,1.879,centre,.136,.271,1.857)
   k.box(deep,s*1.678,1.889,centre,.034,.234,1.829)
   k.tags(1,s,1.698,1.889,centre,1.802,.208)
 }
 for(const z of [start+.055,start+length-.055]){
   k.box(oak,0,2.127,z,3.29,.162,.085)
   if(k.high){
     for(let i=-4;i<4;i++)k.rod(0xa87845,roof(i*.25,-.052,z),roof((i+1)*.25,-.052,z),.056)
     for(const s of [-1,1])k.rod(deep,[s*1.535,1.767,z],[s*1.16,2.097,z],.049)
   }
 }
}
const timber=[[-6.77,.099,1.197],[-6.39,.721,1.105],[-5.97,1.053,1.014],[-5.255,1.439,.953],[-4.375,1.676,.911],[-3.216,1.802,.899],[-1.29,1.83,.899],[2.94,1.798,.899],[4.17,1.736,.922],[5.199,1.624,.989],[6.204,1.437,1.071],[6.77,1.234,1.148]]
export function bumboat(high){
 const k=new ShipKit(high),rows=timber
 planking(k,rows,[[.681,-.709,0],[.911,-.083,0,rubber],[.954,.057,0,scarlet,9],
     [.982,.112,0,yellow,9],[1,-.203,1,green,9],[1,-.128,1,yellow,9],[1,-.068,1,scarlet,9],[1,0,1,oak]],.568,teak)
 for(const s of [-1,1]){
   strip(k,rows,s,deep,-.073,.021,-.018)
   strip(k,rows,s,yellow,-.106,-.083,-.019)
   if(high){
     strip(k,rows,s,0x158364,-.39,-.365,-.004)
     strip(k,rows,s,0xe7802c,-.19,-.175,-.008)
     fortune(k,rows,s)
     for(const z of [-3.9,.34,4.47]){
       const x=abs(profile(rows,z,s)[1])
       tyre(k,s,x+.079,.542,z,.236,.958)
     }
     for(const z of [-1.981]){
       k.box(cream,s*1.845,.543,z,.026,.291,1.495)
       k.box(0x222d2b,s*1.861,.543,z,.017,.255,1.45)
       k.tags(0,s,1.872,.543,z,1.44,.245)
     }
   }
   k.box(oak,s*1.558,.762,.129,.097,.372,8.002)
   k.box(deep,s*1.559,.959,.126,.163,.071,8.053)
   k.box(brass,s*1.592,.996,.126,.071,.011,7.995)
 }
 canopy(k)
 rail(k,rows,[-6.71,-6.35,-5.919,-5.201,-4.36,-3.78],high?[.167,.349,.532]:[.532],[-6.35,-5.201,-4.36,-3.78],.039,alloy)
 rail(k,rows,[4.214,5.08,6.021,6.707],high?[.169,.348,.511]:[.511],[4.214,5.08,6.021,6.707],.038,oak)
 k.box(oak,0,1.636,6.707,2.485,.091,.068)
 k.rod(red,[0,.047,-6.544],[0,1.357,-6.844],.084,.097,7)
 k.rod(alloy,[0,1.184,-6.59],[0,1.997,-6.59],.022)
 k.box(brass,0,1.991,-6.59,.059,.059,.06)
 k.mode=17
 let flag
 for(let j=0;j<=8;j++){
   const u=j/8
   const low=[u*.153,1.711+.145*u,-6.586+u*.458]
   const top=[u*.153,1.978-.127*u,-6.586+u*.458]
   if(flag)k.face(scarlet,...flag,top,low)
   flag=[low,top]
 }
 k.mode=0
 k.box(oak,0,.806,-5.663,1.72,.461,.884)
 k.box(teak,0,1.061,-5.663,1.785,.07,.916)
 if(high){
   for(let j=0;j<4;j++)for(const s of [-1,1])seat(k,s*.912,.574,-1.579+1.413*j,1.064,false)
   for(const s of [-1,1])seat(k,s*.752,.575,4.814,.963,false)
   seat(k,.9,.575,-2.945,.701,false)
   k.box(oak,.897,1.013,-3.623,.82,.877,.267)
   wheel(k,.9,1.419,-3.413)
   for(let j=0;j<3;j++){
     k.rod(iron,[.656+j*.209,1.423,-3.492],[.656+j*.209,1.423,-3.453],.052,.051,9)
     k.rod(cream,[.656+j*.209,1.423,-3.45],[.674+j*.209,1.439,-3.449],.004)
   }
   k.box(teak,-.75,.728,-4.117,.807,.312,.357)
   // Open forward deck. The passenger's eye is deliberately above the rail.
   for(const s of [-1,1]){
     const x=s*.699
     cleat(k,x,1.096,-5.421)
     k.box(brass,s*.821,1.103,-5.665,.018,.009,.817)
     for(const z of [-5.304,-5.513,-5.836,-6.061]){
       k.spin(brass,s*.821,1.106,z,[[0,.012],[.006,.011],[.009,0]],7)
     }
   }
   mooringLine(k)
 }
 return k.geometry()
}
const islander=[[-11.9,.19,2.369],[-11.29,1.223,2.241],[-10.46,1.943,2.127],[-9.61,2.376,2.02],[-7.97,2.922,1.862],[-5.81,3.063,1.75],[-2.51,3.121,1.74],[5.36,3.116,1.741],[9.667,3.014,1.758],[11.9,2.957,1.778]]
function anchor(k,x,y,z,s){
 k.ring(iron,x,y,z,.126,.04,0,'x',12)
 k.rod(iron,[x,y,z],[x+s*.056,y-.51,z+.209],.043)
 for(const q of [-1,1]){
   const a=[x+s*.036,y-.418,z+.209+q*.294]
   k.rod(rubber,[x+s*.056,y-.51,z+.209],a,.047)
   k.face(0x1c252b,[x,y-.486,z+.2],a,[x+s*.054,y-.234,z+.187+q*.35])
 }
}
export function ferry(high,sea=0x1d4a70){
 const k=new ShipKit(high)
 const shape=islander
 planking(k,shape,[[.633,-1.67,0],[.861,-.117,0,0x782f23],[.942,.182,0,0x972f1a,9],[1,-.371,1,sea,9],
   [1,-.303,1,white],[1,-.152,1,sea],[1,-.084,1,navy],[1,0,1,steel]],1.636,0xa9b2af)
 rail(k,shape,[-11.85,-11.26,-10.49,-9.611,-8.11,-6.72],high?[.23,.52,.82]:[.82],[-11.26,-9.611,-8.11,-6.72],.039,alloy,white)
 k.box(white,0,1.999,.4,5.441,.722,16.554)
 k.box(white,0,3.438,.726,5.55,.289,16.933)
 k.box(0xb8c1b8,0,3.646,.561,5.995,.169,17.143)
 k.box(0xc9cfc2,0,3.78,.574,5.871,.123,17.107)
 k.box(white,0,2.56,8.638,5.459,2.037,.177)
 for(const s of [-1,1]){
   strip(k,shape,s,rubber,-.136,-.051,-.034)
   for(let i=0;i<8;i++){
     const z=-6.827+i*1.892
     k.box(white,2.684*s,2.854,z-1.023,.169,1.131,.152)
     k.box(glass,2.703*s,2.841,z-.082,.082,1.02,1.786)
     if(high){
       k.box(iron,2.746*s,2.84,z-.183,.026,.993,.03)
       k.box(steel,2.77*s,2.337,z,.087,.037,1.86)
     }
   }
   k.box(white,s*2.662,2.77,7.873,.228,1.368,1.524)
   k.box(0x1e5998,s*2.781,2.095,.424,.041,.183,16.563)
   k.box(0xce4c2e,s*2.786,2.243,.424,.036,.051,16.563)
   k.box(0x294964,s*2.983,3.587,.476,.061,.099,17.16)
   k.box(white,s*2.592,3.936,.575,.115,.252,16.25)
   for(const z of [-7.057,-5.114,-3.171,-1.228,.715,2.658,4.601,6.544,8.487]){
     k.rod(white,[s*2.771,3.789,z],[s*2.771,4.925,z],.033)
     if(high)k.box(steel,s*2.771,3.881,z,.11,.122,.11)
   }
   for(const y of high?[4.19,4.454,4.677,4.929]:[4.929])
     k.rod(y>4.8?alloy:white,[s*2.771,y,-7.057],[s*2.771,y,8.487],y>4.8?.039:.016)
   for(let i=0;i<=3;i++){
     const z=-2.104+i*3.272
     k.rod(alloy,[s*2.384,3.789,z],[s*2.186,6.037,z],.053)
     if(high)k.rod(white,[s*2.251,5.563,z],[s*1.775,6.047,z],.034)
   }
   for(let i=0;i<11;i++)seat(k,s*1.279,3.842,-5.358+i*1.165,1.752,true,high)
   if(!high)continue
   for(const z of [-6.136,-2.14,3.41,7.672]){
     const [,r,h]=profile(shape,z)
     tyre(k,s,r+.102,.979,z,.32,h+.034)
   }
   for(const z of [-3.133,1.376,6.164])lifering(k,s*2.871,4.442,z,.309)
   for(const z of [9.011,10.211,11.755])k.rod(white,[s*2.874,1.717,z],[s*2.874,2.749,z],.046)
   for(const y of [2.021,2.377,2.754])k.rod(white,[s*2.874,y,8.611],[s*2.874,y,11.755],.032)
   // Flush doors and identification panels along the upper works.
   k.box(0x0f2028,s*2.821,2.564,0,.068,1.776,1.344)
   k.box(0x956c47,s*2.863,1.783,0,.066,.172,1.286)
   for(const t of [-1,1]){
     k.box(alloy,s*2.868,2.58,t*.701,.079,1.861,.072)
     k.box(white,s*2.871,2.565+.913*t,0,.082,.077,1.451)
     k.box(steel,s*2.927,3.437,.721*t,.073,.047,1.451)
     k.mode=14
     k.box(white,s*2.923,2.564,t*.342,.064,1.714,.661)
     k.box(0x254557,s*2.958,2.844,t*.342,.06,.919,.524)
     k.box(sea,s*2.966,2.071,t*.342,.063,.204,.638)
     k.box(steel,s*3.001,2.338,t*.093,.031,.277,.034)
     k.mode=0
   }
   k.box(white,s*3.128,1.034,1.224,.059,.633,3.379)
   k.box(sea,s*3.165,1.036,1.224,.025,.592,3.312)
   k.tags(3,s,3.185,1.035,1.224,3.04,.532)
   k.box(white,s*3.049,3.624,-3.892,.161,.561,4.022)
   k.tags(4,s,3.131,3.624,-3.892,3.946,.499)
   anchor(k,s*2.419,1.416,-9.548,s)
   k.rod(iron,[s*2.164,3.835,-6.82],[s*2.164,4.345,-6.82],.064)
   lamp(k,s*2.164,4.32,-6.82,s<0?red:green)
 }
 // Forward windows rake towards the bow and continue into the chamfer.
 for(const s of [-1,1]){
   k.face(white,[s*2.741,2.331,-7.827],[s*2.709,3.479,-7.838],[s*2.142,3.49,-8.385],[s*2.041,2.331,-8.017])
   k.face(white,[s*2.046,2.334,-8.031],[s*2.131,3.479,-8.393],[0,3.479,-8.393],[0,2.334,-8.031])
   for(let i=0;i<2;i++){
     const a=.038+i*1.023,b=a+.942
     k.face(glass,[s*a,2.416,-8.079],[s*b,2.416,-8.079],[s*b,3.306,-8.363],[s*a,3.306,-8.363])
   }
 }
 k.box(white,0,1.928,-7.948,4.16,.869,.518)
 k.box(white,0,3.471,-8.201,4.471,.214,.499)
 for(const s of [-1,1])for(const j of [-1,1]){
   const z0=j<0?-7.057:8.487,z1=j<0?-7.244:8.574
   for(let i=0;i<4;i++){
     const a=[4.19,4.454,4.677,4.929][i],b=[4.311,4.522,4.761,4.963][i]
     k.rod(i===3?alloy:white,[s*2.771,a,z0],[s*2.764,b,z1],i===3?.043:.017,i===3?.043:.017,8)
   }
   k.spin(steel,s*2.696,4.945,z1,[[0,.048],[.024,.047],[.04,0]],9)
 }
 k.box(white,0,4.022,-7.244,5.728,.411,.176)
 for(const x of [-2.696,-1.766,-.829,0,.829,1.766,2.696]){
   k.rod(alloy,[x,4.083,-7.244],[x,4.966,-7.244],.031)
   k.rod(steel,[x,4.06,8.574],[x,4.969,8.574],.024)
 }
 for(const y of high?[4.311,4.522,4.761,4.963]:[4.963])for(const z of [-7.244,8.574])
   k.rod(y>4.91?alloy:white,[-2.764,y,z],[2.764,y,z],y>4.91?.044:.018)
 for(const s of [-1,1]){
   const strip=(x,h,z)=>[s*x,h,z]
   k.face(0xe6e8de,strip(.002,6.24,-2.773),strip(2.471,6.071,-2.773),strip(2.471,6.071,8.376),strip(.002,6.24,8.376))
   k.box(sea,s*2.451,5.989,2.801,.104,.193,11.21)
 }
 k.box(white,0,3.512,8.961,2.917,.181,.746)
 k.rod(white,[0,3.824,-3.263],[0,6.856,-3.263],.056,.043)
 k.rod(steel,[-1.033,6.587,-3.263],[1.033,6.587,-3.263],.036)
 k.spin(0xe1e6da,0,6.756,-3.263,[[0,.09],[.019,.264],[.192,.264],[.208,0]],high?12:6)
 if(high){
   for(let i=0;i<9;i++){
     const z=9.099+i*.242,y=3.681-i*.241
     k.box(white,1.837,y,z,1.045,.158,.276)
     for(const s of [-1,1])if(i%2===0)k.rod(alloy,[1.837+s*.49,y,z],[1.837+s*.49,y+.82,z],.028)
   }
   for(const s of [-1,1]){
     k.rod(alloy,[1.837+s*.49,4.501,9.099],[1.837+s*.49,2.565,11.035],.042)
     k.rod(steel,[s*.857,6.587,-3.263],[s*.889,7.273,-3.263],.012)
     for(const z of [-2.178,1.127,4.803,7.743])k.rod(white,[0,6.131,z],[s*2.417,6.019,z],.047)
     for(let i=0;i<3;i++)k.box(0xd0d1c1,s*.764,6.338,1.103+i*1.983,.953,.264,1.153)
     k.rod(white,[s*2.831,1.807,11.611],[s*.573,1.807,11.611],.034)
     k.rod(white,[s*2.831,2.714,11.611],[s*.573,2.714,11.611],.034)
     k.rod(alloy,[s*.573,2.714,11.611],[s*.573,1.677,11.611],.047)
   }
   for(const x of [-2.53,-1.46,-.389,.683])k.box(glass,x+.39,2.695,8.75,.892,.786,.096)
   k.box(sea,0,1.016,11.943,3.631,.452,.061)
   k.label(15,[-1.76,.827,11.977],[1.76,.827,11.977],[1.76,1.209,11.977],[-1.76,1.209,11.977])
   k.box(white,0,4.061,-7.341,3.471,.379,.048)
   k.label(4,[1.691,3.891,-7.37],[-1.691,3.891,-7.37],[-1.691,4.235,-7.37],[1.691,4.235,-7.37])
   k.rod(white,[0,2.078,-11.124],[0,3.737,-11.124],.039)
   k.rod(alloy,[0,3.733,-11.124],[0,3.741,-11.124],.048)
 }
 return k.geometry()
}
function outboard(k,x,z){
 const sections=[[-.572,.098,.084,-.018],[-.281,.089,.146,.024],[.082,.114,.193,.011],[.228,.162,.254,.004],[.352,.196,.284,.009],[.426,.219,.291,.004],[.729,.226,.298,0],[.891,.219,.269,-.028],[.964,.168,.227,-.057],[1.014,.022,.062,-.106]]
 const n=k.high?16:6
 let prior
 for(const [h,r,d,w] of sections){
   const row=[]
   const round=a=>Math.sign(a)*Math.pow(abs(a),.721)
   for(let i=0;i<=n;i++){
     const a=tau*i/n
     row.push([x+r*round(cos(a)),h,z+w+d*round(sin(a))])
     if(!prior||!i)continue
     k.face(h<.41?rubber:h<.96?0x26343f:0x3a444b,prior[i-1],prior[i],row[i],row[i-1])
   }
   prior=row
 }
 if(!k.high)return
 for(const s of [-1,1]){
   k.rod(steel,[x+s*.127,.467,z-.407],[x+s*.104,.299,z-.142],.037)
   k.box(0x16222d,x+s*.127,.674,z-.174,.112,.388,.089)
   k.rod(steel,[x+s*.132,.471,z+.226],[x+s*.098,.691,z+.288],.011)
 }
 for(let j=0;j<4;j++)k.box(rubber,x,.772-j*.035,z+.292,.189,.017,.026)
 k.box(0x859099,x,.882,z+.249,.239,.029,.014)
 k.rod(iron,[x,-.414,z-.239],[x,-.414,z+.199],.069)
 k.cable(rubber,[[x,.51,z-.131],[x+.05,.52,z-.331],[x+.202,.737,z-.48],[x+.217,.693,z-.661]],.027)
}
const pilot=[[-4.31,.058,1.39],[-3.81,.709,1.283],[-3.27,.981,1.236],[-2.072,1.271,1.028],[-.64,1.361,.945],[2.34,1.311,.946],[3.87,1.19,.896]]
export function launch(high){
 const k=new ShipKit(high)
 planking(k,pilot,[[.7,-.636,0],[.856,-.114,0,rubber],[1,.162,0,sea,9],[1,-.269,1,white,9],[1,-.157,1,orange],[1,-.036,1,white],[1,0,1,rubber]],.612,slate)
 rail(k,pilot,[-4.243,-3.66,-3.172,-2.124,-1.676],high?[.209,.419]:[.419],[-3.66,-2.124,-1.676],.027)
 k.box(white,0,.885,-2.269,1.619,.491,1.917)
 k.box(white,0,1.214,-1.16,1.81,.777,.394)
 k.box(white,0,2.532,.423,2.328,.108,3.651)
 k.box(0xed6e27,0,2.579,.403,2.171,.072,3.521)
 k.box(steel,0,2.661,.679,.518,.133,.473)
 for(const s of [-1,1]){
   k.rod(steel,[s*1.076,.894,-1.381],[s*.996,2.507,-.927],.037)
   k.rod(steel,[s*1.138,.87,1.884],[s*1.07,2.493,1.897],.041)
   k.rod(white,[s*1.074,1.434,-1.15],[s*1.086,1.357,1.904],.033)
   k.face(glass,[0,1.46,-1.351],[s*1.029,1.46,-1.351],[s*.972,1.764,-1.212],[0,1.762,-1.212])
   seat(k,s*.519,.621,-.381,.683,true,high)
   seat(k,s*.527,.621,.721,.679,true,high)
   k.box(white,s*.551,.593,2.509,.633,.717,1.036)
   k.box(iron,s*.551,.933,2.509,.637,.068,1.06)
   outboard(k,s*.617,4.022)
   k.box(s>0?green:red,s*.832,2.653,-1.03,.145,.104,.146)
   if(!high)continue
   k.box(white,s*1.348,.53,.341,.028,.309,1.222)
   k.tags(6,s,1.365,.531,.341,1.206,.279)
   k.rod(alloy,[s*.179,2.549,.661],[s*.323,3.155,.751],.014)
   for(const z of [1.951,-1.027])tyre(k,s,abs(profile(pilot,z)[1])+.042,.51,z,.156,1)
 }
 if(high){
   wheel(k,.519,1.465,-.849)
   k.rod(steel,[.519,1.437,-.986],[.519,1.465,-.847],.073)
   lifering(k,-1.139,1.623,1.778,.231)
   for(const s of [-1,1])cleat(k,s*.553,1.131,-2.732)
 }
 return k.geometry()
}
export function buoy(high){
 const k=new ShipKit(high),c=0xe83820
 k.spin(c,0,0,0,[[-.703,.287],[-.234,.897],[.392,.882],[.618,.609],[.63,.425],[.816,.366],[.879,.247]],high?16:8)
 k.spin(iron,0,0,0,[[-.101,.889],[.031,.921],[.067,.929]],high?16:8)
 k.spin(white,0,0,0,[[.154,.884],[.268,.883]],high?16:8)
 for(let i=0;i<4;i++){
   const a=tau*i/4,b=tau*(i+1)/4
   const p=(r,h,u)=>[r*cos(u),h,r*sin(u)]
   k.rod(c,p(.371,.77,a),p(.238,2.934,a),.046)
   k.rod(c,p(.361,.87,a),p(.224,2.64,b),.021)
   if(high){
     k.rod(white,p(.314,1.647,a),p(.266,2.146,a),.052)
     k.face(0x15344a,p(.251,2.449,a),p(.251,2.449,b),p(.237,2.778,b),p(.237,2.778,a))
   }
 }
 k.spin(c,0,0,0,[[2.862,.314],[3.032,.301],[3.061,.116]],10)
 k.spin(0xffb252,0,0,0,[[3.057,.148],[3.256,.139],[3.31,0]],10)
 k.rod(steel,[0,3.31,0],[0,3.566,0],.022)
 k.spin(c,0,0,0,[[3.561,.194],[3.872,.194],[3.879,0]],10)
 return k.geometry()
}
