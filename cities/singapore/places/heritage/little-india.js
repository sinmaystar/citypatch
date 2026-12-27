// Kerbau Road and Campbell Lane. XY in the drawings is u and b, the two
// horizontal axes in the joiner's shop. Heights share the 8 m survey datum.
import {stall} from './malai-site.js'

const {sin,cos,floor:integer,abs,max,min}=Math
export const kerbau=[-3454.4,-3548.5,10/3,cos(2.496),sin(2.496)]
export const campbell=[-3320.5625,-3387.125,10/3,cos(-.577),sin(-.577)]
export function kerbauVilla(sg,custom,plots){
 const {point,box,floor}=custom('House of Tan Teng Niah','kerbau',kerbau,1460)
 const [x,z,y,c,s]=kerbau
 plots.push((a,b)=>{
   if(abs(a-x)>25||abs(b-z)>25)return false
   const u=(a-x)*c-(b-z)*s,q=(a-x)*s+(b-z)*c
   return u> -10.14&&u<9.74&&q> -19.5&&q<15.214
 })
 // The overhang at the front is supported on two piers, with the west
 // and east arch, pavement and both courtyard openings at grade.
 box(-.261,-6.262,14.583,12.544,7.633)
 box(-.427,3.401,8.198,6.827,7.568)
 box(-.427,8.053,8.2,2.622,7.567,3.579)
 for(const j of [-1,1]){
   box(-.425+3.871*j,7.084,.44,.612,3.726)
   box(-.425+3.872*j,9.148,.437,.444,3.797)
   box(-.425+3.436*j,9.265,.197,.221,3.766)
   box(-.425+3.911*j,7.872,.412,2.069,3.85,2.254)
 }
 for(const u of [-6.046,5.378])box(u,.129,1.688,.266,2.981)
 box(4.318,2.496,.741,1.807,1.057)
 box(4.572,3.55,.182,.39,1.858)
 box(-5.35,1.95,1.138,.422,.623)
 box(-4.93,4.314,.648,1.164,1.276)
 // Rear gallery in its own reversed frame. Cap the actual upper slab,
 // leave a stairwell in the middle, and exclude the open side passage.
 const back=(u,b,w,d,h,bot)=>box(-.259-u,-15.409-b,w,d,h,bot)
 for(const u of [-7.062,-3.534,0,3.534,7.062])back(u,-.054,.393,.39,7.483)
 for(const u of [-6.878,-.512])back(u,3.539,.48,.476,3.389)
 back(-3.709,1.886,6.773,3.654,3.448,3.14)
 back(-3.709,3.55,6.8,.278,4.155,3.41)
 back(0,-.093,14.283,.289,4.744,3.837)
 back(0,-.647,14.611,1.406,4.044,3.751)
 for(const j of [-1,1]){
   back(5.102*j,-2.106,4.44,1.562,4.044,3.84)
   back(7.079*j,-1.508,.132,2.941,4.91,4.043)
 }
 back(-2.878,-2.017,.093,1.384,4.948,4.039)
 back(0,-1.277,5.714,.094,4.963,4.034)
 back(0,-1.503,14.566,3.068,7.713,7.456)
 // The open rail at ground cannot be a solid wall at head height.
 // Retain the varying upper and lower edges of the stair carriage.
 for(let j=0;j<23;j++){
   const y=.181+(j+1)*.168,u=-4.235+(j+.5)*.31
   back(u,-1.409,.314,.064,y+.951,max(0,y-.337))
 }
 floor((u,b,limit)=>{
   if(b>=6.737&&b<9.394&&u> -4.527&&u<3.678)return .203
   if(b>9.314&&b<9.693&&abs(u+.428)<2.414)return .121
   if(b>=0&&b<9.668&&abs(u+.198)<8.452){
     if(b<.965&&(abs(u-5.378)<1.29||abs(u+6.047)<1.29))return b<.719?.211:.114
     return .052
   }
   if(b<.018&&b> -13.845&&abs(u+.25)<7.988&&!(b< -12.487&&abs(u+.26)<7.319))return .061
   if(b> -12.489||b< -15.474||abs(u+.259)>7.317)return
   const U=-u-.259,B=-15.409-b
   if(B< -1.341&&U>= -4.246&&U<2.897){
      const step=max(0,min(22,integer((U+4.235)/.31)))
      const tread=.181+.168*(step+1)
      // Stay on the floor if entering below the high end. Never jump
      // from a low tread straight to the upper gallery across the rail.
      if(tread<limit+.012)return tread
   }
   if(limit>=4.035&&(abs(U)>=2.873||B>= -1.367))return 4.045
   return .186
 },25)
 const lights=[[-2.984,8.064,3.372,.89],[2.129,8.064,3.357,.89],[5.524,.762,2.842,.812],[-5.719,.781,2.782,.648]]
 for(let j=0;j<4;j++)lights.push([5.04-3.534*j,-14.051,6.671,.806])
 for(const [u,b,h,q] of lights){
   const [i,j]=point(u,b)
   sg.landmarkLamps.push([i,y+h,j,q,0,0,5.318])
 }
}

