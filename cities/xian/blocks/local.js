import {Group,LOD,Object3D,Vector3} from 'three'
import {Shell} from './mesh.js'

const eye=new Vector3()

// The survey streams 256 m tiles. Defer small fittings until someone gets
// close to their part of a tile. The tile still owns and disposes the mesh.
class Fittings extends LOD{
  pending=[]
  constructor(material,x,y,z,limit){
    super()
    this.position.set(x,y,z)
    this.finish=material
    const near=new Group()
    near.position.copy(this.position).negate()
    this.addLevel(near,0)
    this.addLevel(new Object3D(),limit,.07)
  }
  update(camera){
    super.update(camera)
    const near=this.levels[0].object
    if(!near.visible)return
    if(this.pending){
      const shell=new Shell()
      for(const {draw,item} of this.pending)draw(shell,item)
      this.pending=null
      this.mesh=shell.put(near,this.finish,2)
      if(this.mesh)this.mesh.name='Xi’an homes'
    }
    if(this.mesh)this.mesh.castShadow=eye.setFromMatrixPosition(camera.matrixWorld).distanceToSquared(this.position)<53**2
  }
}

export function localFittings(root,material,compact){
  const cells=new Map()
  return (x,y,z,draw,item)=>{
    const i=Math.floor(x/48),j=Math.floor(z/48)
    const key=i+4096*j
    let batch=cells.get(key)
    if(!batch){
      batch=new Fittings(material,i*48+24,y+6,j*48+24,compact?71:94)
      cells.set(key,batch)
      root.add(batch)
    }
    batch.pending.push({draw,item})
  }
}
