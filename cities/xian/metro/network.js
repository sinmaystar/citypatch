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

function boards(q,layer){
  const mounts=[]
  for(const dir of [-1,1]){
    if(dir===1&&q.terminal||dir===-1&&!q.index)continue
    const u=-dir*(EDGE-.49)
    for(const v of [-54,-13.8,14.87,54]){
      mounts.push({dir,layer,x:q.x+u*q.rx+v*q.fx,z:q.z+u*q.rz+v*q.fz,y:q.y+2.32,
        yaw:atan2(dir*q.rx,dir*q.rz),width:1.96,height:.47})
    }
  }
  return mounts
}

function gate({x,y,z,yaw,ref}){return {x,y,z,yaw,ref}}

function alignment(data,{number,stations:source,points,colour},i){
  const layer=i+6,id=String(number)
  const name=t('line',{number}),english=en.line.replace('{number}',id)
  const length=source.at(-1).d
  const point=new Float64Array(4)
  const stations=source.map((row,index)=>{
    frame(points,row.d,point)
    const [x,z,dx,dz]=point,len=hypot(dx,dz)
    const gates=data.metro.stops.get(row.code).map(gate)
    const q={code:row.code,name:row.english,zh:row[language],local:row.name,
      aliases:[...new Set(channels.map(key=>row[key]))],index,d:row.d,x,z,
      y:data.land(x,z)-26-(i%3)*7,fx:dx/len,fz:dz/len,rx:-dz/len,rz:dx/len,
      yaw:atan2(dx,-dz),w:TRACK,deck:EDGE,edge:EDGE,halfLength:SPAN,
      stairX:0,stair:{start:-SPAN+.96,end:-SPAN+11,width:2.91,height:-3.925},
      terminal:index===source.length-1,sub:true,side:false,entrance:gates[0],gates}
    q.signMounts=boards(q,layer)
    return q
  })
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
    profile(stations,d,out)
    return out
  }
  return {id,name,english,layer,stations,length,sample,color:parseInt(colour,16),count:6,
    span:SPAN,sub:true,tunnels:[[start,length-start]]}
}

export function alignments(data){
  const lines=survey.lines.map((line,i)=>alignment(data,line,i))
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
