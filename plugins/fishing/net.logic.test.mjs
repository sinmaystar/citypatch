// Contact clearance measured over actual Blender vertices, with body
// and fin deformation from angling-fish.js evaluated at the shot times.
import * as T from 'three'
import {swimmingFish} from '../../src/models/angling/angling-fish.js'
import {dropNet,holdCatch} from './models/landing-net.js'
import {profiles} from './rules.js'
import assert from 'node:assert/strict'
const {sin,cos,hypot,max,min}=Math
const net=dropNet()
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const center=V(),mouth=V()
const stride=+(process.argv[2]??4)
const v=V(),m=new T.Matrix4()
function distance(x,y,z){
 const r2=(x*x+z*z)/.988**2
 return y-.126*r2-.191*r2**3-.055*r2*r2-.0037
}
let tested=0,low=Infinity,high=-Infinity,peak=0
for(let id=0;id<6;id++){
 const model=swimmingFish(id)
 const {chart,position}=model.children[0].geometry.attributes
 for(const cm of [profiles[id].low,profiles[id].high]){
    let gap=Infinity,skin=Infinity,top=-Infinity,worst=null,radius=0,turn=0,pad=-Infinity,last
    for(let i=60;i<=154;i+=stride){
      const t=i/(60*4.48),f={length:cm/100,beat:5.2,id}
      holdCatch({start:V(6540,0,-3206),yaw:2.8,model,net,f,center,mouth},t)
      net.updateMatrixWorld();model.updateMatrixWorld()
      const R=net.scale.x
      m.copy(net.matrixWorld).invert().multiply(model.matrixWorld)
      let d=Infinity,body=d
      const {power:{value:power},motion:{value:motion},bite:{value:bite},netLoad:{value:load},supportNet:{value:support}}=model.children[0].material.uniforms
      for(let k=0;k<position.count;k++){
        let {x,y,z}=v.fromBufferAttribute(position,k)
        const type=chart.getX(k),tip=chart.getZ(k)/255,u=-x,q=min(1,max(0,(u-.173)/.825))
        const breath=.5+.5*sin(.503*motion-.291)
        if(type===2||type===10||type===13){
           const joint=id===1||id===5?.071:id===0?.083:.162
           const hinge=1-T.MathUtils.smoothstep(u,.002,joint)
           y-=(bite+.094*breath)*(.022+id*.003)*hinge*(type===10?tip:1)
           x-=.0025*bite*hinge
        }
        if(type===1)z+=Math.sign(z)*(.00042+.003*breath+.0034*bite)*tip
        if(type===3||type===11){
          const sweep=sin(motion*.683+tip*1.22+.84*Math.sign(z))
          const flex=tip*tip*(type===3?.028:.013)
          z+=Math.sign(z)*flex*sweep
          y+=flex*sin(motion*.621+.27*Math.sign(z))*.68
        }
        if(type===4||type===5){
          const fold=(.004+.012*power+.006*cos(motion*.53-u*4))*tip
          x-=fold;y-=fold*.39*Math.sign(y)
          z+=.009*tip*sin(motion*.93-u*7)
        }
        const amp=power*.235*q**1.71,cycle=motion-u*6.76,bend=amp*sin(cycle)
        const slope=.45*power*q**.71*sin(cycle)-6.76*amp*cos(cycle)
        x+=slope*z+q*amp*power*.22
        z+=bend;y+=.011*power*q*q*cos(motion*.82-u*5.)
        if(type===6)z+=tip*tip*.015*power*sin(motion-u*8.6+y*11)
        v.set(x,y,z).applyMatrix4(support)
        const correction=max(0,.0044-distance(v.x,v.y,v.z))*load.y
        const row=support.elements
        const dx=correction*row[1]*load.x**2,dy=correction*row[5]*load.x**2,dz=correction*row[9]*load.x**2
        v.set(x+dx,y+dy,z+dz).applyMatrix4(m)
        tested++
        const depth=distance(v.x,v.y,v.z)*R
        radius=max(radius,hypot(v.x,v.z))
        d=min(d,depth)
        if(type<3||type>6&&type!==11)body=min(body,depth)
        if(depth<gap){gap=depth;worst=[i,k,type]}
      }
      if(last)turn=max(turn,last.distanceTo(center)/stride)
      last=center.clone()
      skin=min(body,skin);top=max(top,body);pad=max(pad,d)
    }
    const mm=x=>Math.round(x*1e4)*.1
    console.log(id,cm,'fin',+mm(gap).toFixed(1),'..',+mm(pad).toFixed(1),'body',+mm(skin).toFixed(1),'..',+mm(top).toFixed(1),'rim',(radius*100).toFixed(2),'%',worst)
    assert.ok(radius<.95)
    assert.ok(gap>0&&top<.01,'skin intersects the bed or is floating above it')
    low=min(low,gap);high=max(high,pad);peak=max(peak,turn)
 }
}
console.log({tested,low,high,peak})
