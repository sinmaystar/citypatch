import * as T from 'three'
import {hash,rgb} from '../../../src/models/structures/kit.js'

const {sin,cos,PI,hypot}=Math
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

export function fabric(root,u,x,y,z){
  const n=18,m=24,segments=5
  const positions=new T.BufferAttribute(new Float32Array((m*segments+segments)*n*3),3)
  positions.setUsage(T.DynamicDrawUsage)
  const colours=[],indices=[]
  const weave=[]
  for(let i=0;i<segments;i++){
    for(let j=0;j<=m;j++){
      const a=(i+j/m)/segments
      for(let k=0;k<n;k++){
        const row=(i*(m+1)+j)*n
        const dye=rgb(i%2?0xece4cc:0xd84c22)
        const shade=(j===0||j===m?.78:1)*(.939+.086*hash(k,j))
        colours.push(dye.r*shade,dye.g*shade,dye.b*shade)
        const b=2*PI*k/n
        weave.push(a,cos(b),sin(b))
        if(j===m)continue
        const p=row+k,q=row+(k+1)%n
        indices.push(p,q,p+n,p+n,q,q+n)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',positions)
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.setIndex(indices)
  const sleeve=new T.Mesh(g,material)
  sleeve.position.set(x,y+6.49,z)
  sleeve.castShadow=sleeve.receiveShadow=true
  sleeve.name='Woven wind sleeve'
  const offset=hash(x,z)*4
  let previous
  function flutter(){
    const now=u.sgTime.value
    if(previous===now)return
    previous=now
    const wet=u.sgRain.value
    const gust=.46+.11*sin(now*.71+offset)+.08*sin(now*1.28)+wet*.315
    const dz=.278+.17*sin(now*.94+offset)
    const len=hypot(1,dz),a=-1/len,b=dz/len
    for(let i=0;i<weave.length;i+=3){
      const t=weave[i],c=weave[i+1],s=weave[i+2]
      const phase=now*5.7+offset-t*11
      const height=-(1.-gust)*1.96*t*t+.112*t*sin(phase)
      const radius=(.495-.297*t)*(1.+t*.073*sin(phase*.76+s*3.35))
      const along=.19+(2.65+.54*gust)*t
      const across=radius*s+.091*t*t*cos(phase*.62)
      positions.setXYZ(i/3,along*a-b*across,height+radius*c,along*b+a*across)
    }
    positions.needsUpdate=true
    g.computeVertexNormals()
  }
  flutter()
  g.boundingSphere=new T.Sphere(new T.Vector3(-1.68,-.45,.35),2.53)
  sleeve.onBeforeShadow=sleeve.onBeforeRender=flutter
  root.add(sleeve)
}
