// Use indexed triangulation for the large, perforated stand perimeters.
// The Blender tessellator can omit islands in touching inner rings.
import {ShapeUtils,Vector2} from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const surfaces=JSON.parse(readFileSync(new URL('./airside-slabs.json',import.meta.url)))
const areas=JSON.parse(readFileSync(new URL('./airside-area.json',import.meta.url)))
const indices=[],measured={}
for(const [style,rings] of surfaces){
   const [outer,...holes]=rings.map(q=>q.map(([a,b])=>new Vector2(a,b)))
   const tris=ShapeUtils.triangulateShape(outer,holes)
   const pts=[...outer,...holes.flat()]
   measured[style]??=0
   for(const tri of tris)measured[style]+=Math.abs(ShapeUtils.area(tri.map(i=>pts[i])))
   indices.push(tris)
}
for(const k in measured)assert.ok(Math.abs(measured[k]-areas[k])<1.2,k)
console.log('Triangulated area',measured)
writeFileSync(new URL('./airside-faces.json',import.meta.url),JSON.stringify(indices)+'\n')
