/** Small read-only fixture for studying the building stream independently of play. */
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import {Singapore} from '../cities/singapore/map/data.js'
export const sg = new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
export const city=sg.buildings
export function ext(f){
 let x1=1e6,x2=-1e6,z1=1e6,z2=-1e6,a=0
 for(let i=0,j=f.pts.length-2;i<f.pts.length;j=i,i+=2){
   let x=f.pts[i],z=f.pts[i+1]
   x1=Math.min(x1,x);x2=Math.max(x2,x);z1=Math.min(z1,z);z2=Math.max(z2,z);a+=f.pts[j]*z-f.pts[j+1]*x
 }
 return [Math.round(f.x),Math.round(f.z),[x1,x2,z1,z2].map(Math.round).join(','),Math.round(a/2),f.type,f.h+'/'+f.bot,f.flags,f.name].join(' ')
}
if(import.meta.main){const [q='',z,r=100]=process.argv.slice(2);for(const f of city)if(q==='special'?f.flags&1:q==='tall'?f.h>=165:z?Math.hypot(f.x-q,f.z-z)<+r:new RegExp(q,'i').test(f.name))console.log(ext(f))}
