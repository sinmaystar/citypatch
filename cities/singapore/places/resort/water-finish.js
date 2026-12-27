// The landmark's water materials share one optional local light treatment.
// The base shaders and flowing geometry work before any treatment is mounted.
const finishes=new WeakMap()

export function waterFinish(scene){
  if(!finishes.has(scene)){
    const materials=new Set()
    const slot={
      material(material){materials.add(material)},
      mount(finish){
        slot.current=finish
        for(const material of materials)material.needsUpdate=true
        return ()=>{
          if(slot.current!==finish)return
          slot.current=null
          for(const material of materials)material.needsUpdate=true
        }
      }
    }
    finishes.set(scene,slot)
  }
  return finishes.get(scene)
}

export function roomLighting(shader){
 const template=shader.fragmentShader
 let mounted
 return finish=>{
   if(mounted===finish)return
   if(mounted)for(const key of Object.keys(mounted.uniforms))delete shader.uniforms[key]
   mounted=finish
   if(finish)Object.assign(shader.uniforms,finish.uniforms)
   shader.fragmentShader=template
     .replace('/* room lamps */',finish?.room?.declarations??'')
     .replace('/* room bounce */',finish?.room?.bounce??'')
   shader.needsUpdate=true
 }
}
