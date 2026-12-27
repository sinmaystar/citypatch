import {mazeSite} from '../plugins/canopy/route.js'
import {placement} from '../cities/singapore/layers/canopy-maze.js'
import {parkBowls} from '../cities/singapore/places/resort/canopy-park.js'
import {layer as skytrainLayer} from '../cities/singapore/layers/skytrain.js'
import {create as createSkytrain} from '../plugins/skytrain/index.js'
import skytrain from '../cities/singapore/plugins/skytrain.json' with {type:'json'}
import {shuttleSDK} from './support/shuttle-sdk.js'
import {layer as seatedViews} from '../cities/singapore/layers/seated-views.js'
import {create as createOverlook} from '../plugins/overlook/index.js'
import {t as overlookText} from '../plugins/overlook/messages.js'
import {venue} from './support/venue-sdk.mjs'
// Continuity of the accessible galleries. Integrate the same step,
// foot and head clearance limits as the third-person controller.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {airportPoint as w,terminalPoint as p,JEWEL} from '../cities/singapore/places/resort/jewel.js'
import {walks,stops} from '../cities/singapore/art/sg-resort/jewel-walks.js'
import {featured} from '../cities/singapore/travel/landmarks.js'
const root=new T.Group(),advance=buildIcons(root,sg)
for(const key of [59828,59830,59832])assert.equal(sg.buildings[key].resortIcon,true,'tenant roof '+key)
// Check the delivered glazing, including every seam at the three changes
// of grid density. The same mesh holds lower window panes on the facade.
function inspectRoof(){
  const roof=root.getObjectByName('Roof / fritted triangular glass').geometry
  const rings=JEWEL.rows
  const counts=rings.map(row=>row[4])
  assert.equal(rings.length,33)
  assert.deepEqual(counts.flatMap((n,i)=>i&&n!==counts[i-1]?[i]:[]),[3,8,16])
  const {position}=roof.attributes,points=new Map(),edges=new Map()
  const vertex=i=>new T.Vector3().fromBufferAttribute(position,roof.index?roof.index.getX(i):i)
  let panels=0,lip=0,border=0
  for(let i=0;i<(roof.index?.count??position.count);i+=3){
    const triangle=[vertex(i),vertex(i+1),vertex(i+2)]
    if(triangle.some(p=>p.y<rings.at(-1)[3]))continue
    const area=new T.Triangle(...triangle).getArea()
    assert.ok(area>1&&area<5,'distorted roof panel of '+area+' square metres')
    const ids=triangle.map(p=>{
      const key=p.toArray().join('/')
      if(!points.has(key)){
        const gap=p.y-sg.jewelFloor(...w(p.x,p.z))
        assert.ok(gap>0&&gap<.19,'glazing does not rest on the roof structure at '+key)
        points.set(key,points.size)
      }
      return points.get(key)
    })
    for(let j=0;j<3;j++){
      const edge=[ids[j],ids[(j+1)%3]].sort((a,b)=>a-b).join('/')
      const hits=edges.get(edge)??0
      assert.ok(hits<2,'folded or repeated pane edge '+edge)
      edges.set(edge,hits+1)
    }
    panels++
  }
  const radii=[...points.keys()].map(key=>{
    const [x,,z]=key.split('/').map(Number)
    return Math.hypot(x,z)
  })
  for(const [edge,count] of edges)if(count===1){
    const [a,b]=edge.split('/').map(i=>radii[i])
    if(Math.max(a,b)<5.76)lip++
    else if(Math.min(a,b)>60)border++
    else assert.fail('glass roof has an open seam at '+edge)
  }
  assert.equal(lip,counts[0])
  assert.equal(border,counts.at(-1))
  assert.equal(points.size,counts.reduce((sum,n)=>sum+n,0))
  assert.equal(points.size-edges.size+panels,0,'a single roof with an open oculus')
  console.log('Jewel glass',points.size,'joints',edges.size,'seams',panels,'panels')
}
inspectRoof()
// The narrow timber band runs for 38 m on both sides of the bridge
// arcade. Inspect packed vertex positions, where a 4 mm inlay once
// collapsed into the exact same plane as the 10.1 m slab.
const trim=root.getObjectByName('Stores / placards and pull handles').geometry.attributes.position
const bands=new Set()
const packedFloor=Math.round(10.1*128)/128
for(let i=0;i<trim.count;i++){
 const u=trim.getX(i),v=trim.getZ(i),h=trim.getY(i)
 if(Math.abs(Math.abs(u)-80.237)>.01||Math.abs(Math.abs(v-17.295)-3.895)>.217||Math.abs(h-10.1)>.026)continue
 assert.ok(Math.abs(h-packedFloor)>.005,'coplanar strip above link level')
 if(h>packedFloor)bands.add([Math.sign(u),Math.sign(v-17.295)].join('/'))
}
assert.equal(bands.size,4,'missing trim on a terminal walkway')
// The two link ceilings and the underground baffles form a single draw.
// Switching floors must not cull the link trim or keep the dining hall
// hidden on the return flight down to B2.
const soffit=root.getObjectByName('Stores / baffle soffit')
for(const [u,y,v,upper] of [[-78.937,11.748,19.567,true],[78.937,11.748,19.567,true],[0,-5.31,11.714,false]]){
 const [x,z]=w(u,v)
 advance({x,y,z},12)
 const {drawRange,index,attributes}=soffit.geometry
 assert.ok(soffit.visible)
 assert.equal(drawRange.start>0,upper)
 assert.ok(drawRange.start<index.count)
 assert.ok(drawRange.count+drawRange.start>=index.count)
 for(let i=0;i<index.count;i+=3){
    const h=attributes.position.getY(index.getX(i))
    assert.equal(i>=drawRange.start,!upper||h>=7,'wrong floor in packed soffit geometry')
 }
}
// Move through both sides of the rail crossing, out of the atrium,
// and back underground. A view change must move the glazing behind
// or in front of the water as appropriate and restore the local parts.
const fall=root.getObjectByName('Water / free fall')
const sleeve=root.getObjectByName('Water / acrylic column')
for(const mesh of [fall,sleeve]){
  assert.equal(mesh.material.depthWrite,true,mesh.name+' must occlude the rear guard glass and background shadows')
  assert.equal(mesh.material.transparent,true,mesh.name+' must transmit light')
  assert.equal(mesh.material.forceSinglePass,false,mesh.name+' must resolve the two sides in order')
}
const spray=root.getObjectByName('Rain Vortex / ballistic jets and mist')
const returnWall=sleeve.getObjectByName('Rain Vortex / inner return wall')
const mist=spray.getObjectByName('Rain Vortex / suspended spray')
assert.equal(returnWall.geometry,sleeve.geometry,'acrylic must share its rim and tessellation')
assert.equal(returnWall.material.side,T.FrontSide)
assert.equal(sleeve.material.side,T.BackSide)
assert.equal(returnWall.material.depthWrite,true)
assert.equal(mist.material,spray.material)
assert.equal(mist.material.depthWrite,false)
assert.ok(returnWall.renderOrder<mist.renderOrder&&mist.renderOrder<fall.renderOrder&&
  fall.renderOrder<spray.renderOrder&&spray.renderOrder<sleeve.renderOrder,'the whole jet must see the far wall through the spray')
