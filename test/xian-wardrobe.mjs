import assert from 'node:assert/strict'
import {Matrix4,Quaternion,Ray,Scene,Triangle,Vector3} from 'three'
import {gait} from '../src/models/actors/rig-gait.js'
import {crowdBatch,figure} from '../cities/xian/life/batch.js'
import {gear} from '../cities/xian/life/props.js'
import {pose} from '../cities/xian/life/pose.js'
import {companions} from '../cities/xian/life/paired.js'
import {dress} from '../cities/xian/life/wardrobe.js'

function actor(style,role,seed){
  const person={...figure(style,seed),role,x:0,y:411,z:0,yaw:0,speed:0,phase:0}
  const state={...person,step:{},feet:[{side:-1},{side:1}]}
  const rows=new Float32Array(224)
  const matrix=new Matrix4()
  const point=(bone,y=0,z=0)=>new Vector3(0,y,z).applyMatrix4(matrix.fromArray(rows,bone*16))
  function frame(t){
    pose(person,state,t,rows,0)
    assert.ok(rows.every(Number.isFinite))
    for(let i=0;i<2;i++){
      assert.ok(point(8+i,-.292).distanceTo(point(10+i))<.001,'Upper arm separated from forearm')
      assert.ok(point(2+i,-.418).distanceTo(point(4+i))<.001,'Gap at the knee')
      assert.ok(point(4+i,-.418).distanceTo(point(6+i))<.001,'Gap at the ankle')
    }
  }
  return {person,point,frame}
}

for(const [style,role,speed] of [[6,'neighbour',1.3],[16,'visitor',.95],[22,'runner',2.8]]){
  const {person,frame,point}=actor(style,role,73618)
  person.speed=speed
  const hz=gait({},speed,0,person.width,true).hz
  let previous,forward=0,back=0
  for(let i=0;i<240;i++){
    const t=i/60
    person.z=-speed*t
    person.phase=t*hz%1
    frame(t)
    assert.ok(Math.abs(point(11).x-point(0).x)<.25,'Elbow juts out during a step')
    const hand=point(11,-.302)
    if(previous)assert.ok(previous.distanceTo(hand)<.092,'Free hand jumped between frames')
    previous=hand
    if(hand.z<-.115&&point(6).z<0)forward++
    if(hand.z>.06&&point(6).z>0)back++
  }
  assert.ok(forward>20&&back>20,'Right arm did not follow the opposite leg')
}

// Walk around someone, then move back onto the original line while
// still facing along the path. A locked stance must yield laterally.
for(const direction of [-1,1]){
  const {person,frame,point}=actor(6,'visitor',3513766839)
  person.speed=.854
  const hz=gait({},person.speed,0,person.width,true).hz
  let waist
  for(let i=0;i<45;i++){
    person.phase=(.743+i*hz/30)%1
    person.z=-person.speed*i/30
    person.x=direction*1.42*Math.min(i,12,Math.max(0,30-i))/30
    frame(i/30)
    for(const end of [-.187,.065]){
      const separation=point(7,-.089,end).x-point(6,-.089,end).x
      assert.ok(separation>.084,'Shoe crossed the opposite foot in a sidestep')
    }
    const y=point(0).y
    if(waist)assert.ok(Math.abs(y-waist)<.064,'Pelvis dropped during a sidestep')
    waist=y
  }
}

