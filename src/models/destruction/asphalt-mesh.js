import {Color,Group,InstancedMesh,MeshLambertMaterial,DoubleSide,Object3D} from 'three'
import {asphaltPlate,cutDepth,gradeClearance,rimScale,spacing} from '../../engine/destruction/asphalt.js'
import {riseAt} from '../../engine/destruction/solids.js'
import {CityKit,hash} from '../structures/kit.js'
import {grain} from '../materials/stone.js'

const {ceil,cos,floor,hypot,max,min,sin,PI}=Math
const craterFloor=grain(new MeshLambertMaterial({side:DoubleSide,vertexColors:true}),'rock',.41)
const debrisMaterial=grain(new MeshLambertMaterial({side:DoubleSide,vertexColors:true}),'rock',.76)
const cracksMaterial=new MeshLambertMaterial({
  side:DoubleSide,vertexColors:true,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-.5
})

const asphaltColour=new Color(0x36363a),binder=new Color(0x97826a),soilColour=new Color(0x503e31)
const pebble=[0x756852,0x8b7b64,0x68605a,0x524b45,0x564f45]
const tarmac=[0x47494a,0x484544,0x5a5b5c,0x555454,0x393838]
const fracture=[0x887b68,0x746a5e,0x5d574f,0x655c51]
const scratch=[0x2e2a27,0x242323,0x312c28,0x424041]

function roadbed(root,cell){
  if(!cell.base)return
  const {left,right,top,bottom,width,base:{depths,floors}}=cell
  // Distant cuts in one cell can enclose a strip of unsampled road.
  // Only vertices used by the two terrain triangles belong in the bounds.
  const vertices=new Uint16Array(depths.length),kit=new CityKit(),color=new Color()
  function point(x,y,z,depth){
    const index=kit.p.length/3,r=hash(x,z,881)
    kit.p.push(x,y,z)
    color.copy(asphaltColour).lerp(binder,min(1,max(0,(depth-.088+.052*r)*5.7)))
      .lerp(soilColour,min(.98,depth*.96)).multiplyScalar(.67+.57*r)
    kit.c.push(color.r,color.g,color.b)
    return index
  }
  function vertex(n){
    if(vertices[n])return vertices[n]-1
    const x=cell.x+(left+n%width)*spacing,z=cell.z+(top+floor(n/width))*spacing
    const index=point(x,floors[n]-depths[n],z,depths[n])
    vertices[n]=index+1
    return index
  }
  // Kerbs, markings and the terrain underneath them have different heights.
  // Seal the cut down to the subgrade along the mask's exact contour.
  function rim(a,b){
    const t=(cutDepth-depths[a])/(depths[b]-depths[a])
    const x=left+a%width+(b%width-a%width)*t
    const z=top+floor(a/width)+(floor(b/width)-floor(a/width))*t
    return [cell.x+x*spacing,floors[a]+(floors[b]-floors[a])*t-cutDepth,cell.z+z*spacing]
  }
  function edge(a,b,c){
    const u=rim(a,b),v=rim(a,c)
    const i=point(...u,cutDepth),j=point(...v,cutDepth)
    if(depths[a]>cutDepth)kit.ix.push(vertex(a),i,j)
    else kit.ix.push(i,vertex(b),vertex(c),i,vertex(c),j)
    kit.face(0x3e342d,u,v,[v[0],v[1]-gradeClearance,v[2]],[u[0],u[1]-gradeClearance,u[2]])
  }
  function triangle(a,b,c){
    const x=depths[a]>cutDepth,y=depths[b]>cutDepth,z=depths[c]>cutDepth
    if(x===y&&x===z){
      if(x)kit.ix.push(vertex(a),vertex(b),vertex(c))
    }else if(y===z)edge(a,b,c)
    else if(x===z)edge(b,c,a)
    else edge(c,a,b)
  }
  for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
    const n=(j-top)*width+i-left
    triangle(n,n+width,n+1)
    triangle(n+1,n+width,n+width+1)
  }
  return kit.put(root,'Crater · broken roadbed',false,craterFloor)
}

function stone(kit,plate,r,cap,side,broken=false){
  const {x,y,z,top,pts}=plate
  const point=(i,h)=>[pts[i],h+riseAt(plate,pts[i],pts[i+1]),pts[i+1]]
  const lip=i=>top-min((top-y)*.66,.045+.056*r(47+i))
  const split=i=>point(i,y+(lip(i)-y)*(.26+.57*r(117+i)))
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const a=point(j,top),b=point(i,top),u=point(j,lip(j)),v=point(i,lip(i))
    kit.face(cap,[x,top,z],b,a,null,.84+.18*r(65+i))
    kit.face(cap,a,b,v,u,.4+.28*r(73+i))
    if(broken){
      const left=split(j),right=split(i)
      kit.face(side,u,v,right,null,.77+.34*r(84+i))
      kit.face(side,u,right,left,null,.62+.28*r(96+i))
      kit.face(side,left,right,point(i,y),point(j,y),.36+.16*r(105+i))
    }else kit.face(side,u,v,point(i,y),point(j,y),.78+.21*r(84+i))
  }
}

let chipGeometry
function grit(root,count){
  if(!chipGeometry){
    const kit=new CityKit()
    const r=k=>hash(2,1,k)
    stone(kit,asphaltPlate(0,0,1,1,1,0,r,()=>0),r,0xffffff,0xb99883)
    chipGeometry=kit.put(new Group(),'Asphalt chip').geometry
  }
  const mesh=new InstancedMesh(chipGeometry,debrisMaterial,count)
  mesh.name='Loose asphalt chips'
  mesh.receiveShadow=true
  root.add(mesh)
  const pose=new Object3D(),color=new Color()
  let index=0
  return (x,y,z,width,length,height,yaw,tint)=>{
    pose.position.set(x,y,z)
    pose.rotation.y=-yaw
    pose.scale.set(width,height,length)
    pose.updateMatrix()
    mesh.setMatrixAt(index,pose.matrix)
    mesh.setColorAt(index++,color.setHex(tint))
  }
}

