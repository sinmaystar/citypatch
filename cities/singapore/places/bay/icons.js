import {kranji} from '../heritage/kranji.js'
import {siteBarriers} from '../../activities/swim/pool-sites.js'
import {rafflesHotel} from '../heritage/raffles.js'
import {gelam} from '../heritage/gelam.js'
import {kerbauVilla,centreSite} from '../heritage/little-india.js'
import {convent} from '../heritage/convent.js'
const {sin,cos,abs,hypot}=Math

function hillStreet(sg,custom,plots){
 const a=.262,c=cos(a),s=sin(a)
 const {source,point,box,floor}=custom('Old Hill Street Police Station','hill',[-3778,-1733,2,c,s],2800)
 // Preserve the corner opening. The stone course has a covered recess,
 // the sentry desk and office interiors beyond are not accessible.
 const ring=Array.from(source.pts)
 const gate=[...point(-.36,35.816),...point(-.36,32.425),...point(2.873,32.425),...point(2.873,35.88)]
 sg.obstacle([...ring.slice(0,8),...gate,...ring.slice(8)],2,27.685)
 box(1.22,34.291,3.427,3.47,27.993,4.281)
 for(const i of [-1,1]){
   box(1.222+i*7.359,39.327,10.465,4.321,.851)
   for(let j=0;j<3;j++)box(1.215+i*(j+.5)*4.734,36.368,1.106,.881,8.74)
 }
 floor((u,b)=>{
    if(b>36&&b<41.49&&abs(u-1.22)<14.345)return .107
    if(b>32.516&&b<=46.011&&abs(u-1.22)<1.286)return .115
 })
 plots.push((x,z)=>{
    if(abs(x+3770)>39||abs(z+1697)>28)return false
    const b=(x+3778)*s+(z+1733)*c,u=(x+3778)*c-(z+1733)*s
    return abs(u-1.22)<24&&b>33.21&&b<53
 })
 sg.landmarkLamps??=[]
 for(const u of [-11.841,-7.107,-2.369,2.369,7.107,11.841]){
    for(const y of [2.44,12.253,25.295]){
      const [x,z]=point(1.212+u,37.886)
      sg.landmarkLamps.push([x,y,z,y===2.44?.59:1.048,0,0,9.7])
    }
 }
 for(const j of [0,6]){
    const p=ring.slice(j*2,j*2+4),len=hypot(p[2]-p[0],p[3]-p[1])
    for(let d=3;d<len-1;d+=5.348){
      const t=d/len,x=p[0]*(1-t)+p[2]*t-1.805*(p[3]-p[1])/len,z=p[1]*(1-t)+p[3]*t+1.805*(p[2]-p[0])/len
      sg.landmarkLamps.push([x,6.224,z,.593,3,0,6.7])
    }
 }
}
function cecilStreet(sg,custom,plots,remove){
 const a=1.013,c=cos(a),s=sin(a)
 const {box,point,floor}=custom('Fraser Tower','cecil',[-3862,-333,2,c,s],5030,['SBF Center','Capital Tower'])
 for(const i of [145651,145698,145700])remove(sg.buildings[i])
 const outline=(i,h,bot=0)=>sg.obstacle(Array.from(sg.buildings[i].pts),2,h,bot)
 outline(145645,12.4)
 outline(145651,6.63)
 outline(145646,215.4,10.27)
 box(82.54,-30.69,50.22,43.99,10.322)
 for(const j of [-1,1]){
   box(82.67,-31.365+j*12.184,47.28,19.833,235,215.267)
   for(let k=0;k<4;k++)box(55.841,-30.812+(4.786+k*5.695)*j,1.363,1.363,10.269)
   box(12.047+j*3.72,26.584,.332,7.71,4.918)
   box(-1.324+j*2.216,26.581,.283,7.71,4.918)
 }
 for(let j=0;j<8;j++){
   box(57.675+j*6.98,-8.085,1.12,1.13,10.369)
   box(50.79-25.202+j*7.201,17.547,.71,1.141,8.405)
 }
 outline(145700,38.268,5.084)
 outline(145690,229,5.194)
 box(-20.055,53.01,29.718,47.819,254.179,229)
 box(-24.818,56.686,39.368,51.554,5.242)
 box(-.461,68.582,9.483,27.933,5.242)
 box(-23.425,28.498,36.72,6.621,5.363)
 for(let j=0;j<6;j++)box(-10.502-j*5.752,23.978,.86,3.333,5.216)
 box(4.134,26.229,5.109,5.301,5.428)
 box(10.52,68.633,11.6,28.426,6.25)
 box(19.31,54.431,3.583,17.76,6.238)
 // Service walls of the playable indoor car park. Entry is 4.43 m,
 // the two outbound lanes share a much wider opening along Cecil Street.
 box(6.325,42.65,22.85,23.93,5.69,4.599)
 box(17.085,40.966,.415,27.836,5.214)
 box(-4.769,41.862,.374,25.796,5.214)
 box(6.234,54.286,22.021,.394,5.214)
 box(4.718,30.198,6.71,3.714,4.949)
 for(const u of [-3.82,1.66,7.881,16.354])box(u,28.338,.294,7.119,4.821)
 for(const u of [4.137,12.765])box(u,48.719,.525,.563,4.991)
 box(14.632,51.585,3.661,5.221,4.991)
 for(const b of [26.513,31.719,38.41,44.84,50.61])for(const u of [-1.311,5.461,12.816]){
   if(u>4&&u<8&&b<37)continue
   sg.landmarkLamps.push([point(u,b)[0],6.08,point(u,b)[1],1.753,2,0,8.256])
 }
 // The pedestrian entrance sits back from the angled service wall.
 const edge=(a,b,c,d,h,t=0)=>{
    const u=(x,z)=>point(18.928-.6399*x-.7684*z,19.449+.7684*x-.6399*z)
    sg.obstacle([...u(a,c),...u(a,d),...u(b,d),...u(b,c)],2,h,t)
 }
 edge(-4.54,4.54,-9.99,.452,28.1,4.035)
 edge(-4.45,4.45,-6.81,-2.432,4.3)
 for(const s of [-1,1])edge(4.023*s-.269,4.023*s+.269,-2.626,.321,4.3)
 for(const u of [15.638,20.172,24.331,28.577])box(50.79-u,16.301,.321,.901,4.162)
 box(29.363,18.988,14.436,.693,4.227)
 box(10.714,-7.848,.264,.264,8.675)
 for(const x of [1.896,7.025,16.811])box(x,10.549,.164,.164,2.331)
 box(51.126,30.149,56.812,20.785,7.734)
 box(29.923,17.284,13.61,3.211,11.745,3.972)
 box(38.165,62.8,32.243,44.29,38.739)
 box(50.79,28.453,57.783,24.267,38.809,7.63)
 box(51.47,26.615,54.399,17.094,141,43.239)
 box(34.97,56.786,19.527,49.21,61.6,38.71)
 box(51.47,28.959,27.25,6.446,43.617,38.803)
 box(7.228,-10.789,13.246,2.467,.729)
 for(const [u,w] of [[20.415,10.807],[38.053,6.016],[71.261,12.156],[92.273,13.656]])box(u,-8.547,w,1.777,.598)
 floor((u,b)=>{
   if(u> -4.91&&u<17.184&&b>=23.17&&b<54.56)return b<30?.116:.135
   if(u>-6.1&&u<19.181&&b>=7.296&&b<23.174){
      if(b<10.432)return .092+.021*(b-7.29)
      return .155-.0013*(b-10.432)
   }
   if(u>=17.191&&u<21.99&&b>7.89&&b<18.3)return .135
   if(u>10.12&&u<45&&abs(b+15.831)<6.26)return .106
   if(u>=46.89&&u<112.521&&abs(b+29.629)<21.38)return .124
   if(u>=21.89&&u<79.702&&abs(b-15.676)<2.585)return .113
 },143)
 plots.push((x,z)=>{
   if(abs(x+3827)>97||abs(z+385)>126)return false
   const u=(x+3862)*c-(z+333)*s,b=(x+3862)*s+(z+333)*c
   return u> -7.647&&u<115.52&&b< -6.91&&b>-40.01||u> -43.9&&u<79.834&&b>6.6&&b<24.378
 })
 for(const [u,b,scale,k] of [[2.067,-15.192,.597,1],[11.11,-16.206,.634,1],[43.36,-20.822,.658,1],[48.31,-38.36,1.04,2],[75.23,13.655,.797,3],[78.402,11.228,.854,3],[-38.431,14.827,.86,2]]){
   sg.landscape.push([...point(u,b),k,scale])
 }
 const bank=sg.serpentineBeds??=[]
 const grow=(u,b,y,k,w,h,r=74)=>{
    const [x,z]=point(u,b)
    const a=6.28318*(.5+.5*sin(x*713.11-z*478.31))
    bank.push([x,y,z,k,a,w,h,(abs(sin(a*91.674))*4.886)|0,r])
 }
 // Through avenue of low, narrow broadleaf trees. The opening between
 // shop front and planting is wide enough for a continuous footpath.
 for(const [start,stop,b,pitch,w,h] of [[10.42,105,-8.075,5.67,1.065,1.146],[34.017,69.559,10.44,5.645,1.183,1.103],[-35.91,-6.8,14.086,6.229,1.526,1.645]]){
   for(let j=0;start+j*pitch<stop;j++){
    const u=start+j*pitch
    if(b<0&&u>39&&u<58)continue
    grow(u,b+cos(u*1.673)*.144,2.138,22,w+.176*cos(7*u),h+.093*sin(u*2.155),154)
   }
 }
 for(const [start,stop,b,y,k,w,h] of [
  [-4.71,55.09,-7.461,2.123,23,1.204,1.034],[-4.72,55.13,-8.039,2.119,23,1.143,1.163],
  [64.712,103.119,-7.668,2.133,23,1.164,.925],[20.753,73.511,8.341,2.116,5,1.058,1.097],
  [20.185,72.684,9.184,2.096,23,1.176,1.339],[27.274,71.356,11.498,2.094,5,.957,1.562],
  [-38.18,-7.743,9.043,2.134,5,.989,.851],[-36.31,-6.91,9.953,2.097,23,1.124,1.417],
  [1.013,13.513,-10.861,2.664,5,1.163,1.12],[14.574,40.338,-10.531,2.102,5,.842,.885],
  [20.006,27.776,-11.416,2.121,7,.838,1.491],[69.421,81.81,-9.227,2.132,7,1.017,1.039],
  [2.136,6.83,9.574,2.215,5,1.117,1.091],[2.112,6.851,8.531,2.215,23,1.056,1.24],
  [16.986,20.213,9.64,2.215,5,1.002,.946],[-7.612,-4.778,9.48,2.22,5,1.002,.969],
  [23.512,32.88,15.961,28.045,7,1.266,1.292]
 ]){
   for(let u=start;u<stop;u+=.542+.087*cos(u*11.877)){
      grow(u,b+.093*sin(u*35.441),y,k,w+.124*sin(7.017*u),h+.128*cos(u*9.152),k===7?94:72)
   }
 }
 grow(4.231,9.446,2.173,22,1.533,1.651,174)
 grow(20.194,8.227,2.195,23,.916,1.123,112)
 for(const j of [-1,1])for(let u=25.162;u<78;u+=.861){
   grow(u,26.626+j*9.476,41.661,7,1.247,1.019+.283*cos(2.817*u),121)
 }
 for(const [u,b,y] of [[10.714,-3.61,13.28],[18.868,20.112,5.34],[3.175,21.784,5.824],[7.25,-9.05,2.34],[25.616,-11.05,5.5],[48.619,-28.462,5.346],[30.361,14.612,6.784],[50.275,16.02,6.54],[70.38,16.6,6.762]]){
   const [x,z]=point(u,b);sg.landmarkLamps.push([x,y,z,.871,0,0,9.33])
 }
}
export function iconicSites(sg,custom,plots,remove){
 hillStreet(sg,custom,plots)
 cecilStreet(sg,custom,plots,remove)
 convent(sg,custom,plots,remove)
 kerbauVilla(sg,custom,plots)
 gelam(sg,custom,plots,remove)
 centreSite(sg,custom,plots,remove)
 rafflesHotel(sg,custom,plots,remove)
 siteBarriers(sg)
 kranji(sg,custom,plots,remove)
}