// The panel normals face inward. A reversed export would invert both passes.
const panel=sleeve.geometry
const point=i=>new T.Vector3().fromBufferAttribute(panel.attributes.position,panel.index.getX(i))
for(let i=0;i<panel.index.count;i+=3){
 const a=point(i),n=point(i+1).sub(a).cross(point(i+2).sub(a))
 assert.ok(n.x*a.x+n.z*a.z<0,'acrylic winding at '+i)
}
const spillway=root.getObjectByName('Jewel / Rain Vortex spillway')
const sill=root.getObjectByName('Jewel / Rain Vortex drain sill')
assert.equal(root.getObjectByName('Cabins / curved windows'),undefined)
assert.ok(root.getObjectByName('Skytrain / rubber tyre guideways'),'The walking edition keeps physical rail infrastructure')
assert.ok(root.getObjectByName('Hedge / sheared foliage masses'),'The walking edition keeps topiary')
assert.equal(root.getObjectByName('Jewel / lacquered balusters • finger board 1'),undefined)
const lifecycle=[]
const sdk=shuttleSDK({layer:{skytrain:skytrainLayer(sg,{onDispose:fn=>lifecycle.push(fn)})},config:skytrain.config,scene:root})
const train=sdk.use(createSkytrain)
const windows=root.getObjectByName('Cabins / curved windows')
const views=[
  {at:[0,5.81,27.76],visible:true,windowBeforeFall:true},
  {at:[3.131,28.853,-40.414],visible:true,windowBeforeFall:false},
  {at:[0,12,820],visible:false},
  {at:[-7.53,-4.546,9.23],visible:true,windowBeforeFall:true},
]
for(const [i,{at:[u,y,v],visible,windowBeforeFall}] of views.entries()){
  const [x,z]=w(u,v)
  advance({x,y,z},13+i)
  for(const mesh of [fall,sleeve,spray,spillway,sill])assert.equal(mesh.visible,visible,mesh.name+' at '+[u,y,v])
  sdk.state.position.set(x,y,z)
  sdk.state.time=13+i
  train.beforeRender()
  if(visible)assert.equal(windows.renderOrder<fall.renderOrder,windowBeforeFall)
}
train.dispose()
for(const dispose of lifecycle.reverse())dispose()
assert.equal(root.getObjectByName('Cabins / curved windows'),undefined)
for(const [mesh,low,high] of [[spillway,33.5,34.37],[sill,-6.22,-5.98]]){
  const {min,max}=mesh.geometry.boundingBox
  assert.ok(min.y>=low-.015&&max.y<=high+.015,mesh.name+' floats away from its join')
}
let failures=0,tests=0
function trail(name,points,y=4.18,goal=y,width=.379,back=true){
 let last=y,count=0,hits=[],stepCount=0
 const sample=(u,v)=>{
    const [x,z]=w(u,v)
    const y=sg.ground(x,z,last+.455)
    const head=sg.jewelCeiling(x,z,y)??sg.airportCeiling(x,z,y)
    const hero={x,z}
    const pushed=sg.push(hero,y,width,1.84,.452)
    if(Math.abs(y-last)>.29||pushed||head!=null&&head-y<1.857){
      if(!hits.length||count-hits.at(-1).count>17){
         hits.push({u:+u.toFixed(2),v:+v.toFixed(2),y,last,head,pushed,count})
      }
      failures++
    }
    if(Math.abs(y-last)>.13)stepCount++
    last=y
    count++
    tests++
    if(count%28===2)advance({x,z,y:y+1.627},tests/65)
 }
 function segment(a,b){
   const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/.077)
   for(let j=0;j<=n;j++)sample(a[0]+dx*j/n,a[1]+dz*j/n)
 }
 for(let i=1;i<points.length;i++)segment(points[i-1],points[i])
 const final=last
 if(Math.abs(last-goal)>.15)failures++
 if(back)for(let i=points.length-1;i>0;i--)segment(points[i],points[i-1])
 if(back&&Math.abs(last-y)>.15)failures++
 console.log(name,count,'samples',stepCount,'treads',final,'back',last,'error clusters',hits.length)
 if(hits.length)console.log(JSON.stringify(hits.slice(0,9)))
}
trail('Terminal One arrivals',[[0,-168],[0,-12.5]])
trail('B2 hawker counters',[[10.51,-32.526],[7.233,-32.526],[7.233,-24.971],[8.272,-17.639],[13.237,-17.639],[13.237,-31.717],[10.51,-32.526]],-6.22,-6.22)
trail('B1 dining crossing',[[3.594,-31.886],[3.594,-17.173],[13.279,-17.173],[13.279,-32.231],[3.594,-32.231]],-1.02,-1.02)
for(const side of [-1,1]){
  trail('Arrivals arcade '+side,[[0,-36.267],[18.6*side,-36.267],[18.6*side,-22.305],[14.318*side,-22.305],[14.318*side,-36.267]])
  trail('T1 door '+side,[[35*side,-126.65],[35*side,-138.91],[0,-138.91],[0,-79.23]],4.18,4.18)
  trail('T1 upper '+side,[[35*side,-135.1],[35*side,-129.364],[56.561*side,-129.364]],4.18,10.213)
  trail('T1 departures '+side,[[35*side,-129.364],[0,-129.364]],10.213,10.213)
}
trail('South lobby',[[0,71],[0,11.8]],4,4.18)
trail('B2 waterfall gallery',[[0,13.5],[6,16.4],[21.6,18.4],[21.6,28.253],[4.9,28.253],[4.9,23.733],[21.4,23.733],[12.2,8.11],[6.04,6.04]],4.18,-6.22)
const loop=Array.from({length:65},(_,i)=>{
 const a=i*2*Math.PI/64
 return [8.18*Math.cos(a),8.18*Math.sin(a)]
})
trail('Walk B2 around the planted seating',loop,-6.22,-6.22,.426,false)
const b2Fittings=['polished pebble seats','planting beds','slender garden trees']
 .map(name=>root.getObjectByName('Jewel / B2 '+name))
