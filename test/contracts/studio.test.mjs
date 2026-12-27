import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drawingRatio,softwareRasterizer} from '../../src/engine/display.js'

test('software WebGL scales only the drawing buffer and leaves hidden renderer names alone',()=>{
  const gl=(name,privateMode=false)=>({
    RENDERER:1,
    getExtension:()=>privateMode?null:{UNMASKED_RENDERER_WEBGL:2},
    getParameter:n=>n===1?'WebKit WebGL':name
  })
  assert(softwareRasterizer(gl('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))')))
  assert(softwareRasterizer(gl('Mesa llvmpipe (LLVM 20)')))
  assert(!softwareRasterizer(gl('Apple M2')))
  assert(!softwareRasterizer(gl('private',true)))
  assert.equal(drawingRatio(1480,810,1.8,false),1.8)
  assert.equal(drawingRatio(360,320,1,true),1)
  assert(drawingRatio(1440,810,1.5,true)**2*1440*810<=192001)
})
