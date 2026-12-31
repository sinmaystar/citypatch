import {at} from '../mall/shape.js'

const {atan2,hypot}=Math
const survey=[
  [1240.125,4785.25,1406.75,4868.25],
  [1240.125,4659.875,1406.75,4767],
  [1241,4763.25,1408.5,4789],
  [1240.125,4791.75,1310.75,4870.875],
  [1239.125,4656.25,1270.625,4671.75],
  [1264.625,4739,1294.375,4768.75],
  [1346.5,4657.25,1368.125,4670.875],
  [1297.625,4657.25,1319.125,4670.875]
]

function matches(f,[l,t,r,b]){
  return f.left===l&&f.top===t&&f.right===r&&f.bottom===b
}

export function claimsJoy(f){
  return f.left>=1239&&f.right<1409&&f.top>=4656&&f.bottom<4871&&survey.some(row=>matches(f,row))
}

function vertices({pts}){
  return Array.from({length:pts.length/2},(_,i)=>[pts[2*i],pts[2*i+1]])
}

// Follow the outside of the joined blocks, including both curved fronts.
// The two low pavilions sit in notches on the north elevation.
export function footprints(data){
  const rows=data.buildings.filter(claimsJoy)
  const plots=survey.map(bounds=>rows.find(f=>matches(f,bounds)))
  const [south,north,link,west,corner,well,...annexes]=plots.map(vertices)
  const ring=[
    ...west.slice(0,3),...south.slice(6,50),link[1],
    [1408.5,4781.125],[1408.5,4771.125],link[2],
    north[7],[1406.75,4734],...north.slice(8,22),north[24],[1340,4659.875],north[25],north[28],north[29],
    corner[2],corner[3],corner[0],north[31],north[0],north[1],
    [1241,4770.125],[1241,4782.125],south[51],south[52],west[8]
  ]
  return {ring,annexes,well}
}

export function segment(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  return {x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,span:hypot(dx,dz),angle:atan2(dz,dx)}
}

export function openings(walls){
  const doors=[]
  for(const wall of walls){
    const {x,z,span}=wall
    const gate=x===1408.5&&span===10?2:x===1241&&span===12?4:0
    if(gate){
      wall.door=gate
      doors.push(wall)
    }
    if(x>1398&&x<1401&&z>4664&&z<4668)wall.door=3
    if(x>1348&&x<1365&&z>4829&&z<4839&&span>8)wall.door=1
  }
  const main=segment([1348.875,4839.25],[1364.25,4829.75])
  const corner=segment([1401.75,4668.75],[1397.625,4664.625])
  return [{...main,door:1},...doors,{...corner,door:3}].map(door=>{
    const depth=[0,7.74,3.28,4.65,8.15][door.door]
    const [x,z]=at(door,0,depth)
    return {...door,depth,end:[x,z]}
  })
}
