import {BatchedMesh,DoubleSide,Float32BufferAttribute,Group,MeshLambertMaterial} from 'three'
import {floorTriangles,localRoof,wallPosition} from '../../engine/destruction/structure-layout.js'
import {riseAt} from '../../engine/destruction/solids.js'
import {crackedFloor,wreckage} from './structure-wreckage.js'
import {exposedRooms} from './structure-interior.js'
import {scorch} from './scorch.js'
import {CityKit,hash} from '../structures/kit.js'
import {grain} from '../materials/stone.js'
import {splitFacing,splitSlab,tornDeck,tornEdges} from './structure-fractures.js'
import {blockFacade,shopFront} from '../survey/blocks.js'

const {cos,max,min,sin}=Math
const tau=2*Math.PI
const cement=[0x918b7e,0xaba18f,0xb1a99c,0x78766e,0xbeb6a8]
const steel=0x5a4c40

// Slab rims meet the outer face of a wall. Keep the cladding visible until it breaks.
const aggregate=grain(new MeshLambertMaterial({side:DoubleSide,vertexColors:true,
  polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2}),'rock',.31)

export function releaseStructureArt(root){
  root.traverse(node=>node.isBatchedMesh?node.dispose():node.geometry?.dispose())
  root.clear()
}

function genericPaint(root,plan,panels,roofs,detail){
  const kit=new CityKit(),bay=[]
  const {color,roofColor,seed,windows}=plan.style
  for(const {edge,left,right,y,top} of panels){
    const a=left*edge.bays/edge.width,b=right*edge.bays/edge.width
    const low=(y-plan.floor0)/plan.floorHeight,high=(top-plan.floor0)/plan.floorHeight
    kit.face(color,wallPosition(edge,left,y),wallPosition(edge,right,y),
      wallPosition(edge,right,top),wallPosition(edge,left,top))
    const kind=edge.width<1.46?0:windows
    bay.push(a,low,seed,kind,b,low,seed,kind,b,high,seed,kind,a,high,seed,kind)
    if(detail&&top===plan.top&&right-left>1.95){
      const [x,,z]=wallPosition(edge,(left+right)*.5,0)
      kit.box(0x979b95,x,top-.04,z,right-left,.18,.40,edge.yaw)
      for(let j=0;j<24;j++)bay.push(0,0,0,0)
    }
  }
  for(const {pts,top} of roofs){
    for(const a of floorTriangles(pts)){
      kit.face(roofColor,[a[0],top,a[1]],[a[4],top,a[5]],[a[2],top,a[3]])
      bay.push(0,0,0,0,0,0,0,0,0,0,0,0)
    }
  }
  const mesh=kit.put(root,'Survey facade and roof over surviving walls',true,blockFacade)
  if(mesh)mesh.geometry.setAttribute('bay',new Float32BufferAttribute(bay,4))
}


function panelCore(kit,plan,piece,detail){
  const {edge,left,right,y,top,jagged,variant}=piece
  const thickness=plan.thickness
  const a=wallPosition(edge,left,y),b=wallPosition(edge,right,y)
  const c=wallPosition(edge,right,top),d=wallPosition(edge,left,top)
  const A=wallPosition(edge,left,y,-thickness),B=wallPosition(edge,right,y,-thickness)
  const C=wallPosition(edge,right,top,-thickness),D=wallPosition(edge,left,top,-thickness)
  const color=plan.style.material==='glass'?0x616e72:0x89847c
  kit.face(color,B,A,D,C,.84)
  kit.face(color,a,A,B,b,.68)
  kit.face(color,a,d,D,A,.92)
  kit.face(color,b,B,C,c,1.05)
  kit.face(color,d,c,C,D,.96)
  if(plan.style.shopLevel&&y<plan.base+3.245&&top>plan.base){
    shopFront(plan.style,edge,left,right,(tint,mid,width,bottom,ceiling,depth)=>{
      const l=left?max(left,mid-width*.5):mid-width*.5
      const r=right===edge.width?mid+width*.5:min(right,mid+width*.5)
      const low=max(y,plan.base+bottom),high=min(top,plan.base+ceiling)
      if(r-l<.002||high-low<.002)return
      const [x,,z]=wallPosition(edge,(l+r)*.5,0)
      kit.box(tint,x,(low+high)*.5,z,r-l,high-low,depth,edge.yaw)
    })
  }
  if(!detail||!jagged)return
  const count=max(1,Math.floor((right-left)*4))
  for(let i=0;i<count;i++){
    const u=left+(right-left)*(i+.5)/count,s=hash(u,top,17)
    const point=wallPosition(edge,u,top-.06,-thickness*.53)
    const peak=wallPosition(edge,u+(s-.5)*.24,top+.10+s*.22,-thickness*(.25+s*.37))
    kit.rod(steel,point,peak,.009+s*.008,.008)
    const u0=max(left,u-.25),u1=min(right,u+.27)
    kit.face(cement[(variant*5|0)],wallPosition(edge,u0,top,-.026),wallPosition(edge,u1,top,-.03),
      wallPosition(edge,u,top+s*.105,-thickness*.52),undefined,.79+s*.27)
  }
}

