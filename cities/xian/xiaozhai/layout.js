import {tradeCentre} from './trade-plan.js'
import {apron} from './apron.js'
import {footbridge} from './bridge.js'

const {PI,cos,sin}=Math
const octagon=Array.from({length:12},(_,i)=>[cos(PI*i/6),sin(PI*i/6)])

function support(data,bridge){
  const piers=[]
  function column(x,z,r){
    const y=data.land(x,z),h=bridge.y-.465-y
    data.obstacle(octagon.flatMap(([u,v])=>[x+u*r,z+v*r]),y,h)
    piers.push({x,y,z,h,r})
  }
  for(const x of [-132.18,-42.56]){
    for(const z of [4045.55,4060.125,4075.6])column(x,z,.563)
  }
  // The two return lanes curve under the long box beams north and
  // south of the junction. Put the bearings beyond their outer edges.
  for(const x of [-110.2,-64.68])for(const z of [4030.9,4091.7])column(x,z,.649)
  return piers
}

function paths({y}){
  const paths=[]
  function walk(from,to,spacing){
    paths.push({from,to,spacing,y,kind:'market',open:0,close:24,social:true})
  }
  for(const x of [-132.18,-42.56]){
    for(const off of [-1.78,-.415,.613,1.72]){
      walk([x+off,4043.34],[x+off,4079.79],1.917+off*.131)
    }
  }
  for(const z of [4030.83,4091.73]){
    for(const off of [-1.57,0,1.55])walk([-116.4,z+off],[-58.12,z+off],2.64+off*.19)
  }
  for(const off of [-.55,.55])walk([-41+off,4047.45+off],[-25.71+off,4031.2+off],1.96)
  // Street level follows the curved stairs and skirts the actual
  // subway headhouses. Never sample the bridge above as the floor.
  for(const [x,z,a,b,spacing] of [
    [-65,4021,-40,4038,2.46],[-59,4015,-43,4035,2.21],
    [-38,4005,-38.6,4042,1.88],[-49,4037,-26,4035,1.93],
    [-34.5,4031.5,-25,4045.2,2.26],[-37.5,4039.7,24,4038.45,1.52],
    [-43,4042.25,32,4040.55,1.86],[-35,4044.8,-6,4044.14,2.07],
    [-52,4078,-23.7,4083.8,1.96],[-39,4078.55,-29,4096,1.69],
    [-45,4081,-43,4114,2.46],[-49,4109,-27,4085,1.85],
    [-21,4083,11,4081,2.02],[-32,4086,-12,4085,2.17],
    [-36,4098,-7,4091,1.75],[-38,4096,-5,4089,2.51],
    [-154,4042.2,-123,4041,2.11],[-160,4039.85,-124,4038.72,1.96],
    [-120,4033,-118,3997,2.22],[-115.1,4042,-115.8,4012,2.69],
    [-158,4083,-122,4082,2.31],[-143,4080,-115,4096,2.46],
    [-127,4080,-124,4106,1.98],[-120,4123,-120,4096,2.4]
  ])paths.push({from:[x,z],to:[a,b],spacing,pavement:true,kind:'market',open:6,close:23.5,social:true})
  return paths
}

function signal(a){
  const {ux,uz}=a
  return ux>.95?[-54.31,4073.49]:ux<-.95?[-120.78,4046.57]:
    uz>.95?[-109.39,4086]:[-65.45,4037]
}

function reserve(x,z){
  if(z<4017||z>4104||x< -149||x>82)return false
  if(x< -28)return true
  return z>4040&&z<4083
}

export function installXiaozhai(data){
  const bridge=footbridge(data)
  bridge.piers=support(data,bridge)
  bridge.apron=apron(data)
  const trade=tradeCentre(data)
  const tiles=new Map([[data.tile(-88,4060).id,bridge],[data.tile(-16,4112).id,trade]])
  return data.xiaozhai={tiles,bridge,trade,trees:data.avenue.trees,paths:paths(bridge),surface:bridge.surface,reserve,signal}
}
