import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Euler,Matrix4,Vector3} from 'three'
import {layoutSurface} from '../../cities/xian/bundle.mjs'
import {layer} from '../../cities/xian/layers/urban-roads.js'
import {coach} from '../../plugins/road-transit/models/coach.js'
import {busRoute,locate} from '../../plugins/road-transit/lanes.js'
import {bus} from '../../plugins/road-transit/vehicles.js'

// Check the detailed body against the two inclined mouths independently
// of the contact discs. The outside mirror runs closest on the eastern bend.
function clearance(vertices,{arch,points:[a,b,c,d]}){
 const {lo,hi,profile:{rake,sill,rise}}=arch
 const p=new Vector3()
 let side=Infinity,roof=Infinity
 return {
  sample(frame){
   for(let i=0;i<vertices.count;i++){
    p.fromBufferAttribute(vertices,i).applyMatrix4(frame)
    const t=(p.x-lo)/(hi-lo)
    const h=p.y-a[1]-t*(b[1]-a[1])
    if(p.z<a[2]+t*(b[2]-a[2])+rake*h||p.z>d[2]+t*(c[2]-d[2])-rake*h)continue
    side=Math.min(side,p.x-lo,hi-p.x)
    roof=Math.min(roof,sill+rise*Math.sqrt(Math.max(0,4*t*(1-t)))-h)
   }
  },
  verify(){
   assert.ok(Number.isFinite(side)&&side>.1&&roof>.1,'coach clearance '+[lo,side,roof])
   return side
  }
 }
}

// Use the actual one-way links in order, starting before the last bend.
// The mirrors stick out farther than the body at the northbound entrance.
export function zhuqueBuses(data,world){
 const map=layer({data})
 const {solid,glass}=coach(true)
 const walls=[...data.ramparts.tiles.values()].flat().filter(f=>f.kind==='wall'&&f.arch?.profile?.rake)
 solid.computeBoundingBox()
 const {min,max}=solid.boundingBox
 for(const station of [-789.625,-777.4375]){
  const wall=walls.find(f=>station>f.arch.lo&&station<f.arch.hi)
  const body=clearance(solid.attributes.position,wall)
  const i=data.ways.findIndex(f=>f.rampart&&f.x===station)
  const way=map.way(i)
  assert.deepEqual([way.oneWay,way.lanes,way.usable],[true,2,2],'through lanes at '+station)
  const p=way.points
  const entry=data.ways.findIndex(f=>f.type===17&&f.pts.at(-2)===p[0]&&f.pts.at(-1)===p[1])
  const exit=data.ways.findIndex(f=>f.type===17&&f.pts[0]===p.at(-2)&&f.pts[1]===p.at(-1))
  const ways=[[entry,map.way(entry).points.length/2-3],[i],[exit,0,1]]
  const {path}=busRoute(map,{ways,stops:[]})
  const v={model:bus,path,i:0,p:{},front:{},rear:{}}
  const frame=new Matrix4(),rotation=new Euler()
  const at=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(frame)
  let poses=0,gap=1,error=0
  for(v.s=0;v.s<path.at(-1).s;v.s+=.03){
   locate(map,v)
   if(v.p.z<827||v.p.z>856)continue
   frame.makeRotationFromEuler(rotation.set(v.pitch,-v.yaw,v.roll,'YXZ')).setPosition(v.p.x,v.p.y,v.p.z)
   body.sample(frame)
   for(const side of [-1,1]){
    for(const axle of [bus.frontZ,bus.rearZ]){
     const {x,y,z}=at(side*bus.track/2,0,axle)
     const ground=world.ground(x,z,y+.28)
     error=Math.max(error,Math.abs(ground-y))
     assert.ok(error<.08,'wheel left road at '+[x,y,z,ground])
    }
    // Carry the full mirror width past the front bumper, both axles
    // and the rear bumper. Successive contact discs overlap.
    for(const along of [min.z,bus.frontZ,0,bus.rearZ,max.z]){
     const q=at(side*max.x,.86,along)
     const direction={x:side*v.rx,y:0,z:side*v.rz}
     gap=Math.min(gap,data.trace(q,direction,1))
     q.y-=.86
     assert.ok(!world.move(q,0,0,.1,bus.height,.28,'ground'),'coach hit at '+[q.x,q.z])
    }
   }
   poses++
  }
  assert.ok(poses>768&&gap>.1,'clearance at Zhuque '+[station,poses,gap])
  console.log('Zhuque',station,poses,'bus poses, side clearance',body.verify().toFixed(3),
   'm, full mirror envelope',gap.toFixed(3),'m, tyre error',error.toFixed(4),'m')
 }
 solid.dispose()
 glass.dispose()
}

if(import.meta.main){
 const file=name=>readFileSync(new URL('../../cities/xian/'+name,import.meta.url))
 const scene=layoutSurface(gunzipSync(file('survey.bin.gz')),JSON.parse(file('survey.json')))
 zhuqueBuses(scene.data,scene.createSpace(JSON.parse(file('map.json'))))
}
