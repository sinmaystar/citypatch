const fields=new WeakMap()

function field(courts,part){
 if(part!=='hardware'&&part!=='netting')throw Error('Unknown court scenery part '+part)
 let parts=fields.get(courts)
 if(!parts){parts=new Map();fields.set(courts,parts)}
 if(!parts.has(part))parts.set(part,{materials:new Set(),effects:new Set()})
 return parts.get(part)
}

export function deformCourtScenery(courts,part,{uniforms,declarations,transform}){
 if(typeof declarations!=='string'||typeof transform!=='string'||!uniforms||typeof uniforms!=='object')
   throw TypeError('Expected court scenery uniforms, declarations and a vertex transform')
 const {effects,materials}=field(courts,part)
 const effect={uniforms,declarations,transform}
 effects.add(effect)
 for(const material of materials)material.needsUpdate=true
 return ()=>{
   effects.delete(effect)
   for(const material of materials)material.needsUpdate=true
 }
}

export function courtSceneryMaterial(courts,part,material,style){
 const {effects,materials}=field(courts,part)
 materials.add(material)
 material.customProgramCacheKey=()=>JSON.stringify([part,
   Array.from(effects,({declarations,transform})=>[declarations,transform])])
 material.onBeforeCompile=shader=>{
   style(shader)
   if(!effects.size)return
   const headers=[],transforms=[]
   for(const {uniforms,declarations,transform} of effects){
     Object.assign(shader.uniforms,uniforms)
     headers.push(declarations)
     transforms.push('{\n'+transform+'\n}')
   }
   shader.vertexShader=headers.join('\n')+'\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n'+transforms.join('\n'))
 }
}
