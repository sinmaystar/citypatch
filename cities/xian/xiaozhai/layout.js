import {tradeCentre} from './trade-plan.js'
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
      walk([x+off,4043.34],[x+off,4079.79],1.672+off*.153)
    }
  }
  for(const z of [4030.83,4091.73]){
    for(const off of [-1.57,0,1.55])walk([-116.4,z+off],[-58.12,z+off],2.17+off*.23)
  }
  for(const off of [-.55,.55])walk([-41+off,4047.45+off],[-25.71+off,4031.2+off],1.96)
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
  const trade=tradeCentre(data)
  const tiles=new Map([[data.tile(-88,4060).id,bridge],[data.tile(-16,4112).id,trade]])
  return data.xiaozhai={tiles,bridge,trade,trees:data.avenue.trees,paths:paths(bridge),surface:bridge.surface,reserve,signal}
}
