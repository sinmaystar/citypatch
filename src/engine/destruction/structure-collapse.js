import {Matrix4,Vector3} from 'three'
import {random as sequence,spotSeed} from '../sampling.js'
import {floorTriangles,slabPatch,wallPiece} from './structure-layout.js'

const {abs,ceil,hypot,max,min,sin,cos}=Math

// Keep walls intact as they lean. Triangulate each floor plan once
// so a concave courtyard stays open when clipped at vehicle height.
export function tiltStructure(pieces){
  const plans=new Map()
  return pieces.flatMap(piece=>{
    if(piece.foundation)return []
    const {pts}=piece
    if(!pts||pts.length===6)return [piece]
    if(!plans.has(pts))plans.set(pts,floorTriangles(pts))
    return plans.get(pts).map(face=>slabPatch(piece,face))
  })
}

// Always split the longest remaining span. The last end of the roof
// must also fracture before we spend the budget refining one corner.
function breakPlates(pts,limit,random){
  const plates=floorTriangles(pts)
  while(plates.length&&plates.length<24){
    let longest=limit*limit,a=-1,i
    for(let k=0;k<plates.length;k++){
      const plate=plates[k]
      for(let j=0;j<6;j+=2){
        const d=(plate[j]-plate[(j+2)%6])**2+(plate[j+1]-plate[(j+3)%6])**2
        if(d>longest){longest=d;a=j;i=k}
      }
    }
    if(a<0)break
    const p=plates[i]
    const b=(a+2)%6,c=(a+4)%6,t=.39+.22*random()
    const x=p[a]+t*(p[b]-p[a]),z=p[a+1]+t*(p[b+1]-p[a+1])
    plates[i]=[p[a],p[a+1],x,z,p[c],p[c+1]]
    plates.push([x,z,p[b],p[b+1],p[c],p[c+1]])
  }
  return plates
}

function sectionSlabs(slabs,span,random,add){
  const levels=[...new Set(slabs.map(s=>s.level))]
  const stride=ceil(levels.length/12)
  const footprints=new Map()
  for(const slab of slabs){
    const level=levels.indexOf(slab.level)
    if(!slab.roof&&level%stride)continue
    if(!footprints.has(slab.pts))footprints.set(slab.pts,breakPlates(slab.pts,max(5.3,span*.46),random))
    for(const pts of footprints.get(slab.pts)){
      const part=slabPatch(slab,pts)
      add(part,Math.floor(level*5/levels.length),part.x,part.z)
    }
  }
}

// Use the same construction grid on both sides of every hole. Otherwise
// each horizontal row of the jagged reveal would become a flying strip.
function sectionWalls(plan,walls,span,add){
  const {floor0,first,floorHeight,floors,roof}=plan
  const breaks=[-Infinity],stride=ceil(floors/8)
  for(let i=stride;i<floors;i+=stride)breaks.push(first+(i-1)*floorHeight)
  breaks.push(Infinity)
  for(const wall of walls){
    if(wall.kind==='pier'){add(wall,0,wall.x,wall.z);continue}
    const {edge}=wall
    const width=edge.width/min(14,ceil(edge.width/max(4.4,span*.31)))
    for(let k=0;k<breaks.length-1;k++){
      const low=max(wall.y,breaks[k]),high=min(wall.top,breaks[k+1])
      if(high<=low+.001)continue
      const level=breaks[k]===-Infinity?floor0:breaks[k]
      for(let i=Math.floor(wall.left/width);i*width<wall.right;i++){
        const left=max(wall.left,i*width),right=min(wall.right,(i+1)*width)
        if(right<=left+.001)continue
        const piece=wallPiece(plan,edge,left,right,low,high)
        piece.gable=wall.gable
        const u=(i+.5)*width
        add(piece,k,edge.x+u*edge.dx,edge.z+u*edge.dz,(level+min(roof,breaks[k+1]))*.5)
      }
    }
  }
}

