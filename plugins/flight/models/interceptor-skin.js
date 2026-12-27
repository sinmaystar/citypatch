import * as T from 'three'
import { joint, sides, pi } from '../../../src/models/actors/actors-model.js'
import {coating} from './falcon-coating.js'
import {laminate,smoothGlass} from './falcon-glass.js'
import { markings } from './interceptor-markings.js'

// Stations along z. The upper profile drops to the cockpit sill, then
// rises again into a narrow spine behind the rear canopy hinge.
const hull=[
  [-5.66,1.50,.011,.012,.012],
  [-5.43,1.52,.093,.093,.094],
  [-5.1,1.54,.208,.21,.197],
  [-4.65,1.56,.329,.332,.308],
  [-4.24,1.58,.422,.394,.38],
  [-3.93,1.59,.47,.406,.45],
  [-3.61,1.60,.494,.409,.49],
  [-3.22,1.62,.517,.405,.526],
  [-2.57,1.65,.555,.38,.563],
  [-2.09,1.68,.587,.371,.606],
  [-1.59,1.72,.649,.391,.649],
  [-1.36,1.73,.707,.602,.668],
  [-1.10,1.73,.753,.701,.675],
  [-.48,1.72,.812,.712,.696],
  [.23,1.705,.847,.682,.723],
  [.98,1.701,.848,.646,.741],
  [1.72,1.703,.788,.632,.728],
  [2.59,1.708,.739,.643,.709],
  [3.54,1.709,.703,.65,.68],
  [4.23,1.701,.633,.61,.616],
  [4.72,1.695,.562,.556,.562],
  [4.81,1.697,.548,.538,.55],
]
const camber=[[0,0],[.012,.51],[.052,.801],[.139,.96],[.265,1],[.46,.882],[.66,.68],[.88,.52],[1,.48]]
// [span, centre, leading edge, max thickness above centre, trailing edge]
const wing=[
  [.495,1.656,-1.591,.32,3.74],
  [.88,1.624,-1.267,.25,3.74],
  [1.34,1.602,-.627,.18,3.72],
  [2.29,1.599,.727,.108,3.68],
  [2.91,1.594,1.48,.081,3.65],
  [3.91,1.575,2.49,.056,3.59],
  [4.02,1.572,2.63,.052,3.56],
  [4.07,1.571,2.76,.035,3.53]
]
const fin=[
  [1.985,1.78,5.32,.136],
  [2.25,1.88,5.30,.111],
  [2.412,2.40,5.28,.089],
  [2.518,2.57,5.265,.084],
  [3.22,3.28,5.12,.066],
  [3.912,3.99,4.91,.046],
  [4.004,4.11,4.86,.039],
  [4.047,4.25,4.81,.027],
  [4.05,4.37,4.69,0],
]

const cached=new Map(),materials=[]
const clamp=T.MathUtils.clamp
function surface(name,parent,material,recipe) {
  if(!cached.has(name)){
    const p=[],uv=[],ao=[],indices=[]
    function sheet(rows,cols,sample,reverse=false){
      const start=p.length/3
      for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
        const [x,y,z,u,v,q=1]=sample(i,j)
        p.push(x,y,z);uv.push(u/2048,v/2048);ao.push(q,q,q)
        if(i&&j){
          const a=start+(i-1)*cols+j-1,b=a+cols,c=b+1,d=a+1
          if(reverse)indices.push(a,d,b,d,c,b)
          else indices.push(a,b,d,d,b,c)
        }
      }
    }
    recipe(sheet)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(ao,3))
    geo.setIndex(indices)
    geo.computeVertexNormals();geo.computeBoundingSphere()
    cached.set(name,geo)
  }
  const mesh=new T.Mesh(cached.get(name),material)
  mesh.name='Manta / '+name
  mesh.castShadow=!material.transparent;mesh.receiveShadow=!material.transparent
  parent.add(mesh)
  return mesh
}
export function shell(parent,foe,coarse=false) {
  const m=materials[foe]??=new T.MeshStandardMaterial({
    vertexColors:true, metalness:.295, roughness:.415, map:markings(foe),
    side:T.DoubleSide
  })
  m.onBeforeCompile=coating
  const profile=coarse?hull.filter((_,i)=>[0,3,6,8,10,12,15,18,21].includes(i)):hull
  const span=coarse?wing.filter((_,i)=>[0,2,4,7].includes(i)):wing
  const trail=coarse?[[0,0],[.38,1],[1,.5]]:camber
  const tail=coarse?fin.filter((_,i)=>[0,3,5,8].includes(i)):fin
  const density=coarse?12:40
  const hinge=3.048
  const flaps=[]
  surface('main'+coarse,parent,m,sheet=>{
    sheet(profile.length,density+1,(i,j)=>{
      const [z,cy,rx,rt,rb]=profile[i]
      const a=(2*j/density-1)*pi,s=Math.sin(a),c=Math.cos(a)
      const back=z>-1.5&&z<3.7
      const side=back?1+.087*s*s*Math.max(0,1-z*.27):1
      const shade=back?1-.48*(1-clamp(Math.abs(c)*1.9,0,1)):1
      const y=!coarse&&c>0&&Math.abs(s*rx)<.36&&z>-3.5&&z< -1.87?
          Math.abs(s*rx)<.298?1.677:1.874:cy+c*(c>0?rt:rb)
      return [s*rx*side,y,z,702+119*z,1615+99*a,shade*(c<0?.86:1)]
    })
    for (const side of sides){
      for (const face of sides) sheet(span.length,trail.length,(i,j)=>{
        const [x,y,start,r]=span[i],[f,k]=trail[j],z=start+f*(hinge-start-.008)
        const q=.66+.34*clamp((x-.64)*2,0,1)
        return [side*x,y+face*r*k*(face<0?.66:1),z,1024+side*x*222,370+z*222,q*(face<0?.81:1)]
      },side===face)
      // Close outboard edge without bending the highlight across it.
      const [tip,y,start,r]=span.at(-1)
      sheet(2,trail.length,(i,j)=>{
        const [f,k]=trail[j],z=start+f*(hinge-start-.008)
        return [tip*side,y+(i?1:-.66)*r*k,z,1024+side*tip*222,370+z*222,.65]
      },side<0)
      const crown=coarse?[[0,0],[.4,1],[1,0]]:[[0,0],[.026,.47],[.068,.8],[.19,.965],[.5,1],[.775,.89],[.951,.38],[1,0]]
      sheet(tail.length,crown.length,(i,j)=>{
        const [y,start,end,w]=tail[i],[k,f]=crown[j],z=start+(end-start)*k
        return [side*w*f,y,z,1350+(z-1.64)*153,(side>0?1654:2001)-(y-1.85)*135,.63+.37*clamp((y-2.21)*2.65,0,1)]
      },side<0)
      if(coarse){
        sheet(span.length,2,(i,j)=>{
          const [x,y,,r,end]=span[i],z=j?end:hinge
          return [side*x,y+r*(j?.085:.48),z,1024+side*x*222,370+z*222]
        },side>0)
      }
    }
  })
  if(!coarse)for(const side of sides){
    const pivot=joint(parent,0,1.6,hinge)
    const sections=[[0,.423],[.027,.482],[.56,.276],[1,.08]]
    surface('elevon'+side,pivot,m,sheet=>{
      for(const face of sides)sheet(span.length,sections.length,(i,j)=>{
        const [x,y,,r,end]=span[i],[k,f]=sections[j],z=k*(end-hinge)
        return [x*side,y-1.6+face*r*f*(face<0?.66:1),z,1024+side*x*222,370+(hinge+z)*222,face<0?.7:1]
      },side===face)
      for (const i of [0,span.length-1])sheet(2,sections.length,(n,j)=>{
        const [x,y,,r,end]=span[i],[k,f]=sections[j],z=k*(end-hinge)
        return [x*side,y-1.6+(n?1:-.66)*r*f,z,1024+side*x*222,370+(hinge+z)*222,.5]
      })
      for(const j of [0,sections.length-1])sheet(span.length,2,(i,n)=>{
        const [x,y,,r,end]=span[i],[k,f]=sections[j],z=k*(end-hinge)
        return [x*side,y-1.6+(n?1:-.66)*r*f,z,1024+side*x*222,370+(hinge+z)*222,.4]
      })
    })
    flaps.push(pivot)
  }
  return flaps
}

