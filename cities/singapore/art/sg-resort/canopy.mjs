// Export the same tree geometry and leaf UVs used by the game for Cycles.
import {build} from 'esbuild'
import {writeFileSync,mkdirSync} from 'node:fs'
const dir='test/sg-build-output/resort'
mkdirSync(dir,{recursive:true})
const job=await build({stdin:{
 contents:`export {plant} from './cities/singapore/places/plants/flora-model.js'
 export {jewelCrownHeights,jewelFoliage} from './cities/singapore/art/sg-resort/jewel-foliage.js'`,resolveDir:process.cwd()
},write:false,bundle:true,platform:'node',format:'esm',loader:{'.jpg':'empty','.webp':'empty','.png':'empty'},define:{__SURFACES__:'{}'}})
const {plant,jewelCrownHeights,jewelFoliage}=await import('data:text/javascript;base64,'+Buffer.from(job.outputFiles[0].text).toString('base64'))
const library={jewel:{}}
const crown={}
function packet(g){
 const a=g.attributes
 const v=attr=>Array.from(a[attr].array,x=>Math.round(x*1e5)/1e5)
 return [v('position'),v('uv'),v('growth'),v('color'),Array.from(g.index.array)]
}
for(const kind of [1,2,3,4,5,7,13,14,15,16,17,18,20]){
 const g=plant(kind,false),detail=plant(kind,true)
 const meshes=[g,detail]
 library[kind]=packet(g)
 if(jewelCrownHeights[kind]){
   const valley=jewelFoliage(g,false)
   library.jewel[kind]=packet(valley)
   meshes.push(valley,jewelFoliage(detail,true))
 }
 // A conservative envelope from the exact game and Cycles assets.
 // Store a ten-centimetre radial bin only where it rises above the
 // next wider one. The dome can then clip no future LOD transition.
 const profile=[]
 for(const mesh of meshes){
   const p=mesh.getAttribute('position')
   for(let i=0;i<p.count;i++){
     const r=Math.ceil(Math.hypot(p.getX(i),p.getZ(i))*10)
     profile[r]=Math.max(profile[r]||0,p.getY(i))
   }
 }
 let taller=0
 crown[kind]=[]
 for(let r=profile.length-1;r>=0;r--){
    if(!(profile[r]>taller))continue
    taller=profile[r]
    crown[kind].push([r/10,+taller.toFixed(4)])
 }
}
writeFileSync(dir+'/plants.json',JSON.stringify(library))
writeFileSync(new URL('jewel-crowns.json',import.meta.url),JSON.stringify(crown))
