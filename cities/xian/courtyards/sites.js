import {seed} from '../blocks/layout.js'

// Half-width along the facade, half-depth and roof height in metres.
const dimensions={
  garden:[2.28,.79,.47],
  rack:[2.12,1.04,2.51],
  car:[2.21,.91,1.47],
  booth:[1.12,.97,2.84]
}

export function placement(data,edge,cm,kind,lift=0){
  const {c,s}=edge
  const d=kind==='garden'?5.01:3.86
  const x=edge.x+c*cm*.01-s*d,z=edge.z+s*cm*.01+c*d
  const [a,b,h]=dimensions[kind]
  const y=data.land(x,z)+lift*.01
  return {kind,x,z,y,c,s,a,b,h,q:seed(x,z)}
}

export function outline({x,z,c,s,a,b}){
  const u=a*c,v=a*s,i=-s*b,j=c*b
  return [x-u-i,z-v-j,x+u-i,z+v-j,x+u+i,z+v+j,x-u+i,z-v+j]
}

export function installSite(data,site,pts){
  const {kind,x,z,y,h,q}=site
  if(kind==='rack'){
    data.obstacle(pts,y,1.13)
    data.obstacle(pts,y,h,2.29)
  }else data.obstacle(pts,y,h)
  if(kind==='garden'){
    const tree=q<.33?'scholar':q<.78?'ginkgo':'plane'
    data.districts.trees.push({x,z,y:y+.35,h:6.65+q*2.62,kind:tree})
  }
}
