import assert from 'node:assert/strict'
import {Survey,index} from '../../src/engine/survey/data.js'
import {supports,underside} from '../../cities/xian/geo/supports.js'
import lines from '../../cities/xian/overhead/lines.json' with {type:'json'}

const x=32768,z=32768
function fixture(roadWidth=11){
  const grid={x,z,width:64,height:64,step:8}
  const data=new Survey(new Uint8Array(8200),{grid,projection:{lon:109,lat:34,east:92000,north:111000}})
  data.land=()=>400
  data.roadY=f=>f.profile?408:400.065
  data.turnouts=[]
  data.overhead={tiles:new Map(),sites:[{x:x+160,z,c:1,s:0,halt:0,center:[-2.5,2.5],line:5,w:38}]}
  const rails=new Map()
  function way(v,length,h,type,details){
    const right=x+length,top=z+v
    const f={pts:Float32Array.of(x,top,right,top),h,type,flags:0,left:x,right,top,bottom:top,...details}
    data.ways.push(f)
    return f
  }
  for(const side of [-2.5,2.5]){
    const f=way(side,320,2.68,22,{name:lines[5],rapid:5,flags:1,profile:{}})
    index(rails,f,19)
  }
  if(roadWidth)index(data.lines,way(0,320,roadWidth,17),roadWidth/2+.4)
  way(100,128,7,17,{profile:{ramp:true}})
  function block(a,b){
    data.obstacle([x+a,z+99,x+b,z+99,x+b,z+101,x+a,z+101],400,4)
  }
  // The first column has to move back 6.08 m. Neither the building
  // over the second site nor the station yard can take a pier.
  block(12,15)
  block(32,51)
  data.stations={overTracks:(u,v)=>v===z+100&&u>x+85&&u<x+107}
  return {data,rails}
}
for(const width of [0,11]){
  const {data,rails}=fixture(width)
  const tiles=supports(data,rails)
  const all=[...tiles.values()].flat()
  const posts=all.filter(p=>!p.columns)
  const frames=all.filter(p=>p.columns&&p.x>x+40&&p.x<x+280)
  assert.deepEqual(posts.map(p=>p.x),[x+7.67,x+68.75,x+123.75])
  assert.equal(underside(data,x+41.25,z+100,400),408+.008-.63)
  assert.equal(data.railLines.length,2)
  assert.equal(data.railPortals.length,2)
  assert.equal(frames.length,8)
  for(const frame of frames){
    assert.equal(frame.z,z)
    assert.equal(frame.columns.length,width?2:1)
    for(const p of frame.columns)assert.ok(data.push({x:p.x,z:p.z},400,.37,1.82,.34))
    if(width)assert.equal(data.push({x:frame.x,z},400,1.1,4.18,.21),false)
    else assert.equal(frame.columns[0].z,z)
  }
}
