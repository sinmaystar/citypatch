// Stable hand and face shadows. Confirm that Three's PCF chunk matched
// and that at both sides of a texel boundary the bilinear kernel is
// centred, continuous and energy preserving. Optional game photographs
// compare high-frequency energy from the same direct-light diagnostic.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {ShaderChunk} from 'three'
import {closeShadows} from '../src/models/actors/gear-dermis.js'
const chunk=ShaderChunk.shadowmap_pars_fragment
const face=closeShadows(chunk,true),rig=closeShadows(chunk,false)
const firstShadow=face.slice(face.indexOf('float getShadow('),face.indexOf('float getShadow(',face.indexOf('float getShadow(')+1))
assert.ok(firstShadow.includes('1./144.'))
assert.equal(firstShadow.includes('interleavedGradientNoise'),false)
assert.equal((firstShadow.match(/texture\(shadowMap/g)||[]).length,9)
assert.ok(rig.includes('#ifdef ACTIVE_GARMENT'))
function weights(x){
 const cell=Math.floor(x),f=x-cell
 const a=4-3*f,b=1+3*f,out={}
 for(const [w,p] of [[a,(3-2*f)/a-2],[7,(3+f)/7],[b,f/b+2]]){
   const lo=Math.floor(p),right=p-lo
   out[cell+lo]=(out[cell+lo]??0)+(1-right)*w/12
   out[cell+lo+1]=(out[cell+lo+1]??0)+right*w/12
 }
 return out
}
let bias=0,switching=0
for(let i=-2047;i<2048;i++){
   const x=i/1024,values=Object.entries(weights(x))
   const total=values.reduce((a,[,w])=>a+w,0)
   const centre=values.reduce((a,[k,w])=>a+w*k,0)
   bias=Math.max(bias,Math.abs(x-centre))
   assert.ok(Math.abs(total-1)<1e-14)
   if(i%1024===0){
      const b=weights(x-1e-10)
      for(const [k,w] of values)switching=Math.max(switching,Math.abs(w-(b[k]??0)))
   }
}
assert.ok(bias<1e-12&&switching<1e-9)
console.log({bias,switching})
function assess(dir){
 const width=293,height=188
 const buf=execFileSync('ffmpeg',['-v','error','-i','test/output/sg-cars/'+dir+'/altis-009.jpg','-vf','format=gray,crop='+width+':'+height+':677:251','-pix_fmt','gray','-f','rawvideo','-'])
 assert.equal(buf.length,width*height)
 let count=0,energy=0
 const freq=[]
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=x+y*width
    if(buf[i]<20||buf[i]>236)continue
    const delta=Math.abs(buf[i]*4-buf[i+1]-buf[i-1]-buf[i+width]-buf[i-width])
    count++;energy+=delta**2
    freq.push(delta)
 }
 freq.sort((a,b)=>a-b)
 return {dir,count,rms:Math.sqrt(energy/count),median:freq[Math.floor(freq.length*.5)],p95:freq[Math.floor(freq.length*.95)]}
}
const args=process.argv.slice(2)
if(args.length>=2){
 const a=assess(args[0]),b=assess(args[1])
 console.log(a,b)
 if(args.includes('--strict'))assert.ok(b.rms<a.rms*.9&&b.count>a.count*.92)
}
