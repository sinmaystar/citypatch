import assert from 'node:assert/strict'
import test from 'node:test'
import {build} from 'esbuild'
import specimens from '../../art/sg-fish/specimens.js'
import {specimenPackets} from '../../cities/singapore/specimen-packets.mjs'
import {swimmingFish} from '../../src/models/angling/angling-fish.js'

test('Singapore ships smaller fish with the original body and fin geometry',async()=>{
  const {outputFiles,metafile}=await build({
    entryPoints:['src/models/angling/angling-fish.js'],plugins:[specimenPackets],
    bundle:true,write:false,format:'esm',metafile:true,minify:true,target:'es2022'
  })
  const {inputs}=Object.values(metafile.outputs)[0]
  assert(inputs['art/sg-fish/specimens.js'].bytesInOutput<JSON.stringify(specimens).length)
  const packed=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
  for(const id of specimens.keys()){
    const original=swimmingFish(id).children
    const models=packed.swimmingFish(id).children
    assert.equal(models.length,original.length)
    for(const [i,{geometry}] of original.entries()){
      const mesh=models[i].geometry
      assert.deepEqual(mesh.index.array,geometry.index.array)
      for(const [name,attribute] of Object.entries(geometry.attributes)){
        assert.deepEqual(mesh.attributes[name].array,attribute.array)
      }
    }
  }
})
