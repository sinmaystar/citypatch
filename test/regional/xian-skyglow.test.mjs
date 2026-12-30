import assert from 'node:assert/strict'
import {LinearFilter,RedFormat} from 'three'
import map from '../../cities/xian/map.json' with {type:'json'}
import {nightAtlas} from '../../cities/xian/render/skyglow.js'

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
console.log('Xi’an night radiance · projected observations, texel centres and continuity')