// A sudden obstacle can cut the route speed to zero at any point in
// a stride. Check the last half-step, an early restart and a reversal.
for(const [style,role,speed] of [[6,'visitor',1.39],[22,'runner',2.8]]){
  for(const delay of [10,72])for(const phase of [.13,.42,.67,.92]){
    const {person,frame,point}=actor(style,role,398843)
    person.phase=phase
    let before,turnSteps=0
    const dt=1/60
    for(let i=-32;i<113;i++){
      const turn=delay===72&&i>16
      if(turn)person.yaw=Math.min(Math.PI,person.yaw+3.88*dt)
      person.speed=i<0?speed:Math.min(speed,Math.max(0,3*(i-delay)*dt))
      person.z-=Math.cos(person.yaw)*person.speed*dt
      person.x+=Math.sin(person.yaw)*person.speed*dt
      person.phase=(person.phase+dt*gait({},person.speed,0,person.width,true).hz)%1
      frame((i+32)*dt)
      const toes=[point(6,-.089,-.187),point(7,-.089,-.187)]
      const soles=toes.map((toe,j)=>Math.min(toe.y,point(6+j,-.089,.065).y))
      assert.ok(Math.min(...soles)>-.001,'A sole passed through level pavement')
      assert.ok(toes[1].x-toes[0].x>.081,'Feet crossed while turning')
      if(i>=25&&i<delay){
        assert.ok(Math.min(...soles)<.002,'Both shoes left the ground during a standing turn')
        if(Math.max(...soles)>.012)turnSteps++
      }
      const palm=point(11,-.303),head=point(1)
      if(before){
        // A normal swing covers up to 12 cm in one 60 Hz frame.
        for(let j=0;j<2;j++)assert.ok(toes[j].distanceTo(before.toes[j])<.16,'Shoe jumped during a stop or restart')
        assert.ok(palm.distanceTo(before.palm)<.092,'Arm snapped back to a resting pose')
        assert.ok(head.distanceTo(before.head)<.056,'Head jumped on the last step')
      }
      before={toes,palm,head}
    }
    if(delay===72)assert.ok(turnSteps>5,'Both feet slid around a standing turn')
  }
}

// At Kaiyuan a single 12 cm riser used to move the hips by the full
// height in one frame. Check both directions and different lead feet.
for(const rise of [-.12,.12])for(const phase of [.09,.41,.68,.95]){
  const {person,frame,point}=actor(6,'visitor',485548)
  person.speed=1.29
  person.floorAt=(_,z)=>411+(z<0?rise:0)
  const hz=gait({},person.speed,0,person.width,true).hz
  let hip
  for(let i=-60;i<60;i++){
    person.phase=(phase+(i+60)*hz/60)%1
    person.z=-person.speed*i/60
    person.y=person.floorAt(0,person.z)
    frame((i+60)/60)
    const y=person.y+person.height*point(0).y
    if(hip)assert.ok(Math.abs(y-hip)<.055,'Walker jumped at the kerb')
    hip=y
    let support=Infinity
    for(const foot of [6,7])for(const end of [-.187,.065]){
      const sole=point(foot,-.089,end)
      const level=person.floorAt(0,person.z+person.width*sole.z)
      support=Math.min(support,person.y+person.height*sole.y-level)
    }
    assert.ok(support>-.003&&support<.013,'Lost the kerb under a shoe')
  }
}

for(const style of [0,1,3,4,6,16,17]){
  const {person,point,frame}=actor(style,'commuter',17298*style+114)
  person.grip=1
  frame(0)
  const grab=point(13).multiply(new Vector3(person.width,person.height,person.width))
  assert.ok(grab.distanceTo(new Vector3(.245,1.34,-.37))<.005,'Standing passenger missed the carriage pole')
  person.grip=0
  person.umbrella=true
  frame(1)
  assert.ok(point(13).distanceTo(new Vector3(.182,1.207,-.294))<.008,'Hand missed umbrella handle')
  person.umbrella=false
  person.role='seated'
  person.seatHeight=.455
  frame(2)
  assert.ok(Math.abs(point(0).y*person.height-.538)<.005,'Pelvis missed the seat')
  for(const foot of [6,7])assert.ok(Math.abs(point(foot,-.089).y)<.003,'Floating seated passenger')
}

for(let seed=0;seed<61;seed++){
  const {person,point,frame}=actor(23,'courier',seed*1713)
  frame(.5)
  for(const side of [-1,1]){
    const grip=side<0?12:13
    const hand=point(grip).multiply(new Vector3(person.width,person.height,person.width))
    assert.ok(hand.distanceTo(new Vector3(side*.244,1.098,-.47))<.002,'Hand missed the scooter bar')
    assert.ok(point(grip).distanceTo(point(grip-2,-.302))<.003,'Rider palm lost contact with sleeve')
  }
}

