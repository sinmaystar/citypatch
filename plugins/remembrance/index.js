// A quiet pause in the same public space. The orchid remains on the
// circular step when the visitor leaves. No timer, points, or objectives.
import * as T from 'three'
import {offerRig} from '../../src/models/actors/rig-offer.js'
const {sin,cos,hypot,atan2,abs,exp,min,max,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
const v=(a,b,c)=>new T.Vector3(a,b,c)
const stalk=t=>v(-.347+.672*t,.009+.038*t,.059-.07*sin(t*3.57))
function orchid(){
 const points=[],colors=[],triangles=[]
 function add(q,c){
   points.push(...q.toArray());colors.push(...c.toArray())
   return points.length/3-1
 }
 function stem(arr,r0,r1,hex){
   const t=new T.CatmullRomCurve3(arr),c=new T.Color(hex)
   const n=14,segments=7,f=t.computeFrenetFrames(n,false)
   let base=points.length/3
   for(let i=0;i<=n;i++){
      const q=t.getPointAt(i/n),r=mix(r0,r1,i/n)
      for(let j=0;j<segments;j++){
        const a=2*PI*j/segments
        add(q.clone().addScaledVector(f.normals[i],r*cos(a)).addScaledVector(f.binormals[i],r*sin(a)),c)
        if(i===n)continue
        const a0=base+j,a1=base+(j+1)%segments
        triangles.push(a0,a0+segments,a1,a1,a0+segments,a1+segments)
      }
      base+=segments
   }
 }
 function blade(O,Q,a,long,width,bend,fold,shape,base,lip){
   const U=v(cos(a),0,sin(a)).applyQuaternion(Q)
   const V=v(-sin(a),0,cos(a)).applyQuaternion(Q)
   const D=v(0,1,0).applyQuaternion(Q),n=11,k=6
   const first=points.length/3,c=new T.Color(base),d=new T.Color(lip)
   for(let j=0;j<=n;j++){
     const s=j/n
     const w=width*(.018+.982*Math.pow(max(0,sin(s*PI)),shape))*(.376+s*.883)
     for(let i=0;i<=k;i++){
       const t=i*2/k-1
       const h=bend*sin(s*2.793)+fold*t*t*sin(s*PI)+.0007*sin(i+j*.533)+s*s*fold*.119*sin(t*8.28+s)
       const p=O.clone().addScaledVector(U,s*long).addScaledVector(V,t*w).addScaledVector(D,h)
       add(p,c.clone().lerp(d,ease(s*.96+abs(t)*.104)))
       if(j&&i){
         const a=first+j*(k+1)+i
         triangles.push(a-k-2,a-1,a-k-1,a-k-1,a-1,a)
       }
     }
   }
 }
 const curve=stalk
 stem([0,.15,.35,.56,.78,1].map(curve),.0054,.0019,0x557040)
 const quat=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 for(let i=0;i<4;i++){
    const t=.17+.047*i
    blade(curve(t),quat(0,0,.066),(-1)**i*(.38+.132*i),.257-i*.017,.036,.031,.014,.78,0x293d1c,0x597335)
 }
 for(let j=0;j<8;j++){
   const t=.407+j*.081,side=j%2?1:-1
   const O=curve(t),tip=O.clone().add(v(.017,.04*(1-t)+.016,.047*side))
   stem([O,O.clone().lerp(tip,.58).add(v(.008,.006,0)),tip],.0021,.00161,0x6c8057)
   const Q=quat(.214+.417*sin(j*4.711),j*.379,.411*cos(j*1.964))
   const L=.049-.006*sin(1.59*j)-max(0,t-.864)*.23
   for(let k=0;k<5;k++){
     const a=PI*[.003,.258,.751,1.03,1.52][k]
     const broad=k===0||k===3
     blade(tip,Q,a,L*(broad?.852:1.044),broad?.025:.017,broad?.011:.004,broad?.01:.004,broad?.481:.849,0xd6b9cf,0xfffbf6)
   }
   const lip=tip.clone().add(v(0,.008,.009).applyQuaternion(Q))
   blade(lip,Q,PI*.5,L*.514,.014,.011,.013,.53,0x7d3a6f,0xf6d5db)
   blade(lip.clone().add(v(0,.008,.001)),Q,PI*.5,L*.29,.005,.006,.003,.6,0xffbf52,0xffefe4)
 }
 for(let j=0;j<3;j++){
    const t=.953+j*.023,p=stalk(t),s=j%2?1:-1
    const q=p.clone().add(v(.018,.01,s*.024))
    stem([p,q],.00139,.00097,0x71814e)
    stem([q,q.clone().add(v(.01,.009,s*.011)),q.clone().add(v(.023,.012,s*.014))],.0074-j*.001,.0029,0xe6e0cb)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(triangles);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({roughness:.57,side:T.DoubleSide,vertexColors:true})
 const plant=new T.Mesh(geo,mat)
 plant.name='White orchid • Singapore Memorial';plant.castShadow=plant.receiveShadow=true
 return plant
}
export function create(ctx){
 const {t}=ctx
 let guest,flower,grip
 let placed=ctx.save.read().laid===true
 const {angle,level,point:at,local}=ctx.layers['memorial-plaza']
 const facing=2*PI-angle
 const table=at(-.016,7.368),eyeAt=at(0,8.731),close=at(.052,7.843)
 const rest=v(table.x,level+.019,table.z)
 const eyePos=v(),shaft=v(),carry=v(),turn=new T.Quaternion().setFromAxisAngle(v(0,1,0),angle)
 function eyePosition(t){
    const lean=ease(t/.69),bow=inclination(t)
    return eyePos.set(mix(guest.cam.x,mix(eyeAt.x,close.x,bow),lean),mix(guest.cam.y,level+1.576,lean)-.896*bow+.003*sin(t*2.113),mix(guest.cam.z,mix(eyeAt.z,close.z,bow),lean))
 }
 function prepare(){
   if(flower)return
   flower=orchid();flower.visible=false;ctx.stage.add(flower)
   grip=carryingHand(ctx.stage,flower,angle,rest)
   flower.position.copy(rest);flower.rotation.set(0,angle+PI,0)
 }
 function lay(){
   if(placed)return
   placed=true
   ctx.save.write({laid:true})
 }
 function enter(){
   const {yaw,pitch}=ctx.player
   guest={age:0,first:yaw,pitch,laid:placed,cam:ctx.camera.view.position.clone()}
   prepare()
   ctx.avatar.settle()
   ctx.avatar.pose({visible:false,face:facing,shake:0})
 }
 function exit(){
   if(guest.age>1.592)lay()
   guest=undefined
   flower.visible=placed
   flower.position.copy(rest);flower.rotation.set(0,angle+PI,0);grip.rest(placed)
   ctx.avatar.pose({pitch:-.15,yaw:facing,face:facing})
 }
 function near(){
   if(guest)return {text:t('leaveWall'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const p=ctx.player
   if(abs(p.x-table.x)>6||abs(p.z-table.z)>7||p.y<level-.597||p.y>level+.443)return
   const [u,b]=local(p.x,p.z)
   if(abs(u)<2.629&&b>=6.742&&b<11.132)return {text:t(placed?'reflect':'placeOrchid'),fn:()=>ctx.focus.start()}
 }
 function idle(){
   const p=ctx.player
   const visible=placed&&hypot(p.x-table.x,p.z-table.z)<42
   if(visible)prepare()
   if(flower){flower.visible=visible;grip.rest(visible)}
 }
 function update(dt){
   const age=guest.age+=dt
   const lower=ease((age-.573)/1.03),release=ease((age-1.594)/.105)
   const approach=1-ease((age-.705)/.855),eye=eyePosition(age)
   if(release>=1)lay()
   const p=at(-.016+.031*(1-lower),7.368+.121*(1-lower))
   if(placed){flower.position.copy(rest);flower.rotation.set(0,angle+PI,0)}
   else{
     flower.position.set(p.x,rest.y+.328*(1-lower)+.038*(1-release),p.z)
     flower.rotation.set(-.061*(1-lower),angle+PI-.372*(1-lower),.316*(1-lower),'YXZ')
     const sweep=ease((age-.532)/.569)
     carry.set(.59-.264*sweep,-.551+.156*sweep,-.104-.218*sweep).applyQuaternion(turn).add(eye)
     shaft.copy(stalk(.092)).applyQuaternion(flower.quaternion)
     flower.position.lerp(carry.sub(shaft),approach)
   }
   flower.visible=placed||age>.536
   if(guest.laid)grip.rest(true)
   else grip.put(age,eye)
   const settle=ease((age-.02)/.564),bow=inclination(age)
   const look=atan2(sin(facing-guest.first),cos(facing-guest.first))
   if(age<3.668){
     ctx.avatar.pose({yaw:guest.first+settle*(look-.079*bow),pitch:mix(guest.pitch,-.077-.742*bow,settle)})
   }
 }
 function eye(cam){
    if(!guest)return false
    const t=guest.age,bow=inclination(t)
    cam.position.copy(eyePosition(t))
    cam.rotation.set(ctx.player.pitch,-ctx.player.yaw,0,'YXZ')
    cam.near=.058;cam.fov=(cam.aspect<.8?79:62)-.31*bow
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
    return true
 }
 function draw(c,w,h){
   const age=guest.age
   const gradient=c.createLinearGradient(0,h*.683,0,h)
   gradient.addColorStop(0,'rgba(15,19,18,0)');gradient.addColorStop(1,'rgba(15,20,19,.76)')
   c.save();c.globalAlpha=ease((age-2.49)/1.014);c.fillStyle=gradient;c.fillRect(0,h*.682,w,h*.319)
   const x=w*.5,y=h-(ctx.touch?95:74)
   c.textAlign='center';c.fillStyle='#fcf8ef';c.shadowColor='rgba(0,0,0,.74)';c.shadowBlur=3
   c.font='500 23px Georgia, serif';c.fillText(t('memorial'),x,y)
   c.font='15px system-ui';c.fillStyle='#f1ebdc';c.fillText(t('dedication'),x,y+26)
   if(!ctx.touch){c.font='12px system-ui';c.fillStyle='#d5dad9';c.fillText(t('keys'),x,y+53)}
   c.restore()
 }
 return {steer:false,buttons:{KeyE:t('leave')},near,enter,exit,idle,update,eye,draw,
   status:()=>t(guest.laid?'memorial':placed?'laid':'offering'),
   get state(){return {visiting:!!guest,laid:placed,revisiting:guest?.laid??false}}}
}


const inclination=t=>ease((t-.282)/1.009)*(1-ease((t-2.308)/1.354))
// The fingertips turn around the tangent at the bare part of the stem.
// A two-link arm keeps the far end of the sleeve at the shoulder.
function carryingHand(scene,flower,angle,paving){
 const rig=offerRig(scene,paving)
 const {arm,palm}=rig
 const shadow=new T.Mesh(new T.PlaneGeometry(.81,.41),new T.ShaderMaterial({
   transparent:true,depthWrite:false,toneMapped:false,
   uniforms:{gain:{value:1}},
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
   fragmentShader:`
      varying vec2 st; uniform float gain;
      void main(){
         float s=st.x;vec2 q=(st-.5)*vec2(2.,4.);
         q.y+=.336*max(0.,.5-s)-.182*sin(s*3.39);
         float leaf=exp(-dot(q*vec2(1.43,1.92),q*vec2(1.43,1.92))*1.73);
         q.y-=.17;
         float stem=exp(-q.y*q.y*63.)*(1.-smoothstep(.56,.87,abs(q.x)));
         gl_FragColor=vec4(.018,.013,.009,gain*(.461*leaf+.233*stem));
      }`
 }))
 shadow.position.copy(paving);shadow.position.y+=.0098
 shadow.rotation.set(-PI/2,angle+PI,0,'YXZ')
 shadow.renderOrder=3;shadow.name='Orchid • diffuse contact'
 scene.add(shadow)
 const tangent=stalk(.097).sub(stalk(.087)).normalize(),centre=stalk(.092)
 const turn=new T.Quaternion().setFromAxisAngle(v(0,1,0),angle)
 const X=v(),pinch=v()
 function put(t,eye){
   const open=ease((t-1.647)/.207),back=ease((t-1.724)/.651)
   palm.visible=arm.visible=t>.536&&back<1
   shadow.visible=t>1.255
   shadow.material.uniforms.gain.value=ease((t-1.255)/.416)
   if(!palm.visible){rig.hide();return}
   X.copy(tangent).applyQuaternion(flower.quaternion).negate()
   // The hand opens before it moves back, leaving the stem on the stone.
   pinch.copy(centre).applyQuaternion(flower.quaternion).add(flower.position)
   rig.put(t,eye,turn,X,pinch,open,back)
 }
 function rest(on){
    palm.visible=arm.visible=false;shadow.visible=!!on;rig.hide()
    shadow.material.uniforms.gain.value=1
 }
 rest(false)
 return {put,rest,palm,arm}
}
