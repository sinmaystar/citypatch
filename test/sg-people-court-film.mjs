// Use the native frames from sg-hunt-play basketMotionStrict. Verify
// adjacent-frame pose and luminance differences before the review export.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [tag='BasketHD']=process.argv.slice(2)
const dir='test/output/sg-hunt/'+tag
const index=JSON.parse(readFileSync(join(dir,'actions.json')))
const walking=!!index.stroll
const fields=[]
const clips=[]
const run=args=>{
   const q=spawnSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-threads','3',...args],{cwd:dir,maxBuffer:1024*1024*96})
   if(q.status)console.log(q.stderr?.toString().slice(-990))
   assert.equal(q.status,0);return q.stdout
}
for(const [clip,track] of Object.entries(index)){
    const w=192,h=108,n=w*h
    const bytes=run(['-i',clip+'%03d.jpg','-vf','scale='+w+':'+h+',format=gray','-f','rawvideo','-'])
    assert.equal(bytes.length,track.length*n)
    let peak=0,step=0,relativeHand=0,jerk=0,luma=0,delta=0,lumaAt=0,strideAt=0,black=255,white=0
    const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
    for(let i=0;i<track.length;i++){
       fields.push('file '+clip+String(i).padStart(3,'0')+'.jpg')
       let sum=0,rel=0
       for(let k=0;k<n;k++){
          const z=bytes[n*i+k]
          sum+=z
          if(i)rel+=Math.abs(z-bytes[n*(i-1)+k])
       }
       const current=sum/n
       black=Math.min(black,current);white=Math.max(white,current)
       if(i){
          if(Math.abs(current-luma)>delta){delta=Math.abs(current-luma);lumaAt=i}
          if(rel/n>peak){peak=rel/n;strideAt=i}
          for(const [j,hand] of track[i].wrists.entries()){
             const p=track[i-1].wrists[j]
             step=Math.max(step,dist(p,hand))
             // Compare arm swing in the character's translating frame.
             // At full speed the runner advances 15 cm per 60 Hz tick,
             // in addition to the movement of the hand itself.
             if(walking){
                const delta=track[i].p.map((x,d)=>x-track[i-1].p[d])
                relativeHand=Math.max(relativeHand,dist(p.map((x,d)=>x+delta[d]),hand))
             }
             if(i>1)jerk=Math.max(jerk,dist(hand.map((x,k)=>x+track[i-2].wrists[j][k]),p.map(x=>x*2)))
          }
       }
       luma=current
    }
    const stats={clip,n:track.length,step,relativeHand,jerk,delta,lumaAt,peak,strideAt,black,white}
    clips.push(stats);console.log(clip,stats)
    if(process.argv.includes('--strict')){
       assert.ok(delta<6&&black>12&&peak<24)
       assert.ok(walking?relativeHand<.16:step<.25)
    }
}
writeFileSync(join(dir,'film.json'),JSON.stringify(clips,null,2))
writeFileSync(join(dir,'film.list'),fields.join('\n')+'\n')
if(process.argv.includes('--encode')){
   // The source is captured at 60 Hz. Keep all original frames in
   // either the native-speed walking pass or the half-speed replay.
   const realtime=process.argv.includes('--realtime')
   run(['-f','concat','-safe','0','-r',realtime?'60':'30','-i','film.list','-fps_mode','passthrough',
       '-an','-vcodec','libx264','-preset','veryfast','-threads','3','-crf','17',
       '-pix_fmt','yuv420p','-movflags','faststart',realtime?'street-follow.mp4':walking?'street-replay.mp4':'court-replay.mp4'])
}
