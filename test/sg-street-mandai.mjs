// Independent layered crossing and landing sweep using game collision.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
import {Singapore} from '../cities/singapore/map/data.js'
import {installBoardwalks} from '../cities/singapore/streets/boardwalk.js'
import {Group} from 'three'
import {CityKit} from '../cities/singapore/streets/kit.js'
import {mandaiTile} from '../cities/singapore/places/mandai/mandai.js'
import {layer} from '../cities/singapore/layers/habitat.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const b=installBoardwalks(sg),m=sg.mandai,habitat=layer(sg)
const {abs,hypot,max,min}=Math
const routes=[
    [[-9995.67,-13918.747],[-9961.24,-13918.747],[-9961.24,-13942.227],[-9938,-13942.227]],
    [[-9995.67,-13918.747],[-9961.24,-13918.747],[-9961.24,-13894.481],[-9938,-13894.481]],
    [[-9506.816,-14102.785],[-9534.375,-14110.25]],
    [[-9957.02,-14390.39],[-9960.25,-14387.875],[-9959.625,-14357.875]],
    [[-10010.681,-14568.443],[-9990.178,-14509.41]]
]
const details=[],issues=[],counts={walk:0,collision:0,spike:0,buried:0,unprotected:0}
const edgeTests=[]
for(const q of m.sites){
   const at=(u,v)=>[q.x+q.fx*u+q.rx*v,q.z+q.fz*u+q.rz*v]
   const route=q.dir?[at(0,0),at(0,q.width-.946)]:[at(-6.48,0),at(0,0),at(2.536,.27)]
   routes.push(route)
   const [x,z]=at(0,q.dir?q.width-.041:4.112)
   edgeTests.push([x,q.y,z])
}
for(let i=0;i<routes.length;i++){
 const path=routes[i]
 let n=0,step=0,lowest=Infinity
 for(const sign of [-1,1])for(const shift of [-.39,0,.39]){
    let y
    const line=sign===1?path:path.slice().reverse()
    for(let j=1;j<line.length;j++){
       const [X,Z]=line[j-1],[U,V]=line[j]
       const d=hypot(U-X,V-Z),dx=(U-X)/d,dz=(V-Z)/d
       const size=Math.ceil(d/.039)
       for(let t=0;t<=size;t++){
           const x=X+(U-X)*t/size+dz*shift,z=Z+(V-Z)*t/size-dx*shift
           const h=sg.surface(x,z,(y??Infinity)+.345),rise=abs((y??h)-h)
           const ground=sg.land(x,z)
           const fail=label=>{
              if(!counts[label])issues.push({i,t,x,z,h,y,ground,sign,shift,label})
              counts[label]++
           }
           if(sg.push({x,z},h,.316,1.753,.312))fail('collision')
           if(rise>.21)fail('spike')
           if(h<ground-.021)fail('buried')
           if(!habitat.protectedGround(x,z))fail('unprotected')
           step=max(step,rise);lowest=min(lowest,h-sg.water(x,z))
           n++;counts.walk++;y=h
       }
    }
 }
 details.push([i,n,+step.toFixed(4),+lowest.toFixed(4)])
}
const thin=-9975.549,z=-13918.746
const floor=sg.surface(thin,z,27.31),upper=sg.surface(thin,z,32.41)
const limit=sg.soffit(thin,z,floor)
const sub={floor,upper,limit,clear:limit-floor}
let triangles=0,peak=0,boxes=0
const d={wire:{panel(){}},triangle(){triangles++},quad(){triangles+=2}}
for(const tile of sg.blocks.values()){
   if(tile.x< -10624||tile.x> -9120||tile.z< -15040||tile.z> -13610)continue
   const k=new CityKit(),orig=triangles
   mandaiTile(new Group(),sg,tile,k,d,2)
   assert.ok(k.p.every(Number.isFinite))
   triangles+=k.ix.length/3
   if(triangles>orig)boxes++
   peak=max(peak,triangles-orig)
}
const walk=b.ways.filter(w=>w.style==='mandai').reduce((n,w)=>n+w.length,0)
console.log({counts,walk,details,issues,sub,sites:m.sites.map(s=>s.name),cabins:m.hotel.rooms.length,huts:m.reserve.list.length,triangles,boxes,peak})
assert.ok(walk>3300&&walk<3380)
assert.equal(m.hotel.rooms.length,24)
assert.equal(m.sites.length,5)
assert.ok(sub.clear>2.7&&sub.clear<3.4)
assert.ok(abs(upper-30.072)<.035)
for(const [x,y,z] of edgeTests)assert.ok(sg.push({x,z},y,.313,1.731,.346))
assert.equal(issues.length,0)
