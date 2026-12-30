import assert from 'node:assert/strict'
import {LinearFilter,RedFormat,RGFormat} from 'three'
import {uplight} from '../../cities/xian/render/uplight.js'
import map from '../../cities/xian/map.json' with {type:'json'}
import {nightAtlas,lowCloud} from '../../cities/xian/render/skyglow.js'

assert.equal(lowCloud(1,0,0,1),0,'A clear winter night leaves the tower crowns visible')
assert.equal(lowCloud(1,.91,0,0),0,'Daytime haze has its own lighting')
assert.ok(lowCloud(1,.91,0,1)>.96)
assert.ok(lowCloud(1,.91,0,1)>lowCloud(1,1,1,1),'A rain front breaks up the winter inversion')
assert.ok(lowCloud(0,.91,0,1)<.15,'Keep the summer deck high')
for(let j=1;j<=1000;j++){
  const previous=lowCloud(.92,(j-1)/1000,0,.9)
  const now=lowCloud(.92,j/1000,0,.9)
  assert.ok(now>=previous&&now-previous<.003,'Popping during a weather transition')
}
const {texture,axes,radiance}=nightAtlas()
const {data,width,height}=texture.image
assert.equal(texture.format,RedFormat)
assert.equal(texture.flipY,false)
assert.equal(texture.magFilter,LinearFilter)
assert.equal(data.length,width*height)
assert(Math.abs(axes.z*width*92090-30)<1e-6)
assert(Math.abs(axes.w*height*110930-30)<1e-6)
function at(id){
  const {x,z}=map.stops.find(p=>p.id===id)
  const i=(x-axes.x)*axes.z*width,j=(z-axes.y)*axes.w*height
  assert(i>1&&i<width-1&&j>1&&j<height-1)
  return {pixel:data[Math.floor(j)*width+Math.floor(i)],level:radiance(x,z)}
}
// Independent readout of the 120″ annual cells, before bilinear filtering.
// Include western airport and eastern foothills to catch a half-cell shift.
for(const [id,observed] of Object.entries({
  yongning:74,saga:67,qujiang:72,chanba:81,'terminal-five':105,
  huaqing:3,terracotta:5,nanwutai:0,cuihua:0
}))assert.equal(at(id).pixel,observed,id)
assert(at('yongning').level>60)
assert(at('nanwutai').level<2)
assert(at('chanba').level>at('huaqing').level*4)
for(let j=0;j<height;j++){
  for(let i=0;i<width;i++){
    const x=axes.x+(i+.5)/(axes.z*width)
    const z=axes.y+(j+.5)/(axes.w*height)
    assert(Math.abs(radiance(x,z)-data[j*width+i])<1e-5)
    // Player crossing the footprint of a sample on an aircraft.
    assert(Math.abs(radiance(x+.1,z)-radiance(x-.1,z))<.008)
  }
}
texture.dispose()

// A lit crossroad southeast of the origin, offices northwest of it.
// Use unequal margins to catch a swapped axis or misaligned atlas crop.
const meta={west:-16512,north:-16384,size:33024,overview:{step:32}}
const overview=new Uint8Array(1032*1032*4)
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  overview[((516+4*6+i)+(512+4*5+j)*1032)*4+3]=200
}
const office={x:-39,z:-297,h:197,type:3,left:-60,right:-18,top:-316,bottom:-278}
function sample(buildings){
  const field=uplight({region:{meta,blocks:{overview}},buildings})
  assert.equal(field.format,RGFormat)
  assert.equal(field.image.width,256)
  assert.equal(field.image.height,256)
  assert.ok(field.generateMipmaps)
  assert.equal(field.flipY,false)
  const pixels=field.image.data
  field.dispose()
  return (x,z)=>Array.from(pixels.slice(2*(x+256*z),2*(x+256*z)+2))
}
const glow=sample([office])
const [roof,dark]=glow(127,125)
assert(roof>0&&dark===0)
assert(roof>glow(127,126)[0]&&glow(127,126)[0]>glow(127,127)[0])
assert.deepEqual(glow(122,125),[0,0])
const [plain,road]=glow(134,133)
assert(plain===0&&road>glow(134,134)[1]&&glow(134,134)[1]>0)
assert.deepEqual(sample([office,office])(127,125),[roof,0])
assert.deepEqual(sample([{...office,h:5}])(127,125),[0,0])
assert.deepEqual(sample([])(134,133),[0,road])

console.log('Xi’an night radiance · projected observations, texel centres and continuity')
