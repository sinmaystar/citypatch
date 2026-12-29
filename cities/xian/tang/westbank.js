import {landing} from './landing.js'
import {beacon,fringe,lotuses,willows} from './shallows.js'
import {walkline} from './walks.js'

const {PI,cos,sin,hypot}=Math
const tau=2*PI
const pavement=(t,x,z)=>t.data.surface(x,z)+.091

// The bridge deck uses the city bridge profile while its two approach
// paths originally followed the much lower waterline underneath.
function inlet(t){
  const upper=[3335.625,6820.875]
  const lower=[3355.5,6841.375]
  const x=3312.225,z=6805.625
  const north=t.data.surface(...upper)+.051
  const south=t.data.surface(...lower)+.051
  walkline(t,[[x,z,pavement(t,x,z)],[3329.775,6817.0625,north-.461],[...upper,north]],2.719,{postLight:true})
  walkline(t,[[...lower,south],[3367,6858.5,south-1.801],
    [3369.625,6869.875,pavement(t,3369.625,6869.875)]],2.719,{postLight:true})
}

function rotunda(t){
  const x=3222.75,z=6847.125
  const r=7.73,columns=[],height=(u,v)=>t.data.land(u,v)+.132
  const y=height(x,z)
  const p=t.add('rotunda',x,z,{r,y,height,columns})
  t.plot(p,r*2+1.72,r*2+1.72)
  t.plot(p,r*2,r*2,(u,v)=>hypot(u-x,v-z)<=r?height(u,v):-Infinity)
  const roof=[]
  for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8
    const u=6.219*cos(a),v=6.219*sin(a)
    columns.push([u,v])
    t.block(p,u,v,.383,.383,5.37,-.431)
    roof.push(x+8.29*cos(a),z+8.29*sin(a))
  }
  t.shelter(t.data.obstacle(roof,y,8.221,4.27))
}

export function westBank(t){
  inlet(t)
  rotunda(t)
  landing(t,3261.8125,6716.8125,-1.935,27.14,6.519,[3227.571,6729.932],
    [[-10.348,.962,1],[-7.357,.993,0],[-3.62,1.069,2],[3.4,1.027,0],[6.67,.98,0],[10.09,1.035,1]])
  fringe(t,[
    [3218,6688],[3224,6702,.78],[3229,6724],[3231,6730,.67],[3234,6738,.84],
    [3243,6751],[3249,6755,.87],[3253.7,6756.9,.97,1.1],[3258.5,6758.7,.71,.37],
    [3260.9,6760,1.04],[3268,6766,.86],[3273,6771,1.18],[3280,6777],
    [3293,6785],[3308,6795],[3324,6807,.83],[3331,6811],[3323,6821,.98]
  ])
  lotuses(t,[[3236,6723],[3248,6746,5,31],[3256,6751,3.08,25],
    [3260,6754,2.9,27],[3266.7,6756.8,4.89,42],[3278,6766],[3301,6784]])
  willows(t,[[3227,6722,9.53],[3242,6752],[3250.945,6757.48,9.38],
    [3263.817,6765.09,10.09],[3287,6785,10.3],[3321,6819,8.97]])
  for(const [x,z] of [[3236,6752],[3249,6764],[3268,6773.1],[3296,6793],
    [3216,6841],[3229,6853]])beacon(t,x,z,.646)
}
