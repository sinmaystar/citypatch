import survey from '../geo/passage.json' with {type:'json'}
import {frame,hall,footpaths} from './hall.js'

const {abs,max,min,hypot}=Math
const profile=[1.086,1.149,1.309,1.528,1.861,2.24,2.584,2.877,3.089,3.21,
  3.28,3.31,3.33,3.34,3.34,3.34,3.34,3.34,3.34]

function shelter(data,f){
  const {len,half,level}=f
  const span=half+.084
  const ribs=profile.map((height,i)=>{
    const t=len*i/(profile.length-1)
    return {t,y:level(t)+height}
  })
  const camber=c=>.103*(1-(c/span)**2)
  const sections=[]
  for(let i=1;i<ribs.length;i++){
    const a=ribs[i-1],b=ribs[i]
    const base=min(a.y,b.y)-.14,height=max(a.y,b.y)-base+.145
    const cap=data.obstacle(f.rect(a.t,b.t,-span,span),base,height,.047)
    cap.platform=true
    cap.roofY=(x,z)=>a.y+(b.y-a.y)*(f.along(x,z)-a.t)/(b.t-a.t)+camber(f.across(x,z))+.037
    for(const side of [-1,1]){
      const low=level(a.t)+.96
      const post=data.obstacle(f.rect(a.t,b.t,side*half,side*(span+.044)),low,base+height-low)
      post.roofY=(x,z)=>cap.roofY(x,z)
    }
    sections.push({a,b,i})
  }
  data.obstacle(f.rect(len-.09,len+.09,-half,half),f.street,3.369,2.593)
  return {sections,ribs,camber,span}
}

export function installPassage(data){
  const base=data.grade(-60.625,-1.3125)-5.65
  const passage=hall(data,survey,base,id=>id==='tower'?.158:id==='west'?.133:.041)
  const {stairs}=passage
  for(const f of stairs)if(f.id==='south'||f.id==='hotel'||f.id==='southeast')f.shelter=shelter(data,f)
  const rails=survey.gates.map(({code,ref,position,end})=>{
    const line=frame(position,end)
    const [x,z]=line.point(1.92,0)
    data.obstacle(line.rect(7.14,7.83,-2.71,2.71),base,2.54,.015).platform=true
    return {line,x,z,code,ref,y:base,indoor:true,yaw:line.yaw}
  })
  const tracks=survey.tracks.flatMap(pts=>pts.slice(1).map((p,i)=>{
    // The survey ends at the back wall. Stop the guide strip and the
    // pedestrian route at the face of the ticket barriers.
    const gate=rails.find(g=>hypot(g.line.along(...p)-g.line.len,g.line.across(...p))<.01)
    return frame(pts[i],gate?gate.line.point(7.14,0):p)
  }))
  return data.passage={...passage,rails,tracks,paths:footpaths(tracks,base)}
}
