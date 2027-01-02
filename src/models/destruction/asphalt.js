import {Group,Vector3} from 'three'
import {asphaltField,cutDepth,depthAt,floorAt,gradeClearance,looseHeight,roadway,scatterAsphalt,spacing} from '../../engine/destruction/asphalt.js'
import {cellKey,cellSize} from '../../engine/destruction/grid.js'
import {asphaltAtlas,windowCells} from './asphalt-mask.js'
import {craterMesh,roadDetail,settleAsphalt} from './asphalt-mesh.js'
import {hash} from '../structures/kit.js'

const {abs,floor,hypot,max,min,sqrt}=Math
const direct={
  bullet:{radius:.42,depth:.078,damage:22},
  rifle:{radius:.74,depth:.29,damage:143},
  cannon:{radius:.93,depth:.32,damage:14}
}
const blastScale={
  frag:{radius:.255,depth:.58},shell:{radius:.39,depth:1.85},bomb:{radius:.42,depth:3.15},
  vehicle:{radius:.29,depth:1.27},fuel:{radius:.27,depth:1.18},relay:{radius:.26,depth:.89},
  collapse:{radius:.27,depth:.8}
}
const halfWindow=windowCells/2,maxRadius=9

export function asphalt({data,space,scene,solids,emit,undercut}){
  const field=asphaltField(),atlas=asphaltAtlas(data)
  const root=new Group(),views=new Map(),owners=new Set(),dirty=new Set()
  const cuts=new Set()
  root.name='Damaged road surfaces'
  let sampling=false,originX=Infinity,originZ=Infinity,revision=0
  const mutableGrade=(x,z,h)=>space.map.surface(x,z,h)
  const undamaged=looseHeight(data,mutableGrade)

  function grade(x,z){
    const cell=field.at(x,z),depth=depthAt(cell,x,z)
    return depth>cutDepth?floorAt(cell,x,z,depth):undamaged(x,z)[1]
  }

  function depression(x,z){
    if(sampling||!field.cells.size)return 0
    const depth=depthAt(field.at(x,z),x,z)
    return depth>cutDepth?depth:0
  }

  function elevation(x,z,y){
    if(sampling||!field.cells.size)return y
    const cell=field.at(x,z),depth=depthAt(cell,x,z)
    if(depth<=cutDepth||abs(y-data.land(x,z))>gradeClearance)return y
    return floorAt(cell,x,z,depth)
  }

  function release(view){
    view.removeFromParent()
    view.traverse(mesh=>{
      if(mesh.isInstancedMesh)mesh.dispose()
      else mesh.geometry?.dispose()
    })
  }

  function display(cell,p){
    let view=views.get(cell)
    const radius=view?.detail?72:48
    if(!view||dirty.has(cell)){
      // A fractured slab can land in the adjacent cell. Resettle that
      // pile without rebuilding the unchanged road underneath its origin.
      const bed=cuts.has(cell)?undefined:view?.bed
      bed?.removeFromParent()
      if(view)release(view.body)
      view={body:new Group()}
      view.bed=craterMesh(view.body,cell,bed)
      if(!root.parent)scene.add(root)
      root.add(view.body)
      views.set(cell,view)
    }
    if(!cell.scars.length)return
    const distance=hypot(p.x-cell.x-cellSize*.5,p.z-cell.z-cellSize*.5)
    if(distance<radius&&!view.detail){
      view.detail=new Group()
      roadDetail(view.detail,cell,grade,depression,(x,z)=>roadway(data,x,z,.08))
      view.body.add(view.detail)
    }else if(distance>=radius&&view.detail){
      release(view.detail)
      view.detail=undefined
    }
  }

  function sync(p){
    const x=floor(p.x/cellSize)-halfWindow,z=floor(p.z/cellSize)-halfWindow
    if(x===originX&&z===originZ&&!dirty.size)return
    originX=x
    originZ=z
    const nearby=new Set()
    for(let j=z;j<z+windowCells;j++)for(let i=x;i<x+windowCells;i++){
      const cell=field.cells.get(cellKey(i,j))
      if(cell)nearby.add(cell)
    }
    for(const [cell,view] of views)if(!nearby.has(cell)){
      release(view.body)
      views.delete(cell)
    }
    for(const cell of cuts)if(views.has(cell))atlas.change(cell)
    atlas.update(nearby,x,z)
    for(const cell of nearby)display(cell,p)
    dirty.clear()
    cuts.clear()
  }

  function retire(scar){
    if(owners.delete(scar))solids.set(scar,[])
  }

  const minFloor=typeof data.water==='function'?(x,z)=>data.water(x,z)+.22:null

  function strike(shape){
    const {x,z,radius}=shape
    sampling=true
    try{
      for(const cell of field.stamp(shape,undamaged,minFloor)){
        cuts.add(cell)
        dirty.add(cell)
      }
    }
    finally{sampling=false}

    const home=field.cell(floor(x/cellSize),floor(z/cellSize))
    const fresh=scatterAsphalt(home,shape,floor(hash(x,z,313)*0x7ffffff),retire)

    // The original volume is fixed in the field. Debris can settle after
    // another hit cuts away the ground supporting a neighbouring pile.
    const reach=radius*1.17+spacing*Math.SQRT2
    const search=reach+maxRadius*2
    for(let j=floor((z-search)/cellSize);j<=floor((z+search)/cellSize);j++)
    for(let i=floor((x-search)/cellSize);i<=floor((x+search)/cellSize);i++){
      const cell=field.cells.get(cellKey(i,j))
      if(!cell)continue
      for(const scar of cell.scars){
        if(scar!==fresh&&hypot(scar.x-x,scar.z-z)>reach+scar.radius*2)continue
        dirty.add(cell)
        scar.plates=settleAsphalt(scar,grade)
        if(scar.plates.length){
          owners.add(scar)
          solids.set(scar,scar.plates)
        }else retire(scar)
      }
    }
    revision++
    undercut?.(x,z,reach)
  }

  function impact({kind,position,direction,damage,solid,owner}){
    const spec=direct[kind]
    if(!spec)return false
    if(solid){
      if(!owners.has(owner))return false
      emit('chip',position,.42,direction)
      return true
    }
    const {x,y,z}=position,depth=depression(x,z)
    if(damage<=0||!roadway(data,x,z,depth?.35:.12)||y<data.water(x,z)-.09)return false
    if(abs(y-grade(x,z))>.31)return false
    if(direction.y>.27&&!depth)return false
    const strength=min(1.4,max(.18,damage/spec.damage))
    strike({x,z,angle:Math.atan2(direction.z,direction.x),radius:spec.radius*(.75+.25*strength),
      depth:spec.depth*strength})
    emit(kind==='bullet'?'chip':'gravel',position,.34+spec.depth,direction)
    return true
  }

  function explode({kind,position,radius,damage}){
    const spec=blastScale[kind]
    if(!spec||radius<=0||damage<18)return
    const road=roadway(data,position.x,position.z,min(4,radius*.3))
    if(!road)return
    const inset=max(0,road.f.h*.5-.16)
    const distance=sqrt(road.d2)
    const t=distance>inset?1-inset/distance:0
    const x=position.x+(road.x-position.x)*t,z=position.z+(road.z-position.z)*t
    const y=grade(x,z)
    if(y<data.water(x,z)-.12)return
    const contact=new Vector3(x,y+.083,z)
    const lateral=hypot(position.x-x,position.z-z)
    const above=position.y-y
    if(above<-1.1)return
    const separation=hypot(lateral,max(0,above))
    const strength=min(1.4,sqrt(damage/(kind==='bomb'?336:kind==='shell'?230:152)))
      *max(0,1-separation/(radius*.69))
    if(strength<.18)return
    if(separation>.8){
      const origin=new Vector3(position.x,max(position.y+.105,y+.105),position.z)
      const direction=contact.clone().sub(origin)
      const length=direction.length()
      if(space.trace(origin,direction.multiplyScalar(1/length),length)<length-.16)return
    }
    const angle=hash(x,z,99)*Math.PI*2
    strike({x,z,angle,depth:spec.depth*strength,radius:min(maxRadius,max(.75,radius*spec.radius*sqrt(strength)))})
    emit('gravel',contact,min(3,.65+strength*spec.depth))
  }

  function deepCraters(eye,radius){
    if(!field.cells.size||!eye)return []
    const reach=radius+maxRadius
    const list=[]
    for(let j=floor((eye.z-reach)/cellSize);j<=floor((eye.z+reach)/cellSize);j++)
    for(let i=floor((eye.x-reach)/cellSize);i<=floor((eye.x+reach)/cellSize);i++){
      const cell=field.cells.get(cellKey(i,j))
      if(!cell?.scars.length)continue
      for(const scar of cell.scars){
        if(scar.depth<=.35)continue
        if(hypot(scar.x-eye.x,scar.z-eye.z)>radius+scar.radius*1.25)continue
        list.push(scar)
      }
    }
    return list
  }

  function step(dt,p){
    if(field.cells.size)sync(p)
  }

  return {impact,explode,step,grade,depression,elevation,deepCraters,deepCutsIn:field.deepCutsIn,trace:field.trace,get revision(){return revision}}
}
