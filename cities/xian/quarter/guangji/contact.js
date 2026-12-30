import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial} from 'three'
import {face,position} from '../../heritage/layout.js'

const shade=new MeshBasicMaterial({
  transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
})

// The sheltered bays are usually outside direct sunlight. Fit the
// contact marks to the camber, including the two ends of each axle.
export function contacts(root,data,sites){
  const points=[],colours=[],cells=[]
  function mark(s,u,v,rx,rz,gain){
    const start=points.length/3,f=face(s,0)
    const vertex=(a,b,opacity)=>{
      const [x,z]=position(f,u+a,v+b)
      points.push(x,data.surface(x,z,s.y+.187)+.012,z)
      colours.push(.008,.012,.017,opacity)
    }
    vertex(0,0,gain)
    for(let i=0;i<12;i++){
      vertex(rx*Math.cos(i*Math.PI/6),rz*Math.sin(i*Math.PI/6),0)
      cells.push(start,start+(i+1)%12+1,start+i+1)
    }
  }
  for(const s of sites.parked??[]){
    mark(s,0,0,1.137,.497,.362)
    for(const x of [-.526,.559])mark(s,x,0,.371,.188,.629)
  }
  for(const s of sites.carts??[]){
    mark(s,-.193,0,1.611,.885,.446)
    for(const v of [-.452,.452])mark(s,-.537,v,.473,.248,.53)
    mark(s,1.027,0,.469,.282,.57)
  }
  for(const s of sites.shops??[]){
    if(s.id!=='guangji'||!s.counter||s.kitchen)continue
    const {u,d,half}=s.counter
    mark(s,u,d-.421,half+.761,.94,.718)
  }
  const stand=sites.guangji?.[0].roast
  if(stand)mark(stand,0,0,stand.w+1.24,stand.d+1.32,.792)
  if(!points.length)return
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colours,4))
  g.setIndex(cells)
  const node=new Mesh(g,shade)
  node.name='North Guangji Street kerbside shadows'
  root.add(node)
}
