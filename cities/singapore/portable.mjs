// Build the smaller datasets on the publisher's machine. An iPhone cannot
// afford to expand the entire source raster to shrink it after download.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {stableGzip} from '../../tools/build/compression.mjs'
import survey from './survey.json' with {type:'json'}
import {packMesh} from '../../tools/build/mesh-planes.mjs'
import {heritageLayout} from './mesh-packets.mjs'

export function reduceSurface(cover,distant,width,height,stride){
 const area=width*height
 if(width%stride||height%stride||cover.length!==area||distant.length!==2*area)throw Error('Inconsistent surface grids')
 const cells=area/(stride*stride)
 const data=Buffer.alloc(cells*3)
 let k=0
 for(let y=0;y<height;y+=stride)for(let x=0;x<width;x+=stride){
   let green=0,light=0,valid=0,path=0,roof=0
   for(let z=y;z<y+stride;z++)for(let i=z*width+x;i<z*width+x+stride;i++){
     const sample=cover[i]
     if(sample){green+=sample>>4;light+=sample&15;valid++}
     path+=distant[i];roof+=distant[area+i]
   }
   // Don't average the packed vegetation and brightness nibbles together.
   if(valid)data[k]=Math.round(green/valid)<<4|Math.round(light/valid)
   data[cells+k]=Math.round(path/(stride*stride))
   data[2*cells+k++]=Math.round(roof/(stride*stride))
 }
 return data
}

// Keep the exact silhouette and the original batch boundaries. The complete
// local detail is still available to a visitor approaching the building.
export function skyline(raw){
 let cursor=raw.indexOf(10)+1
 const header=JSON.parse(raw.toString('utf8',0,cursor))
 const rows=[],body=[]
 for(const row of header.batches){
   const [band,n,faces]=row
   const end=cursor+n*6+faces*(n<65536?10:16)
   if(!band){rows.push(row);body.push(raw.subarray(cursor,end))}
   cursor=end
 }
 if(cursor!==raw.length)throw Error('Invalid monument stream')
 if(!rows.length)return null
 const bytes=Buffer.concat([Buffer.from(JSON.stringify({...header,batches:rows})+'\n'),...body])
 return packMesh(bytes,heritageLayout(bytes))
}

export function portable(output){
 if(!output)return null
 const root='cities/singapore/',dir=root+'art/sg-heritage/'
 const read=name=>gunzipSync(readFileSync(name+'.gz'))
 const {width,height}=survey.grid,stride=4
 const grid=reduceSurface(read(root+'geo/material'),read(root+'geo/distant'),width,height,stride)
 const surface='/'+output.asset('surface-small.gz',stableGzip(grid))
 const shells={}
 for(const file of readdirSync(dir).sort()){
   if(!file.endsWith('.gz'))continue
   const key=file.slice(0,-3)
   const raw=read(dir+key)
   const {x,z}=JSON.parse(raw.toString('utf8',0,raw.indexOf(10)))
   if(!x&&!z)continue // Instanced shop-house components are already shared.
   const bytes=skyline(raw)
   if(bytes)shells[key]='/'+output.asset(key+'-outline.gz',bytes)
 }
 return {stride,surface,shells}
}
