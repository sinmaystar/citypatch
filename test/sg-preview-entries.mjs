import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {fixtureEdition} from '../tools/test-fixtures.mjs'

// The art tools use uncompressed Blender sections. Production model packets
// have a separate loader, so a working game alone cannot prove these imports.
const previews={
  'sg-build-scene':['canopy','wheel','skytrain'],
  'sg-street-browser':[],
  'sg-fish-scene':['diving'],
  'sports/duel-scene':['combat'],
  'streets/fleet-preview':['traffic']
}
const enabled=fixtureEdition().get('singapore')
assert(enabled,'The preview entry test needs Singapore')
const entryPoints=Object.entries(previews).flatMap(([path,plugins])=>{
  const missing=plugins.filter(id=>!enabled.has(id))
  if(!missing.length)return ['test/'+path+'.js']
  console.log('OMIT',path,'needs enabled '+missing.join(', '))
  return []
})
const {warnings,metafile}=await build({
  entryPoints,bundle:true,write:false,
  format:'esm',splitting:true,outdir:'test/output/check-previews',metafile:true,
  logLevel:'silent',loader:{'.gz':'empty','.jpg':'empty','.png':'empty','.webp':'empty','.glb':'empty'}
})
assert.deepEqual(warnings.map(({text})=>text),[])
const entries=Object.values(metafile.outputs).filter(info=>info.entryPoint).map(info=>info.entryPoint)
for(const file of entryPoints)assert(entries.includes(file),file)
console.log(entryPoints.length,'local render tools linked')