const {person,point,frame}=actor(11,'shopper',3109)
let previous
for(let i=0;i<300;i++){
  person.ordering=i>30&&i<120
  if(i===120)person.chatUntil=3.8
  frame(i/60)
  const hand=point(11,-.302)
  if(previous)assert.ok(previous.distanceTo(hand)<.11,'Sudden hand movement during conversation')
  assert.ok(point(10,-.303).distanceTo(point(12))<.012,'Shopping bag lost its grip')
  previous=hand
}
console.log('Xi’an walking, running, pole and umbrella grips, seated passengers and market gestures')

// Repeated passes must leave the full visible draw range intact. In the
// street, compare shadow work with the cost of the same near-camera people.
const weather={xaMonth:{value:7},sgRain:{value:0}}
const scene=new Scene(),batch=crowdBatch(scene,24,weather)
const visitors=[0,1,2,3,4,6,7,8,11,12,16,17,22,23].map((style,i)=>({
  ...figure(style,3193+i*1237),role:style===23?'courier':style===7||style===8?'vendor':'visitor',
  x:(i-7)*.153,y:0,z:0,yaw:0,speed:1,phase:i*.061,umbrella:style===16
}))
let time=0
function costs(distance){
  batch.draw(visitors,time+=1/60,{x:0,y:1,z:-distance})
  let colour=0,depth=0,people=0,draws=0,bytes=0
  for(const mesh of scene.children){
    if(!mesh.visible||!mesh.name.startsWith('Residents / '))continue
    people+=mesh.count
    draws++
    for(const a of Object.values(mesh.geometry.attributes))bytes+=a.array.byteLength
    bytes+=mesh.geometry.index.array.byteLength
    const {drawRange,index,attributes:{position}}=mesh.geometry
    const count=()=>Math.min(index.count,drawRange.count)*mesh.count/3
    assert.ok(drawRange.start>=0&&drawRange.start+drawRange.count<=index.count)
    colour+=count()
    if(mesh.castShadow){
      const full={...drawRange}
      mesh.onBeforeShadow()
      assert.ok(drawRange.start+drawRange.count<=index.count)
      depth+=count()
      mesh.onAfterShadow()
      assert.deepEqual(drawRange,full)
    }
    assert.ok(position.array.every(Number.isFinite))
    assert.ok(index.array.every(n=>n<position.count))
  }
  assert.equal(people,visitors.length)
  return {colour,depth,draws,bytes}
}
function front(mesh,joint,x,y,slot){
  const ray=new Ray(new Vector3(x,y,-.35),new Vector3(0,0,1))
  const triangle=new Triangle(),hit=new Vector3()
  const {attributes:{position,jointID,swatch},index,drawRange}=mesh.geometry
  let depth=0
  for(let i=drawRange.start;i<drawRange.start+drawRange.count;i+=3){
    const a=index.getX(i)
    if(jointID.getX(a)!==joint||slot!==undefined&&swatch.getX(a)!==slot)continue
    triangle.setFromAttributeAndIndices(position,a,index.getX(i+1),index.getX(i+2))
    if(ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit))depth=Math.max(depth,-hit.z)
  }
  return depth
}