function noise({x,z,seed},i){
  return k=>hash(x,z,seed+Math.imul(i+1,6271)+k*167)
}

export function settleAsphalt(scar,height){
  const {x,z,radius,angle,blocks,depth}=scar
  const c=cos(angle),s=sin(angle),plates=[]
  // Shallow cuts shed small flakes. Reserve raised slabs that can catch
  // an axle or the underside of a car for deep or overlapping craters.
  const size=min(1,.25+depth*.67)
  const lift=.15*depth**1.72
  const scatterStart=.76+.54*max(0,1-depth)
  for(let i=0;i<blocks;i++){
    const r=noise(scar,i)
    const bearing=2*PI*(i+r(1)*.86)/blocks
    const scatter=radius*rimScale(angle,bearing)*(scatterStart+.34*r(2))
    const dx=cos(bearing)*scatter,dz=sin(bearing)*scatter/1.23
    const a=x+dx*c-dz*s,b=z+dx*s+dz*c
    const width=min(1.66,.24+radius*(.044+.237*r(3)**1.42))*size
    const length=width*(.46+.51*r(4)),yaw=r(5)*2*PI
    const h=min(.61,.056+width*(.11+.27*r(6)),lift*(.57+.56*r(6)))
    plates.push(asphaltPlate(a,b,width,length,h,yaw,r,height))
  }
  return plates
}

function seam(kit,x,z,u,v,w,height,tint,onRoad){
  const dx=u-x,dz=v-z,n=hypot(dx,dz)
  if(n<.002)return
  const nx=dz*w/n,nz=-dx*w/n
  const point=(a,b)=>[a,height(a,b)+.018,b]
  const steps=min(9,ceil(n/.36))
  let a=point(x-nx,z-nz),b=point(x+nx,z+nz),paved=onRoad(x,z)
  for(let i=1;i<=steps;i++){
    const t=i/steps,p=x+dx*t,q=z+dz*t,scale=1-t*.38
    const road=onRoad(p,q)
    const c=point(p-nx*scale,q-nz*scale),d=point(p+nx*scale,q+nz*scale)
    if(paved&&road)kit.face(tint,a,c,d,b)
    a=c;b=d;paved=road
  }
}

const colour=(palette,value)=>palette[floor(value*palette.length)]

export function craterMesh(root,cell,bed){
  if(bed)root.add(bed)
  else bed=roadbed(root,cell)
  if(!cell.scars.length)return bed
  const kit=new CityKit()
  for(const scar of cell.scars)for(let i=0;i<scar.plates.length;i++){
    const r=noise(scar,i),plate=scar.plates[i]
    stone(kit,plate,r,colour(tarmac,r(21)),colour(fracture,r(22)),plate.w>.54&&plate.top-plate.y>.28)
  }
  kit.put(root,'Fractured asphalt · rubble and grit',false,debrisMaterial)
  return bed
}

export function roadDetail(root,cell,height,depression,onRoad){
  const place=grit(root,cell.scars.reduce((n,s)=>n+s.chips,0))
  const cracks=new CityKit()
  for(const scar of cell.scars){
    const {x,z,radius,depth,angle,plates,chips}=scar
    const c=cos(angle),s=sin(angle)
    const spread=radius*(1.1+min(.21,depth*.06))
    for(let i=0;i<chips;i++){
      const r=noise(scar,i+plates.length)
      const bearing=2*PI*r(1),scatter=Math.sqrt(r(2))*spread*1.22
      const dx=cos(bearing)*scatter,dz=sin(bearing)*scatter/1.23
      const a=x+dx*c-dz*s,b=z+dx*s+dz*c
      const width=.046+.25*r(3)**1.78
      const length=width*(.46+.51*r(4)),yaw=r(5)*2*PI
      place(a,height(a,b),b,width,length,.013+width*.28,yaw,colour(r(20)<.55?pebble:tarmac,r(21)))
    }
    const count=min(19,ceil(radius*2.7+2))
    for(let i=0;i<count;i++){
      const r=noise(scar,i+512),bearing=(i+r(0)*.81)*2*PI/count
      const dx=cos(bearing)*c-sin(bearing)*s/1.23,dz=cos(bearing)*s+sin(bearing)*c/1.23
      const rootRadius=radius*rimScale(angle,bearing)*(.83+.075*r(2))
      let a=x+dx*rootRadius,b=z+dz*rootRadius
      const tint=colour(scratch,r(3))
      const step=spread*(.33+.45*r(1))/5
      for(let j=1;j<=5;j++){
        const d=rootRadius+step*j,bend=(r(j+5)-.5)*step*1.28
        const u=x+dx*d+dz*bend,v=z+dz*d-dx*bend
        if(depression((a+u)*.5,(b+v)*.5)<.26)
          seam(cracks,a,b,u,v,min(.082,.017+radius*.015)*(1-.135*j),height,tint,onRoad)
        if(j===2&&radius>1&&r(11)>.42)
          seam(cracks,a,b,(a+u)*.5+step*dz,(b+v)*.5-step*dx,.013,height,tint,onRoad)
        a=u;b=v
      }
    }
  }
  cracks.put(root,'Asphalt · surface cracks',false,cracksMaterial)
}
