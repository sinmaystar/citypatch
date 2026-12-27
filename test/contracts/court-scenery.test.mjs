import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,ShaderLib} from 'three'
import {contextFor} from '../../src/client/plugin-context.js'
import {districtSpace} from '../../src/engine/district.js'
import {drawCourtTile} from '../../src/models/courts/model.js'

const bounds={west:-60,east:60,north:-60,south:60}
const rows=[
  {id:'park-hoop',name:'Park hoop',kind:'basketball',x:-20,z:0,width:16,depth:30,yaw:0},
  {id:'garden-net',name:'Garden net',kind:'badminton',x:20,z:0,width:8,depth:16,yaw:0}
]
const fixture=()=>districtSpace({bounds,courts:rows}).map

function renderArt(map){
  const root=new Group()
  drawCourtTile(root,{uniforms:{sgNight:{value:0}},courts:map.courts},map.courts.all)
  const [floor,hardware,netting]=root.children
  assert.equal(floor.name,'Community • playing surfaces')
  assert.equal(hardware.name,'Community • sports')
  assert.equal(netting.name,'Community • court nets')
  for(const mesh of root.children)assert(mesh.geometry.attributes.position.count>0)
  return {hardware:hardware.material,netting:netting.material}
}

function compile(material){
  const {vertexShader,fragmentShader}=ShaderLib.lambert
  const shader={uniforms:{},vertexShader,fragmentShader}
  material.onBeforeCompile(shader)
  return shader
}

test('an empty district has usable court geometry and only static fixture shaders',()=>{
  const map=fixture(),{hardware,netting}=renderArt(map)
  assert.equal(map.courts.at(-20,0).hoops[0].rim.y,3.097)
  assert.equal(map.courts.at(20,0).net.top(0),1.524)
  assert(!Object.hasOwn(map.courts,'update'))
  assert(!Object.hasOwn(map.courts.at(-20,0).hoops[0],'swish'))
  assert(!Object.hasOwn(map.courts.at(20,0).net,'tap'))
  for(const material of [hardware,netting])assert.deepEqual(Object.keys(compile(material).uniforms),['courtAfter'])
})

test('a declared deformation affects its own map and material and leaves with the plugin',()=>{
  const map=fixture(),art=renderArt(map),other=renderArt(fixture()),cleanup=[]
  const plugin={id:'public-art',requires:['courts'],config:{},sites:[]}
  const {courts}=contextFor({map,pack:{}},plugin,{},null,()=>true,fn=>cleanup.push(fn))
  const original=art.netting.customProgramCacheKey()
  const wave={value:.032}
  courts.deform('netting',{
    uniforms:{publicArtWave:wave},
    declarations:'uniform float publicArtWave;',
    transform:'transformed.y+=publicArtWave*lace.x;'
  })
  const shader=compile(art.netting)
  assert.equal(shader.uniforms.publicArtWave,wave)
  assert.match(shader.vertexShader,/transformed\.y\+=publicArtWave\*lace\.x;/)
  assert.notEqual(art.netting.customProgramCacheKey(),original)
  for(const material of [art.hardware,other.netting])
    assert.doesNotMatch(compile(material).vertexShader,/publicArtWave/)
  assert.equal(compile(renderArt(map).netting).uniforms.publicArtWave,wave,'registration reaches tiles built later')
  cleanup.pop()()
  assert.equal(art.netting.customProgramCacheKey(),original)
  assert.doesNotMatch(compile(art.netting).vertexShader,/publicArtWave/)
  assert.deepEqual(Object.keys(compile(art.netting).uniforms),['courtAfter'])
})

test('court queries cannot write into the host or a neighbouring player session',()=>{
  const map=fixture()
  const api=id=>contextFor({map,pack:{}},{id,requires:['courts']},{},null,()=>true,()=>{}).courts
  const host=map.courts.at(-20,0),first=api('first'),second=api('second')
  host.spatialIndex={room:map}
  const a=first.at(-20,0),b=second.at(-20,0)
  assert.notEqual(a,host)
  assert.notEqual(a,b)
  assert.equal(a.spatialIndex,undefined)
  assert(!Object.isFrozen(host)&&!Object.isFrozen(host.hoops))
  assert.throws(()=>{a.hoops[0].rim.y=17},TypeError)
  assert.throws(()=>{a.center.x=90},TypeError)
  assert.throws(()=>{first.at(20,0).net.top=null},TypeError)
  assert.deepEqual(a.hoops,host.hoops)
  assert.deepEqual(b.hoops,host.hoops)
  assert.deepEqual(a.point(.4,1,1.7),host.point(.4,1,1.7))
  assert.equal(first.at(20,0).net.top(0),1.524)
  assert.equal(first.at(48,48),undefined)
})
