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

export function southHatching(line){
  for(const side of [-1,1]){
    const stroke=(r,a,s,b,width,shade=.78)=>line(r,a*side,s,b*side,width,shade)
    for(let i=1;i<wing.length;i++)stroke(...wing[i-1],...wing[i],.15)
    const rows=side<0?east:west
    for(const [i,[a,b]] of rows.entries()){
      const d=l=>side<0?66.33+1.39*i-.39*l:59.32+1.345*i+.34*l
      stroke(d(a),a,d(b),b,.34,.69+.084*Math.cos(i*7+side))
    }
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
