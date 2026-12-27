import {terrace} from '../../activities/swim/pool-sites.js'
import {hotelOrigin,hotelLocal} from './raffles-plan.js'
const {abs,PI,sin,cos,max,min,floor:truncate}=Math
// Physical walkways follow the veranda opening, not the hotel perimeter.
// The main doors, first and last arches and lift-free garden exit line up.
export function rafflesHotel(sg,custom,plots,remove){
 const {point,box,floor}=custom('Raffles Hotel','raffles',hotelOrigin,2740,['Raffles Arcade'],137869)
 for(let i=137870;i<=137929;i++)if(i<=137892||i>=137907)remove(sg.buildings[i])
 function oriented(u,b,w,d,a,h,bottom=0){
   const corner=(x,z)=>point(u+x*w*.5*cos(a)+z*d*.5*sin(a),b-x*w*.5*sin(a)+z*d*.5*cos(a))
   return sg.obstacle([...corner(-1,-1),...corner(1,-1),...corner(1,1),...corner(-1,1)],2,h,bottom)
 }
 const axis=(u,b,a)=>(x,z,w,d,h,bottom)=>oriented(u+x*cos(a)+z*sin(a),b-x*sin(a)+z*cos(a),w,d,a,h,bottom)
 const circle=(u,b,r,t,n=20,bottom=0)=>{
    const arr=[]
    for(let i=0;i<n;i++)arr.push(...point(u+r*cos(i*2*PI/n),b+r*sin(i*2*PI/n)))
    sg.obstacle(arr,2,t,bottom)
 }
 const lamp=(u,b,y,p,k,r)=>{
   const [x,z]=point(u,b)
   sg.landmarkLamps.push([x,2+y,z,p,k,0,r])
 }
 // Avenue, chain, forecourt and lawn.
 const edge=axis(.29,29.337,.034)
 edge(0,0,.272,.274,1.067)
 for(const s of [-1,1]){
    edge(s*25.287,0,32.216,.384,1.454)
    edge(s*9.099,0,1.036,1.036,2.601)
    edge(s*1.911,0,.266,.257,1.069)
    box(s*19.165,16.13,.735,22.386,.708)
    box(s*17.784,11.48,.331,.336,4.476)
    box(s*16.47,25.43,.339,.339,4.476)
    for(const [x,b] of [[17.784,11.48],[16.47,25.43]])lamp(s*x,b,3.267,1.155,3,12.7)
 }
 circle(.202,18.479,5.453,1.044,37)
 // The columns are distinct open arches. A full-width bounding box here
 // would cause both entry rejection and a camera jump under the canopy.
 box(0,2.836,16.664,6.173,4.617,4.321)
 box(0,6.427,13.239,1.286,4.626,4.317)
 box(0,-2.109,25.119,4.597,19.465,5.079)
 box(0,-.241,25.141,.819,6.168,3.773)
 box(0,-4.493,6.658,.561,17.368,3.887)
 box(0,-4.461,1.588,.544,5.127)
 box(0,-6.982,1.16,.63,5.23)
 box(0,-8.416,.99,.564,1.59)
 box(0,-29.753,1.16,.63,5.23)
 for(const u of [-4.32,0,4.32])lamp(u,2.711,3.869,.39,3,4.93)
 box(0,-6.141,11.368,2.578,17.009,4.447)
 box(0,-32.082,11.368,5.207,17.009,4.474)
 box(0,-18.39,11.431,23.226,17.087,15.949)
 circle(0,-18.392,1.122,2.033)
 circle(0,-18.392,2.19,15.949,21,6.442)
 box(0,-46.501,33.415,23.724,17.338)
 box(0,-60.411,33.49,5.883,15.876)
 for(let j=-3;j<=3;j++)box(j*4.162,-.188,.776,.721,5.306)
 for(const s of [-1,1]){
    for(const [u,b] of [[6.246,6.742],[8.392,4.534],[8.392,.346],[2.427,6.742],[1.859,6.742]])box(s*u,b,.197,.198,4.373)
    lamp(s*4.163,.596,3.309,.879,3,7.531)
    lamp(s*4.165,-3.774,3.333,1.066,3,7.519)
    box(8.632*s,.126,7.918,.176,1.646)
    oriented(17.451*s,-.891,5.844,8.323,-s*PI/4,18.398,5.117)
    const wing=axis(12.486*s,0,-s*PI/4)
    wing(2.881*s,0,5.76,.275,1.72)
    wing(5.76*s,-4.131,.288,8.226,1.72)
    for(let i=0;i<3;i++)wing(s*5.611,-4.052*i,.618,.619,5.331)
    // The innermost edges of the fully opened teak doors are 2.31m apart.
    box(s*10.146,-4.469,13.793,.661,5.452)
    for(const i of [-1,1])box(s*2.083+i*1.256,-3.957,.128,1.411,3.859)
    box(s*10.972,-19.383,11.278,30.904,17.073,5.139)
    box(s*16.643,-12.656,.544,16.385,6.111)
    box(s*16.643,-30.083,.544,9.161,6.119)
    for(let j=0;j<6;j++){
       const b=-7.09-j*4.52
       box(s*5.337,b,j===0||j===5?2.153:.622,.599,5.659)
       if(j===2||j===3)box(s*6.084,b,.544,.549,5.252)
       if(j!==4)box(s*10.121,b,.559,.559,5.289)
       if(j&&j<5)box(s*3.759,b,.638,.644,1.982)
       if(j===5||j===3)continue
       const t=b-2.26
       for(const x of [3.797,7.696,12.693]){
          if(x===7.696&&s<0&&(j===1||j===2))continue
          box(x*s,t,1.031,2.158,1.511)
       }
       box(s*15.171,t,.992,3.795,1.861)
       if(j<3)box(s*5.469,t,.633,.623,1.974)
       lamp(4.99*s,t,3.129,.716,3,9.011)
       lamp(12.61*s,t,4.535,.882,3,9.723)
    }
    for(const u of [3.456,7.239,10.924,14.469])box(s*u,-31.337,2.899,.884,1.582)
    for(const b of [-9.359,-18.392,-27.428]){
      lamp(s*3.771,b,11.814,.797,3,9.351)
      lamp(s*1.71,b,7.419,.928,3,11.151)
    }
    for(const u of [8.067,13.493])box(s*u,-5.556,.721,.721,2.659)
    for(const b of [-16.074,-26.292])if(s>0||b< -20)box(s*7.521,b,.721,.721,2.659)
    for(let j=0;j<9;j++)box(s*19.706,-42.931+j*4.574,.622,.643,11.071)
    box(s*18.41,-24.633,3.214,36.731,16.734,4.377)
 }
 lamp(0,-18.392,7.712,2.193,3,13.987)
 oriented(-7.882,-16.239,1.544,2.831,1.243,2.056)
 // Suites, public galleries and their step edges.
 const galleries=[]
 function wing(x,z,a,n,w,d,levels=2){
   const e=axis(x,z,a)
   e(0,0,w,d-6.187,levels===2?13.544:9.713)
   for(const s of [-1,1]){
      const b=(d*.5-1.437)*s
      e(0,b,w,3.308,levels===2?11.38:16.31,4.338)
      for(let j=0;j<=n;j++)e(w*(j/n-.5),s*(d*.5-.187),.572,.575,5.22)
      galleries.push({x:x+b*sin(a),z:z+b*cos(a),c:cos(a),s:sin(a),span:w*.5})
   }
 }
 wing(69.051,-24.264,-PI/2,13,77.916,19.67)
 wing(38.219,-52.267,0,8,42.18,19.334)
 wing(-33.651,-52.338,0,7,33.834,18.449)
 wing(-36.817,-96.285,-PI/2-.043,11,57.063,20.201)
 wing(-41.217,-3.866,PI/2-.043,7,33.444,21.487)
 wing(.448,-86.483,-PI/2,10,53.487,29.873,3)
 const deck=axis(-.427,-85.795,-.014)
 const Y=11.102
 for(const side of [-1,1]){
   deck(side*7.572,0,7.132,19.83,Y,10.633)
   deck(0,side*13.715,22.265,7.601,Y,10.635)
   deck(side*9.346,0,1.121,32.081,Y+2.183,Y-.143)
   deck(7.327*side,14.965,.213,4.731,Y+1.711,Y-.094)
   deck(5.164*side,16.944,2.494,.557,Y+4.09,Y+.552)
   deck(5.164*side,14.999,2.822,3.967,Y+.96,Y-.026)
   for(let n=0;n<6;n++)deck(5.164*side,11.30+n*.312,2.802,.313,Y+.16*(1+n),Y-.052)
   for(const x of [2.291,3.599,6.659])deck(x*side,13.17,.424,.422,Y+3.981,Y+.809)
   for(const b of [-7.34,-5.353,-3.44,-1.557,1.279,3.387,5.533,7.454]){
      deck(6.932*side,b,2.117,.746,Y+1.074,Y+.027)
   }
   for(const b of [-11.379,-6.353,-2.481,2.327,6.435,11.128]){
      deck(7.717*side,b,.129,.136,Y+2.761,Y+.046)
      if(Math.abs(b)<9)deck(6.18*side,b,.487,.488,Y+.505,Y+.026)
   }
   for(const b of [-9.327,-.124,9.114]){
      deck(7.986*side,b,1.323,1.323,Y+1.156,Y+.013)
      const p=terrace.point(7.986*side,b)
      ;(sg.serpentineBeds??=[]).push([p.x,p.y+1.227,p.z,0,b,.122+.012*cos(b*side),.178+.015*sin(b*4.331),1,163])
   }
   for(const b of [-10.761,10.713])deck(side*3.926,b,.952,.937,Y+1.537,Y+.014)
   deck(6.991*side,12.36,.753,2.261,Y+1.517,Y+.007)
   deck(2.228*side,-13.765,2.957,.831,Y+.736,Y+.009)
   deck(1.017*side,-13.612,.521,.521,Y+.518,Y+.021)
   deck(.586*side,11.297,.511,.511,Y+.521,Y+.011)
   for(const x of [2.953,5.166]){
      const p=terrace.point(side*x,15.593)
      sg.landmarkLamps.push([p.x,p.y+3.319,p.z,1.047,3,0,8.823])
   }
   for(const x of [23.796,55.027])circle(x,-72.65+6.836*side,1.227,2.711,10)
 }
 deck(0,21.011,22.109,7.853,Y+6.18,Y-.123)
 deck(0,15.823,14.542,6.099,Y+4.421,Y+3.962)
 deck(0,15.064,7.409,4.144,Y+.96,Y-.027)
 deck(0,12.965,7.267,.381,Y+2.095,Y+.761)
 deck(0,12.361,6.592,1.136,Y+1.062,Y+.014)
 deck(0,15.727,7.014,.916,Y+2.111,Y+.977)
 deck(0,-14.934,18.391,1.113,Y+1.212,Y-.023)
 deck(0,-19.422,23.564,8.116,Y+2.331,Y-.023)
 deck(0,0,8.025,19.846,9.713,9.381)
 box(0,-34.22,2.686,.56,3.857)
 for(const u of [-4.562,4.562])for(let i=-1;i<=1;i++){
    const q=terrace.point(u,i*6.417)
    sg.landmarkLamps.push([q.x,q.y+.411,q.z,.597,2,0,8.991])
 }
 box(.448,-116.231,8.739,8.939,11.056)
 // Actual pools at the colonnade and palm bases, with the dark lawn
 // left in between. Lamp ranges are short enough to stay in the court.
 for(let j=0;j<4;j++){
   lamp(58.571,4.443-11.836*j,4.232,1.355,3,11.171)
   lamp(19.145,-8.477-9.145*j,3.963,.986,3,9.617)
   lamp(23.193+10.451*j,-41.483,3.937,1.103,3,9.415)
 }
 for(const [u,b] of [[30.643,-29.386],[49.09,-3.578],[27.511,-13.363],[51.317,-14.416],[46.984,-33.068]]){
   lamp(u,b,.655,.639,3,6.972)
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
   lamp(s*(4.184+4.166*i),1.113,1.113,.879,3,8.144)
   lamp(s*(4.184+4.166*i),.756,7.016,.499,3,7.628)
 }
 // Arcade, retrofitted shops and outdoor café.
 addArcade({box,point,oriented,axis,galleries,circle,lamp,sg})
 floor((u,b)=>{
   const a=abs(u)
   if(b> -5.98&&b<.379&&abs(a-2.083)<1.286)return .594
   if(b> -57&&b< -3.516&&a<16.773)return .568
   if(b>-42.924&&b< -6.314&&a>=16.663&&a<20.31)return .568
   if(abs(b+23.261)<2.217&&a>19.855&&a<23.449){
     if(a<22.445)return .571
     return .523-.133*truncate((a-22.445)/.335)
   }
   if(b>=-4.237&&b<.627&&a<14.298)return .569
   if(a>12.411&&a<22.31){
      const x=a-12.486
      if(x+b>=-.086&&x+b<8.232&&b-x<=.005&&b-x> -11.714)return .567
   }
   if(b>=.452&&b<=1.643&&a<4.035)return .247+.112*min(3,truncate((1.643-b)/.305))
   if(b>=.45&&b<2.046&&a>4.298&&a<13.967)return .597
   if(b>1.372&&b<2.978&&a>4.037&&a<13.611)return .217
   if(b> -1.083&&b<29.341&&a<19.16)return a>16.617?.203:a>14.43&&b>7.23&&b<24.492?.144:.137
   if(b>=27.917&&b+u*.034<32.47&&u> -45.58&&u<46.48)return .154
   if(b>=31&&b+u*.034<33.857&&a<8.782)return .142
   for(const t of galleries){
      const x=u-t.x,z=b-t.z
      if(abs(x*t.c-z*t.s)<t.span&&abs(x*t.s+z*t.c)<1.756)return t.deck??.568
   }
   if(u>16.593&&u<61.488&&b> -42.712&&b<14.853)return abs(b+23.295)<2.21||abs(u-39.298)<1.364?.181:.152
   if(u< -16.313&&u> -31.181&&b> -41.463&&b<29.118)return .137
   if(abs(u-47.031)<11.141&&b< -145.922&&b> -154.081)return .173
   if(u>27.51&&u<72.126&&b> -154.683&&b< -145.662)return .169
   if(abs(u-46.498)<25.89&&b>= -159.46&&b<= -147)return .161
   if(abs(u-41.836)<19.011&&abs(b+72.672)<7.967)return .177
   if(u> -43&&u<120&&b< -61&&b> -154.116)return .137
 },212)
 plots.push((X,Z)=>{
   if(abs(X+3080)>179||abs(Z+2231)>194)return false
   const {u,b}=hotelLocal(X,Z)
   return u> -54.213&&u<120.32&&b> -155.21&&b<32.31
 })
 const planting=sg.serpentineBeds??=[]
 function shrub(u,b,y,k,i,w,h){
   const [x,z]=point(u,b)
   planting.push([x,2+y,z,k,3.794*i,w,h,i%5,104])
 }
 for(const u of [23.221,56.626,-23.617])for(let j=0;j<7;j++){
   const b=1.527-j*5.815
   if(b< -19&&b> -26.5)continue
   circle(u,b,.548,.858,9)
   shrub(u,b,.832,5,j,1.343,1.188)
 }
 for(const [u,b,k,r] of [[-20.999,20.632,1,.86],[22.921,10.725,0,.964],[-30.689,22.952,3,.819],[36.237,23.531,1,1.078],
   [51.887,20.136,1,1.066],[75.432,22.632,0,.981],[-28.139,-29.054,3,.727],[-38.3,-32.01,0,.677],[30.643,-30.105,3,.979],
   [47.762,-31.829,3,.867],[30.496,-5.199,0,.729],[49.094,-2.947,3,.889],[27.484,-14.648,3,.929],[49.21,-13.573,3,1.152],
   [35.415,-36.776,3,1.177],[45.768,-36.827,3,1.123],[52.764,-36.974,3,.821],[27.451,3.039,3,.934],[48.964,8.221,3,.981],
   [65.603,-72.365,3,.851],[36.214,-77.627,3,.966],[15.138,-123.338,0,.481],[-25.716,-73.117,3,.747]]){
   sg.landscape.push([...point(u,b),k,r])
 }
 for(let s of [-1,1])for(let i=0;i<44;i++){
   const u=s*(19.731+.243*cos(i*4.15)),b=5.374+i*.52
   shrub(u,b,.157,i%4===1?7:5,i,1.373,.866+.295*sin(i*1.331))
 }
 for(let i=0;i<55;i++)for(const u of [25.231,54.773]){
   const b=4.621-i*.786
   if(abs(b+23.242)<2.903)continue
   shrub(u+.377*sin(i*12.359),b,.144,i%3===0?7:5,i,1.647,.67+.31*(.5+.5*cos(i*2)))
 }
}
function addArcade({box,axis,galleries,circle,lamp,point,sg}){
 const shop=(u,b,a,n,w,d,both=true)=>{
   const draw=axis(u,b,a)
   draw(0,0,w,d-6.598,13.599)
   draw(0,0,w+.113,d,10.792,4.91)
   for(const j of [-1,1]){
     if(j===-1&&!both)continue
     const z=j*(.5*d-1.683)
     galleries.push({x:u+z*sin(a),z:b+z*cos(a),c:cos(a),s:sin(a),span:w*.5,deck:.29})
     for(let i=0;i<=n;i++){
        const x=w*(i/n-.5)
        draw(x,j*(.5*d-.331),.74,.921,5.255)
        if(i%2&&i<n){
           const xi=x+w/n*.5
           lamp(u+xi*cos(a)+z*sin(a),b-xi*sin(a)+z*cos(a),3.77,.865,3,8.373)
        }
     }
   }
 }
 shop(-7.761,-143.411,PI-.029,12,58.917,21.929)
 shop(94.612,-141.989,PI-.029,10,47.841,20.58)
 shop(45.436,-93.034,0,8,41.132,15.47)
 shop(32.198,-117.374,-PI/2+.027,7,34.491,15.617,false)
 shop(58.421,-117.117,PI/2+.027,7,33.693,15.121,false)
 shop(93.823,-116.517,-PI/2-.039,9,47.181,16.442)
 shop(95.429,-82.842,0,9,45.937,18.437)
 for(const [x,z] of [[-35.287,-128.694],[71.524,-111.421],[46.139,-116.418],[110.705,-133.429],[-37.359,-144.616]])box(x,z,16.028,13.408,15.42)
 box(45.159,-116.228,34.728,35.024,20.071)
 box(46.384,-134.039,51.041,3.339,12.581)
 const front=axis(47.031,-152.665,PI-.0453)
 front(0,-17.686,21.61,20.921,15.562,4.554)
 front(0,-8.851,21.843,3.736,4.771)
 front(0,-3.656,21.819,7.432,15.529,4.583)
 front(0,-.729,21.661,1.263,16.91,3.582)
 front(0,-6.264,22.947,1.422,.314)
 for(let i=0;i<6;i++){
   front((i-2.5)*4.2008,-.754,1.491,1.561,5.129)
   if(i<5)lamp(46.927-(i-2)*4.196,-146.716-(i-2)*.19,3.671,1.213,3,9.637)
 }
 const kerb=axis(46.638,-159.337,-.0527)
 for(const [x,w] of [[0,35.017],[-54.847,62.763],[52.494,45.782]])kerb(x,0,w,3.114,.222)
 for(const [x,w,b] of [[.018,23.27,.827],[-34.7,11.13,.736],[42.9,16.2,.712]])kerb(x,b,w,.944,1.05)
 for(const [x,z] of [[15.866,-.247],[-15.772,-.212],[-31.895,.191],[33.619,.154]])kerb(x,z,1.741,1.427,3.918)
 for(const s of [-1,1]){
   const wall=(x,b,w,d,h,y=0)=>front(s*(15.327+x),-8.779-b,w,d,h,y)
   for(const i of [-1,0,1])wall(i*4.404,.715,1.333,1.39,4.871)
   wall(0,.594,8.858,1.235,13.193,3.365)
   wall(0,8.12,9.164,.694,13.15)
   wall(0,4.779,9.157,7.865,13.267,8.611)
   wall(0,6.869,8.873,1.798,4.688)
   wall(0,3.4,8.906,5.891,.307)
   wall(-3.479,3.891,1.343,3.829,2.461)
   wall(3.479,3.891,1.343,3.829,4.609,4.339)
   for(const i of [-1,1])wall(i*4.086,3.852,.173,3.997,5.56)
   // One wall beside each flight and an open half landing. Short,
   // overlapping risers are floors, never a single storey-high blocker.
   wall(0,1.997,5.643,.147,3.247)
   wall(.321,3.898,6.351,.145,5.451)
   for(let i=0;i<28;i++){
     const upper=i>=14,x=(1-(i%14+.5)/7)*2.833
     wall(upper?-x:x,upper?4.864:2.944,.416,1.871,.31+(i+1)*.1531)
   }
   const corner=s>0?axis(23.278,-149.363,PI-.809):axis(70.341,-149.142,PI+.805)
   corner(0,-4.722,10.117,3.121,13.219)
   corner(0,-1.623,10.171,3.213,13.198,4.392)
   for(const i of [-1,0,1])corner(i*5.102,-.69,1.454,1.461,4.667)
 }
 for(const s of [-1,1])for(let j=0;j<4;j++){
   const u=24.211+j*11.691,b=-72.745+s*10.21
   circle(u,b,.288,4.237,9)
   lamp(u,b,3.311,.781,3,8.423)
 }
 for(const s of [-1,1])for(const x of [10.876,28.741,36.176,49.631]){
    sg.landscape.push([...point(47.031+s*x,-156.656+s*x*.033),3,.882+.134*cos(x)])
 }
}