// Follow the actual glass as the walker stops to photograph a landmark.
// Screen and lens point in opposite directions.
function checkPhone(mesh,style){
  const {position,normal,swatch,jointID}=mesh.geometry.attributes
  const glass=new Vector3(),front=new Vector3(),v=new Vector3()
  let count=0,hand
  for(let i=0;i<swatch.count;i++){
    if(swatch.getX(i)!==25)continue
    hand=jointID.getX(i)
    glass.add(v.fromBufferAttribute(position,i))
    front.add(v.fromBufferAttribute(normal,i))
    count++
  }
  assert.ok(count)
  glass.divideScalar(count)
  front.normalize()
  const p={...figure(style,57811),role:'visitor',x:0,y:0,z:0,yaw:0,phase:.42}
  const state=dress(p),rows=new Float32Array(224)
  const palm=new Matrix4(),head=new Matrix4(),arm=new Matrix4()
  let previous
  for(let i=0;i<100;i++){
    p.speed=i<19?1.19:0
    p.z-=p.speed/60
    p.phase=(p.phase+gait({},p.speed,0,p.width,true).hz/60)%1
    p.photo=i>=19&&i<67
    pose(p,state,i/60,rows,0)
    head.fromArray(rows,16)
    arm.fromArray(rows,160)
    palm.fromArray(rows,hand*16)
    const cuff=new Vector3(0,-.229,0)
    assert.ok(cuff.clone().applyMatrix4(arm).distanceTo(cuff.applyMatrix4(palm))<.001,'Unconnected phone hand')
    const center=glass.clone().applyMatrix4(palm)
    const facing=front.clone().transformDirection(palm)
    const eye=new Vector3(0,0,-.092).applyMatrix4(head)
    const target=center.clone().sub(eye).normalize()
    if(i<19)assert.ok(target.dot(facing)<-.96,'Screen tilted away from the reader')
    if(i>=53&&i<67)assert.ok(facing.z>.99,'Raised camera missed the landmark')
    const gaze=new Vector3(state.gazeX??0,state.gazeY??0,-.012).transformDirection(head)
    assert.ok(gaze.dot(target)>.988,'Eyes did not follow the phone')
    if(previous)assert.ok(center.distanceTo(previous)<.036,'Phone jumped while being raised')
    previous=center
  }
  return hand
}

// Scan across the phone below the heel of the palm. Fingers should
// support the back. Only a thumb should reach over the display.
function phoneGrip(mesh,style){
  const hand=checkPhone(mesh,style)
  const ray=new Ray(),hit=new Vector3(),triangle=new Triangle()
  const {attributes:{position,jointID,swatch},index,drawRange}=mesh.geometry
  let thumb=0,fingers=0
  for(let i=0;i<21;i++){
    ray.origin.set(-.18,-.321,-.058+.005*i)
    ray.direction.set(1,0,0)
    let back=Infinity,glass=-Infinity,low=Infinity,high=-Infinity
    for(let k=drawRange.start;k<drawRange.start+drawRange.count;k+=3){
      const a=index.getX(k)
      if(jointID.getX(a)!==hand)continue
      triangle.setFromAttributeAndIndices(position,a,index.getX(k+1),index.getX(k+2))
      if(!ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit))continue
      if(swatch.getX(a)===1){
        low=Math.min(low,hit.x)
        high=Math.max(high,hit.x)
      }else{
        back=Math.min(back,hit.x)
        glass=Math.max(glass,hit.x)
      }
    }
    if(back===Infinity)continue
    if(low<back)fingers++
    if(high>glass)thumb++
  }
  assert.ok(fingers>=6,'No fingers supporting the back of a phone')
  assert.ok(thumb>=1&&thumb<=5,'Check the thumb on the screen')
}

// Project the free wrist back into the torso frame. A gap smaller
// than an 18 mm wrist radius puts the hand through a shirt or coat.
function checkCuff(mesh,style,season){
  const {attributes:{position,swatch,jointID},index,drawRange}=mesh.geometry
  const cloth=[]
  for(let i=drawRange.start;i<drawRange.start+drawRange.count;i++){
    const k=index.getX(i)
    if(jointID.getX(k)===0&&[3,9,18].includes(swatch.getX(k)))cloth.push(new Vector3().fromBufferAttribute(position,k))
  }
  const p={...figure(style,41402),role:style===22?'runner':'visitor',x:0,y:0,z:0,yaw:0,phase:0}
  const rows=new Float32Array(224),torso=new Matrix4(),arm=new Matrix4()
  let sampled=false
  for(const speed of [0,style===22?2.8:1.27]){
    const state=dress(p,season)
    p.speed=speed
    for(let i=0;i<=12;i++){
      p.phase=i/12
      p.z-=speed/12
      pose(p,state,i/12,rows,0)
      torso.fromArray(rows,0).invert()
      arm.fromArray(rows,176)
      const wrist=new Vector3(0,-.243,0).applyMatrix4(arm).applyMatrix4(torso)
      for(const v of cloth){
        if(Math.abs(v.y-wrist.y)>.058||Math.abs(v.z-wrist.z)>.055)continue
        assert.ok(wrist.x>v.x+.018,mesh.name+' passed through its outfit')
        sampled=true
      }
    }
  }
  assert.ok(sampled)
}

