// Full-speed facial motion, taken through the live game renderer.
// Confirm every frame, lighting change, blink and turn before encoding.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const dir='test/output/sg-hunt/'+(process.argv[2]??'GreetingSeal')
const poses=JSON.parse(readFileSync(join(dir,'poses.json')))
const run=args=>{
  const q=spawnSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-threads','3',...args],{cwd:dir,maxBuffer:1024*1024*96})
  if(q.status)console.log(q.stderr?.toString().slice(-630))
  assert.equal(q.status,0)
  return q.stdout
}
const w=256,h=144,n=w*h
const mono=run(['-i','face%03d.jpg','-vf','scale='+w+':'+h+',format=gray','-f','rawvideo','-'])
assert.equal(poses.length,312)
assert.equal(mono.length,poses.length*n)
let light,delta=0,gap=0,drift=0,spike=0,when=0,shift=0,focus=0,both=0,carry=0
const blinks=[[],[]],shut=[0,0],nearest=[1,1]
for(const [i,q] of poses.entries()){
   const p=poses[i-1]
   let sum=0,diff=0,sumNoise=0,count=0
   if(q.faces.every(v=>v.focus< -1))focus++
   if(q.faces.every(v=>v.blink>.739))both++
   for(const [j,a] of q.faces.entries()){
      assert.ok(a.shown)
      if(a.blink>.412){
         if(!shut[j])blinks[j].push({start:i,length:0})
         blinks[j].at(-1).length++
         shut[j]++
      }else shut[j]=0
      nearest[j]=Math.min(nearest[j],a.focus)
      if(p){
         const b=p.faces[j]
         const eye=Math.hypot(a.dx-b.dx,a.dy-b.dy)
         const axis=Math.abs(a.yaw-b.yaw)
         if(eye>gap)gap=eye
         if(axis>shift)shift=axis
      }
   }
   if(i)drift=Math.max(drift,Math.hypot(...p.cam.map((x,j)=>x-q.cam[j])))
   for(let k=0;k<n;k++){
      const j=n*i+k
      sum+=mono[j]
      if(i>0)diff+=Math.abs(mono[j]-mono[j-n])
      if(i>1&&k>w*19&&k<n-w*21){
          sumNoise+=Math.abs(mono[j]+mono[j-2*n]-2*mono[j-n])
          count++
      }
   }
   sum/=n
   if(i){
     delta=Math.max(delta,Math.abs(sum-light))
     if(diff/n>spike){spike=diff/n;when=i}
   }
   if(count)carry=Math.max(carry,sumNoise/count)
   light=sum
}
const stats={frames:poses.length,seconds:poses.length/60,focus,both,blinks,nearest,
   irisStepMm:gap*1000,yawStep:shift,cameraMm:drift*1000,lumaDelta:delta,meanPixelDelta:spike,peakAt:when,temporal:carry}
console.log(JSON.stringify(stats,null,2))
writeFileSync(join(dir,'film.json'),JSON.stringify(stats,null,2))
if(process.argv.includes('--strict')){
   assert.ok(delta<1.859&&spike<14.27&&carry<19)
   assert.ok(gap<.00071&&both===0)
   assert.ok(focus>=296)
   assert.ok(blinks.every(a=>a.length>0&&a.every(b=>b.length>=3&&b.length<=14)))
}
if(process.argv.includes('--encode')){
   run(['-framerate','60','-i','face%03d.jpg','-fps_mode','passthrough','-an','-vcodec','libx264',
       '-preset','veryfast','-threads','3','-crf','16','-pix_fmt','yuv420p','-movflags','faststart','greeting.mp4'])
}