// Gallery doors are staggered in the thickness of the double skin.
// Storey 2 opens on A to C, storey 3 opens on A to D, storey 4 on B to D.
// Consecutive flights share their direction and give the same clearance
// at every stair. A virtual wall prevents stepping off the exposed ends.
const wells=[-15.715,-7.02,1.675,10.37],slope=8.695
export function wellLevel(u,b,limit){
 if(b>-.058||b< -2.27||u<wells[0]-.659||u>wells[3]+.665)return
 // One landing can serve as the top of the left flight and, four
 // metres below, as the foot of the right one. Test both before using
 // the horizontal bay index, including the 62.5 cm beyond each centre.
 const i=Math.round((u-wells[0])/slope)
 if(abs(u-wells[i])<.626){
   if(i>0&&limit>=13.539)return 13.55
   if(limit>=9.539)return 9.55
   if(i<3&&limit>=5.539)return 5.55
 }
 for(let level=1;level>=0;level--){
   const j=max(0,min(2,integer((u-wells[0])/slope)))
   const a=u-wells[j]
   const d=max(0,min(24,integer((a-.625)/.27)+1))
   const k=d<=12?d:max(12,min(24,integer((a-.625-3.24-.965)/.27)+13))
   const y=5.55+level*4+k/6
   if(y<=limit+.014)return y
 }
}
export function centreSite(sg,custom,plots,remove){
 addFlorist(sg,custom,plots)
 const {box,floor,source,point}=custom('Indian Heritage Centre','campbell',campbell,1846)
 const [x,z,y,c,s]=campbell
 source.h=18.79
 // A lateral third-person offset wider than this flight crosses the
 // outer handrail. Ease towards a shoulder view before the jamb.
 sg.galleryBoom=p=>{
   const xx=p.x-x,zz=p.z-z
   if(abs(xx)>35||abs(zz)>27)return 0
   const u=xx*c-zz*s,b=xx*s+zz*c,h=p.y-y
   const strip=(v,a,d)=>max(0,min(1,min(v-a,d-v)*.511))
   const entry=strip(u,-14.1,-8.5)*strip(b,-5.219,1.791)*strip(h,-1.46,4.53)
   const rise=strip(u,-19.21,13.414)*strip(b,-4.331,2.033)*strip(h,3.402,16.263)
   const tread=strip(u,11.231,24.11)*strip(b,-17.971,-7.466)*strip(h,-1.51,7.503)
   return max(entry,rise,tread)
 }
 sg.centreStairs=p=>{
   const xx=p.x-x,zz=p.z-z
   if(abs(xx)>35||abs(zz)>27)return false
   const u=xx*c-zz*s,b=xx*s+zz*c
   return u> -16.91&&u<11.282&&b> -2.616&&b<.264&&p.y-y>4.494||u>17.274&&u<21.26&&b> -13.44&&b< -4.54&&p.y-y<5.991
 }
 const prism=(pts,top=17.45,btm=0)=>sg.obstacle(pts.flatMap(([u,b])=>point(u,b)),y,top,btm)
 plots.push((a,b)=>{
    if(abs(a-x)>46||abs(b-z)>47)return false
    const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c
    return u> -22.58&&u<23.87&&v> -17&&v<4.19
 })
 // Service recess, rear lane, side services and the stair core.
 prism([[-21.65,-7.52],[-3.9,-12.192],[33.1,-33.55],[25.4,-9.721],[23.005,-9.72],[22.046,-6.98],[21.335,-6.98],[21.335,-15.319],[13.167,-15.319],[13.167,-7.95],[-16.049,-7.95]])
 box(-20.366,-4.117,3.581,7.156,17.55)
 box(-2.57,-8.097,31.75,.31,8.2)
 box(4.273,-6.256,10.717,1.723,1.968)
 box(12.112,-7.643,3.223,.937,3.976)
 box(21.855,-5.752,.359,6.814,13.5)
 box(21.546,-10.726,.854,9.869,14.42)
 box(18.784,-15.392,6.37,.198,17.72)
 box(13.156,-11.499,.283,8.035,17.54)
 box(15.637,-8.932,.246,7.923,8.47)
 box(16.774,-9.03,2.114,8.195,5.55)
 box(20.988,-8.96,.122,8.123,6.34)
 // At the main opening and accessible ramp the street, canopy, landing
 // and side door remain contiguous. The interior is above the lane by .84m.
 for(const [u,v,b] of [[-19.536,-12.066,-2.145],[-10.594,17.067,-2.145],[16.989,18.102,-2.359],[20.522,21.89,-2.359]])box((u+v)*.5,b,v-u,.139,4.331)
 for(const j of [-1,1])box(19.312+j*1.394,-1.697,.497,1.68,6.931)
 for(const u of wells)box(u,-.404,7.399,1.476,1.252)
 for(const b of [.965,2.055])box(-13.088,b,12.011,.089,1.699)
 box(-13.114,.884,12.217,.087,.837)
 box(5.122,2.039,24.046,.12,.841)
 box(-20.224,.815,2.947,.128,.842)
 box(21.792,.79,.932,.268,.842)
 box(-1.446,-4.049,35.417,7.841,5.539,4.272)
 box(19.155,-7.537,5.944,10.764,9.537,8.459)
 // Continuous floor slabs, blocked edges and boundaries between the
 // external stairs and the galleries. Leave each working doorway clear.
 box(-1.186,.034,36.238,.106,18.789,4.338)
 box(-1.115,-1.025,36.247,2.049,5.131,4.357)
 box(-17.263,-1.165,2.01,1.885,17.598,4.333)
 box(14.032,-1.163,5.771,1.921,17.581,4.341)
 box(-18.826,-4.137,2.343,6.874,17.763,4.327)
 box(-2.215,-7.121,30.947,1.168,17.819,4.702)
 box(1.388,-4.217,36.968,8.134,17.758,17.116)
 box(22.251,-6.035,9.062,8.411,13.429,9.374)
 box(-1.093,-4.449,32.194,4.56,20.888,17.411)
 for(let k=0;k<3;k++){
    const h=5.55+4*k
    let l=-17.464
    for(let i=k===2?1:0;i<(k===0?3:4);i++){
       const u=wells[i]
       box((l+u-.606)*.5,-2.033,u-.606-l,.249,h+3.997,h-.008)
       box(u,-2.033,1.218,.26,h+4,h+2.214)
       if(i===0||k===2||i===3||k===0)box(u+((i===0||k===0)?-.631:.631),-1.02,.052,1.654,h+1.062,h-.026)
       l=u+.606
    }
    box((l+16.551)/2,-2.033,16.551-l,.249,h+4,h-.012)
    if(k)box(-.373,-4.85,33.806,5.721,h,h-.341)
 }
 box(16.232,-3.861,1.272,4.341,9.553,5.544)
 box(16.972,-4.532,.364,6.413,17.612,9.492)
 box(14.838,-7.385,3.331,1.484,17.601,9.353)
 floor((u,b,limit)=>{
    if(b>2.214||u< -21.746||u>22.047||b< -15.398)return
    if(b>=.547&&b<2.208&&u>=17.118&&u<21.465)return max(.168,min(.84,.168*(1+integer((2.189-b)/.311))))
    if(b>.932&&b<2.091&&u< -6.931&&u>=-19.216)return .041+.06493*(u+19.21)
    if(b>2.098||b>.923&&(u< -6.93||u>17.321))return
    if(limit>=4.742&&b<-.05&&b>=-2.159){
        const h=wellLevel(u,b,limit)
        if(h!=null)return h
    }
    if(b< -2.132&&b>=-7.674&&u<16.998){
        for(let j=2;j>=0;j--){
           const h=5.55+j*4
           if(limit>=h-.013&&(j||u<15.777))return h
        }
    }
    if(b< -4.869&&u>17.601&&u<21.369){
        const d=-b-4.875
        const n=d<3.808?max(1,integer(d/.272)+1):max(14,min(28,15+integer((d-4.374)/.272)))
        return .84+4.71*n/28
    }
    if(limit>=5.537&&b< -7.616&&u>13.082&&(u<15.63||b< -13.008))return 5.55
    if(b>=-8.036&&u>=-19.538)return .849
 },38)
 const emit=(u,b,h,p=1.14,k=0,r=6.42)=>{
    const [xx,zz]=point(u,b)
    sg.landmarkLamps.push([xx,y+h,zz,p,k,0,r])
 }
 emit(19.285,-.919,2.614,1.147)
 emit(21.65,-2.67,7.017,1.181)
 emit(19.48,-6.188,6.165,1.774)
 emit(18.113,-11.967,7.386,1.286)
 for(const u of [-14.12,-5.241,4.053,12.288]){
    emit(u,-4.222,3.811,1.681)
    for(const h of [8.425,12.437,16.667]){
       emit(u,-4.513,h,1.164)
       emit(u,-.976,h-.55,.592)
    }
 }
}


function addFlorist(sg,custom,plots){
 const {box,point,floor}=custom('Campbell Lane • garlands','malai',stall,1024,[],127992)
 const [x,z,y,c,s]=stall
 plots.push((a,b)=>{
    if(abs(x-a)>15||abs(z-b)>15)return false
    const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c
    return abs(u)<6.26&&v<4.78&&v> -10.159
 })
 box(0,-6.261,12.093,11.768,7.56)
 box(0,-.264,11.862,1.529,7.45)
 box(0,.734,11.968,1.221,3.924,3.28)
 box(0,1.902,11.843,2.924,3.204,2.335)
 box(0,2.297,10.883,1.464,1.554)
 box(0,1.128,10.84,1.242,2.369)
 floor((u,b)=>abs(u)<6.044&&b<1.09&&b>-.33?.184:undefined,11)
 for(const u of [-4.252,-1.281,1.837,4.242]){
    const [X,Z]=point(u,2.247)
    sg.landmarkLamps.push([X,y+2.561,Z,.937,0,0,4.286])
 }
}