// The loop crosses the curled palm from the index finger to the little
// finger. Check both ends in the local frame shared by all three bags.
function bagHandle(mesh){
  const {attributes:{position,jointID,swatch},index,drawRange}=mesh.geometry
  const triangle=new Triangle(),point=new Vector3()
  for(const end of [-.027,.027]){
    const ray=new Ray(new Vector3(.016,-.025,end),new Vector3(0,1,0))
    let held=false
    for(let i=drawRange.start;i<drawRange.start+drawRange.count;i+=3){
      const a=index.getX(i)
      if(jointID.getX(a)!==12||swatch.getX(a)!==6)continue
      triangle.setFromAttributeAndIndices(position,a,index.getX(i+1),index.getX(i+2))
      if(ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,point)&&point.y<0)held=true
    }
    assert.ok(held,mesh.name+' lost a handle at the fingers')
  }
}

function profiles(){
  const scans=new Map(),season=batch.sizeOf(visitors[0]).season
  for(const mesh of scene.children){
    if(!mesh.visible||!mesh.name.startsWith('Residents / '))continue
    const style=Number(mesh.name.split(' / ')[1])
    if([1,6,11,16,22].includes(style))checkCuff(mesh,style,season)
    if(style===1||style===4)phoneGrip(mesh,style)
    if(style===3||style===11||style===12)bagHandle(mesh)
    if(style===11&&!season){
      // The old fold reached 149 mm from the hip centre. A raised knee
      // at the Kaiyuan kerb came 14 mm farther out. Add 7 mm of ease.
      for(const x of [-.115,.115])assert.ok(front(mesh,0,x,-.295,9)>.17,'Knee exposed through skirt')
    }
    if(style===12){
      const lens=front(mesh,0,0,.233),body=front(mesh,0,.05,.233)
      assert.ok(body>.15&&lens>body+.031,'Camera lens is open or buried in the housing')
    }
    const points=[-.01,.01].map(x=>front(mesh,1,x,-.031,1))
    assert.ok(points.every(depth=>depth>.1&&depth<.128),mesh.name+' lost the slope of the nose')
    scans.set(mesh.name,points)
  }
  return scans
}

// At the end of the avenue the two arm segments must still meet.
// Cast outwards through the elbow of a reader with a deep bend.
function checkElbow(){
  const body=scene.children.find(m=>m.visible&&m.name.startsWith('Residents / '))
  const {attributes:{position,jointID,link},index}=body.geometry
  const p={...figure(4,41402),role:'visitor',x:0,y:0,z:0,yaw:0,speed:1.31,phase:0}
  const rows=new Float32Array(224)
  pose(p,dress(p),0,rows,0)
  const bones=Array.from({length:14},(_,i)=>new Matrix4().fromArray(rows,16*i))
  const vertices=Array.from({length:position.count},(_,i)=>{
    const v=new Vector3().fromBufferAttribute(position,i)
    const b=v.clone().add(new Vector3().fromBufferAttribute(link,i)).applyMatrix4(bones[jointID.getY(i)])
    return v.applyMatrix4(bones[jointID.getX(i)]).lerp(b,link.getW(i))
  })
  const mid=new Quaternion().setFromRotationMatrix(bones[8]).slerp(new Quaternion().setFromRotationMatrix(bones[10]),.5)
  const hit=new Vector3(),ray=new Ray()
  ray.origin.setFromMatrixPosition(bones[10])
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4
    ray.direction.set(Math.cos(angle),0,Math.sin(angle)).applyQuaternion(mid)
    let depth=Infinity
    for(let j=0;j<index.count;j+=3){
      const k=index.getX(j)
      if(jointID.getX(k)!==8&&jointID.getX(k)!==10)continue
      const a=vertices[k],b=vertices[index.getX(j+1)],c=vertices[index.getX(j+2)]
      if(ray.intersectTriangle(a,b,c,false,hit))depth=Math.min(depth,ray.origin.distanceTo(hit))
    }
    assert.ok(depth<.11,'Daylight through bent elbow')
  }
}

