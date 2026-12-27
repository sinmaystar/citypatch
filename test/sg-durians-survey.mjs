// The article and floor guides establish the programme. Calibrate the plan
// directly against OSM polygons in the same projected map as game physics.
import {Singapore} from '../cities/singapore/map/data.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const x0=-2921,z0=-1610
const local=f=>({type:f.type,flag:f.flags,height:f.h,base:f.bot,name:f.name,x:+(f.x-x0).toFixed(4),z:+(f.z-z0).toFixed(4),
  pts:Array.from({length:f.pts.length/2},(_,i)=>[f.pts[2*i]-x0,f.pts[2*i+1]-z0])})
const near=f=>f.right>x0-162&&f.left<x0+162&&f.top<z0+141&&f.bottom>z0-146
const buildings=sg.buildings.filter(near).map(local),ways=sg.ways.filter(near).map(local)
const info={x0,z0,buildings,ways}
const waterline=[]
for(let i=-165;i<=165;i+=2){
 let z=154
 for(;z>0;z-=.25)if(sg.land(x0+i,z0+z)>0)break
 waterline.push([i,z])
}
info.waterline=waterline
writeFileSync('cities/singapore/art/sg-durians/survey.json',JSON.stringify(info))
const box=f=>{
  const x=f.pts.map(p=>p[0]),z=f.pts.map(p=>p[1])
  return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)].join(' ')
}
for(const [i,f] of buildings.entries())console.log(i,f.type,f.flag,f.name,f.base,f.height,'|',box(f),f.pts.length)
for(const [i,f] of ways.entries())if(f.name||f.flag&32)console.log('path',i,f.name,f.flag,f.height,box(f))