function column(kit,{x,y,z,w,d,top,yaw,broken},detail){
  const core=w>1
  kit.box(broken?0x82796e:core?0xaba391:0xd5cfc1,x,(y+top)*.5,z,w,top-y,d,yaw)
  if(!detail)return
  if(broken){
    const c=cos(yaw),s=sin(yaw)
    for(const u of [-.31,.31])for(const v of [-.29,.29]){
      const X=x+c*w*u-s*d*v,Z=z+s*w*u+c*d*v
      const h=.09+.16*hash(X,Z,14)
      kit.rod(steel,[X,top-.08,Z],[X+u*h,top+h,Z+v*h],.016,.013,4)
    }
    return
  }
  kit.box(0x77786d,x,y+.61,z,w+.036,1.22,d+.036,yaw)
  kit.box(0xbbb19b,x,top-.097,z,w+.098,.194,d+.07,yaw)
  if(core){
    const c=cos(yaw),s=sin(yaw)
    for(const u of [-1.09,1.09]){
      const X=x+c*u-s*(d*.5+.015),Z=z+s*u+c*(d*.5+.015)
      kit.box(0x454945,X,y+1.54,Z,1.77,2.55,.056,yaw)
      for(const a of [-.387,.387])
        kit.box(0x838781,X+c*a-s*.03,y+1.5,Z+s*a+c*.03,.746,2.42,.031,yaw)
    }
  }
}

function floorSurface(kit,piece,plan,painted){
  const {pts,top,y,roof}=piece
  const color=roof?plan.style.roofColor:piece.foundation?0x6c6962:0x68655f
  const level=(x,z)=>top+riseAt(piece,x,z)
  const bottom=(x,z)=>level(x,z)-(top-y)
  for(const a of floorTriangles(pts)){
    if(!painted)kit.face(color,[a[0],level(a[0],a[1]),a[1]],[a[4],level(a[4],a[5]),a[5]],
      [a[2],level(a[2],a[3]),a[3]])
    kit.face(color,[a[0],bottom(a[0],a[1]),a[1]],[a[2],bottom(a[2],a[3]),a[3]],
      [a[4],bottom(a[4],a[5]),a[5]],undefined,.58)
  }
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const x=pts[j],z=pts[j+1],a=pts[i],b=pts[i+1]
    kit.face(color,[x,bottom(x,z),z],[a,bottom(a,b),b],[a,level(a,b),b],[x,level(x,z),z],.65+hash(x,z,19)*.33)
  }
}

export function drawStructure(root,plan,pieces,{openings=[],deckHoles=[],detail=true,fine=detail,falling=false,anchor}={}){
  const walls=pieces.filter(p=>p.kind==='wall')
  const roofs=pieces.filter(p=>p.kind==='slab'&&p.roof)
  const caps=plan.slopes&&!plan.style.paint?[]:roofs
  const paint=plan.style.paint??genericPaint
  if(walls.length||caps.length)paint(root,plan,walls,caps,detail)
  const core=new CityKit()
  const base=anchor?new CityKit():core
  for(const part of pieces){
    if(part.kind==='pier')column(core,part,detail)
    else if(part.kind==='wall'){
      if(detail||part.jagged)panelCore(core,plan,part,fine)
      if(falling&&fine&&!part.jagged)splitFacing(core,plan,part)
    }else if(part.kind==='rubble'){
      if(detail||part.w>.84)wreckage(core,part,plan,detail,fine)
    }else if(detail||part.roof){
      const kit=part.foundation?base:core
      floorSurface(kit,part,plan,part.roof&&caps.length>0)
      if(detail&&part.edges)tornDeck(kit,plan,part,fine)
      if(falling&&fine)splitSlab(kit,plan,part)
      if(fine&&part.foundation&&part.pts===plan.pts)crackedFloor(kit,part,pieces)
    }
  }
  if(detail&&(openings.length||deckHoles.length)){
    if(fine)exposedRooms(core,plan,walls,pieces.filter(p=>p.kind==='slab'),openings,deckHoles,base)
    tornEdges(core,plan,openings,walls,fine)
  }
  core.put(root,'Exposed structure, broken concrete and steel',detail,aggregate)
  if(anchor)base.put(anchor,'Street foundation',false,aggregate)
}

