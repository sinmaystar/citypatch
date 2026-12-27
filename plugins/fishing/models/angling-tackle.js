import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tideRandom} from '../../../src/engine/sampling.js'
const {sin,cos,PI,min,max}=Math
const V=(...a)=>new T.Vector3(...a)

// Three artificial presentations. The leader is attached to the swivel,
// independently of rod flex or how far the fish has turned from the camera.
function bait(kind){
 const group=new T.Group(),parts=[]
 function paint(geometry,hex){
   const geo=geometry.index?geometry.toNonIndexed():geometry
   geo.deleteAttribute('uv')
   const c=new T.Color(hex),col=new Float32Array(geo.attributes.position.count*3)
   for(let j=0;j<col.length;j+=3)c.toArray(col,j)
   geo.setAttribute('color',new T.BufferAttribute(col,3))
   parts.push(geo)
 }
 function tube(points,r,hex,n=11){
   paint(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,6),hex)
 }
 function o(x,y,z,a,b,d,hex,rot=0){
   paint(new T.SphereGeometry(1,15,9).scale(a,b,d).rotateZ(rot).translate(x,y,z),hex)
 }
 const silver=0xc6d6d7,steel=0x495458,charcoal=0x202c2e
 let ex=.116,ey=.052
 if(kind===0){
   // Translucent amber segments, a fan tail, swimmerets and two feelers.
   for(let j=0;j<8;j++){
     const a=j/7,y=.025-.039*a*a
     o(.088-.077*a,y,.004,.014-.006*a,.013-.006*a,.01-.004*a,j%2?0xdf9157:0xbc693f,a*.88)
     if(j>1)o(.088-.077*a,y+.007-.0021*a,.008,.0016,.0052,.003,0xf3c793,a*.6)
     if(j<6)for(const s of [-1,1]){
       const x=.096-j*.008
       tube([[x,y,s*.004],[x-.004,y-.012,s*.009],[x-.013,y-.021,s*.011]],.00078,0xd59f6d,5)
     }
   }
   o(.093,.027,.003,.029,.014,.014,0xd0864b)
   for(const s of [-1,1]){
     o(.108,.032,s*.012,.004,.0038,.0033,charcoal)
     o(.006,-.018,s*.005,.013,.007,.0035,0xdd7952,.81*s)
     tube([[.113,.027,s*.007],[.143,.045,s*.011],[.162,.021,s*.037]],.0007,0xd8aa79,9)
   }
   o(ex,.027,0,.0085,.011,.008,steel)
 }else if(kind===1){
   ex=.14;ey=.029
   o(.076,.015,0,.069,.013,.012,0x365259)
   o(.075,.011,.001,.06,.012,.012,0xc9d9c8,.037)
   for(let i=0;i<7;i++)
     o(.039+.012*i,.017,.011,.0027,.0051,.001,0x5f824c,.35)
   o(.117,.0125,.006,.017,.011,.009,0xeca447)
   o(.119,.014,.013,.005,.005,.002,charcoal)
   o(.138,-.005,0,.022,.0018,.012,0x9cafae,-.54)
 }else{
   ex=.083;ey=.078
   o(.047,.039,.004,.061,.012,.011,0xb78750,.754)
   o(.047,.039,.006,.053,.011,.011,0xa5c0b8,.754)
   tube([[.012,.003,.01],[.047,.041,.017],[.077,.065,.014]],.0024,0xeacb52)
   o(.076,.065,.013,.005,.005,.004,charcoal)
 }
 const path=[[ex,ey-.004,0],[ex-.009,.013,.003],[.074,-.012,.003],[.022,-.022,.006],[.003,-.015,.007],[-.002,.002,.005]]
 tube(path,.0022,steel,28)
 tube([[-.002,.002,.005],[.002,.008,.005],[.008,.011,.004]],.00118,silver,5)
 tube([[.002,.007,.005],[.009,.004,.005]],.00084,steel,4)
 paint(new T.TorusGeometry(.006,.00158,6,15).translate(ex,ey,0),silver)
 for(let i=0;i<3;i++)paint(new T.TorusGeometry(.0036,.0011,6,13).rotateX(PI*.5).translate(ex,ey+.006+i*.0021,0),i===0?0xb14b28:0x77644a)
 const model=new T.Mesh(mergeGeometries(parts),new T.MeshPhongMaterial({vertexColors:true,shininess:67,specular:0x83999c}))
 for(const g of parts)g.dispose()
 group.add(model)
 group.userData.eye=V(ex,ey+.011,0)
 return group
}
function bubbles(scene){
 const r=tideRandom(5468),P=[]
 for(let i=0;i<83;i++)P.push(r()-.5,r(),r()-.5)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 const u={hook:{value:V()},clock:{value:0},level:{value:0},height:{value:720}}
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
   vertexShader:`uniform vec3 hook;
    uniform float clock,level,height;
    varying float fade;
    void main(){
      float age=fract(clock*(.67+position.y*.37)+position.x*75.);
      float spread=.053+age*.39;
      vec3 p=vec3(position.x*spread,age*(.29+.48*position.y),position.z*spread);
      p.x+=.017*sin(clock*6.+position.y*21.)+.06;
      p.y+=.037;
      gl_Position=projectionMatrix*viewMatrix*vec4(p+hook,1.);
      gl_PointSize=clamp((.0019+.008*position.y)*height/max(.076,gl_Position.w),1.14,22.);
      fade=level*(1.-smoothstep(.46,.983,age))*.806;
    }`,fragmentShader:`
     varying float fade;
     void main(){
      vec2 p=gl_PointCoord-.5;
      float d=length(p);
      float highlight=1.-smoothstep(.016,.137,length(p+vec2(.226,.229)));
      float edge=smoothstep(.312,.478,d);
      float opacity=.065+.495*edge+.795*highlight;
      gl_FragColor=vec4(.87,.944,.94,fade*opacity*(1.-smoothstep(.425,.499,d)));
     }`})
 const points=new T.Points(geo,mat)
 points.frustumCulled=false;points.renderOrder=6;scene.add(points)
 return (hook,f,h)=>{
   const L=f.stage===1?.87:f.stage===2?.127+.33*f.load+.425*f.force:
      max(.0,1.51-f.age)*.91+f.tug*.73+f.change*.73
   points.visible=L>.017
   u.level.value=L;u.clock.value=f.age;u.hook.value.copy(hook);u.height.value=h
 }
}
export function tackle(scene){
 const lures=[bait(0),bait(1),bait(2)]
 scene.add(...lures)
 const air=bubbles(scene)
 const pos=V(),n=23,m=5,indices=[]
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array((n+1)*m*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const p=i*m+j,q=i*m+(j+1)%m
   indices.push(p,q,q+m,p,q+m,p+m)
 }
 geo.setIndex(indices)
 const mat=new T.MeshBasicMaterial({color:0xcddad1,opacity:.634,transparent:true,depthWrite:true,side:T.DoubleSide})
 const line=new T.Mesh(geo,mat)
 line.frustumCulled=false;line.renderOrder=5;scene.add(line)
 return (hook,t,f,height,range=1.2)=>{
   const k=f.change>.355?f.previousLure??0:f.lure||0
   line.visible=!f.released
   if(f.released){
      for(const m of lures)m.visible=false
      air(hook,f,height)
      return
   }
   for(let j=0;j<3;j++)lures[j].visible=j===k
   const lure=lures[k]
   const tension=f.tension
   const scale=1+.059*sin(t*.693)
   lure.position.copy(hook);lure.scale.setScalar(scale)
   lure.rotation.set(.147*sin(t*3.14),.231*sin(t*2.442),-.123+.124*sin(t*3.46)+.215*tension+.274*f.tug)
   lure.localToWorld(pos.copy(lure.userData.eye))
   const radius=Math.max(.00104,.464*range/height)
   for(let i=0;i<=n;i++){
     const q=i/n,flex=.167*sin(PI*q)*(1-tension)**2
     const x=pos.x+q*.63-flex*(.91+.26*sin(t*1.81+q))
     const y=pos.y+q*2.98,z=pos.z-q*.163+.037*flex
     for(let j=0;j<m;j++){
       const a=2*PI*j/m
       attr.setXYZ(i*m+j,x+radius*cos(a),y,z+radius*sin(a))
     }
   }
   attr.needsUpdate=true
   mat.opacity=.586+.297*tension
   air(hook,f,height)
 }
}
