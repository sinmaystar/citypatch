import entries from './gates.json' with {type:'json'}
import {key} from '../../../src/engine/survey/data.js'
import {kerbHeight} from '../../../src/engine/survey/kerbs.js'

const {sin,cos,floor,abs}=Math
export function offset({x,z,yaw},u,v){
  return [x+cos(yaw)*u+sin(yaw)*v,z+sin(yaw)*u-cos(yaw)*v]
}

// Reserve the actual street opening and a clear approach to its steps
// before sampling the supports of adjacent raised lines.
const corridors=new Map()
for(const p of entries){
  if(p.indoor)continue
  const box={x:p.x,z:p.z,s:sin(p.yaw),c:cos(p.yaw)}
  for(let i=floor((p.x-13)/64);i<=floor((p.x+13)/64);i++)
  for(let j=floor((p.z-13)/64);j<=floor((p.z+13)/64);j++){
    const k=key(i,j)
    if(!corridors.has(k))corridors.set(k,[])
    corridors.get(k).push(box)
  }
}

export function onApproach(x,z,r){
  const list=corridors.get(key(floor(x/64),floor(z/64)))
  if(!list)return false
  for(const p of list){
    const dx=x-p.x,dz=z-p.z,v=dx*p.s-dz*p.c
    if(v> -7.5-r&&v<9.3+r&&abs(dx*p.c+dz*p.s)<2.36+r)return true
  }
  return false
}

// Trail builders run before the entrances receive their kerb heights.
function approachPoint(gate){
  return offset(gate,0,-1.92)
}

export function entrancePoint(code,ref){
  return approachPoint(entries.find(g=>g.code===code&&g.ref===ref))
}

export function installMetro(data){
  const tiles=new Map(),stops=new Map()
  const gates=entries.map(source=>{
    const placed=data.overhead?.gates?.get(source.code+'-'+source.ref)
    const {x,z,yaw,...details}=placed?{...source,...placed}:source
    const gate={x,z,yaw,...details}
    // Put the return point beyond the third-person camera's reach.
    const [frontX,frontZ]=approachPoint(gate)
    const limit=(x,z)=>placed?data.land(x,z)+.79:Infinity
    const cap=limit(frontX,frontZ)
    const y=gate.indoor?gate.y:kerbHeight(data,frontX,frontZ,cap,data.surface(frontX,frontZ,cap))
    const approach={x:frontX,z:frontZ,y,yaw,...details}
    if(!stops.has(gate.code))stops.set(gate.code,[])
    stops.get(gate.code).push(approach)
    if(gate.indoor||gate.code==='214'&&data.yongning?.stairs.some(f=>f.id===gate.ref))return approach
    const corners=(r,a,b)=>[...offset(gate,-r,a),...offset(gate,r,a),...offset(gate,r,b),...offset(gate,-r,b)]
    const [cx,cz]=offset(gate,0,6)
    const floor=gate.base=data.surface(cx,cz,limit(cx,cz))
    const wall=data.obstacle(corners(2.26,4.44,9.1),floor-.5,4.09)
    wall.metro=true
    for(const s of [-1,1]){
      const a=s*2.12,b=s*2.26
      data.obstacle([...offset(gate,a,2.85),...offset(gate,b,2.85),
        ...offset(gate,b,4.7),...offset(gate,a,4.7)],floor-.5,3.84).metro=true
    }
    data.obstacle(corners(2.29,2.68,4.72),floor,3.59,2.53).metro=true
    const key=data.tile(x,z).id
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key).push(gate)
    return approach
  })
  // The station throat is an indoor transfer point, not another street exit.
  if(data.yongning)stops.get(data.yongning.entrance.code).push(data.yongning.entrance)
  return data.metro={tiles,stops,gates}
}