function checkHands(){
  const resident=visitors.find(a=>a.style===6)
  const a={...resident,umbrella:false},b={...resident,umbrella:true}
  const count=(people,distance)=>{
    batch.draw(people,time+=1/60,{x:0,y:1,z:-distance})
    const mesh=scene.children.find(m=>m.visible&&m.name==='Residents / 6')
    const {drawRange,index,attributes:{jointID,swatch}}=mesh.geometry
    const hands=new Set()
    for(let i=drawRange.start;i<drawRange.start+drawRange.count;i+=3){
      const k=index.getX(i),j=jointID.getX(k)
      if((j===11||j===13)&&swatch.getX(k)===1)hands.add(j)
    }
    assert.deepEqual(hands,new Set(people.map(v=>v.umbrella?13:11)))
    return drawRange.count
  }
  for(const distance of [2,8]){
    const dry=count([a],distance)
    const wet=count([b],distance)
    const mixed=count([a,b],distance)
    assert.ok(mixed>dry&&mixed>wet)
    assert.equal(count([b,a],distance),mixed)
    assert.equal(count([a],distance),dry)
  }
}

checkHands()
const initial=costs(2),meshes=scene.children.length
const portraits=profiles()
for(const visitor of visitors)if(visitor.role==='visitor')visitor.umbrella=!visitor.umbrella
const near=costs(2)
assert.deepEqual({...near,colour:initial.colour},initial)
assert.equal(scene.children.length,meshes,'Opening umbrellas allocated new portraits')
const street=costs(8)
for(const [name,scan] of profiles()){
  const close=portraits.get(name)
  assert.ok(scan.every((d,i)=>Math.abs(d-close[i])<.008),name+' changed profile across the street')
}
assert.ok(near.colour>street.colour*4,'No close-up detail')
assert.ok(near.depth<near.colour*.1,'Portrait detail leaked into street shadows')
assert.ok(street.depth<street.colour*.5,'Oversized background shadows')
assert.deepEqual(costs(2),near)
assert.deepEqual(costs(4.7),near)
assert.deepEqual(costs(5),street)
assert.deepEqual(costs(4.7),street)
assert.deepEqual(costs(4.4),near)
const far=costs(32)
assert.equal(far.depth,0)
assert.equal(far.draws,1)
checkElbow()
assert.deepEqual(costs(35),far)
// The month can change while standing in a crowd. Old geometry must be
// released, and opening an umbrella should reuse the warm or cold mesh.
const summer=scene.children.filter(mesh=>mesh.name.startsWith('Residents / '))
const identity=visitors.map(visitor=>batch.sizeOf(visitor).palette.slice(4,12))
const uniform=batch.sizeOf(visitors.at(-1)).palette.slice(12,15)
let freed=0
for(const mesh of summer)mesh.geometry.addEventListener('dispose',()=>freed++)
weather.xaMonth.value=1
const winter=costs(2)
profiles()
assert.equal(freed,summer.length)
for(const [i,visitor] of visitors.entries()){
  const {palette}=batch.sizeOf(visitor)
  assert.ok(palette.every(Number.isFinite))
  assert.deepEqual(palette.slice(4,12),identity[i],'Season changed the complexion or hair')
}
assert.deepEqual(batch.sizeOf(visitors.at(-1)).palette.slice(12,15),uniform,'Courier livery changed')
assert.ok(summer.every(m=>!m.parent))
const coats=scene.children.filter(mesh=>mesh.name.startsWith('Residents / '))
assert.equal(coats.length,near.draws)
for(const mesh of coats){
  const {attributes:{swatch,position,jointID},index,drawRange}=mesh.geometry
  const exposure=[0,0],sleeve=[0,0],trouser=[0,0]
  for(let i=drawRange.start;i<drawRange.start+drawRange.count;i++){
    const k=index.array[i],joint=jointID.getX(k),dye=swatch.getX(k),drop=-position.getY(k)
    if(joint===8||joint===9){
      if(dye===1)exposure[joint-8]++
      if(dye===18)sleeve[joint-8]=Math.max(sleeve[joint-8],drop)
    }
    if((joint===2||joint===3)&&dye===4)trouser[joint-2]=Math.max(trouser[joint-2],drop)
  }
  assert.deepEqual(exposure,[0,0],mesh.name+' has bare arms in January')
  assert.ok(sleeve.every(d=>d>.52)&&trouser.every(d=>d>.823),mesh.name+' lost a cuff or pant leg')
}
weather.sgRain.value=1
weather.xaMonth.value=2
assert.deepEqual(costs(2),winter)
assert.ok(coats.every(mesh=>mesh.parent===scene),'Rain or a winter month change replaced a coat')
const winterStreet=costs(8),winterFar=costs(34)
for(const [cold,hot] of [[winter,near],[winterStreet,street],[winterFar,far]]){
  assert.equal(cold.draws,hot.draws)
  assert.ok(cold.bytes<hot.bytes*1.1,'Old clothing still occupies the buffer')
  assert.ok(cold.colour<hot.colour*1.1&&cold.depth<=hot.depth*1.1)
}
weather.xaMonth.value=10
const autumn=costs(8)
assert.equal(autumn.draws,street.draws)
assert.notEqual(autumn.colour,winterStreet.colour)
weather.xaMonth.value=6
assert.deepEqual(costs(8),street)
batch.dispose()
assert.equal(scene.children.length,0)
console.log('January rendering costs for matched people',winter,winterStreet,winterFar)
console.log('Camera and shadow triangles for matched people',near,street)

