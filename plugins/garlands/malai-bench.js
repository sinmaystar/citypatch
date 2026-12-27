import * as T from 'three'
import {budChain} from './malai-sprig.js'
import {offerRig} from '../../src/models/actors/rig-offer.js'
import {blossom,pattern} from './malai-flower.js'
const {PI,cos,sin,max,min,abs,pow,hypot,exp,sqrt}=Math
const TAU=PI*2
const V=(x,y,z)=>new T.Vector3(x,y,z)
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
const band=(t,a,b)=>ease((t-a)/(b-a))
const vec=(a,b,t)=>a.clone().lerp(b,t)
export const cycle=.778
export const trough=i=>V(.237,.045,(i-1)*.167)
export const held=(i,n)=>{const t=-2.639+5.278*i/(n-1);return V(-.065+.159*sin(t),n>11?.055:.062,-.002+.183*cos(t))}
// A grip at the tip of the short stem. Roll the stem with the pinch so
// the thumb and index do not pass straight through it as the elbow swings.
export function worktopFrame(f){
 const yaw=Math.atan2(.342-f.x,.612-f.z)+.061
 const pitch=.264+.079*band(f.z,-.15,.14)
 const axis=V(cos(yaw),0,-sin(yaw))
 const wrist=V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 const palm=V().crossVectors(wrist,axis)
 const tilt=.167-.256*band(f.y,.045,.187)
 const out=yaw+.151
 const forearm=V(sin(out)*cos(tilt),sin(tilt),cos(out)*cos(tilt))
 const stem=f.clone().addScaledVector(axis,.0318).addScaledVector(palm,.008)
 const pinch=stem.clone().addScaledVector(axis,.0071).addScaledVector(palm,.0012)
 return {axis,wrist,forearm,stem,pinch}
}
export function garlandBench(stage,root,petals,site){
 const random=pattern(174133)
 const bench=new T.Group()
 bench.position.copy(site.worktop)
 bench.name='Worktop • Campbell Lane';root.add(bench)
 function put(o,x,y,z){
   o.position.set(x,y,z);o.receiveShadow=true
   bench.add(o)
   return o
 }
 function mesh(geo,mat,x,y,z){return put(new T.Mesh(geo,mat),x,y,z)}
 function coating(color,roughness=.69,metalness=.02,other={}){return new T.MeshStandardMaterial({color,roughness,metalness,...other})}
 function strip(points,w,mat,n=12,b=5){
    const curve=new T.CatmullRomCurve3(points)
    return mesh(new T.TubeGeometry(curve,n,w,b,false),mat,0,0,0)
 }
 const copper=coating(0xaf7740,.253,.636),warm=coating(0xd3b179,.336,.447)
 const cut=coating(0x9f9257),grass=coating(0x9ab258),shade=coating(0x354620)
 const gold=coating(0xc39553,.495,.21,{emissive:0x302410})
 const thread=coating(0xe4c798,.875,.016)
 // Real ribbed banana leaves beneath the twine, with a slight lifted edge.
 for(let i=0;i<2;i++){
   const base=i===0?-.172:.052
   const geo=new T.BufferGeometry(),positions=[],colors=[],index=[]
   const point=(a,b,t=0)=>{
     const width=.142-.019*abs(a)**3
     return V(base+b*width+.012*sin(a*3.62+i*2),
       .009+i*.007+.008*abs(b)**1.6+.0031*b*sin(a*35+i)+t,
       .311*a+.017*b-.013*b*b)
   }
   for(let j=0;j<=90;j++){
      for(let k=0;k<=12;k++){
          const a=j/45-1,b=k/6-1
          const v=point(a,b)
          positions.push(...v.toArray())
          const c=new T.Color(0x447339).multiplyScalar(.873+.17*(1-abs(b))+.088*cos(a*77.46)+.07*random()+.078*i)
          if(k===6)c.lerp(new T.Color(0x94a74c),.453)
          colors.push(...c.toArray())
          if(k*j){const l=j*13+k;index.push(l-14,l-1,l,l,l-13,l-14)}
      }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   geo.setIndex(index);geo.computeVertexNormals()
   mesh(geo,coating(0xffffff,.467,.024,{vertexColors:true,side:T.DoubleSide}),0,0,0)
   strip(Array.from({length:13},(_,i)=>point(i/6-1,0,.001)),.0034,grass,22)
   for(let k=0;k<24;k++)for(let m of [-1,1]){
     const a=k/12-.987
     strip([point(a,0,.001),point(a+.025,.523*m,.0003),point(a+.052,m,.001)],.00056,k%4?cut:shade,4,3)
   }
 }
 const underlay=budChain(bench,petals,held)
 const cord=Array.from({length:49},(_,i)=>{const r=held(i,49);r.y=.027;return r})
 const first=cord[0],last=cord[48]
 strip(cord,.0024,thread,96)
 for(const k of [-1,1]){
   const a=k<0?first:last
   strip([a,V(-.068+k*.065,.025,-.193),V(-.076,.027,-.236),V(-.092+.044*k,.028,-.287)],.0023,thread,16)
   strip([V(-.073,.029,-.23),V(-.097+.02*k,.032,-.255),V(-.06+.013*k,.032,-.241),V(-.078,.028,-.225)],.0028,thread,12)
 }
 // The shallow hammered bowls have a raised centre and a separate rim.
 const sources=[]
 for(let i=0;i<3;i++){
    const {x,z}=trough(i)
    const rows=[[0,.007],[.047,.007],[.063,.016],[.074,.037],[.076,.064],[.074,.068],[.071,.068],[.069,.037],[.061,.023],[.046,.013],[0,.013]]
    const cup=mesh(new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),36),copper,x,0,z)
    cup.castShadow=true
    for(let y of [.024,.046,.065])mesh(new T.TorusGeometry(y===.024?.069:.075,.0019,6,36),warm,x,y,z).rotation.x=-PI*.5
    for(let j=0;j<6;j++){
      const a=j*2.398
      const p=mesh(blossom(i,true,j%3),petals,x+.042*cos(a),.052+.027*(j%2),z+.044*sin(a))
      p.scale.setScalar(.029+.009*random());p.rotation.set(.49*sin(a),a,-.49*cos(a))
    }
    const q=mesh(blossom(i,true,i),petals,x,.106,z);q.scale.setScalar(.039);q.rotation.y=i
    sources.push(q)
 }
 const rim=mesh(new T.TorusGeometry(.0795,.0028,6,48),coating(0xf8cb7d,.376,.382,{emissive:0xe6aa43,emissiveIntensity:.811}),0,.08,0)
 rim.rotation.x=-PI/2
 const pin=mesh(new T.TorusGeometry(.0374,.0014,5,32),gold,-.06,.028,.091)
 pin.rotation.x=-PI/2
 // Offcuts curl up at the rim, leaving short grazed shadows in the grain.
 const scatter=new T.BufferGeometry(),verts=[],hues=[],faces=[]
 for(let i=0;i<29;i++){
   const x=-.33-.241*random(),z=-.301+.575*random()
   const a=random()*TAU,tilt=.09+.19*random(),r=.013+.013*random(),wide=.389+random()*.291
   const tint=new T.Color([0xc43b3f,0x415628,0x72833f,0x324524,0xe6ac3e,0x9a993e,0x486532][i%7])
   for(let j=0;j<11;j++)for(let k=-2;k<=2;k++){
      const t=PI*j/10
      const p=(j/5-1)*r,w=k*.5*wide*r*sin(t)**.687
      const h=.0006+.003*abs(k)*.5+tilt*r*(1-sin(t))+k*.0009*cos(3*t+i)
      verts.push(x+p*cos(a)-w*sin(a),h,z+p*sin(a)+w*cos(a))
      const c=tint.clone().multiplyScalar(.612+.49*sin(t)+.132*random()+(k===0?.312:0))
      hues.push(c.r,c.g,c.b)
      const id=verts.length/3-1
      if(j&&k>-2)faces.push(id-6,id-5,id-1,id-1,id-5,id)
   }
 }
 scatter.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 scatter.setAttribute('color',new T.Float32BufferAttribute(hues,3))
 scatter.setIndex(faces);scatter.computeVertexNormals()
 mesh(scatter,petals,0,0,0).castShadow=true

 const C=bench.getWorldPosition(new T.Vector3())
 const Q=new T.Quaternion().setFromAxisAngle(V(0,1,0),site.yaw)
 const convert=p=>p.clone().applyQuaternion(Q).add(C)
 // Keep the local origin near the pinch even four kilometres from the city origin.
 const hand=offerRig(stage,C.clone().add(V(0,.034,0)))
 const guestEye=convert(V(.078,.642,.574))
 const along=V(0,1,0)
 const stem=mesh(new T.CylinderGeometry(.0027,.0034,.051,9),grass,0,0,0)
 stem.rotation.z=-PI*.5
 const heads=Array.from({length:14},(_,i)=>{
    const o=mesh(blossom(i%3),petals,0,0,0)
    o.rotation.y=2.391*i;o.visible=false;o.castShadow=true
    return o
 })
 // Contact shadow for each low bloom. Main lighting is the same as the street.
 const soft=new T.ShaderMaterial({
   uniforms:{},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 d;void main(){d=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 d;void main(){float m=dot(d,d);gl_FragColor=vec4(.011,.008,.005,.724*exp(-3.55*m)*(1.-smoothstep(.73,1.,m)));}'
 })
 const shadows=heads.map(()=>{const m=mesh(new T.PlaneGeometry(.122,.122),soft,0,.024,0);m.rotation.x=-PI*.5;m.renderOrder=2;return m})
 const set=(m,s,i,n,wp,amount=1)=>{
    const loc=wp??held(i,n)
    m.visible=true;m.position.copy(loc);m.geometry=blossom(s,true,s)
    m.rotation.set(.362*cos(i*1.33),i*2.41,.336*sin(i*1.73))
    const r=(n<11?.0465:n===11?.039:n===12?.036:.0327)*(s===2?.947:1)
    m.scale.setScalar(.039+amount*(r-.039))
    if(amount<1)m.quaternion.slerp(sources[s].quaternion,1-amount)
    const sh=shadows[i]
    sh.position.x=loc.x;sh.position.z=loc.z;sh.visible=loc.y<.11
    sh.scale.setScalar(1-band(loc.y,.049,.11))
 }
 function off(){
    stem.visible=hand.arm.visible=hand.palm.visible=false
    hand.hide()
 }
 function refresh(state,last){
    off()
    const list=state?.row??last??[0,0,2,2,1,1,2,2,0,0]
    const n=state?.goal.length??list.length
    underlay(n)
    for(let i=0;i<heads.length;i++){
       heads[i].visible=shadows[i].visible=false
       if(i<list.length)set(heads[i],list[i],i,n)
    }
    sources.forEach(s=>s.visible=true)
    pin.visible=rim.visible=!!state&&!state.done
    if(!state||state.done)return
    const i=list.length,t=state.swivel
    const chosen=trough(state.index)
    rim.position.set(chosen.x,.07+.003*sin(state.time*6),chosen.z)
    const end=held(i,n)
    pin.position.set(end.x,.032,end.z)
    if(t==null)return
    pin.visible=false
    const k=t/cycle,get=band(k,.032,.282),move=band(k,.302,.732),release=band(k,.709,.834),leave=band(k,.811,1)
    const q=sources[state.index]
    const f=vec(q.position,end,move)
    f.y+=.098*sin(PI*move)
    const frame=worktopFrame(f),pinch=frame.pinch
    const pick=V(.383,.197,.318)
    const p=vec(pick,pinch,get)
    p.y+=.032*sin(PI*get)+.082*sin(leave*PI*.75)
    if(k<.306)p.y+=.047*(1-get)
    if(k>=.287){
       set(heads[i],state.index,i,n,f,move)
       q.visible=false
       stem.visible=move>.008&&release<.862
       stem.position.copy(frame.stem)
       stem.quaternion.setFromUnitVectors(along,frame.axis)
    }
    hand.arm.visible=hand.palm.visible=true
    const openness=max(1-get,release)
    hand.put(1.524+openness*.331,guestEye,Q,frame.axis.applyQuaternion(Q),convert(p),openness,max(leave,.356*(1-band(k,.013,.183))),frame)
 }
 function camera(cam,s){
    const ratio=cam.aspect
    const narrow=max(0,1.2-ratio)
    const tilt=band(s.time,0,.776)
    const focus=s.done?band(s.age,0,.741):0
    const aim=V(.047-.112*focus,.024,-.019+.022*focus)
    const r=.573+min(1.12,narrow*.934)-focus*.058
    const eye=V(.037-.054*focus,.028+r*(.907-.093*(1-tilt)),.025+r*(.467+.215*(1-tilt)))
    const pos=convert(eye)
    cam.position.copy(pos);cam.lookAt(convert(aim))
    cam.fov=58.221+5.941*narrow+4.067*(1-tilt)
    cam.near=.018;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 }
 return {bench,refresh,camera,heads,hand,stem,off}
}

