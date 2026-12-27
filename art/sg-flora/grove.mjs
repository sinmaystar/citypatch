// Extract the near meshes, including UV, the bark/foliage split and the
// original per-vertex colour. Blender then builds editable, linked objects.
import {build} from 'esbuild'
import {writeFileSync as write,mkdirSync} from 'node:fs'
const dir='test/output/sg-street/grove/'
mkdirSync(dir,{recursive:true})
const {outputFiles}=await build({
   entryPoints:['cities/singapore/places/plants/flora-model.js'],bundle:true,format:'esm',platform:'node',
   target:'es2022',write:false,loader:{'.jpg':'empty','.png':'empty','.webp':'empty'}
})
const {plant}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const specimens=[0,1,2,3,4,5,7,8,9,13,14,15,16,17,19,20,22,23,24,25,26,27,28,29,30]
const index={}
for(const k of specimens){
 const geo=plant(k,true)
 const vertices=geo.attributes.position.count
 const fields=['position','normal','color','uv','growth'].map(a=>Buffer.from(geo.attributes[a].array.buffer))
 const indices=Uint32Array.from(geo.index.array)
 write(dir+k+'.bin',Buffer.concat([...fields,Buffer.from(indices.buffer)]))
 index[k]=[vertices,indices.length/3]
 console.log(k,vertices,indices.length/3)
}
write(dir+'index.json',JSON.stringify(index))