// Glass profiles include the fixed windscreen and the moving hood. The
// occlusion tint on the sill hides the junction with the canopy gasket.
const screen=[
  [-3.99,1.96,.119,.046],[-3.83,1.933,.305,.192],[-3.56,1.923,.397,.434],
  [-3.22,1.913,.452,.696],[-3.136,1.915,.465,.741],
  [-3.012,1.917,.475,.798],[-2.81,1.929,.488,.875],[-2.57,1.955,.495,.913],
  [-2.33,1.975,.498,.893],[-2.083,1.997,.493,.812],[-1.784,2.015,.47,.662],
  [-1.538,2.048,.4,.474],[-1.344,2.064,.32,.305]
]
const hingeY=2.031, hingeZ=-1.5
const denseGlass=smoothGlass(screen)
const farGlass=new T.MeshStandardMaterial({color:0x102b42,metalness:.35,roughness:.19})
function arc(i,a,move,dense=false){
  const [z,y,w,h]=(dense?denseGlass:screen)[i]
  return [w*Math.sin(a),y+Math.cos(a)*h-(move?hingeY:0),z-(move?hingeZ:0)]
}
export function canopy(parent,move,coarse=false) {
  const jointPart=move?joint(parent,0,hingeY,hingeZ):parent
  const n=coarse?8:32,start=move?4:0,end=move||coarse?screen.length:5
  const ids=coarse?[0,3,7,10,12]:Array.from({length:(end-start-1)*3+1},(_,i)=>3*start+i)
  const roof=surface('glass'+move+coarse,jointPart,coarse?farGlass:laminate(true),sheet=>{
    sheet(ids.length,n+1,(i,j)=>{
      const angle=(2*j/n-1)*pi*.5
      return [...arc(ids[i],angle,move,!coarse),0,0]
    })
  })
  roof.renderOrder=2
  if(!coarse) {
    const frame=({bar})=>{
      for(let i=start;i<end-1;i++)for(let side of sides){
        const a=side*pi*.5,p=arc(i,a,move),q=arc(i+1,a,move)
        bar(0x182732,p,q,.043,7)
        bar(0xb59557,[p[0],p[1]+.032,p[2]],[q[0],q[1]+.032,q[2]],.013,5)
      }
      for(let i of move?[4,11]:[0,4]){
        for(let j=0;j<n;j++){
          const a=(2*j/n-1)*pi*.5,b=a+pi/n
          const p=arc(i,a,move),q=arc(i,b,move)
          if(!move&&i===4){p[2]-=.037;q[2]-=.037}
          bar(0x1d2a31,p,q,i===11?.046:.028,6)
          if(move)bar(0xc8ab66,[p[0]*1.076,p[1]+.031*Math.cos(a),p[2]],[q[0]*1.076,q[1]+.031*Math.cos(b),q[2]],.008,5)
        }
      }
    }
    return {jointPart,frame}
  }
}