export function drawSections(root,plan,sections,detail,fine){
  const materials=new Map(),part=new Group(),pieces=[]
  for(const section of sections){
    drawStructure(part,plan,section.pieces,{detail,fine,falling:true})
    for(const mesh of part.children){
      const {material,geometry}=mesh
      let group=materials.get(material)
      if(!group){
        group={parts:[],vertices:0,indices:0,cast:mesh.castShadow}
        materials.set(material,group)
      }
      group.vertices+=geometry.attributes.position.count
      group.indices+=geometry.index.count
      group.parts.push({section,geometry})
    }
    part.clear()
  }
  for(const [material,{parts,vertices,indices,cast}] of materials){
    const batch=new BatchedMesh(parts.length,vertices,indices,material)
    batch.name='Falling building section'
    batch.castShadow=cast;batch.receiveShadow=true
    batch.frustumCulled=false
    batch.sortObjects=false
    for(const {geometry,section} of parts){
      const instance=batch.addInstance(batch.addGeometry(geometry))
      geometry.dispose()
      pieces.push({batch,instance,section})
    }
    root.add(batch)
  }
  return pieces
}

function onTrim(plan,mark){
  const {edge,u,y}=mark
  if(!plan.style.shopLevel||!edge||edge.pier||mark.side<0||y>plan.base+3.245)return mark
  let trim
  shopFront(plan.style,edge,u,u,(_,mid,width,bottom,ceiling,depth)=>{
    if(Math.abs(u-mid)<=width*.5&&y>=plan.base+bottom&&y<=plan.base+ceiling){
      trim={left:mid-width*.5,right:mid+width*.5,y:plan.base+bottom,top:plan.base+ceiling,front:depth*.5}
    }
  })
  return trim?{...mark,trim}:mark
}

function markPoint(plan,mark,a,b,offset){
  if(mark.edge){
    const {edge,trim}=mark
    if(trim)return wallPosition(edge,min(trim.right,max(trim.left,mark.u+a)),
      min(trim.top,max(trim.y,mark.y+b)),trim.front+offset)
    const u=min(edge.width-.002,max(.002,mark.u+a))
    const ceiling=edge.pier?.top??(edge.gable?localRoof(plan,edge.x+edge.dx*u,edge.z+edge.dz*u):plan.top)
    return wallPosition(edge,u,min(ceiling-.002,max(edge.foot+.002,mark.y+b)),
      mark.side<0?-plan.thickness-.032-offset:offset+(plan.style.surfaceOffset??0))
  }
  const x=mark.x+a,z=mark.z+b
  const y=mark.roof&&plan.slopes?mark.y+localRoof(plan,x,z)-localRoof(plan,mark.x,mark.z):mark.y
  return [x,y+offset*mark.side,z]
}

function ring(kit,plan,mark,radius,kind,offset,colors){
  const n=10
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n
    const q=(angle,j)=>{
      const s=hash(mark.x+j,mark.y,kind)
      return markPoint(plan,mark,cos(angle)*radius*(.66+.49*s),sin(angle)*radius*(.54+.43*s),offset)
    }
    kit.face(colors[i%colors.length],markPoint(plan,mark,0,0,offset),q(a,i),q(b,(i+1)%n))
  }
}

function cracks(kit,plan,mark,size){
  for(let i=0;i<5;i++){
    const s=hash(mark.x+i,mark.y,95),rad=i*tau/5+s
    let a=size*.16*cos(rad),b=size*.16*sin(rad)
    for(let j=0;j<3;j++){
      const r=rad+(hash(mark.z+j,i,74)-.5)*1.12
      const c=a+size*cos(r)*(.27+.24*s),d=b+size*sin(r)*(.27+.18*s)
      const w=max(.0026,size*(.044-.01*j)),shift=.028
      kit.face(j===0?0x423c35:0x5b5143,markPoint(plan,mark,a-w,b+w,shift),markPoint(plan,mark,c,d,shift),
        markPoint(plan,mark,a+w,b-w,shift))
      a=c;b=d
    }
  }
}

export function drawDamageMarks({marks:root,imprints},record,isOpen){
  const {plan,marks}=record
  const face=new CityKit(),base=new CityKit()
  const burns=[],fixed=[]
  for(const mark of marks){
    if(isOpen(mark))continue
    const {size,kind}=mark
    if(kind==='scorch'){
      if(mark.foundation)fixed.push(mark)
      else burns.push(mark)
      continue
    }
    const m=onTrim(plan,mark)
    const kit=m.foundation?base:face
    const shade=kind==='glass'?[0xa9c1c4,0x819b9e,0xc2c7bd]:[0xaaa192,0x797267,0xb3a899]
    ring(kit,plan,m,size,89,.017,shade)
    ring(kit,plan,m,size*.52,101,.024,[0x322e27,0x423a31])
    if(kind==='glass'||size>.14)cracks(kit,plan,m,size)
  }
  scorch(root,record,burns,markPoint)
  scorch(imprints,record,fixed,markPoint)
  face.put(root,'Bullet strikes, radial cracks and scorch',false)
  base.put(imprints,'Foundation impacts',false)
}