const traffic=new Scene(),draw=gear(traffic,4)
const rider={...visitors.at(-1)},waiting={...rider,x:4}
draw([rider,waiting])
const {geometry}=traffic.children.find(mesh=>mesh.visible)
const {spin}=geometry.attributes
rider.z-=Math.PI*.238/2
draw([waiting,rider])
assert.ok(Math.abs(spin.getX(1))<.001&&spin.getY(1)>.999,'Wheel did not follow the distance ridden')
assert.equal(spin.getX(0),1,'Stationary rider inherited wheel rotation')
draw([rider])
assert.ok(spin.getY(0)>.999,'Stopped wheels kept turning')

// The smaller companion should keep their own stride and canopy. The
// navigation agent retains the adult clearance and never changes size.
const familyScene=new Scene(),family=crowdBatch(familyScene,2,weather),parasols=gear(familyScene,2)
const child={...figure(16,5632),partner:1904,role:'shopper',umbrella:true,x:0,y:0,z:0,yaw:0,speed:1.05,phase:.8}
const guardian={...child,...figure(3,1904),partner:child.seed,x:1.21,umbrella:false}
const eye={x:0,y:1,z:-8},group=[Object.freeze(child),Object.freeze(guardian)]
const transforms=new Float32Array(224)
let previousGrip,shorter
for(const month of [1,2,3,4,5,6,7,8,9,10,11,12]){
  weather.xaMonth.value=month
  const t=month/60
  family.draw(group,t,eye)
  parasols(group,eye,family.sizeOf)
  const state=family.sizeOf(child)
  const adult=family.sizeOf(guardian)
  assert.equal(adult.height,guardian.height)
  shorter??=state.height
  assert.equal(state.height,shorter)
  assert.ok(shorter<child.height*.85)
  assert.ok(state.palette.every(Number.isFinite)&&adult.palette.every(Number.isFinite))
  assert.equal(state.season,[2,2,1,1,0,0,0,0,0,1,1,2][month-1])
  const canopy=familyScene.children.find(m=>m.visible&&m.name==='Street / umbrellas')
  const frame=new Matrix4()
  canopy.getMatrixAt(0,frame)
  const handle=new Vector3(.182,1.207,-.292).applyMatrix4(frame)
  pose(child,state,t,transforms,0)
  const grip=new Vector3().setFromMatrixPosition(frame.fromArray(transforms,13*16))
    .multiply(new Vector3(state.width,state.height,state.width))
  assert.ok(handle.distanceTo(grip)<.001,'Canopy no longer meets the palm')
  if(previousGrip)assert.ok(previousGrip.distanceTo(grip)<.01)
  previousGrip=grip
}
assert.equal(dress({...child,partner:undefined}).height,child.height)
assert.equal(dress({...child,role:'courier'}).height,child.height)
family.dispose()

