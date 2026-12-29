import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {drawMuseums} from '../cities/xian/museums/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene
const museums=data.museums

function walk(points,radius=.38){
  for(const route of [points,[...points].reverse()]){
    let [x,z]=route[0]
    const person={x,z,y:space.height(x,z)}
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/.19)
      for(let i=1;i<=n;i++){
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n
        const blocked=space.move(person,a-person.x,b-person.z,radius,1.78,.2)
        assert.equal(blocked,false,'blocked at '+[a,b])
        const y=space.height(a,b)
        assert.ok(Math.abs(y-person.y)<.2,'step at '+[a,b])
        assert.ok(y>data.water(a,b)+.08,'submerged at '+[a,b])
        assert.ok((data.soffit(a,b,y)??Infinity)>y+2.15,'low ceiling at '+[a,b])
        person.y=y
      }
      x=u
      z=v
    }
  }
}

const centre=699.1875,east=2452.625
// Y1 stop to entrance, ceremonial hall, northern gallery and both wings.
walk([[777.375,4045.995],[712,4046],[712,4011],[centre,4008],[centre,3914],
  [674.5,3914],[674.5,3840],[723.9,3840],[723.9,3914],[750,3914]])
walk([[centre,3914],[652.5,3914],[652.5,3976]])
// Zhuque Street via the lake and the path from the pagoda.
walk([[-771,2369],[-736,2369],[-736,2399.5],[-595.5,2399.5],[-595.5,east],
  [-683.375,east],[-683.375,2430],[-693,2430],[-693,2442],[-705,2442]])
walk([[-595.5,2506],[-595.5,2399.5],[-583.25,2399.5],[-583.25,2324.625],
  [-588,2324.625],[-588,2257.25],[-542.5,2257.25]])
walk([[centre,4053.38],[centre,4045.79],[711.25,4045.79],[711.25,4014.25],[centre,4014.25],[centre,3914]])
walk([[610,4005.75],[782,4005.75]],1.14)
for(const x of [681.375,717])walk([[x,4052],[x,4006]],1.13)
walk([[699.125,3766.5],[699.125,3806]],1.13)

const position=(x,z)=>({x,z,y:space.height(x,z)})
for(const [x,z] of [[centre,3985],[centre,3922],[-665,east],[-683,east]]){
  assert.ok(scene.enclosed(position(x,z)),'indoor gallery at '+[x,z])
}
for(const [x,z] of [[712,4036],[centre,3964],[-603,east]]){
  assert.ok(!scene.enclosed(position(x,z)),'public square at '+[x,z])
}
for(const [x,z] of [[centre,3999.8],[centre,3980.1],[centre,3940],[-647,east]]){
  assert.ok(scene.stairs(position(x,z)),'stair at '+[x,z])
}
for(const [x,z] of [[centre,3908],[centre,4033],[-685.375,2434.625],[-653.55,2436]]){
  assert.ok(data.inside(x,z),'solid object at '+[x,z])
}
assert.ok(!museums.reserve(-520.44,2240.625),'existing pagoda retained')
assert.ok(!museums.reserve(-543,2268),'existing pagoda arrival retained')
assert.ok(space.height(-665,east)>space.height(-640,east)+2.3)
assert.ok(space.height(centre,3922)>space.height(centre,3954)+2.83)
for(const {from,to,height} of museums.paths){
  assert.ok(Math.hypot(to[0]-from[0],to[1]-from[1])>=6)
  for(let i=0;i<=16;i++){
    const x=from[0]+(to[0]-from[0])*i/16,z=from[1]+(to[1]-from[1])*i/16
    const y=data.surface(x,z,height(x,z)+.19)
    assert.ok(Math.abs(y-height(x,z))<.17,'visitor floor at '+[x,z])
    assert.ok(!data.push({x,z},y,.42,1.86,.17),'visitor path at '+[x,z])
  }
}
// Loop each plinth with a walking radius and a little room to turn.
let cases=0
for(const parts of museums.tiles.values())for(const fixture of parts){
  if(fixture.kind!=='display'&&fixture.kind!=='lion')continue
  const a=fixture.w*.5+.71,b=fixture.d*.5+.71
  const loop=[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]]
  walk(loop.map(([u,v])=>museums.point(fixture,u,v)),.4)
  cases++
}
assert.ok(cases>30)
console.log('Two museum entrances,',cases,'display circuits and',museums.paths.length,'visitor paths')

for(const [x,z] of [[centre,4045.79],[-598,east]]){
  const y=space.height(x,z)
  assert.ok(!data.push({x,z},y,1.22,1.92,.17),'clear approach at '+[x,z])
}

