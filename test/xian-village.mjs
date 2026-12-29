import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import {claimsVillage} from '../cities/xian/village/layout.js'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene
const local=(u,v)=>[-3508.75+.99774*u+.06713*v,4119.375-.06713*u+.99774*v]

function walk(points,name,r=.37,h=1.81){
  for(const path of [points,[...points].reverse()]){
    const [x,z]=path[0]
    const person={x,y:data.surface(x,z),z}
    for(const [u,v] of path.slice(1)){
      const dx=u-person.x,dz=v-person.z
      const n=Math.ceil(Math.hypot(dx,dz)/.145)
      for(let j=0;j<n;j++){
        const a=person.x+dx/n,b=person.z+dz/n
        const fail=name+' '+JSON.stringify({a,b,y:person.y})
        assert.ok(!space.move(person,dx/n,dz/n,r,h,.2),fail)
        const y=data.surface(a,b,person.y+.21)
        assert.ok(Math.abs(y-person.y)<.21&&Math.hypot(a-person.x,b-person.z)<.01,fail)
        assert.ok((data.soffit(a,b,y)??Infinity)>y+h,fail)
        person.y=y
      }
    }
  }
}

const old=data.buildings.filter(claimsVillage)
assert.equal(old.length,83)
for(const f of old)assert.ok(scene.reserved(f))

// These are the road centre lines through the neighbourhood. Both must
// remain passable even where a source footprint reached into the asphalt.
walk([[-3525.375,3855.75],[-3519.625,3957.75],[-3508.75,4119.375],
  [-3500.375,4246.75]],'north gate',1.34,3.96)
walk([[-3714.875,4121.375],[-3648.375,4122.125],[-3631.875,4122.5],[-3583.125,4121.625],
  [-3508.75,4119.375],[-3424.125,4111.25],[-3321.5,4114],[-3278.125,4113]],'east gate',1.34,3.96)
walk([[-3428.5,3950],[-3424.125,4111.25]],'east street',1.34,3.96)
for(const p of data.village.paths){
  walk([p.from,p.to],'footpath')
  for(const t of [0,.25,.5,.75,1]){
    const x=p.from[0]+(p.to[0]-p.from[0])*t,z=p.from[1]+(p.to[1]-p.from[1])*t
    assert.ok(Math.abs(p.height(x,z)-data.surface(x,z))<.06)
  }
}
function route(name,points,r,h){walk(points.map(p=>local(...p)),name,r,h)}
route('shopping',[[-4.2,-37.3],[12,-37.3],[16,-39.5],[84,-39.5],[84,-34.83],[12,-34.83],[4,-37.3]],.46)
route('neighbours',[[4.36,-58.57],[80.9,-58.57],[84,-58.57]],.47)
route('central lane',[[37.67,-58.51],[37.6,-39.33],[36.95,-34.98],[36.84,-18.45],[36.98,-4.66]])
for(const [u,v] of [[19.11,-37.3],[77.31,-37.3],[13.86,-24.34],[17.14,-49.65],[-14.42,-43.36]]){
  const [x,z]=local(u,v)
  assert.ok(data.push({x,z},data.surface(x,z),.32,1.8,.19),'solid '+[u,v])
}
console.log('Shajingcun carriageways, market and adjoining lanes passed')
