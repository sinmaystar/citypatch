import {Mesh} from 'three'
import {unroll,conservation} from '../places/heritage/heritage.js'
import archive from '../art/sg-heritage/offshore.gz'

export function layer(scene){
  return {
    async models(){
      const material=conservation(scene)
      const {layers}=await unroll(archive)
      return layers.map(([level,geometry])=>{
        const object=new Mesh(geometry,material)
        object.name='Breakwater 17 • '+level
        object.castShadow=object.receiveShadow=true
        return {object,range:[4200,820,246][level]??246}
      })
    }
  }
}
