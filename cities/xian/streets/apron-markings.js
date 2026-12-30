import {circle,mouths,turnout} from '../geo/roundabout.js'

// The inward curves return to the circular lane. Positions are
// metres south of the ring centre and west or east of the rail.
const wing=[
  [64.17,0],[64.46,3.65],[65.77,5.86],[67.18,6.87],[68.65,7.14],
  [70.04,7.17],[71.39,6.92],[72.62,6.62],[73.73,6.39],[74.78,6.14],
  [62.84,14.21],[63.32,11.37],[63.69,8.52],[63.95,5.68],[64.11,2.84],[64.17,0]
]

// Both sets of bars rise towards the west in the gallery view.
// Endpoints allow for the stripe width near the curved boundaries.
const east=[[4.24,5.66],[5.65,10.61],[6.51,13.31],[7.03,12.03],
  [7.21,10.76],[7.18,9.48],[6.87,8.21],[6.54,6.93]]
const west=[[11.93,13.43],[9.12,12.69],[6.08,11.95],[4.98,11.21],[6.96,10.47],
  [7.2,9.73],[7.23,8.99],[7.02,8.25],[6.74,7.52],[6.47,6.78]]

// The north photograph shows an unbroken curved return along the
// outer circle and diagonal bars on both sides of a rounded cutout.
const northWest=[
  [64.07,0],[64.48,2.34],[65.01,3.75],[66.24,5],[67.95,5.86],
  [69.6,6.2],[71.6,6.48],[74.83,6.33],[63.27,11.87],[63.68,8.9],
  [63.95,5.93],[64.08,2.97],[64.07,0]
]
const northEast=[
  [64.07,0],[64.39,2.13],[65,3.36],[66.18,4.31],[67.35,4.92],
  [69.57,5.35],[71.9,5.51],[74.7,5.5],[62.95,10.36],[63.39,7.77],
  [63.72,5.18],[63.95,2.59],[64.07,0]
]
const incoming=[[3.33,3.88],[4.75,7.36],[5.67,11.18],[6.25,10.05],[6.57,8.52],[6.6,7]]
const outgoing=[[7.58,9.43],[4.91,8.74],[4.16,8.04],[5.38,7.35],[5.64,6.66],[5.69,5.96]]

function outline(stroke,points,rows,station,width,side){
  for(let i=1;i<points.length;i++)stroke(...points[i-1],...points[i],.15,.78)
  for(const [i,spans] of rows.entries()){
    // The western cutout splits one bar in two.
    for(let j=0;j<spans.length;j+=2){
      const a=spans[j],b=spans[j+1]
      stroke(station(i,a),a,station(i,b),b,width,.69+.084*Math.cos(i*7+side))
    }
  }
}

// On West Street the median is south of the tower axis. The
// photographed opening flares much further towards the north.
const westernFan=[
  [62.09,-7.36],[74.65,-4.54],[71.53,-4.19],[68.7,-3.39],[66.61,-1.7],
  [65.19,.57],[64.77,3.4],[65.26,5.59],[66.68,7.61],[68.87,8.9],
  [71.05,9.46],[73.46,9.55],[63.86,14.42],[64.06,11.31],[64.12,8.2],
  [64.02,5.09],[63.77,1.98],[63.37,-1.14],[62.81,-4.25],[62.09,-7.36]
]
const westernBars=[
  [13.11,13.77],[10.89,12.94],[8.58,12.12],[6.19,11.29],[3.72,4.29,9.52,10.47],
  [1.14,1.99],[-1.54,.15],[-4.36,-1.33],[-6.98,-2.53],[-6.24,-3.61],[-5.5,-4.15],[-4.76,-4.54]
]

export function westHatching(line){
  const station=(i,l)=>50.11+2.51*i+1.07*l
  outline(line,westernFan,westernBars,station,.46,1)
}

export function northHatching(line){
  for(const side of [-1,1]){
    const stroke=(r,a,s,b,width,shade=.78)=>line(r,a*side,s,b*side,width,shade)
    const station=(i,l)=>(side<0?66.91:58.48)+2.15*i+.68*l*side
    outline(stroke,side<0?northWest:northEast,side<0?incoming:outgoing,station,.46,side)
  }
}

export function southHatching(line){
  for(const side of [-1,1]){
    const stroke=(r,a,s,b,width,shade=.78)=>line(r,a*side,s,b*side,width,shade)
    const station=(i,l)=>side<0?66.33+1.39*i-.39*l:59.32+1.345*i+.34*l
    outline(stroke,wing,side<0?east:west,station,.34,side)
    stroke(75.56,.5,71.88,1.1,.128)
    stroke(71.88,1.1,71.06,.75,.128)
    stroke(71.06,.75,70.79,0,.128)
  }
}

// The two arrows bend towards the first tangent of the ring.
// Keep their stems on the surveyed lanes and a small U-turn beside
// the median rail, in the flare between the two carriageways.
export function southGuides(k,data,line,width){
  const at=(d,l)=>{
    const x=circle.x-l,z=circle.z+d
    return [x,data.grade(x,z)+turnout+.011,z]
  }
  for(const lane of [-.5,.5]){
    const ink=0xbcb8ab,l=line(82.6,lane*width)
    const a=r=>at(85.36-.31*r,l+.74+.95*r)
    const b=r=>at(82.79-.42*r,l-.11+.91*r)
    const c=r=>at(81.89-.61*r,l-.71+.79*r)
    k.face(ink,a(-.15),a(.15),b(.15),b(-.15))
    k.face(ink,b(-.15),b(.15),c(.15),c(-.15))
    k.face(ink,c(-.49),c(.49),at(80.25,l-1.97))
  }
  const turn=0xaca999
  const p=(d,t)=>at(d,mouths[1].middle-2.64+.12*(d-79.8)+t)
  const arc=(i,r)=>p(79.8-r*Math.sin(Math.PI*i/8),-r*Math.cos(Math.PI*i/8))
  for(let i=0;i<8;i++)k.face(turn,arc(i,.38),arc(i,.66),arc(i+1,.66),arc(i+1,.38))
  k.face(turn,p(84.22,-.66),p(84.22,-.38),arc(0,.38),arc(0,.66))
  k.face(turn,arc(8,.38),arc(8,.66),p(80.61,.66),p(80.61,.38))
  k.face(turn,p(80.61,.13),p(80.61,.91),p(82.49,.52))
}
