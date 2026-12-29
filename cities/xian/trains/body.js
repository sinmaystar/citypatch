import {ENAMEL} from './paint.js'
import {BULLET,CAB,MOTOR} from './cab.js'

const {hypot}=Math
const skin=0xccd1d6,red=0xb71d30,green=0x81b54c,ink=0x192632,dark=0x39444b
const yellow=0xf9d344
export const lengthOfCab=car=>car.power?3.56:car.express?10.1:6.14
export const heightOfCar=car=>car.express?4.05:car.power?4.433:4.18

// The straight sides are vertical from the skirt to the upper belt.
// Breaks in the profile coincide with the two sill lines and glazing.
const section=[
  [0,1],[.44,1],[.68,.977],[.82,.949],[.91,.91],[.969,.86],[.993,.808],[1,.753],
  [1,.684],[1,.423],[1,.399],[1,.369],[1,.232],[.995,.212],[.988,.177],[.981,.15],
  [.959,.082],[.891,.026],[.755,0],[0,0]
]

// Distance towards the nose, half-width multiplier, vertical extents.
// A passenger cab tapers much further aft than the power car.
const bullet=[
  [0,1,.54,4.05],[.104,1,.54,4.035],[.171,.994,.541,3.978],[.26,.988,.544,3.833],
  [.32,.982,.55,3.614],[.39,.974,.553,3.27],[.468,.961,.56,2.933],
  [.558,.93,.585,2.645],[.672,.863,.591,2.429],[.766,.754,.596,2.255],
  [.83,.654,.604,2.116],[.886,.56,.648,1.992],[.942,.485,.704,1.918],
  [.964,.42,.795,1.81],[.982,.338,.888,1.725],[.995,.207,1.062,1.544],[1,.016,1.267,1.354]
]
const cab=[
  [0,1,.53,4.18],[.19,.996,.534,4.126],[.29,.981,.541,4.048],[.36,.96,.546,3.959],
  [.422,.949,.553,3.819],[.534,.928,.567,3.494],[.682,.893,.61,2.921],
  [.759,.866,.634,2.668],[.833,.808,.669,2.44],[.906,.72,.72,2.276],
  [.956,.586,.764,2.114],[.979,.444,.813,1.972],[.994,.318,.88,1.82],[1,.092,1.196,1.5]
]
const engine=[
  [0,1,.53,4.433],[.24,.999,.519,4.372],[.41,.991,.518,4.262],[.518,.981,.529,4.182],
  [.591,.974,.534,4.07],[.68,.963,.544,3.821],[.76,.951,.57,3.37],
  [.835,.92,.58,2.846],[.903,.895,.606,2.57],[.954,.848,.643,2.374],
  [.978,.776,.68,2.225],[.991,.668,.707,2.115],[.998,.413,.799,1.952],[1,.08,1.003,1.73]
]

function ring(x,w,lo,hi,side){
  return section.map(([r,t])=>[x,lo+t*(hi-lo),side*r*w])
}

function belt({express},j){
  if(j===8)return ink
  if(j===7||j===9)return express?0x99a4ae:0x39604d
  if(j===10||!express&&j===11)return express?red:yellow
  if(j===13||j===14)return express?0x7a858d:0x397957
  if(j>=15)return dark
  if(!express&&j<3)return 0x485857
  return express?skin:green
}

// Average adjacent derivatives at each loft vertex. The paint can change
// abruptly at a stripe without breaking the highlight across the seam.
function hull(m,car,side,sections,profile){
  const rows=sections.length
  function normal(i,j){
    const row=sections[i]
    const a=sections[Math.max(0,i-1)][j],b=sections[Math.min(rows-1,i+1)][j]
    const c=row[Math.max(0,j-1)],d=row[Math.min(j+1,row.length-1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const y=d[1]-c[1],z=d[2]-c[2]
    const nx=y*dz-z*dy,ny=z*dx,nz=-y*dx,k=side/(hypot(nx,ny,nz)||1)
    return [k*nx,k*ny,k*nz]
  }
  const normals=sections.map((r,i)=>r.map((_,j)=>normal(i,j)))
  const nose=car.express?BULLET:car.power?MOTOR:CAB
  function add(i,j,kind,rgb){
    const u=kind===nose?profile[i-1][0]+(car.end<0?2:0):0
    m.vertex(...sections[i][j],...normals[i][j],kind,rgb,u,section[j][1])
  }
  for(let i=0;i<rows-1;i++)for(let j=0;j<section.length-1;j++){
    const rgb=belt(car,j),kind=i?nose:ENAMEL
    const at=m.pos.length/3
    add(i,j,kind,rgb)
    add(i,j+1,kind,rgb)
    add(i+1,j+1,kind,rgb)
    add(i+1,j,kind,rgb)
    m.index(at,side<0)
  }
}

function endcap(m,last,colour,flip){
  const mid=[last[0][0],(last[0][1]+last.at(-1)[1])*.5,0]
  for(let i=1;i<last.length;i++)m.face(mid,last[i-1],last[i],null,ENAMEL,colour,1,1,flip)
}

function wiper(m,side,rows){
  const corner=rows[8][0]
  const blade=rows[7][1]
  const arm=rows[8][1]
  const base=[corner[0]+.152,corner[1]+.032,.53*side]
  m.beam(base,[arm[0]-.12,arm[1]+.089,.144*side],.034,ink)
  m.beam([arm[0]+.024,arm[1]+.017,.082*side],[blade[0]+.12,blade[1]-.015,.616*side],.043,ink)
  m.beam([base[0]-.016,base[1]+.018,base[2]],[base[0]-.036,base[1]-.08,base[2]],.083,dark)
}

export function shell(m,car){
  const r=car.length*.5,w=car.width*.5,h=heightOfCar(car)
  const profile=car.express?bullet:car.power?engine:cab
  const taper=lengthOfCab(car)
  for(const s of [-1,1]){
    const rings=[ring(-r,w,profile[0][2],h,s)]
    if(car.end){
      for(const [u,b,y,t] of profile)rings.push(ring(r-taper*(1-u),b*w,y,t,s))
    }else rings.push(ring(r,w,profile[0][2],h,s))
    hull(m,car,s,rings,profile)
    endcap(m,rings[0],dark,s>0)
    endcap(m,rings.at(-1),car.end?(car.express?skin:green):dark,s<0)
    if(car.end)wiper(m,s,rings)
  }
}
