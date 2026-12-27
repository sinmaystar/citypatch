import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {fixtureEdition} from '../tools/test-fixtures.mjs'

// The art tools use uncompressed Blender sections. Production model packets
// have a separate loader, so a working game alone cannot prove these imports.
const previews={
  'sg-build-scene':['canopy','wheel','skytrain'],
  'sg-street-browser':[],
  'sg-fish-scene':['diving','fishing'],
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
// Catch a newly introduced optional import in the full checkout, even when
// the removal matrix doesn't happen to remove that particular plugin.
for(const file of entryPoints){
  assert(entries.includes(file),file)
  const declared=previews[file.slice('test/'.length,-3)]
  const visited=new Set()
  function visit(path){
    if(visited.has(path))return
    visited.add(path)
    const plugin=path.match(/^(?:cities\/[^/]+\/)?plugins\/([^/.]+)/)?.[1]
    if(plugin)assert(declared.includes(plugin),file+' must declare '+plugin+' for '+path)
    for(const dep of metafile.inputs[path].imports)if(!dep.external)visit(dep.path)
  }
  visit(file)
}
console.log(entryPoints.length,'local render tools linked')