const ray=new T.Raycaster()
const high=new T.Vector3(0,1,0)
root.updateMatrixWorld(true)
assert.ok(JEWEL.b2Seats.public.length>=6)
const seats=seatedViews(sg)
const lookout=ctx=>createOverlook(Object.assign(ctx,{t:overlookText}))
for(const {at:[u,y,v],stand:[su,sy,sv],yaw,height} of JEWEL.b2Seats.public){
 const [x,z]=w(u,v),[sx,sz]=w(su,sv)
 assert.equal(sg.ground(sx,sz,y+.42),y,'Stand point is on B2')
 assert.ok(!sg.push({x:sx,z:sz},sy,.408,1.84,.39),'Stand in front of B2 seat '+[u,v]+' at '+[su,sv])
 assert.ok(sg.push({x,z},y,.255,1.84,.27),'Seats are solid at walking height')
 ray.set(new T.Vector3(x,y+.024,z),high)
 ray.far=1
 const seat=ray.intersectObject(b2Fittings[0]).at(-1)
 assert.ok(seat&&Math.abs(seat.point.y-(y+height))<.028,'The sitter meets the rendered seat')
 const view=venue(lookout,{position:{x:sx,y:sy,z:sz},layers:{'seated-views':seats}})
 view.action()
 view.step(100)
 const eye=view.camera.position
 assert.ok(Math.abs(eye.y-(seat.point.y+.786))<.028,'The camera is at sitting eye height above the model')
 assert.ok(Math.hypot(eye.x-x,eye.z-z)<.2,'The camera is above this physical seat')
 const direction=new T.Vector3(Math.sin(JEWEL.yaw+yaw),.13,-Math.cos(JEWEL.yaw+yaw)).normalize()
 for(const origin of [eye,new T.Vector3(sx,sy+1.65,sz)]){
   ray.set(origin,direction)
   ray.far=6
   assert.deepEqual(ray.intersectObjects(b2Fittings),[],'B2 seating has a clear view toward the water')
 }
 view.action()
 view.step(30)
 assert.deepEqual([view.pose.x,view.pose.y,view.pose.z,view.pose.visible],[sx,sy,sz,true])
}

