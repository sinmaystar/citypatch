// Masjid Sultan. Local u runs from the qibla wall toward Muscat Street.
// The mosque and the cadastral shop fronts do not share an alignment.
import plan from '../../art/sg-heritage/bussorah.json' with {type:'json'}
const {sin,cos,abs,max,min}=Math
const origin=[-2564.91,-3012.271,8/3,cos(-.412),sin(-.412)]
export function gelam(sg,custom,plots,remove){
 const {box,point,floor}=custom('Masjid Sultan','gelam',origin,3280)
 const [x,z,y,c,s]=origin
 // OSM has separate rings for all four octagonal minarets. Some of these
 // are whole buildings, not parts. Keep the annexe across the side lane.
 for(const i of [133279,133280,133283,133284,133285,133286,133287,133288,133519,133520,133521,133522,133523,133524,133525,133526]){
    const b=sg.buildings[i]
    if(b&&Math.abs(b.x-x)<44&&Math.abs(b.z-z)<39)remove(b)
 }
 plots.push((a,b)=>{
    if(abs(a-x)>59||abs(b-z)>58)return false
    const u=c*(a-x)-s*(b-z),v=(a-x)*s+(b-z)*c
    return u>-28&&u<51.23&&abs(v)<22.5||abs(u-7)<7.3&&abs(v)<27.21
 })
 // Stepped slabs and high-level elements do not close the archways.
 for(const side of [-1,1]){
   box(side<0?-21.398:27.927,0,10.21,10.21,29.611,16.64)
   box(side<0?-21.398:27.927,0,10.952,10.956,16.78,side<0?0:6.21)
   box(3.641,12.173*side,38.26,8.73,12.139,5.611)
   for(const u of [-16.94,26.485])box(u,18.074*side,3.309,3.309,28.694)
   box(-18.342,8.159*side,5.517,5.471,16.87)
   box(30.601,8.159*side,5.597,5.524,16.87)
   box(-15.953,13.778*side,1.631,6.147,11.85)
   box(25.678,13.778*side,5.214,6.147,11.85)
   box(5.436,16.36*side,42.497,.682,12.15)
   box(7.108,21.11*side,13.361,10.742,4.827)
   box(7.108,18.864*side,13.361,5.722,12.226)
   box(22.26,6.426*side,.528,3.254,12.193)
   box(27.823,5.31*side,10.77,.684,7.251)
   box(32.61,4.362*side,1.287,1.931,6.817)
   box(32.775,1.477*side,1.218,.397,6.827)
   for(let i=0;i<=5;i++)box(-15.64+7.565*i,7.886*side,1.167,1.182,11.374)
   for(const u of [34.145,37.979])box(u,6.79*side,.136,2.429,2.053)
   box(39.811,15.04*side,.313,11.782,1.641)
   box(34.301,20.81*side,11.029,.343,1.693)
   box(-9.762,15.155*side,10.147,.895,2.561)
 }
 box(35.741,0,6.901,12.141,6.944,4.404)
 box(3.181,0,38.352,15.476,13.859,11.506)
 box(-13.891,0,1.458,31.963,12.003)
 box(-13.129,0,.978,5.098,11.04)
 box(-11.25,-4.039,3.656,1.518,4.182)
 box(39.811,0,.318,14.906,1.727)
 for(let j=-2;j<=2;j++)box(38.178,j*2.533,.769,.776,4.466)
 floor((u,b)=>{
    const d=abs(b)
    if(u>=34.046&&u<=38.087&&d>=5.528&&d<7.974)return max(.064,min(1.071,.051+.146*(1+Math.floor((7.957-d)/.331))))
    if(u>=22.078&&u<=38.544&&d<5.69)return 1.062
    if(u>=-15.767&&u<22.183&&d<=16.422)return 1.042
    if(u>=29.476&&u<=40.087&&d<=20.985)return .065
 },55)
 sg.landmarkLamps??=[]
 for(const i of [-1,0,1]){
    for(let k=0;k<5;k++){
       const [X,Z]=point(-11.932+k*7.53,12.041*i)
       sg.landmarkLamps.push([X,y+(i?4.315:8.321),Z,i?.912:2.181,0,0,i?7.55:13.61])
    }
    const [X,Z]=point(36,3.34*i)
    sg.landmarkLamps.push([X,y+4.156,Z,.671,0,0,6.622])
 }
}


// This walk is not a building. Keep the original routable link and the
// side lanes. Pots, street stalls and chairs share coordinates with Blender.
export function bussorah(sg,outdoor,plots){
 const [x,z,t]=plan.origin,y=8/3,c=cos(t),s=sin(t)
 const {box,point,floor}=outdoor('Bussorah Street','bussorah',[x,z,y,c,s],462)
 for(const item of plan.boxes)box(...item)
 for(const [u,b,scale] of plan.pots)sg.landscape.push([...point(u,b),3,scale])
 for(const [u,b,h] of plan.lamps){
   const [a,d]=point(u,b)
   sg.landmarkLamps.push([a,y+h,d,1.74,0,0,9.531])
 }
 plots.push((a,d)=>{
   if(abs(a-x)>77||abs(d-z)>97)return false
   const u=c*(a-x)-s*(d-z),v=s*(a-x)+c*(d-z)
   return abs(u)<10.2&&v> -7.9&&v<102.15
 })
 floor((u,b)=>{
   if(b> -1.45&&b<89.9&&abs(u-.54)<5.514)return .157
 },98)
}

