// Check actual IndexedDB exports. Keep 1:1 crops lossless and separate
// from the whole unretouched print. Append other test run names to inspect
// an individual iteration without changing the default review matrix.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

const runs=process.argv.slice(2)
if(!runs.length)runs.push('PairFinal','PairAngle','PairLong','PairOblique','PairWalk','PocketFinal')
const dst='test/output/sg-people/PhotoSeal'
mkdirSync(dst,{recursive:true})
const summary=[]
const run=args=>{
   const ff=spawnSync(process.env.FFMPEG||'ffmpeg',['-y','-loglevel','error','-threads','2','-filter_complex_threads','2',...args])
   if(ff.status)console.log(ff.stderr?.toString())
   assert.equal(ff.status,0)
}
for(const name of runs){
  assert(/^[a-zA-Z0-9_-]+$/.test(name))
  const dir='test/output/sg-hunt/'+name
  const {results}=JSON.parse(readFileSync(dir+'/session.json'))
  assert.equal(results.length,3)
  const pictures=[],crop=[],whole=[]
  for(const [i,{index,frame,fail,end}] of results.entries()){
    const id=index.id
    assert.ok(fail.request&&Math.hypot(fail.request.x-index.partners[0][0],
      fail.request.z-index.partners[0][2])<.4,'portrait request at '+id)
    assert.equal(end.record[id],end.score)
    assert.ok(end.full.sync&&end.sync&&end.full.size>3000)
    const {width:W,height:H}=end.full
    assert(W>=380&&H>=460)
    const faces=end.shutter
    assert.equal(faces.length,2)
    assert.ok(faces.every(f=>f.open>.994&&f.focus< -1&&f.gesture>.9))
    const cx=W*.25*(2+faces[0].face[0]+faces[1].face[0])
    const cy=H*.5*(1-Math.max(...faces.map(f=>f.face[1])))
    const left=Math.round(Math.max(0,Math.min(W-380,cx-190)))
    const top=Math.round(Math.max(0,Math.min(H-460,cy-68)))
    pictures.push('-i',dir+'/'+id+'-print.jpg')
    crop.push('['+i+':v]format=rgb24,crop=380:460:'+left+':'+top+'[m'+i+']')
    whole.push('['+i+':v]scale=480:-2,format=rgb24[m'+i+']')
    summary.push({name,id,score:end.score,width:W,height:H,wait:frame.delay/60,bytes:end.full.size,blinkPhase:faces.map(w=>w.beat),open:faces.map(w=>w.open)})
  }
  const combine=(filters,out)=>run([...pictures,'-filter_complex',filters.join(';')+';[m0][m1][m2]hstack=inputs=3[v]','-map','[v]','-frames:v','1','-threads','2',dst+'/'+name+out+'.png'])
  combine(crop,'')
  combine(whole,'-full')
  console.log(name,results.map(({end})=>end.score).join(' / '),results.map(({frame})=>(frame.delay/60).toFixed(2)).join(' / '))
}
if(runs.length>=5){
 const read=runs.flatMap(t=>['-i',dst+'/'+t+'.png'])
 run([...read,'-filter_complex',runs.map((t,i)=>'['+i+':v]').join('')+'vstack=inputs='+runs.length+'[v]','-map','[v]','-frames:v','1','-threads','2',dst+'/matrix.png'])
 writeFileSync(dst+'/export.json',JSON.stringify(summary,null,2))
}