for(const side of [-1,1]){
 trail('Forest stairs '+side,[[12.178*side,0],[74.13*side,0]],4.18,27.18)
 // Cross the gallery toward the stair, then continue to the landing
 // on the floor below. This catches plant beds or signs spanning the
 // side opening even when both long straight flights pass in isolation.
 for(const [i,x,y,b] of [[2,28.2,10.1,4.18],[3,42.12,15.98,10.1],[4,56.04,21.24,15.98]]){
   const a=side*(x+.927)
   trail('L'+i+' gallery '+side,[[side*(x+16.11),5.944],[a,5.944],[a,0],[side*(x-13.076),0]],y,b,.423)
 }
 trail('Canopy approach '+side,[[74.13*side,0],[74.34*side,-12.4],[63.63*side,-27.24],[42.43*side,-40.414],[25.113*side,-40.414],[3.131*side,-40.414]],27.18,27.18)
}
trail('Canopy glass', [[-33,-40.414],[33,-40.414]],27.18,27.18,.438)
const east=featured.find(stop=>stop.id==='jewel-east-lookout')
assert.ok(east?.raw&&sg.inJewel(east.x,east.z),'The east lookout uses the existing Jewel floor')
assert.equal(east.y,27.18)
assert.equal(sg.ground(east.x,east.z,east.y+.42),east.y,'The atlas stop is at the L5 landing')
trail('Jewel east lookout to the L4 landing',[p(east.x,east.z),[69.85,0],[56.81,0]],east.y,21.24,.423)
for(const side of [-1,1]){
 const [x,z]=w(67.3,side*2.18),y=sg.ground(x,z,east.y+.42)
 assert.ok(sg.push({x,z},y,.34,1.77,.45),'The east stair rail blocks a walking player on side '+side)
}
const maze=mazeSite(placement)
const centres=qs=>qs.map(q=>p(q.x,q.z))
trail('Hedge entrance',[[33,-40.414],...centres([maze.approach])],27.18,27.18,.414)
trail('Hedge ascent',centres(maze.path),27.18,29.628,.414)
trail('Hedge return',centres(maze.returning),29.628,27.18,.414)
for(const [i,q] of maze.plaques.entries()){
 const distance=(w)=>Math.hypot(q.x-w.x,q.z-w.z)
 assert(maze.path.some(w=>distance(w)<.035),'Sign '+(i+1)+' on walking path')
 assert(maze.inside(q.x,q.z))
 const hero={x:q.x+.826*Math.sin(q.yaw),z:q.z-.826*Math.cos(q.yaw)}
 assert(sg.push(hero,q.y,.428,1.844,.45),'Physical hedge behind sign '+(i+1))
}
assert(!maze.inside(maze.approach.x,maze.approach.z))
assert(maze.inside(maze.tower.x,maze.tower.z))
trail('Foggy bowls',[[33.317,46.328],...parkBowls().map(q=>[q.x,q.z]),[58.51,36.779]],27.18,27.18,.391)
for(let r of [12.82,14.21]){
 const b=Array.from({length:89},(_,i)=>[Math.cos(i*Math.PI/44)*r,Math.sin(i*Math.PI/44)*r])
 trail('Reflection pool '+r,b,4.18,4.18,.438,false)
}
trail('CG2 to T2 to Jewel',[[79.26,343.54],[116.41,343.54],[116.41,243.781],...JEWEL.links.T2.slice().reverse()],4,10.1)
trail('CG2 to T3 to Jewel',[[-83.28,343.54],[-136.67,343.54],[-136.67,300.617],[-145.4,298.418],...JEWEL.links.T3.slice().reverse()],3.95,10.1)
for(const side of [-1,1]){
 const key=side<0?'T3':'T2'
 // A continuous floor under both trolley lanes, including the seam
 // with the top edge of L1's curved curtain wall.
 const [a,b]=JEWEL.links[key]
 for(let j=0;j<=260;j++){
   const [x,z]=w(a[0]+(b[0]-a[0])*j/260,a[1]+(b[1]-a[1])*j/260)
   assert.ok(Math.abs(sg.ground(x,z,10.55)-10.1)<.018,'unlevel trolley lane in '+key)
   tests++
 }
 trail(key+' connector to Forest Valley',[JEWEL.links[key][0],...[ [69.61,17.216],[42.627,17.216],[42.627,5.944],[29.127,5.944],[29.127,0],[13.139,0] ].map(([x,z])=>[side*x,z])],10.1,4.18,.412)
}
trail('Skytrain T2 to CG2',[[134.3,310.2],[116.41,310.2],[116.41,343.54],[79.26,343.54]],10.1,4)
trail('Skytrain T3 to CG2',[[-140.2,313.4],[-136.67,313.4],[-136.67,343.54],[-83.28,343.54]],10.1,3.946)
trail('T2 MRT to T4 shuttle',[[79.26,343.54],[88.033,343.54],[88.033,360.55],[63.127,360.55],[63.127,389.41],[56.121,404.02],[56.121,421.],[51.921,421.]],4,4.18)
trail('T2 Skytrain to departures',[[134.3,310.2],[116.41,310.2],[116.41,354.773],[90.61,354.773],[90.61,360.55],[63.217,360.55],[63.217,630]],10.10,10.213)
trail('T3 MRT to taxi',[[-83.28,343.54],[-90.11,343.54],[-90.11,360.55],[-68.933,360.55],[-68.933,391.5],[-50.011,409.7],[-44.21,411.3]],3.946,4.18)
trail('T3 Skytrain to door 8',[[-140.2,313.4],[-136.67,313.4],[-136.67,355.222],[-92.11,355.222],[-92.11,360.55],[-68.613,360.55],[-68.613,422.122],[-65.811,422.122]],10.1,10.213)
trail('T4 departures to bus lounge',[[236.151,2519.],[237.682,2519.],[237.682,2470.863],[241.067,2470.863],[241.067,2441.],[239.773,2441.]],10.213,4.18)
trail('T4 door 7 to taxis',[[237.682,2620.245],[237.682,2568.126],[241.067,2568.126],[241.067,2543.56]],10.213,4.18)
trail('T4 public bus stop',[[240.388,2441.],[241.784,2447.134],[243.651,2450.426],[243.651,2469.358],[239.786,2484.328],[136.667,2484.328],[136.667,2489.91]],4.18,2.96)
for(const [i,route] of walks.entries()){
 const y=route[0][1]
 trail('Walk '+i,route.map(([x,y,z])=>p(x,z)),y,y,.331,false)
}
for(const [x,y,z] of stops){
 assert.equal(sg.ground(x,z,y+.39),y)
 assert.equal(sg.push({x,z},y,.411,1.84,.45),false)
}
for(const [a,b,y] of [[0,27.76,4.18],[-2.04,31.295,4.18],[3.13,-40.414,27.18],[8.116,-40.414,27.18],[-7.53,9.23,-6.22],[13.473,-40.414,27.18]]){
 const [x,z]=w(a,b)
 const Y=sg.ground(x,z,y+.419)
 assert.equal(Y,y)
 assert.equal(sg.push({x,z},y,.426,1.84,.45),false)
 assert.ok(sg.inJewel(x,z))
}
// Check the outer roof skin, the underside of the canopy crossing,
// the open oculus and the actual top stair landings independently.
function levelCheck(x,z,under,above,eps=.03){
 const [u,v]=w(x,z),ceiling=sg.jewelCeiling(u,v,under)
 assert.ok(Math.abs(ceiling-above)<eps,'Ceiling '+[x,z,under]+': '+ceiling+' wanted '+above)
 tests++
}
levelCheck(0,-40.41,4.18,26.6)
levelCheck(0,-113.6,4.18,8.712)
levelCheck(-13,13,-6.22,-1.451)
levelCheck(-13,13,-1.02,3.749)
assert.equal(sg.jewelCeiling(...w(.14,-.34),4.18),undefined)
for(const [i,[a,b,z,y0,y1,n]] of JEWEL.staircases.entries()){
 for(let j=0;j<=n;j++){
   const t=j/n
   const [X,Z]=w(a+t*(b-a),z)
   const h=sg.jewelFloor(X,Z,y0+(y1-y0)*t+.22)
   const ceiling=sg.jewelCeiling(X,Z,h)
   assert.ok(h>=y0+(y1-y0)*t-.001&&(!ceiling||ceiling-h>1.86),'tread headroom '+i+','+j)
   tests++
 }
}
for(let i=2;i<JEWEL.rows.length-1;i++){
 const [rx,rz,d,y]=JEWEL.rows[i]
 for(let j=0;j<42;j++){
   const angle=j/42*2*Math.PI
   const [X,Z]=w(Math.cos(angle)*rx,d+Math.sin(angle)*rz)
   assert.ok(Math.abs(sg.jewelFloor(X,Z)-y)<.012)
   assert.ok(sg.jewelFloor(X,Z,y-.361)<y-.36)
   assert.ok(Math.abs(sg.jewelCeiling(X,Z,y-2.421)-(y-.214))<.012)
   tests+=3
 }
}
console.log(tests,'samples',failures,'errors')
assert.equal(failures,0)

