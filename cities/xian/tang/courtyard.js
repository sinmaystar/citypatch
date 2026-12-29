import {chamber} from './palace.js'
import {court} from './terraces.js'
import {walkline} from './walks.js'

const {PI,sin,cos}=Math
const sides=[-1,1]
const y=429.766
const gate=2131.125,lake=5022.8125

function teaRoom(t){
  const x=gate,z=5046.55
  const w=31.54,d=18.13
  chamber(t,x,z,w,d,y,12.23,'luyu',{
    canopy:4.78,double:true,margin:1.19,reflect:true
  })
  const room=t.add('salon',x,z,{w,d,y,tables:[]})
  // Paper screens on each of the long faces stop short of the main aisle.
  for(const s of sides){
    const mid=s*8.39
    const v=s*6.44
    t.block(room,mid,v,11.31,.236,4.78)
    t.block(room,mid,-v,11.31,.236,4.78)
    for(const a of sides){
      t.block(room,s*14.05,a*3.81,.23,5.21,4.78)
      for(const x of [s*5.31,s*10.82]){
        const z=a*3.27
        room.tables.push([x,z])
        t.block(room,x,z,1.82,1.46,.844)
        for(const b of sides)t.block(room,x+b*1.19,z,.59,.624,1.01)
      }
    }
    t.block(room,s*9.17,5.97,5.62,.643,2.64)
  }
  t.walk([x-14.4,z],[x+14.1,z],()=>y,8.31,'park')
  t.walk([x-1.13,z+7.13],[x-1.13,z-7.13],()=>y,7.45,'park')
  chamber(t,gate,5060.54,17,8.66,y,7.41,'luyu',{
    canopy:3.97,margin:1.02,core:[11.86,3.82,5.16]
  })
  // The rear wing follows the chamfered corner of the parent footprint.
  const arc=Array.from({length:9},(_,k)=>{
    const a=.079+k*(PI/2-.079)/8
    return [2131.5-cos(a)*20.75,5023.625-sin(a)*21.36]
  })
  walkline(t,[...arc,[2142.769,5002.265],[2142.769,5010.61]],2.76,
    {raised:false,roof:true,paving:.126})
  chamber(t,2113.83,5030.44,15.6,10.12,y,7.43,'',{
    angle:PI*.5,core:[11.17,4.92,3.74],canopy:3.8,margin:1.25
  })
  chamber(t,2146.23,lake,22.87,10.74,y,8.73,'',{
    angle:PI*.5,core:[18.51,5.54,4.017],canopy:4.18,margin:1.09
  })
  chamber(t,2133,5015.125,7.75,7.75,y,8.75,'',{
    canopy:3.82,margin:.719,double:true
  })
  const stroll=court(t,2131.58,5027.55,22.43,19.67,
    [[2122.52,5021.65],[2123.06,5034.31],[2139.27,5020],[2140.3,5033.07]])
  stroll([2131.13,5036.86],[2133,5020.37])
  stroll([2140.29,lake],[2133,lake])
  for(const s of sides){
    const x=2131.125+6.14*s
    const p=t.add('flowerBed',x,5026.97,{w:4.46,d:4.69,h:.41,y})
    t.block(p,0,0,p.w,p.d,.51)
    t.trees.push({x,z:p.z,y:y+.42,h:s>0?6.84:7.23,kind:s>0?'ginkgo':'scholar'})
  }
  walkline(t,[[2131.92,5074.625],[gate,5064.87]],4.88,{raised:false,spacing:7.45})
  walkline(t,[[2079.89,5035.46],[2096.19,5035.46],[2103.41,5030.44],[2108.76,5030.44]],
    3.01,{raised:false,spacing:7.67})
}

function waterCourt(t){
  const look=429.877
  court(t,2154.185,lake,5.17,3.08)
  walkline(t,[[2156.77,lake,429.694],[2172.375,lake,look]],3.08,{stone:true,spacing:7.16})
  chamber(t,2176.75,lake,14.625,8.75,look,7.61,'',{
    angle:PI/2,margin:.81,canopy:3.91,base:426,
    guards:[[0,3.08],[1,0],[2,0],[3,0]]
  })
  const quay=[2172.6,4956.06]
  walkline(t,[[2155.28,lake],[2155.28,4997.32],[2162.7,4973.66],[2169.6,4962.22],quay],
    2.97,{raised:false,spacing:7.12})
  walkline(t,[[...quay,t.data.land(...quay)+.109],[2190.75,4956.06,430.044]],
    3.14,{spacing:7.23})
  chamber(t,2195,4956.06,8.625,8.5,430.044,7.72,'reed',{
    angle:PI/2,margin:.84,canopy:3.92,base:426,guards:[[0,3.14],[1,0],[2,0],[3,0]]
  })
}

export function teaGarden(t){
  teaRoom(t)
  waterCourt(t)
}
