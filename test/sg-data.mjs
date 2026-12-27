import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
export const sg=new Singapore(gunzipSync(fs.readFileSync('cities/singapore/survey.bin.gz')))
if(import.meta.main){
 const query=new RegExp(process.argv[2]||'^The Helix$|OCBC Skyway|Bedok Jetty','i')
 for(const f of sg.buildings)if(query.test(f.name)){
  const [x,z]=f.pts
  console.log(f.name,'building',f.type,'height',f.h,[x,z])
 }
 for(const f of sg.ways)if(query.test(f.name)){
  const p=f.pts
  console.log(f.name,f.type,f.flags,f.h,[p[0],p[1],p.at(-2),p.at(-1)],sg.land(p[0],p[1]).toFixed(2),sg.land(p.at(-2),p.at(-1)).toFixed(2))
 }
 for(const [x,z] of [[-3060,-1303],[-3061,-1320],[-3000,-1300],[6606,-3607],[-11963,-8760]]){
  console.log(x,z,sg.land(x,z),sg.ground(x,z),sg.cover(x,z),sg.inside(x,z)?.name,sg.road(x,z,120)?.f.name)
 }
}
