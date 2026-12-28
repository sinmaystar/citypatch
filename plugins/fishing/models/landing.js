import * as T from 'three'
import {dropNet,holdCatch,motion,hoopRange} from './landing-net.js'
import {swimmingFish} from '../../../src/models/angling/angling-fish.js'
import {floatBody,floatEye} from './fish-float.js'
import {releaseObjects} from './resources.js'
import {tideRandom} from '../../../src/engine/sampling.js'
import {dir,clamp} from '../../../src/engine/math.js'
const {sin,cos,max,min,PI}=Math
const landingDuration=4.48,inspectionTime=landingDuration*.46
function splashRig(scene){
 const r=tideRandom(2969),P=[]
 for(let i=0;i<254;i++){
   const a=PI*2*r(),v=.22+1.40*r(),plume=1-.24*v
   P.push(sin(a)*v,(.62+r()**1.34*3.22)*plume,cos(a)*v)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 const u={duration:{value:0},force:{value:0},pixels:{value:720}}
 const spray=new T.Points(geo,new T.ShaderMaterial({
   uniforms:u,transparent:true,depthWrite:false,
   vertexShader:`uniform float duration,force,pixels;
     varying float fade,seed;
     void main(){
      float age=max(0.,duration-.103*fract(position.y*4.67));
      vec3 p=position*(age+.014)*force;
      p.y-=4.9*age*age;
      seed=fract(position.z*4.83);
      fade=(1.-smoothstep(.192,.556,duration))*smoothstep(.0,.067,p.y)*(.24+.62*seed);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp(pixels*(.002+.010*seed*seed)*force/max(.87,gl_Position.w),1.25,10.);
     }`,
   fragmentShader:`varying float fade,seed;
     void main(){vec2 q=gl_PointCoord-.5;
       q.x+=q.y*(.43-.84*seed);
       float d=length(q*vec2(1.42,.93));
       float light=1.-smoothstep(.081,.183,length(q+vec2(.07,.153)));
       vec3 glass=mix(vec3(.274,.516,.653),vec3(.99),light+.61*smoothstep(.24,.41,d));
       gl_FragColor=vec4(glass,fade*(1.-smoothstep(.275,.49,d)));
     }`
 }))
 const rings=new T.Mesh(new T.PlaneGeometry(4.2,4.2),new T.ShaderMaterial({uniforms:u,
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 st;
     void main(){st=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;
     uniform float duration,force;
     void main(){
       float d=length(st);
       float a=atan(st.y,st.x);
       float p=duration*1.53;
       float q=d+.004*sin(a*13.+5.*duration)+.008*sin(a*4.-.7)+.005*cos(a*23.2+p*3.)-p;
       float normal=fwidth(d)*.87+.004+duration*.011;
       float t=(1.-smoothstep(.0,normal,abs(q)))+.4*(1.-smoothstep(.0,normal,abs(q+.085)));
       float back=(1.-smoothstep(.0,normal*2.,abs(q+.024)));
       float crests=.47+.23*sin(a*5.29+p*3.)+.19*cos(a*13.+p)+.12*cos(a*37.);
       float forward=.429+.571*abs(sin(a));
       vec3 c=mix(vec3(.038,.134,.212),vec3(.869,.953,.97),t);
       gl_FragColor=vec4(c,max(.57*back,t)*force*(.35+crests)*forward*.677*(1.-smoothstep(.0,1.08,duration)));
     }`}))
 rings.rotation.x=-PI*.5;rings.visible=spray.visible=false
 spray.frustumCulled=false
 scene.add(spray,rings)
 return {rings,spray,u}
}
// Wide portrait lenses sit a few metres farther back than the desktop
// one. Preserve the casting ray and look for open water for the complete
// frame, including the edge of a pier and the shoulders of a moored boat.
function clearWater(ctx,f,start){
 const {x,y,z}=ctx.player,player=new T.Vector3(x,y,z)
 const original=start.clone()
 const sight=f.from.clone().sub(player);sight.y=0
 if(sight.lengthSq()<.25)return ctx.player.yaw
 sight.normalize()
 const yaw=Math.atan2(sight.x,-sight.z)
 const aspect=ctx.camera.view?.aspect??1.77
 const {R}=motion(f,0)
 const distance=hoopRange(f,aspect)
 const reach=max(.78*distance+.13,.31+R)
 const end=f.from.clone().addScaledVector(sight,.48)
 const count=max(1,Math.ceil(Math.hypot(end.x-original.x,end.z-original.z)/.21))
 let best=-Infinity,bestAt=0
 for(let i=0;i<=count;i++){
   const pos=start.lerpVectors(original,end,i/count)
   const level=ctx.water.level(pos.x,pos.z)??0
   let score=reach
   for(let j=0;j<=8;j++){
      const walk=reach*j/8
      const width=R*(1-j/8)+walk*.21+.112
      const x=pos.x-sight.x*walk,z=pos.z-sight.z*walk
      const blocked=[0,-width,width].some(dx=>{
         const X=x+sight.z*dx,Z=z-sight.x*dx
         if(ctx.terrain.ground(X,Z)>=level-.047)return true
         return ctx.water.vessels(X,Z,2.46).length>0
      })
      if(blocked){score=walk;break}
   }
   if(score>best){best=score;bestAt=i}
   if(score>=reach)break
 }
 start.lerpVectors(original,end,bestAt/count)
 start.y=ctx.water.level(start.x,start.z)??0
 return yaw
}

export function worldRig(ctx){
 const scene=new T.Group()
 ctx.stage.add(scene)
 const {rings,spray,u}=splashRig(scene)
 const bobber=floatBody(scene)
 const points=new T.BufferGeometry().setFromPoints(Array.from({length:17},()=>new T.Vector3()))
 const line=new T.Line(points,new T.LineBasicMaterial({color:0xdce4d5,transparent:true,opacity:.641,depthWrite:false}))
 line.frustumCulled=false
 scene.add(line)
 bobber.visible=line.visible=false
 const models=new Map()
 let net
 function splash(p,force=1){
   rings.position.set(p.x,(ctx.water.level(p.x,p.z)??0)+.075,p.z)
   spray.position.copy(rings.position)
   rings.visible=true;spray.visible=force>.4
   u.force.value=force;u.duration.value=0
   u.pixels.value=720
 }
 function idle(dt){
   if(!rings.visible)return
   u.duration.value+=dt
   if(u.duration.value>1.12)rings.visible=spray.visible=false
 }
 function lineTo(cast,landing){
   bobber.visible=!!cast
   const mouth=landing?.mouth
   line.visible=!!(cast||mouth&&landing.phase<=.188)
   if(!line.visible)return
   const {x,y,z,yaw}=ctx.player
   const tip=ctx.avatar.anchor('tool-tip')
   const a=tip?new T.Vector3(tip.x,tip.y,tip.z):new T.Vector3(x,y+1.7,z).addScaledVector(dir(yaw,.12),1.56)
   const b=mouth??floatEye(bobber,ctx.time,yaw,cast,a)
   const sag=mouth?.045:cast.stage===2?.35*(1-cast.tension):.43
   line.material.depthWrite=!!mouth
   line.material.opacity=mouth?.917:.641
   const arr=points.attributes.position
   for(let j=0;j<17;j++){
     const q=j/16,p=a.clone().lerp(b,q)
     arr.setXYZ(j,p.x,p.y-sag*Math.sin(q*Math.PI),p.z)
   }
   arr.needsUpdate=true
 }
 function land(f){
   if(!models.has(f.id)){
     const model=swimmingFish(f.id)
     models.set(f.id,model);scene.add(model)
   }
   const model=models.get(f.id)
   const start=f.p.clone()
   start.y=ctx.water.level(start.x,start.z)??0
   const yaw=clearWater(ctx,f,start)
   if(!net){net=dropNet();scene.add(net)}
   model.visible=true
   const landing={model,start,f,elapsed:0,phase:0,releasing:false,yaw,net,mouth:start.clone(),center:start.clone()}
   animate(landing,0)
   splash(start,.704)
   return landing
 }
 function animate(landing,dt){
   const j=landing
   j.elapsed+=dt*(j.releasing&&j.elapsed>1.049&&j.elapsed<2.47?3.16:1)
   if(!j.releasing)j.elapsed=min(j.elapsed,inspectionTime)
   const phase=j.phase=clamp(j.elapsed/landingDuration,0,1)
   const surface=j.start.y+ctx.water.wave(j.start.x,j.start.z,ctx.time)
   holdCatch(j,phase,surface,ctx.weather())
   if(phase>.609&&!j.dipped){
     j.dipped=true
     splash(j.start,.64);ctx.sound('splash',j.start)
   }
 }
 return {
   splash,idle,lineTo,land,animate,
   pixels(height){u.pixels.value=height},
   clear(landing){
     if(landing){
       landing.net.visible=false
       landing.model.userData.netLoad.set(1,0,1)
       landing.model.visible=false
     }
     line.visible=bobber.visible=false
   },
   dispose(){ctx.stage.remove(scene);releaseObjects(scene)}
 }
}
