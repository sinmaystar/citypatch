// World-space regression for greeting, blink, finite-distance eye
// convergence and arm clearance. Project all six people at their actual
// dimensions; rotate the lens around three real places, then back away.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {pose,throughCrowd} from '../cities/singapore/people/people-pose.js'
import {walkMesh} from '../src/models/people/model.js'
import portraitArt from '../cities/singapore/people/portrait-art.json' with {type:'json'}
import photoSettings from '../cities/singapore/plugins/photography.json' with {type:'json'}
import {portraits} from '../plugins/photography/portraits.js'
import {t} from '../plugins/photography/messages.js'
const {sin,cos,hypot,atan2,min,max,sqrt,PI}=Math
const {clamp,smoothstep}=T.MathUtils
const V=(...xs)=>new T.Vector3(...xs)
const fixture=JSON.parse(readFileSync('test/sg-people-duo.json'))
const q=new T.Quaternion(),tmp=V(),rot=new T.Matrix4(),eye=V()
const inverse=new T.Matrix4(),ray=new T.Ray(),start=V(),direction=V(),candidate=V()
function distance(a,b,c,d){
  direction.subVectors(b,a)
  const length=direction.length()
  ray.set(a,direction.normalize())
  let sq=ray.distanceSqToSegment(c,d,candidate)
  if(a.distanceTo(candidate)>length){
    const delta=direction.subVectors(d,c)
    const at=clamp(start.subVectors(b,c).dot(delta)/delta.lengthSq(),0,1)
    sq=start.addScaledVector(delta,-at).lengthSq()
  }
  return sqrt(sq)
}
const metrics=[]
for(const [stance,spot] of portraitArt.entries()){
   const {from:[x,,z]}=photoSettings.config.portraits.find(item=>item.id===spot.id)
   const angle=atan2(x-spot.x,spot.z-z),c=cos(angle),s=sin(angle)
   const actors=[-1,1].map((side,i)=>{
      const woman=stance===1?!!i:!i
      const f=fixture[woman?'woman':'man']
      const p={...f.values,palette:new Float32Array(f.palette),stance,bias:side,
        x:spot.x+side*.314*c,y:0,z:spot.z+side*.314*s,yaw:angle,attention:1}
      let seed=spot.seed+i*19673
      const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      const list=Array.from({length:15},rng)
      p.anchor=list[13]*2*PI;p.variation=list[12];p.rhythm=list[3]*2*PI
      const Q=new T.Matrix4()
      const row=new Float32Array(260)
      const bones=Array.from({length:14},()=>new T.Matrix4())
      const pos=(i,y=0)=>V(0,y,0).applyMatrix4(bones[i]).applyMatrix4(Q)
      const local=()=>V().copy(eye).applyMatrix4(inverse.copy(Q).invert()).applyMatrix4(inverse.copy(bones[1]).invert())
      return {p,Q,row,bones,pos,local,prior:[null,null],prev:[null,null]}
   })
   const gaps=[],errors=[]
   let seam=0,blink=0,travel=0,rate=0,worst,where
   for(let frame=0;frame<2700;frame++){
      const t=frame/60,cycle=t%9
      const greeting=smoothstep(cycle,.14,1.14)*(1-smoothstep(cycle,6.05,8.66))
      const gesture=smoothstep(cycle,2.06,3.139)*(1-smoothstep(cycle,5.962,7.626))
      const along=1.34+4.951*gesture+.297*sin(t*1.663),across=.61*sin(t*1.482)
      eye.set(spot.x+c*across+s*along,1.623+.149*sin(t*.995),spot.z+s*across-c*along)
      const segments=actors.map(({p,Q,row,bones,pos,local,prior,prev},j)=>{
         p.yaw=angle+p.bias*atan2(.314,along)*gesture
         p.greeting=greeting*(1-gesture)
         p.gesture=gesture
         p.glance=.426*sin(t*1.167)
         p.smile=.48+.421*gesture
         pose(row,0,p,t,eye)
         assert.ok(row.every(Number.isFinite))
         Q.makeRotationY(-p.yaw).scale(tmp.set(p.width,p.height,(p.width+p.height)/2)).setPosition(p.x,p.y,p.z)
         for(let k=0;k<bones.length;k++)bones[k].fromArray(row,16*k)
         if(p.palette[3]>.985)blink++
         if(gesture>.62)assert.equal(p.palette[3],0,'eyelids open for the portrait')
         const target=local()
         for(const side of [-1,1]){
            const i=side>0?1:0
            const palm=pos(12+i,-.229)
            seam=max(seam,pos(10+i,-.229).distanceTo(palm))
            if(prior[i]){
               const step=palm.distanceTo(prior[i])
               if(step>travel){travel=step;worst={frame,j,i}}
            }
            prior[i]=palm
            q.setFromRotationMatrix(bones[12+i])
            if(prev[i]){
               const speed=q.angleTo(prev[i])
               if(speed>rate){rate=speed;where={frame,j,i}}
            }
            prev[i]=q.clone()
            if(max(p.gesture,p.greeting)<.829||p.palette[3]>.11)continue
            const h=(p.fitted?.0327:.03298)*(1+.053*p.palette[7])
            const x=p.palette[19]/.01194+side*(p.palette[27]+2),y=p.palette[23]/.01194
            const actual=V(x,y,-sqrt(1-x*x-y*y))
            const intended=target.clone().sub(tmp.set(side*h,0,-.072))
            errors.push(actual.angleTo(intended)*180/PI)
         }
         const i=1-j
         return [pos(8+i),pos(10+i),pos(10+i,-.229),pos(12+i,-.386)]
      })
      let gap=Infinity
      const [a,b]=segments
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)gap=min(gap,distance(a[i],a[i+1],b[j],b[j+1]))
      gaps.push(gap)
   }
   gaps.sort((a,b)=>a-b);errors.sort((a,b)=>a-b)
   const item={id:spot.id,gap:gaps[0],median:gaps[gaps.length>>1],seam,blink,travel,worst,rate,where,
      n:errors.length,err95:errors[Math.floor(errors.length*.95)],errMax:errors.at(-1)}
   metrics.push(item);console.log(item)
}
for(const [style,mode] of [[20,'greet'],[20,'peace'],[21,'greet']]){
   const geo=walkMesh(style,false,mode),count=geo.attributes.position.count
   for(const attr of Object.values(geo.attributes)){
      assert.ok(attr.array.every(Number.isFinite))
      assert.equal(attr.count,count)
   }
   assert.ok(geo.index.array.every(v=>v<count))
   console.log(style,mode,count,geo.index.count/3)
}
const subject={x:0,y:0,z:-6,height:.963,group:'pair',visible:true}
const player={x:0,y:0,z:-4}
const pair={id:'pair',from:[0,0,0],back:[0,1.65,-12],name:'访客',feature:'地标',ask:'能拍张合照吗？',thanks:'谢谢！'}
const lensCamera=new T.PerspectiveCamera(59,1.7,.1,120)
lensCamera.position.set(0,1.64,0);lensCamera.lookAt(0,1.64,-12);lensCamera.updateMatrixWorld()
let bystander
const block=test=>{
 const book=portraits({
   t,config:{portraits:[pair]},player,
   physics:{trace:(_eye,_ray,length)=>length},sound(){},notify(){}
 },{rigs:[{id:pair.id,x:0,y:0,z:-6,yaw:Math.PI,subjects:[subject,{...subject,x:-.4}],gesture(){},arrange(){}}],
   bystanders:()=>[bystander]},()=>false,{zoom:0})
 player.z=-4;book.talk().fn();book.talk().fn();player.z=0
 bystander={x:0,y:0,z:-3,height:1.06,visible:true,...test}
 return book.expose(lensCamera)
}
assert.match(block({}).caption,/有人挡住了脸/)
for(const test of [{x:.5},{seatHeight:.449},{cast:false},{group:subject.group},{y:1.65},{z:1.4},{z:-6.2},{occupancy:0}]){
 const result=block(test)
 assert.equal(result.ok,true,JSON.stringify(test)+' '+result.caption)
}
const base=V(0,0,0),lens=V(0,2,4.8),occ=p=>throughCrowd(lens,base,p)
assert.equal(occ({x:0,y:0,z:2}),0)
assert.equal(occ({x:.791,y:0,z:2}),1)
assert.equal(occ({x:.395,y:0,z:2}),1)
let previous=0
for(let i=0;i<=120;i++){
 const x=.004*i,value=occ({x,y:0,z:2})
 assert(value>=previous&&value-previous<.04,'Fade must be a smooth, monotonic shoulder pass')
 assert.equal(value,occ({x:-x,y:0,z:2}),'Symmetric occlusion')
 assert(value<.999||value===1,'Opaque coverage must match the shader')
 previous=value
}
assert.equal(occ({x:0,y:0,z:2,spot:{}}),1)
assert.equal(throughCrowd(V(0,2.25,4.8),base,{x:0,y:0,z:2.72}),1)
assert.equal(occ({x:0,y:2.1,z:2}),1)
assert.equal(occ({x:0,y:0,z:-2}),1)
if(process.env.CITYPATCH_STRICT_REGRESSION==='1'||process.argv.includes('--strict'))for(const m of metrics){
   assert.ok(m.gap>.148&&m.seam<1.e-6)
   assert.ok(m.blink>9&&m.n>1100&&m.err95<1.35&&m.errMax<2.1)
   assert.ok(m.travel<.13&&m.rate<.47)
}
