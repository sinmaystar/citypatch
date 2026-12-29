import {locale,translator} from '../../../src/engine/locale.js'
import en from '../locales/plugins/rail/en.json' with {type:'json'}
import cn from '../locales/plugins/rail/zh-CN.json' with {type:'json'}
import tw from '../locales/plugins/rail/zh-TW.json' with {type:'json'}
import survey from './alignments.json' with {type:'json'}

const {floor,atan2,hypot,min,max}=Math
const t=translator('city:xian:rail',{en,'zh-CN':cn,'zh-TW':tw})
// Shared rail vehicle dimensions, in metres. A platform is straight and
// level beyond both leading bogies, including the reversing buffer stops.
export const CAR=23.11,DECK=1.132,TRACK=7.72,EDGE=TRACK-1.719,SPAN=3*CAR+5.47
const channels=['english','name','traditional']
const language=channels[['en','zh-CN','zh-TW'].indexOf(locale)]
const {step,start}=survey
function interpolate(p,k,u,out){
  const a=p[k-1],b=p[k],c=p[k+1],d=p[k+2]
  for(let j=0;j<2;j++){
    const v=.5*(c[j]-a[j])
    const w=2*c[j]+a[j]-2.5*b[j]-.5*d[j]
    const r=c[j]-b[j]-w-v
    out[j]=b[j]+u*(v+u*(w+u*r))
    out[j+2]=v+u*(2*w+u*3*r)
  }
}

function frame(points,d,out){
  const pos=(d-start)/step,k=max(1,min(points.length-3,floor(pos)))
  interpolate(points,k,pos-k,out)
}

// A symmetric grade joins two flat station boxes. Work in distances along
// the alignment so that both the train and the tunnel follow the same rise.
function profile(stations,d,out){
  let lo=0,hi=stations.length-1
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(stations[mid].d<=d)lo=mid
    else hi=mid
  }
  const a=stations[lo],b=stations[hi]
  const length=b.d-a.d-2*SPAN
  const u=min(1,max(0,(d-a.d-SPAN)/length))
  const dy=b.y-a.y
  out.y=a.y-DECK+dy*u*u*(3-2*u)
  out.pitch=6*dy*u*(1-u)/length
}

function boards(q,layer,ring){
  const mounts=[]
  for(const dir of [-1,1]){
    if(!ring&&(dir===1&&q.terminal||dir===-1&&!q.index))continue
    const u=-dir*(EDGE-.256)
    for(const v of [-54,-13.8,17.1,54]){
      mounts.push({dir,layer,x:q.x+u*q.rx+v*q.fx,z:q.z+u*q.rz+v*q.fz,y:q.y+2.39,
        yaw:atan2(dir*q.rx,dir*q.rz),width:1.78,height:.414})
    }
  }
  return mounts
}

// Underground levels are simulated. Keep a whole station box between
// interchanging platforms and at least 10 m between a deck and the DEM.
// A smoothstep gradient peaks at 1.5 times the mean, hence the 2.4% cap.
function levelsFor(data,stations,points,loopEnd,earlier){
  const pos=new Float64Array(4)
  const n=stations.length,segments=loopEnd?n:n-1
  for(const q of stations){
    const above=earlier.get(q.local)
    if(above&&hypot(above.x-q.x,above.z-q.z)<160)q.y=min(q.y,above.y-8.6)
    earlier.set(q.local,q)
  }
  const cap=[]
  for(let i=0;i<segments;i++){
    const a=stations[i],b=stations[(i+1)%n],end=b.d||loopEnd
    const length=end-a.d-2*SPAN
    cap.push(.024*length)
    let drop=0
    for(let d=a.d;d<end;d+=step){
      frame(points,d,pos)
      const u=min(1,max(0,(d-a.d-SPAN)/length))
      const y=a.y+(b.y-a.y)*u*u*(3-2*u)
      drop=max(drop,y+10-data.land(pos[0],pos[1]))
    }
    a.y-=drop
    b.y-=drop
  }
  // On a ring a new low point can propagate across the join.
  for(let pass=0;pass<(loopEnd?2:1);pass++){
    for(let i=0;i<segments;i++){
      const b=stations[(i+1)%n]
      b.y=min(b.y,stations[i].y+cap[i])
    }
    for(let i=segments-1;i>=0;i--){
      const a=stations[i]
      a.y=min(a.y,stations[(i+1)%n].y+cap[i])
    }
  }
  return loopEnd?[...stations,{...stations[0],d:loopEnd}]:stations
}

function alignment(data,{number,stations:source,points,colour,loopEnd},i,earlier){
  const layer=i+6,id=String(number)
  const name=t('line',{number}),english=en.line.replace('{number}',id)
  const length=loopEnd||source.at(-1).d
  const point=new Float64Array(4)
  const stations=source.map((row,index)=>{
    frame(points,row.d,point)
    const [x,z,dx,dz]=point,len=hypot(dx,dz)
    const gates=data.metro.stops.get(row.code).map(({x,y,z,yaw,ref,indoor})=>({x,y,z,yaw,ref,indoor}))
    const q={code:row.code,name:row.english,zh:row[language],local:row.name,
      lineIds:data.metro.stops.get(row.code)[0].lines,
      aliases:[...new Set(channels.map(key=>row[key]))],index,d:row.d,x,z,
      y:data.land(x,z)-24,fx:dx/len,fz:dz/len,rx:-dz/len,rz:dx/len,
      yaw:atan2(dx,-dz),w:TRACK,deck:EDGE,edge:EDGE,halfLength:SPAN,
      stairX:0,stair:{start:-SPAN+.96,end:-SPAN+11,width:2.91,height:-3.925},
      terminal:!loopEnd&&index===source.length-1,sub:true,side:false,entrance:gates[0],gates}
    return q
  })
  const levels=levelsFor(data,stations,points,loopEnd,earlier)
  for(const q of stations)q.signMounts=boards(q,layer,loopEnd)
  function sample(d,side=0,out={}){
    frame(points,d,point)
    const dx=point[2],dz=point[3],len=hypot(dx,dz)
    out.fx=out.rz=dx/len
    out.fz=dz/len
    out.rx=-out.fz
    out.x=point[0]+side*TRACK*out.rx
    out.z=point[1]+side*TRACK*out.rz
    out.w=TRACK
    out.yaw=atan2(dx,-dz)
    profile(levels,d,out)
    return out
  }
  return {id,name,english,layer,stations,length,sample,color:parseInt(colour,16),count:6,
    span:SPAN,loopStart:0,loopEnd,sub:true,tunnels:[[start,length-start]]}
}

export function alignments(data){
  const earlier=new Map()
  const lines=survey.lines.map((line,i)=>alignment(data,line,i,earlier))
  const interchanges=new Map()
  for(const line of lines)for(const stop of line.stations){
    if(!interchanges.has(stop.local))interchanges.set(stop.local,[])
    interchanges.get(stop.local).push(stop)
  }
  for(const list of interchanges.values())if(list.length>1){
    for(const [i,q] of list.entries())q.transfer=list[(i+1)%list.length].code
  }
  return lines
}
