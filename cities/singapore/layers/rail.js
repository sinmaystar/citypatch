import {ferryGuest} from '../people/people.js'
import {light} from '../transit/rail-model.js'
import {CAR,DOORS,END,colors,ENGLISH,installRails,railPoint} from '../transit/rail-data.js'

const gate=({x,y,z,yaw,ref,shared})=>({x,y,z,yaw,ref,shared})
function signMounts(q){
  const end=q.route.span-9
  const boarding=q.route.count%2?CAR+DOORS[0]:CAR*.5+DOORS[2]
  return [-1,1].flatMap(dir=>{
    const offset=-dir*(q.edge+(q.side?.58:-.46))
    const face=dir*(q.side?-1:1),yaw=Math.atan2(face*q.rx,face*q.rz)
    return [-end,-boarding,boarding+.8,end].map(v=>{
      const [x,y,z]=railPoint(q,offset,v,2.015)
      return {x,y,z,yaw,width:1.56,height:.388,dir,layer:q.sub?q.route.layer:0}
    })
  })
}

const station=q=>{
  const {code,name,localizedName,aliases,index,x,y,z,fx,fz,rx,rz,yaw,d,w,deck,edge,stair,stairX,inner,outer,sub,side}=q
  return {code,name,zh:localizedName,aliases:aliases?.slice(),index,x,y,z,fx,fz,rx,rz,yaw,d,w,deck,edge,stair:stair&&{...stair},stairX,sub,side,halfLength:END,
    inner:Boolean(inner),outer:outer?{edge:outer.edge}:undefined,transfer:q.other?.code,
    entrance:gate(q.entrance),gates:q.gates.map(gate),signMounts:signMounts(q)}
}

export function layer(scene){
  const geometry=installRails(scene)
  return {
    lines:geometry.lines.map(line=>{
      const {id,name,count,sub,span,length,loopStart,loopEnd,tunnels,layer}=line
      return {id,name,count,sub,span,length,loopStart,loopEnd,tunnels:tunnels.map(pair=>[...pair]),layer,
        color:colors[id],english:ENGLISH[id],stations:line.stations.map(station),
        sample:(d,side,out)=>line.at(d,side,out)}
    }),
    guest:ferryGuest,cast:pose=>scene.submitGuest(pose),
    stationLight:light
  }
}
