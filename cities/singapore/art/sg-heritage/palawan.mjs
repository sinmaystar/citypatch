// Produce the exact public beach terrain, rock and plant placements used in game.
import {build} from 'esbuild'
import fs from 'node:fs'
import {sg} from '../../../../test/sg-data.mjs'
import {dunePlanting} from '../../map/palawan-shore.js'
const {outputFiles}=await build({
  entryPoints:['cities/singapore/places/plants/flora-model.js'],bundle:true,format:'esm',platform:'node',
  target:'es2022',write:false,loader:{'.jpg':'empty','.png':'empty','.webp':'empty'}
})
const {plant}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const granite=plant(18,true)
const rock={p:[...granite.attributes.position.array],f:[...granite.index.array]}
const {beds,trees}=dunePlanting(sg)
const stride=209,points=[]
for(let z=2744;z<=3160;z+=2)for(let x=-6926;x<=-6510;x+=2){
  points.push([x,z,Math.round(1000*sg.land(x,z))*.001])
}
const plants=[...beds,...[...trees.values()].flat()]
const paths=[269897,269903,269904].map(i=>[...sg.ways[i].pts])
const out='test/output/sg-heritage'
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'/palawan-coast.json',JSON.stringify({plants,points,stride,rock,paths}))
console.log(points.length,'elevations and',plants.length,'plants or rocks')

