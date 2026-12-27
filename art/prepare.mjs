// Offline shader input preparation. CC0 inputs are listed in art/SOURCES.md.
// Store only the compact outputs in the source package.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {FloatType} from 'three'
const dir='test/output/material/',out='art/surfaces/'
mkdirSync(out,{recursive:true})
const ff=(args,input)=>execFileSync('ffmpeg',['-loglevel','error','-y',...args.split(' ')],{input,maxBuffer:128*1024*1024})
const byte=x=>Math.min(255,Math.max(0,Math.round(x)))
// A signed tangent-space normal in RG, albedo luminance in B. Use a
// single trilinear lookup per projection and preserve the island palette.
for(const [file,id,size,contrast] of [['rock_3','rock',1024,1.14],['seaside_rock','basalt',768,1.86],['weathered_planks','wood',768,1.74],['asphalt_02','asphalt',1024,1.98],['sand_03','sand',768,2.63]]){
 const raw=key=>ff('-i '+dir+file+'_'+key+'.jpg -vf scale='+size+':'+size+' -pix_fmt rgb24 -f rawvideo -')
 const b=raw('diff'),v=raw('nor_gl')
 let sum=0
 for(let i=0;i<b.length;i+=3)sum+=b[i+1]
 const mean=sum/(size*size)
 for(let i=0;i<b.length;i+=3){
   b[i+2]=byte(128+(b[i+1]-mean)*contrast)
   b[i]=byte(128+(v[i]-128)*1.21)
   b[i+1]=byte(128+(v[i+1]-128)*1.21)
 }
 ff('-f rawvideo -s '+size+'x'+size+' -pix_fmt rgb24 -i - -pix_fmt yuvj444p -q:v 4 -frames:v 1 '+out+id+'.jpg',b)
}
const {data,width:w,height:h}=new HDRLoader().setDataType(FloatType).parse(readFileSync(dir+'sky.hdr').buffer)
const pixels=Buffer.alloc(w*h*1.5)
const encode=x=>byte(255*Math.pow(1-Math.exp(-Math.pow(Math.max(0,x)*2.3,1.39)),1/2.2))
for(let i=0;i<w*h/2;i++){
 const red=data[i*4],green=data[i*4+1],blue=data[i*4+2]
 const l=.21*red+.72*green+.07*blue
 pixels[i*3]=encode(red*1.2-l*.22)
 pixels[i*3+1]=encode(green*1.2-l*.12)
 pixels[i*3+2]=encode(blue*1.19-l*.06)
}
ff('-f rawvideo -s '+w+'x'+h/2+' -pix_fmt rgb24 -i - -vf scale=6144:1536 -q:v 2 -frames:v 1 '+out+'sky.jpg',pixels)
