import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {PNG} from 'pngjs'
import {digest} from '../build/site.mjs'

// Read composited browser frames. No game hook, simulated time, position setter
// or deterministic replay. Capture itself costs frames on a software renderer.
export async function recordApproach(ui,walk,inspect){
  if(process.env.CITYPATCH_MOTION!=='1')return walk()
  const {p,root,report}=ui
  const session=await p.context().newCDPSession(p)
  const dir=join(root,'motion')
  mkdirSync(dir)
  const frames=[]
  const take=({data,metadata,sessionId})=>{
    void session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    if(frames.length>=480)return
    const name=String(frames.length+1).padStart(4,'0')+'.png'
    const bytes=Buffer.from(data,'base64')
    writeFileSync(join(dir,name),bytes)
    frames.push({name,time:metadata.timestamp,sha256:digest(bytes)})
  }
  session.on('Page.screencastFrame',take)
  try {
    await session.send('Page.startScreencast',{format:'png',everyNthFrame:1,maxWidth:704,maxHeight:736})
    await walk()
  }finally{
    await session.send('Page.stopScreencast').catch(()=>{})
    session.off('Page.screencastFrame',take)
    await session.detach()
    report.effects.motion={frames}
  }
  assert(frames.length>=6,'Fewer than 6 frames of the approach. Check the recording manually.')
  let prev
  for(const frame of frames){
    const image=PNG.sync.read(readFileSync(join(dir,frame.name)))
    inspect?.(image,frame)
    const {data,width,height}=image
    const samples=[]
    let change=0,sum=0,sq=0
    for(let y=1;y<height;y+=5)for(let x=1;x<width;x+=5){
      const i=4*(y*width+x)
      const value=.21*data[i]+.72*data[i+1]+.07*data[i+2]
      if(prev)change+=Math.abs(value-prev[samples.length])
      sum+=value
      sq+=value*value
      samples.push(value)
    }
    frame.change=+(change/samples.length).toFixed(2)
    frame.mean=+(sum/samples.length).toFixed(2)
    frame.contrast=+Math.sqrt(sq/samples.length-(sum/samples.length)**2).toFixed(2)
    assert(frame.contrast>5,'Flat frame '+frame.name)
    prev=samples
  }
  const peak=frames.reduce((a,b)=>a.change>b.change?a:b)
  const largestGap=Math.max(...frames.slice(1).map((f,i)=>f.time-frames[i].time))
  Object.assign(report.effects.motion,{peak:peak.name,change:peak.change,largestGap})
  console.log('MOTION',frames.length,'frames. Inspect around',peak.name,'· largest gap (s)',largestGap.toFixed(3))
}
