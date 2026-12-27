import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshStandardMaterial,Scene,Texture} from 'three'
import {sceneTools} from '../../src/client/scene-tools.js'
import {bindScenery} from '../../src/models/stage-material.js'

function setup(t){
  const renderer={},scene=new Scene(),cleanup=[]
  const stage=sceneTools({renderer,scene},'rehearsal',fn=>cleanup.unshift(fn))
  t.after(()=>{
    cleanup.forEach(fn=>fn())
    assert.equal(scene.children.length,0)
  })
  return {stage,renderer}
}

test('raw scene callbacks are rejected on add, late descendants and replacement materials',t=>{
  const {stage}=setup(t)
  const branch=stage.add(new Group())
  for(const key of ['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow']){
    const outsider=new Mesh()
    outsider[key]=()=>{}
    assert.throws(()=>stage.add(outsider),new RegExp(key))
    assert.equal(outsider.parent,null)
    assert.throws(()=>branch.add(outsider),new RegExp(key))
    assert.equal(outsider.parent,null)
  }
  const prop=new Mesh(),unsafe=new MeshStandardMaterial()
  unsafe.onBeforeRender=()=>{}
  branch.add(prop)
  assert.equal(Reflect.set(prop,'onBeforeRender',()=>{}),false)
  assert.equal(Reflect.set(prop.material,'onBeforeRender',()=>{}),false)
  for(const key of ['material','customDepthMaterial','customDistanceMaterial']){
    assert.throws(()=>{prop[key]=unsafe},/onBeforeRender/)
    assert.notEqual(prop[key],unsafe)
  }
  prop.material=[new MeshStandardMaterial()]
  assert.equal(Reflect.set(prop.material,0,unsafe),false)
})

test('authored shaders get only their text and uniforms, city assets bind to the actual render pass',t=>{
  const {stage,renderer}=setup(t)
  const prop=new Mesh(),texture=new Texture(),pulse={value:1}
  const passes=[]
  function edit(shader,...args){
    assert.deepEqual(args,[])
    passes.push(shader)
    shader.vertexShader+=' paint'
    shader.uniforms.pulse=pulse
    bindScenery(shader,program=>{program.uniforms.raster={value:texture}})
  }
  prop.material.onBeforeCompile=edit
  const key=prop.material.customProgramCacheKey()
  stage.add(prop)
  assert.equal(prop.material.customProgramCacheKey(),key)
  const base=prop.material.onBeforeCompile
  prop.material.onBeforeCompile=shader=>{base(shader);shader.fragmentShader+=' flash'}
  for(const token of [null,{},renderer]){
    const program={vertexShader:'body',fragmentShader:'glass',uniforms:{weather:{value:1}}}
    prop.material.onBeforeCompile(program,token)
    assert.equal(program.vertexShader,'body paint')
    assert.equal(program.fragmentShader,'glass flash')
    assert.equal(program.uniforms.pulse,pulse)
    assert.equal(program.uniforms.raster?.value,token===renderer?texture:undefined)
    assert.deepEqual(Object.keys(passes.at(-1).uniforms),['pulse'])
    assert.notEqual(passes.at(-1),program)
  }
})
