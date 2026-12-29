import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {PerspectiveCamera} from 'three'
import {dir} from '../src/engine/math.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {landmarks} from '../plugins/photography/landmarks.js'
import album from '../cities/xian/plugins/photography.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const layout=layoutSurface(bytes,survey)
const space=layout.createSpace(map)
const terrain={surface:(x,z,y)=>space.height(x,z,y)}
const book=landmarks({config:album.config,t:key=>key,terrain},{})
const ids=new Set()
for(const {id,start} of book.subjects){
  assert.ok(!ids.has(id))
  ids.add(id)
  const {x,y,z,pitch,yaw}=start
  const p={x,y,z}
  assert.ok(!space.move(p,0,0,.385,1.84,.18),id+' starts inside an obstacle')
  assert.ok(Math.abs(space.ground(x,z,y+.18)-y)<.18,id+' has no supporting floor')
  const direction=dir(yaw,pitch)
  for(const [aspect,fov] of [[16/9,63.5],[393/852,81]]){
    const camera=new PerspectiveCamera(fov,aspect,Math.min(12,(y+1.65-180)*.017),22000)
    camera.position.set(x,y+1.65,z).addScaledVector(direction,-.12)
    camera.lookAt(camera.position.clone().add(direction))
    camera.updateMatrixWorld()
    const view=book.inspect(camera)
    assert.equal(view?.place.id,id)
    assert.ok(view.framed,id+' is out of frame')
    assert.ok(view.coverage>.67,id+' cut off by the viewport')
  }
}
assert.ok(ids.has('bell')&&ids.has('yongning')&&ids.has('dayan'))
console.log(ids.size+' Xi’an photography spots have standing room and frame the intended landmark in portrait and landscape')
