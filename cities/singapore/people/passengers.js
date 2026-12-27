// The measured paths cross the same space at several different heights.
// Sample arc length in 3D and keep feet on the designated gallery.
import * as T from 'three'
import {piece} from '../../../src/models/actors/actors-model.js'
import {walks,stops} from '../art/sg-resort/jewel-walks.js'
import {site} from '../art/sg-resort/jewel.js'
import {airportPoint} from '../places/resort/jewel.js'
import {terminalTravellers} from '../places/resort/travellers.js'
import {chaseSubject} from './people-camera.js'
const {max,min,atan2,abs,cos,sin,PI,ceil,hypot}=Math
const {damp,clamp,smoothstep}=T.MathUtils
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
const X=11986.86,Z=-9412.2
function centreline(points){
 let arc=[0],length=0
 for(let i=1;i<points.length;i++){
   const q=points[i-1],p=points[i]
   length+=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);arc.push(length)
 }
 function at(s,out){
   let i=1
   while(i<arc.length-1&&s>arc[i])i++
   const a=points[i-1],b=points[i],t=(s-arc[i-1])/(arc[i]-arc[i-1])
   out.x=a[0]+t*(b[0]-a[0]);out.y=a[1]+t*(b[1]-a[1]);out.z=a[2]+t*(b[2]-a[2])
   return out
 }
 return {at,length}
}
function luggage(g){
 const scene=g.scene
 // One instanced batch per shell colour. The recessed seal, grab handle,
 // extension locks, caster forks and luggage tags share the passenger pose.
 const kit=[0x35545d,0x892c27,0xb8baba,0x27282b,0xab785b]
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.397,metalness:.191})
 // Use the same near-plane coverage as the body to avoid a lone
 // suitcase flickering in front of the chase lens as a guest passes.
 material.customProgramCacheKey=()=> 'Changi • rolling case'
 const chase={value:new T.Vector4()}
 material.onBeforeRender=(_renderer,_scene,camera)=>{
   chase.value.set(g.p.x,g.p.y,g.p.z,+!!chaseSubject(g,camera))
 }
 material.onBeforeCompile=shader=>{
    const cover='varying float caseCoverage;\n'
    shader.uniforms.caseFollow=chase
    shader.vertexShader=cover+'attribute vec4 caseOwner; uniform vec4 caseFollow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec4 handle=instanceMatrix*vec4(caseOwner.x,.91,caseOwner.y,1.);
       float depth=-(modelViewMatrix*handle).z;
       float nearPlane=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);
       float margin=.351+.74*abs(viewMatrix[1][2]);
       float gap=distance((modelMatrix*handle).xz,cameraPosition.xz);
       caseCoverage=nearPlane<.137?smoothstep(.249,.407,gap):smoothstep(nearPlane+margin,nearPlane+margin+.436,depth);
       // Repeat the same chest-line mask as the traveller's body.
       // Detach neither a suitcase nor an extended grip in chase view.
       if(gap<6.58&&caseFollow.w>.5){
         vec2 d=caseFollow.xz-cameraPosition.xz;
         float d2=dot(d,d);
         vec2 v=handle.xz-cameraPosition.xz;
         float t=dot(v,d)/max(.01,d2);
         if(d2>2.1&&d2<43.&&t>.0&&t<1.){
           float span=sqrt(d2);
           float s=abs(v.x*d.y-v.y*d.x)/span;
           float y=mix(cameraPosition.y,caseFollow.y+1.05,t)-(handle.y-.91*caseOwner.w);
           float crown=1.762*caseOwner.w;
           float w=.194*caseOwner.z+.188*t;
           float col=1.-smoothstep(w*.599,w+.158,s);
           float high=smoothstep(-.285,.09,y)*(1.-smoothstep(crown-.146,crown+.207,y));
           caseCoverage*=1.-col*high*smoothstep(.06,.428,(1.-t)*span);
         }
       }
    `)
    shader.fragmentShader=cover+shader.fragmentShader.replace('#include <alphatest_fragment>',`
        #include <alphatest_fragment>
        if(caseCoverage<.999){
           vec2 q=mod(floor(gl_FragCoord.xy),4.),l=mod(q,2.),h=floor(q*.5);
           float v=4.*(mod(l.x+l.y,2.)*2.+l.y)+mod(h.x+h.y,2.)*2.+h.y;
           if(caseCoverage*16.<v+.5)discard;
        }
    `)
 }
 const pivot=new T.Object3D(),neutral=0x292928,steel=0xb3b6b5
 const batches=kit.map((tone,i)=>{
   const sample=piece(new T.Group(),'Cabin case '+i,material,({box,tube,bar})=>{
     box(neutral,0,.351,0,.374,.561,.228,.037)
     for(const s of [-1,1]){
        box(tone,0,.351,s*.064,.383,.572,.115,.034)
        for(let v=-3;v<=3;v++)box(tone,v*.044,.354,s*.122,.019,.472,.009,.003)
        for(const t of [-1,1]){
          const x=s*.147,z=t*.082
          box(neutral,x,.067,z,.045,.047,.041)
          tube(0x171818,x,.031,z,.031,.042,0,PI/2,.031,9)
          tube(0x59595a,x,.031,z,.011,.044,0,PI/2,.011,7)
        }
        tube(steel,s*.078,.766,.078,.0082,.323,0,0,.0082,8)
        tube(neutral,s*.078,.662,.078,.011,.054)
        box(neutral,s*.182,.356,0,.018,.049,.066,.005)
     }
     bar(neutral,[-.092,.925,.078],[.092,.925,.078],.017,8)
     box(neutral,0,.644,0,.125,.019,.032,.006)
     box(0xe8d5a3,.12,.541,-.135,.046,.09,.008,0,0,0,.112)
     box(0x594b45,.12,.551,-.14,.031,.01,.004)
   })
   const mesh=new T.InstancedMesh(sample.geometry,material,48)
   mesh.name='Jewel • roller bags '+i;mesh.castShadow=mesh.receiveShadow=true
   mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh);return mesh
 })
 // At the far end of the concourse resolve the same silhouette and
 // caster heights with 8 cuboids instead of the bevels on every rib.
 const coarse=kit.map((tone,i)=>{
   const body=piece(new T.Group(),'Terminal case silhouette '+i,material,({box})=>{
     box(tone,0,.351,0,.382,.57,.241)
     for(const s of [-1,1]){
       box(steel,s*.078,.778,.078,.013,.31,.014)
       box(neutral,s*.147,.038,0,.048,.077,.207)
     }
     box(neutral,0,.925,.078,.182,.036,.036)
     box(0xe6d4ae,.121,.539,-.127,.053,.093,.012)
   })
   const mesh=new T.InstancedMesh(body.geometry,material,72)
   mesh.name='Jewel • cabin case outlines '+i
   mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh);return mesh
 })
 // A rider stands a few centimetres above the architectural slab.
 // Four tight contact points and a broader penumbra move with the
 // suitcase's own raised deck, including inside a moving train.
 const fabric=new T.PlaneGeometry(.811,.618).rotateX(-PI/2).translate(0,.013,0)
 const slip=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1,
   vertexShader:`
     varying vec2 p;
     void main(){
       p=position.xz;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 p;
     void main(){
       vec2 corner=abs(p)-vec2(.147,.082);
       vec2 body=max(corner,vec2(.0));
       float dark=exp(-122.*dot(body,body))*.32+exp(-686.5*dot(corner,corner))*.437;
       gl_FragColor=vec4(.012,.014,.016,dark);
       #include <colorspace_fragment>
     }`
 })
 const contact=new T.InstancedMesh(fabric,slip,132)
 contact.name='Changi • spinner wheel contact'
 contact.frustumCulled=false;contact.visible=false;contact.count=0
 contact.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(contact)
 const all=batches.concat(coarse,contact)
 for(const mesh of all)if(mesh!==contact){
    const owners=new T.InstancedBufferAttribute(new Float32Array(4*mesh.instanceMatrix.count),4)
    mesh.geometry.setAttribute('caseOwner',owners.setUsage(T.DynamicDrawUsage))
 }
 return {
   begin(){for(const mesh of all)mesh.count=0},
   push(w,d2=0){
      const {yaw,bag}=w,c=cos(yaw),s=sin(yaw),d=.5*(w.width+w.height)
      const u=bag.x*w.width,b=(bag.z-.078)*d
      pivot.position.set(w.x+c*u-s*b,w.y,w.z+s*u+c*b)
      pivot.rotation.set(0,-yaw,0)
      pivot.scale.set(w.width,w.height,d)
      pivot.updateMatrix()
      if(w.farCase?d2<28*28:d2>31*31)w.farCase=!w.farCase
      const mesh=(w.farCase?coarse:batches)[bag.shade]
      if(mesh.count<mesh.instanceMatrix.count){
         mesh.geometry.attributes.caseOwner.setXYZW(mesh.count,-bag.x,.078-bag.z,w.width,w.height)
         mesh.setMatrixAt(mesh.count++,pivot.matrix)
      }
      if(d2<38*38&&contact.count<132)contact.setMatrixAt(contact.count++,pivot.matrix)
   },
   end(){
      for(const mesh of all)if((mesh.visible=mesh.count>0)){
         mesh.instanceMatrix.needsUpdate=true
         if(mesh!==contact)mesh.geometry.attributes.caseOwner.needsUpdate=true
      }
   }
 }
}
export function airportPeople(g,sg,citizen,generator,advance){
 const random=generator(544579),actors=[],visible=[]
 const palette=[0,1,3,4,22]
 let cases
 function traveller(style,extra){
   const w=citizen(style,random)
   Object.assign(w,{occupancy:1,tip:actors.length,variation:random(),speak:0,avoid:0,shift:0,smile:random()*.369,...extra})
   actors.push(w)
   return w
 }
 for(const [i,[x,y,z]] of stops.entries()){
   const camera=i%3!==2
   const heading=atan2(X-x,z-Z)
   traveller(camera?18+i%2:21,{x,y,z,yaw:heading,heading,activity:camera?'camera':'look',anchor:random()*6.28,
     elevation:y<0?.109:y>25?-.29:.236+.246*random(),gesture:0,raised:0,greeting:0,bias:i%2?-1:1})
 }
 for(const [i,points] of walks.entries()){
   // The terminal concourses now use connected, one-way passenger
   // routes rather than the old end-to-end shuttles.
   if(i<2||i>=9)continue
   const path=centreline(points),n=min(10,max(2,ceil(path.length/(i>3?6.16:10.5))))
   const stride=path.length/n
   for(let j=0;j<n;j++){
     const style=palette[Math.floor(random()*palette.length)]
     const d=j%2===0?-1:1
     const w=traveller(style,{path,d,s:stride*(j+.224+random()*.552),widthLimit:i<4?.389:i===8?.234:.29,
       cruise:.962+random()*.538,brake:0,identity:actors.length})
     path.at(w.s,w)
     const r=path.at(w.s+d*.5,{})
     w.heading=w.yaw=atan2(r.x-w.x,w.z-r.z)
     if(i<4&&random()<.554)w.bag={shade:Math.floor(random()*5),x:.341,y:.925,z:.145}
   }
 }
 for(const {at:[u,y,v],yaw,height,group,reply,dining} of site.b2Seats?.guests??[]){
   const [x,z]=airportPoint(u,v)
   const style=[0,16,3,1,2,4][(group+(reply===1?3:0))%6]
   traveller(style,{
     x,y,z,yaw:site.yaw+yaw,role:'seated',metro:true,groundedFeet:true,
     seatHeight:height,cafe:dining,bench:!dining,companion:true,
     lookSide:reply,tableCue:group*2.399,reply,bank:0,pitch:0,steer:0
   })
 }
 const terminals=terminalTravellers(g,sg,citizen,generator,advance)
 const p0={},p1={}
 function walk(w,dt){
    const {path}=w
    const remain=w.d>0?path.length-w.s:w.s
    if(remain<.016&&w.brake<=0){
      w.d*=-1;w.brake=.857+w.variation*.839
    }
    w.brake=max(0,w.brake-dt)
    path.at(clamp(w.s-w.d*.48,0,path.length),p0)
    path.at(clamp(w.s+w.d*.528,0,path.length),p1)
    const heading=atan2(p1.x-p0.x,p0.z-p1.z)
    const c=cos(heading),s=sin(heading)
    const dx=g.p.x-w.x,dz=g.p.z-w.z
    const front=dx*s-dz*c,lateral=dx*c+dz*s
    const crossing=abs(g.p.y-w.y)<1.61&&front<2&&front>-.25&&abs(lateral)<.79
    let straight=1
    if(crossing)straight=smoothstep(front,.643,1.74)
    for(const a of actors){
      if(a===w||abs(w.y-a.y)>1.422||abs(w.x-a.x)>2||abs(w.z-a.z)>2)continue
      const u=a.x-w.x,b=a.z-w.z
      const ahead=u*s-b*c
      if(ahead<.001||ahead>1.762||abs(u*c+b*s)>.568)continue
      if(a.path&&cos(w.yaw-a.yaw)<-.5)continue
      straight=min(straight,smoothstep(ahead,.655,1.628))
    }
    w.yaw+=clamp(turn(w.yaw,heading),-3.69*dt,3.69*dt)
    const desired=w.brake||w.speak?0:straight*w.cruise*min(1,.174+1.632*remain)
    w.speed=damp(w.speed,desired,desired>w.speed?3.56:7.78,dt)
    w.s=clamp(w.s+w.d*w.speed*dt,.004,path.length-.004)
    path.at(w.s,w)
    w.shift=damp(w.shift,-w.widthLimit,3.8,dt)
    w.x+=w.shift*cos(w.yaw);w.z+=w.shift*sin(w.yaw)
    w.check=w.style===1||w.style===4?smoothstep(sin(g.t*.408+w.rhythm),.53,.958)*.85:0
    if(w.bag)w.bag.z=.137+.077*w.speed
    advance(w,dt)
 }
 function update(dt){
    const {x,z,y}=g.p
    visible.length=0
    if(abs(x-X)>558||z<Z-331||z>Z+546||y>154){
       if(cases){cases.begin();cases.end()}
       return
    }
    cases??=luggage(g)
    cases.begin()
    for(const w of actors){
      w.speak=max(0,w.speak-dt)
      if(w.path)walk(w,dt)
      if(abs(x-w.x)>165||abs(z-w.z)>165||abs(y-w.y)>95)continue
      const dx=x-w.x,dz=z-w.z,d=hypot(dx,dz)
      const turnTo=turn(w.yaw,atan2(dx,-dz))
      if(w.tableCue!=null){
         const cue=w.reply*sin(g.t*.826+w.tableCue+.31*sin(g.t*.986+w.tableCue))
         w.chat=smoothstep(cue,.167,.476)
         w.listen=smoothstep(-cue,.07,.437)
      }else w.chat=w.speak>0?1:0
      w.attention=damp(w.attention,w.speak||d<3&&abs(turnTo)<1&&abs(y-w.y)<1.65?1:0,4.5,dt)
      w.glance=clamp(-turnTo,-.783,.783)
      if(w.activity==='camera')w.raised=(1-w.attention)*smoothstep(sin(g.t*.69+w.rhythm),-.71,.194)
      visible.push(w)
      if(w.bag&&d<75)cases.push(w,d*d)
    }
    terminals.update(dt,visible,cases)
    cases.end()
 }
 return {update,visible,actors,terminals}
}
