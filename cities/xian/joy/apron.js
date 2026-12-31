import {block} from '../mall/shape.js'
import {inside,street} from './decks.js'

const {min,max,cos,sin}=Math

export const paving=[
  [1235.74,4649.87,1415.1,4679],
  [1235.74,4679,1242.24,4856.2],
  [1406.26,4679,1416.64,4820],
  [1235.74,4856.2,1310.2,4871.74],
  [1310.2,4820,1416.64,4872.6],
  [1334.3,4872.6,1416.64,4876.43]
]

export function pavement(data,x,z){
  return min(street-.053,data.land(x,z)+.154)
}

export function plaza(data,x,z,upTo,y){
  if(y>=street||upTo<street-1.3)return y
  if(!paving.some(b=>inside(b,x,z)))return y
  return max(y,pavement(data,x,z))
}

export function islands(data){
  const areas=[],trees=[]
  function bed(x,z,a,b,h,n,kind){
    const y=pavement(data,x,z)
    const shape=[],sides=24
    for(let i=0;i<sides;i++){
      const t=2*Math.PI*i/sides
      shape.push(x+a*cos(t),z+b*sin(t))
    }
    data.obstacle(shape,y-.27,h+.27)
    areas.push({x,z,y,a,b,h,shape})
    if(!kind)return
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5
      const l=x+t*(a>b?a*1.52:.69),r=z+t*(a>b?.69:b*1.52)
      trees.push({x:l,z:r,y:y+h-.083,h:7.62+1.51*sin(l*2.781),kind})
    }
  }
  bed(1390.27,4856.2,9.61,4.86,.59,3,'scholar')
  bed(1386.42,4837.52,8.04,2.86,.52,2,'ginkgo')
  bed(1340.62,4852.6,2.26,6.93,.54,2,'plane')
  bed(1332.1,4869.47,3.27,1.295,.42,0)
  for(const z of [4720.3,4737.1,4806.16])bed(1413.58,z,1.46,2.93,.42,1,'scholar')
  for(const x of [1245,1276.41,1312.15,1349.85,1383.73])bed(x,4653.32,3.75,1.188,.42,1,'plane')
  const posts=[[1350.46,4874.2],[1382.41,4874.2],[1405.9,4874.2],[1414.4,4861.1],[1414,4844.65]]
  for(const [x,z] of posts){
    const y=pavement(data,x,z)
    block(data,x,z,.21,.21,y-.04,y+.96)
  }
  return {areas,trees,posts}
}

export function passers(data){
  const paths=[]
  function lane(from,to,spacing){
    paths.push({from,to,kind:'market',open:8.8,close:22.58,social:true,
      height:(x,z)=>pavement(data,x,z),y:pavement(data,...from),spacing})
  }
  lane([1362.21,4841.78],[1371.39,4850.05],2.071)
  lane([1371.39,4850.05],[1414,4837.12],2.88)
  lane([1350,4875.9],[1368,4851.3],2.75)
  lane([1351,4871.28],[1364.13,4851.62],4.82)
  lane([1410.83,4786.33],[1410.53,4831],3.682)
  lane([1410.28,4701.2],[1410.47,4767.6],3.861)
  return paths
}
