// Build the smaller datasets on the publisher's machine. An iPhone cannot
// afford to expand the entire source raster to shrink it after download.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {stableGzip} from '../../tools/build/compression.mjs'
import survey from './survey.json' with {type:'json'}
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

export function portable(output){
 if(!output)return null
 const root='cities/singapore/'
 const read=name=>gunzipSync(readFileSync(name+'.gz'))
 const {width,height}=survey.grid,stride=4
 const grid=reduceSurface(read(root+'geo/material'),read(root+'geo/distant'),width,height,stride)
 const surface='/'+output.asset('surface-small.gz',stableGzip(grid))
 return {stride,surface}
}