// Use the player's full step here. A shorter test walker would stop on
// the stone coping itself and miss a gap in the railing or hedge.
function approachPool(x,z,dx,dz){
  const p=position(x,z),start=p.y
  let stopped=false
  for(let i=0;i<32;i++){
    stopped=space.move(p,dx,dz,.34,1.77,.45,'pedestrian')
    p.y=space.ground(p.x,p.z,p.y+.47)
    assert.ok(Math.abs(p.y-start)<.22,'drop into pool at '+[p.x,p.z])
    if(stopped)break
  }
  assert.ok(stopped,'missing pool edge at '+[x,z])
}
for(let i=-8;i<=8;i++){
  approachPool(centre+i,4045.79,0,-.12)
  approachPool(centre+i,4022,0,.12)
  approachPool(centre-11.3,4033.8+i,.12,0)
  approachPool(centre+11.3,4033.8+i,-.12,0)
}
for(const z of [4033,4042,4043.63]){
  const line=data.water(centre,z)
  assert.ok(space.ground(centre,z)<line-.32,'water entry at '+z)
  assert.equal(space.impact(new Vector3(centre,line,z)).kind,'water')
}
const probes=[[centre,4045.79],[-598,east],[712.1,4043.4],[centre,3999.86],[centre,3986],[centre,3980.09],
  [centre,3952.2],[centre,3946.34],[centre,3940.22],[centre,3936],[centre,3914],
  [675.18,3875],[699.4,3845],[725.2,3916],[635,3955],[759,3898],
  [-741.6,2369],[-701,2398.6],[-622.27,east],[-647.2,east],[-649.5,east],
  [-650.6,east],[-680,east+4.2],[-701.4,east+14]]
const roofs=[[centre,4033],[centre,4043.63],[centre,4044.12],[centre,4030.18],[centre,4026.55],[611.34,4043],
  [centre,3990.19],[centre,3914.31],[centre+4.14,3927.36],[centre+.109,4001.92],[centre+.109,3978.45],[centre+.109,3937.21],[-646.875,east],
  [639.75,3952],[758.625,3972.87],[centre,3863.38],[-673.14,east+1.26],[-703,east-3.87]]
const sights=[
  [[centre,3965],[centre,3932.6,5.04]],
  [[centre,3926],[centre,3908,3.78]],
  [[-629,east],[-653.28,east,4.18]],
  [[-665,east],[-701.73,east,2.46]]
]

function geometry(level){
  const group=new Group(),u={}
  for(const id of museums.tiles.keys()){
    const tile=data.blocks.get(id)
    assert.ok(tile,'anchor in survey')
    drawMuseums(group,data,tile,level,u)
  }
  let count=0
  for(const {geometry:g} of group.children){
    g.computeBoundingSphere()
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    count+=g.index.count/3
  }
  const ray=(origin,direction,range)=>new Raycaster(origin,direction,0,range)
    .intersectObjects(group.children)[0]
  if(level>=0)for(const [x,z] of probes){
    const y=space.height(x,z)
    const hit=ray(new Vector3(x,y+.36,z),new Vector3(0,-1,0),.6)
    assert.ok(hit&&Math.abs(hit.point.y-y)<.035,'drawn floor at '+[x,z,level,hit?.point.y,y])
  }
  if(level===2){
    for(const [x,z] of roofs){
      const y=Math.max(data.water(x,z),data.ground(x,z))
      const hit=ray(new Vector3(x,y+4,z),new Vector3(0,-1,0),7)
      assert.ok(hit&&Math.abs(hit.point.y-y)<.12,'roof at '+[x,z,hit?.point.y,y])
    }
    for(const parts of museums.tiles.values())for(const gate of parts){
      if(gate.kind!=='gate')continue
      for(const side of [-1,1]){
        const direction=new Vector3(Math.sin(gate.angle),0,-Math.cos(gate.angle))
        const x=gate.x-.8*direction.x,z=gate.z-.8*direction.z
        const a=new Vector3(x,gate.y+1.61,z)
        a.x+=Math.cos(gate.angle)*side*.74
        a.z+=Math.sin(gate.angle)*side*.74
        assert.ok(!ray(a,direction,1.6),'opening at '+[a.x,a.z])
        const [u,v]=museums.point(gate,side*(gate.gap*.5+.86),.8)
        const pane=ray(new Vector3(u,a.y,v),direction,1.6)
        assert.ok(pane&&pane.distance>.51&&pane.distance<1,'glazed bay at '+[u,v])
        assert.ok(space.move(position(u,v),direction.x*.61,direction.z*.61,.34,1.77,.45,'pedestrian'))
      }
    }
    for(const [[x,z],[u,v,h]] of sights){
      const eye=new Vector3(x,space.height(x,z)+1.61,z)
      const d=new Vector3(u,space.height(u,v)+h,v).sub(eye)
      const range=d.length()
      d.normalize()
      const hit=ray(eye,d,range+3)
      assert.ok(hit&&hit.distance>=range-3.24,'obstructed view at '+[x,z,range,hit?.distance])
      assert.ok(data.trace(eye,d,range)>range-3.3,'obstructed camera at '+[x,z])
    }
  }
  group.children.forEach(m=>m.geometry.dispose())
  return count
}

const [far,mid,near,close]=[-2,0,1,2].map(geometry)
assert.ok(far<mid&&mid<near&&near<close)
walk([[centre,3953],[centre,3914]])
walk([[-643,east],[-675,east]])
console.log('Museum district',museums.tiles.size,'tiles, triangles by detail',[far,mid,near,close])