// Both people walk freely. Swap their draw order each frame, then
// steer them apart. Measure the fingers as well as the wrist sockets.
for(const side of [-1,1])for(const season of [0,2]){
  const pair=[{...figure(6,750680919),partner:738812319},{...figure(6,738812319),partner:750680919}]
  const states=new WeakMap(),rows=new Float32Array(448),hands=companions(states,rows)
  const frame=new Matrix4()
  for(const p of pair){
    Object.assign(p,{role:'visitor',x:0,y:411,z:0,yaw:0,phase:0,speed:1.16})
    states.set(p,dress(p,season))
  }
  function readHand(p,k){
    const sign=p===pair[0]?side:-side
    const {width,height}=states.get(p)
    const j=(sign>0?11:10)*16+k*224
    const point=(x,y,z)=>new Vector3(-sign*x,y,z).applyMatrix4(frame.fromArray(rows,j))
      .multiply(new Vector3(width,height,width)).add(new Vector3(p.x,p.y,p.z))
    const elbow=new Vector3(0,-.292,0).applyMatrix4(frame.fromArray(rows,j-32))
    assert.ok(elbow.distanceTo(new Vector3().setFromMatrixPosition(frame.fromArray(rows,j)))<.001)
    const arm=new Vector3(0,-1,0).transformDirection(frame.fromArray(rows,j-32))
    const forearm=new Vector3(0,-1,0).transformDirection(frame.fromArray(rows,j))
    return {elbow:arm.angleTo(forearm),palm:point(0,-.292,0),wrist:point(0,-.228,0),fingers:[
      point(.046,-.345,.035),point(.056,-.365,.008),point(.054,-.379,-.012),
      point(.045,-.371,-.037),point(.044,-.315,-.061),point(.015,-.295,0)]}
  }
  let last,front=Infinity,back=-Infinity
  for(let i=0;i<160;i++){
    const t=i/60
    pair[1].x=side*(.974+.86*Math.max(0,t-1.46))
    const group=i%2?pair:[pair[1],pair[0]]
    for(const [k,p] of group.entries()){
      p.z=-p.speed*t
      p.phase=gait({},p.speed,0,p.width,true).hz*t%1
      const state=states.get(p)
      pose(p,state,t,rows,k*224)
      hands.see(p,state,k*224)
    }
    hands.finish(t)
    const current=pair.map(p=>readHand(p,group.indexOf(p)))
    const [a,b]=current
    const gap=a.wrist.distanceTo(b.wrist)
    if(t<1.4){
      // With the pair abreast, both elbows should stay softly bent.
      // The shared grip travels relative to them over a stride.
      for(const hand of current)assert.ok(hand.elbow>.19&&hand.elbow<1.45,'Locked or folded arm')
      const z=(a.palm.z+b.palm.z)*.5-pair[0].z
      front=Math.min(front,z)
      back=Math.max(back,z)
      assert.ok(gap>.092&&gap<.215,'Clasp missed or crossed the opposite wrist')
      assert.ok(a.fingers.some(x=>b.fingers.some(y=>x.distanceTo(y)<.048)),'Hands separated mid-stride')
    }
    if(t>2.3)assert.ok(gap>1,'Arms stretched across two paths')
    if(last)for(const [index,hand] of current.entries()){
      assert.ok(hand.wrist.distanceTo(last[index].wrist)<.085,'Hand jumped on release')
    }
    last=current
  }
  assert.ok(back-front>.05&&back-front<.18,'Stopped or excessive swing at the clasp')
}
