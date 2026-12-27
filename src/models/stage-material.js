import {Material,Object3D} from 'three'

const submissions=new WeakSet(),sealed=new WeakSet(),frames=new WeakMap(),renderers=new WeakSet()
const draws=['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow']

// City textures stay on the renderer side of the compilation boundary.
// A call with a plugin-created shader cannot retrieve a city's survey.
export function bindScenery(shader,install){
  frames.get(shader)?.push(install)
}

export function registerRenderer(renderer){
  if(renderer)renderers.add(renderer)
}

function program(compile){
  function patch(program,renderer){
    // A paint finish may delegate part of its shader to a base material.
    if(frames.has(program))return compile.call(this,program)
    const {vertexShader,fragmentShader}=program
    const edit={vertexShader,fragmentShader,uniforms:{}}
    const bindings=[]
    frames.set(edit,bindings)
    try{compile.call(this,edit)}
    finally{frames.delete(edit)}
    program.vertexShader=edit.vertexShader
    program.fragmentShader=edit.fragmentShader
    Object.assign(program.uniforms,edit.uniforms)
    if(renderers.has(renderer))for(const install of bindings)install(program)
  }
  // Three's default program cache key is the source of this hook.
  patch.toString=()=>compile.toString()
  return patch
}

function block(target,prototype,key){
  if(target[key]!==prototype[key])throw Error('stage does not accept '+key+' callbacks')
  Object.defineProperty(target,key,{value:prototype[key],writable:false,configurable:false})
}

function seal(material){
  if(!material||sealed.has(material))return
  if(Array.isArray(material)){
    for(const entry of material)seal(entry)
    Object.freeze(material)
    return
  }
  block(material,Material.prototype,'onBeforeRender')
  let compile=program(material.onBeforeCompile)
  Object.defineProperty(material,'onBeforeCompile',{
    get:()=>compile,set(next){compile=program(next)}
  })
  sealed.add(material)
}

function slot(mesh,key){
  let current=mesh[key]
  seal(current)
  Object.defineProperty(mesh,key,{enumerable:true,
    get:()=>current,set(next){seal(next);current=next}
  })
}

function added({target,child}){
  try{stageBranch(child)}
  catch(error){target.remove(child);throw error}
}

// Stage meshes stay mutable for animation. Raw renderer callbacks would
// otherwise receive the active camera and scene, including during shadows.
export function stageBranch(node){
  if(submissions.has(node))return
  if(!node?.isObject3D)throw TypeError('stage requires an Object3D')
  for(const key of draws)block(node,Object3D.prototype,key)
  if('material' in node){
    for(const name of ['material','customDepthMaterial','customDistanceMaterial'])slot(node,name)
  }
  for(const child of node.children)stageBranch(child)
  submissions.add(node)
  node.addEventListener('childadded',added)
}