export function fallingSections(plan,walls,floors,direction){
  const {f,area,floor0,roof}=plan
  const random=sequence(spotSeed(f.x*8,f.z*8)),span=max(3,Math.sqrt(area)),height=roof-floor0
  const rows=new Map()
  const band=distance=>max(0,min(3,Math.floor(2+distance/span*3.45)))
  function collect(piece,rung,x,z,y=(piece.y+piece.top)*.5){
    const forward=(x-f.x)*direction.x+(z-f.z)*direction.z
    const lateral=(x-f.x)*direction.z-(z-f.z)*direction.x
    const lane=band(forward),side=band(lateral)
    const type=piece.kind==='slab'?piece.roof?2:1:0
    const id=((type*8+rung)*4+lane)*4+side
    let row=rows.get(id)
    if(!row){
      const spread=(random()-.5)*1.32+(side-1.5)*.16
      const axis=new Vector3(direction.z*cos(spread)-direction.x*sin(spread),(random()-.5)*.85,
        -direction.x*cos(spread)-direction.z*sin(spread)).normalize()
      // Carry the loss of support through the storeys. A separate delay
      // for roofs would leave the lid hovering after the top walls fell.
      const wave=max(0,y-floor0)/max(18,height/.91)
      const speed=(.52+random()*1.63)*(1+min(height,110)*.0045)
      const kick=(side-1.5)*.34
      row={pieces:[],x:0,z:0,y:0,axis,weight:0,pitch:.41+random()*.74,
        vx:-axis.z*speed+axis.x*kick,vz:axis.x*speed+axis.z*kick,slab:type!==0,
        delay:.14+wave-lane*.043+random()*.115}
      rows.set(id,row)
    }
    const p=piece.pts
    let weight=(piece.top-piece.y)*piece.w
    if(p)weight=p.length===6?abs((p[2]-p[0])*(p[5]-p[1])-(p[4]-p[0])*(p[3]-p[1]))*.5:area
    row.pieces.push(piece)
    row.x+=piece.x*weight;row.z+=piece.z*weight;row.y+=(piece.y+piece.top)*.5*weight
    row.weight+=weight
  }
  sectionWalls(plan,walls,span,collect)
  sectionSlabs(floors,span,random,collect)
  for(const row of rows.values()){
    row.x/=row.weight;row.z/=row.weight;row.y/=row.weight
    if(row.slab){
      let reach=0
      for(const {pts} of row.pieces)for(let i=0;i<pts.length;i+=2)
        reach=max(reach,hypot(pts[i]-row.x,pts[i+1]-row.z))
      // The next storey constrains a broad slab. A small plate can tumble
      // further before its outer edge would strike the neighbouring floor.
      row.turnLimit=min(1.14,Math.atan2(max(.36,min(plan.floorHeight*.85,3.2)),reach))
    }else{
      let arm=0
      for(const piece of row.pieces){
        arm=max(arm,hypot(piece.x-row.x,piece.z-row.z)+piece.w*.5)
      }
      // A wide section may carry several bays. Limit the speed and
      // travel of its outer tips as its centre of mass falls.
      if(arm>7.5){
        row.pitch=min(row.pitch,5.2/arm)
        row.turnLimit=Math.atan2(min(3.8,plan.floorHeight),arm)
      }
    }
  }
  return [...rows.values()]
}

export function leanLimit(plan,direction){
  const {f,edges,roof,floor0}=plan
  let arm=0
  for(const {x,z} of edges)arm=max(arm,abs((x-f.x)*direction.x+(z-f.z)*direction.z))
  return min(.102,Math.atan2(min(3.25,(roof-floor0)*.18),arm))
}

export function structurePose(x,y,z,direction,angle){
  const axis=new Vector3(direction.z,0,-direction.x)
  const anchor=new Vector3(x,y,z)
  const matrix=new Matrix4().makeRotationAxis(axis,angle)
  return matrix.setPosition(anchor.clone().sub(anchor.applyMatrix4(matrix)))
}

export function startSection(s,lean,ground){
  const start=s.start=new Vector3(s.x,s.y,s.z).applyMatrix4(lean)
  s.pose=lean.clone()
  s.center=start.clone()
  const floor=ground(start.x,start.z)
  const t=Math.sqrt(max(0,(start.y-floor)/4.905))
  s.landX=start.x+t*s.vx;s.landZ=start.z+t*s.vz
  s.land=ground(s.landX,s.landZ)
}

export function moveSection(s,lean,elapsed){
  const t=elapsed-s.delay
  if(t<=0)return
  const {start,center,pose}=s
  center.set(start.x+t*s.vx,start.y-4.905*t*t,start.z+t*s.vz)
  if(t>.31&&center.y<=s.land+.44){
    s.landed=true
    center.y=s.land+.17
    return
  }
  const spin=t*s.pitch
  pose.makeRotationAxis(s.axis,s.turnLimit?s.turnLimit*Math.tanh(spin/s.turnLimit):min(1.71,spin))
  const m=pose.elements
  m[12]=center.x-(m[0]*start.x+m[4]*start.y+m[8]*start.z)
  m[13]=center.y-(m[1]*start.x+m[5]*start.y+m[9]*start.z)
  m[14]=center.z-(m[2]*start.x+m[6]*start.y+m[10]*start.z)
  pose.multiply(lean)
}
