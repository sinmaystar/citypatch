import * as T from 'three'
import {sewTape} from './net-tape.js'
const {PI,sin,cos,sqrt,abs,min,max,exp}=Math
const tau=PI*2,smooth=T.MathUtils.smoothstep
const vector=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,r,y)=>vector(r*cos(a),y,r*sin(a))
const up=vector(0,1,0)
const centre=vector(0,0,0)
const steel=new T.Color(0xa6ada7)
const line=new T.Color(0x284840)
const core=new T.Color(0x254342)
const jade=new T.Color(0x457164)
const thread=new T.Color(0x263630)
const orange=new T.Color(0xd66724)
const cork=new T.Color(0xbb9665)
let asset

// Continuous tubes instead of a grate cut out of a transparent disc.
// Unit radius, a slightly cupped bed and sewn perimeter. The square
// knotless mesh is eased into a ring and under/over at every crossing.
function makeNet(){
 const position=[],normal=[],colour=[],indices=[]
 const axis=vector(0,0,0),u=axis.clone(),w=axis.clone(),rim=axis.clone()
 function tube(sample,steps,sides,radius,tint,lay=0){
   const pts=[]
   for(let i=0;i<=steps;i++)pts.push(sample(i/steps))
   for(let i=0;i<=steps;i++){
      const p=pts[i]
      axis.subVectors(pts[min(steps,i+1)],pts[max(0,i-1)]).normalize()
      if(!i){
        u.crossVectors(axis,abs(axis.y)>.87?vector(1,0,0):up).normalize()
      }else u.addScaledVector(axis,-axis.dot(u)).normalize()
      w.crossVectors(axis,u)
      const r=typeof radius==='function'?radius(i/steps):radius
      const base=position.length/3
      for(let j=0;j<sides;j++){
         const a=tau*j/sides
         rim.copy(u).multiplyScalar(cos(a)).addScaledVector(w,sin(a))
         position.push(p.x+r*rim.x,p.y+r*rim.y,p.z+r*rim.z)
         normal.push(rim.x,rim.y,rim.z)
         const shade=(lay?.81+.26*cos(3*a-tau*i*lay/steps):1)*(.953+.045*sin(p.x*19+p.y*37+p.z*7))
         colour.push(shade*tint.r,shade*tint.g,shade*tint.b)
         if(i){
            const k=base+j,next=base+(j+1)%sides
            indices.push(k-sides,next-sides,next,k-sides,next,k)
         }
      }
   }
 }
 const rimY=.383
 tube(t=>radial(t*tau,1,rimY),144,9,.0168,steel)
 tube(t=>radial(t*tau,.991,rimY-.021),144,6,.0092,thread)
 const N=26,spray=[]
 function web(i,j,sign){
    const x=2*i/N-1,z=2*j/N-1
    const u=x*sqrt(1-z*z*.5),v=z*sqrt(1-x*x*.5)
    const r2=u*u+v*v
    const L=.988+.006*sin((u+v)*15.7)
    const lift=.126*r2+.191*r2*r2*r2+.055*r2*r2+.0035*sin(u*11.6+v*7.251)*r2
    const weave=.0037*sign*cos(PI*(i+j))
    return vector((u+v)*.7071*L,lift+weave,(v-u)*.7071*L)
 }
 for(let i=1;i<N;i++)for(let j=1;j<N;j++){
   // The middle of the net is covered by the specimen.
   if((i*59+j*13+i*j*3)%19>=5)continue
   const {x,y,z}=web(i,j,-1)
   if(abs(z-x*.206)<.126&&abs(x)<.56)continue
   spray.push(x,y,z,.5+.5*sin(i*11.434+j*.688))
 }
 for(let i=0;i<=N;i++){
   tube(t=>web(i,t*N,1),N*3,5,.0039,i%4===0?jade:line,11)
   tube(t=>web(t*N,i,-1),N*3,5,.0039,i%4===1?core:line,11)
 }
 // Spiral lacing along the rim. Floats, end bindings and an eye at
 // each of the three suspension points are part of the mesh.
 tube(t=>radial(t*tau,.994+.024*cos(124*tau*t),rimY-.007+.023*sin(124*tau*t)),124*8,5,.0038,line)
 for(const a of [PI*1.5,PI*.167,PI*.833]){
   const side=vector(-sin(a),0,cos(a)),axis=radial(a,1,0),p=radial(a,1,rimY)
   tube(t=>radial(a+(t-.5)*.22,1,rimY),24,9,t=>.017+.012*sin(PI*t)**.39,thread)
   tube(t=>p.clone().addScaledVector(side,.061*cos(t*tau)).addScaledVector(up,.051+.064*sin(t*tau)),39,6,.009,steel)
   for(const k of [-1,1])tube(t=>radial(a+k*(.146+t*.167),1,rimY),26,10,t=>.017+(.029+.002*sin(t*tau*12))*sin(PI*t)**.301,orange)
   const from=p.clone().addScaledVector(up,.115)
   const end=vector(-.059,2.955,-.016)
   tube(t=>from.clone().lerp(end,t).addScaledVector(axis,.026*sin(t*PI)),251,8,.0097,cork,52)
   tube(t=>from.clone().lerp(end,t*.039),17,9,t=>.016+.0017*sin(t*tau*7),thread)
   tube(t=>from.clone().lerp(end,.007+t*.008),6,9,.0175,orange)
 }
 tube(t=>vector(-.059,2.905+t*.186,-.016),13,9,.032,steel)
 tube(t=>vector(-.059,3.092+t*4,-.016),242,8,.0151,cork,51)
 const geo=new T.BufferGeometry()
 for(const [key,list] of [['position',position],['normal',normal],['color',colour]])geo.setAttribute(key,new T.Float32BufferAttribute(list,3))
 geo.setIndex(indices);geo.computeBoundingSphere();geo.userData.spray=spray
 return geo
}

// A meniscus clings to the underside of the knots. The large beads
// separate first. Once free they fall under gravity in world metres.
function drainNet(points,water){
 const sphere=new T.SphereGeometry(1,9,7)
 const geo=new T.InstancedBufferGeometry()
 geo.index=sphere.index
 geo.setAttribute('position',sphere.attributes.position)
 geo.setAttribute('anchor',new T.InstancedBufferAttribute(new Float32Array(points),4))
 geo.instanceCount=points.length/4
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:{drain:water},
   vertexShader:`
    attribute vec4 anchor;
    uniform vec4 drain;
    varying vec3 n,eye;
    varying float mask;
    void main(){
      float rank=fract(anchor.w*83.2);
      float radius=min(.0033/drain.y,.0061+.0095*rank);
      float detach=.381+2.84*anchor.w*anchor.w+.18*(1.-rank);
      float age=drain.x*4.48-detach;
      float stream=smoothstep(-.117,.012,age)*(1.-smoothstep(.013,.106,age));
      float grow=smoothstep(.044,.152,drain.x);
      float fall=max(age,.0);
      float h=1.+stream*2.1+.163*(1.-rank);
      vec3 pt=anchor.xyz;
      pt.y-=.003+radius*grow*(h-.24);
      vec3 shape=vec3(1./sqrt(h),h,1./sqrt(h));
      vec3 d=position*radius*grow*shape;
      d.xz*=1.-.201*position.y;
      vec4 world=modelMatrix*vec4(pt+d,1.);
      world.y-=min(1.861,fall*fall*4.905);
      vec4 v=viewMatrix*world;
      eye=-v.xyz;
      n=normalMatrix*(position/shape);
      mask=grow*smoothstep(.0,.057,world.y-drain.z)*(1.-smoothstep(.355,.51,age));
      gl_Position=projectionMatrix*v;
    }`,fragmentShader:`
    varying vec3 n,eye;
    varying float mask;
    uniform vec4 drain;
    void main(){
      if(mask<.006)discard;
      vec3 N=normalize(n),V=normalize(eye);
      vec3 r=reflect(-V,N);
      float fres=1.-max(0.,dot(N,V));
      float bead=pow(max(0.,dot(r,normalize(vec3(-.46,.73,.43)))),18.);
      float foot=smoothstep(.873,.992,dot(r,normalize(vec3(.43,-.64,.62))));
      vec3 c=mix(vec3(.029,.058,.064),vec3(.442,.692,.814),smoothstep(.031,.298,r.y));
      c+=vec3(1.37,1.34,1.27)*(bead+foot*.433)+vec3(.49,.611,.68)*fres;
      gl_FragColor=vec4(c*(.35+.65*drain.w),mask*clamp(.28+1.09*fres+bead+foot,.0,.912));
      #include <colorspace_fragment>
    }`})
 const beads=new T.Mesh(geo,mat)
 beads.frustumCulled=false
 beads.name='Water • beads and drain-off'
 return beads
}

export function dropNet(below=false){
 const mat=new T.MeshStandardMaterial({roughness:.447,metalness:.204,vertexColors:true,side:T.DoubleSide})
 const uniform={value:new T.Vector4()},water={value:new T.Vector4(0,1,0,1)}
 mat.onBeforeCompile=s=>{
   s.uniforms.support=uniform;s.uniforms.drain=water
   s.vertexShader='varying vec3 localCord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalCord=position;')
   s.fragmentShader='varying vec3 localCord;uniform vec4 support,drain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 contact=localCord.xz-support.xy;
       vec2 axis=vec2(.977,.214);
       vec2 q=vec2(dot(contact,axis)*1.879,dot(contact,vec2(-axis.y,axis.x))*4.324)/max(.414,support.z);
       float shade=exp(-dot(q,q)*2.337)*support.w;
       float lamp=max(.0,dot(normal,normalize(vec3(-.23,.391,.835))));
       float humidity=.81+.17*cos(74.*localCord.y+109.*localCord.x+localCord.z*177.);
       outgoingLight+=diffuseColor.rgb*(.14+.53*lamp)*exp(-.691*dot(localCord.xz,localCord.xz))*(1.-drain.w);
       outgoingLight+=vec3(.47,.55,.58)*smoothstep(.944,.998,lamp)*humidity*(.312+.56*drain.w);
       outgoingLight*=1.-.907*shade;
       ${below?'outgoingLight=mix(outgoingLight*vec3(.52,.82,.73),vec3(.027,.156,.159),.238);':''}
       #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>below?'sling-sea':'sling-air'
 const mesh=new T.Mesh(asset??=makeNet(),mat)
 mesh.name=below?'Drop net • immersed':'Drop net • alloy hoop, wet woven bag, bridle'
 mesh.visible=false;mesh.userData.sharedGeometry=true;mesh.userData.contact=uniform.value
 mesh.userData.water=water.value
 sewTape(mesh,netRadii,below)
 if(!below)mesh.add(drainNet(asset.userData.spray,water))
 return mesh
}


// A cross-section support map of the actual skinned species. Exclude
// flexible fins and jaw opening while measuring the load-bearing hull.
// The skin shader below the saved hull deforms by the last few millimetres.
const hulls=new WeakMap()
function contactHull(geo){
 let saved=hulls.get(geo)
 if(saved)return saved
 const {position:p,chart}=geo.attributes
 const bins=39,rays=22,support=new Float32Array(bins*rays).fill(-Infinity)
 const index=new Int32Array(support.length).fill(-1)
 const dirs=Array.from({length:rays},(_,i)=>[cos(tau*i/rays),sin(tau*i/rays)])
 for(let k=0;k<p.count;k++){
    const part=chart.getX(k)
    if((part>=3&&part<=6)||part===11||part===10)continue
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
    const line=min(bins-1,max(0,Math.floor(-x*bins)))*rays
    for(let a=0;a<rays;a++){
       const score=dirs[a][0]*y+dirs[a][1]*z
       if(score>support[line+a]){
          support[line+a]=score
          index[line+a]=k
       }
    }
 }
 saved=[]
 for(const k of new Set(index))if(k>=0){
    const x=p.getX(k),u=-x,q=min(1,max(0,(u-.173)/.825))
    saved.push({x,y:p.getY(k),z:p.getZ(k),u,q,amp:.235*q**1.71,tilt:.45*q**.71})
 }
 hulls.set(geo,saved)
 return saved
}
const v=vector(0,0,0)
function supportY(m,Q,P,L,R,phase,power){
 let floor=-Infinity
 for(const {x,y,z,u,q,amp,tilt} of contactHull(m.children[0].geometry)){
    const a=phase-u*6.76,w=sin(a)
    const slope=power*(tilt*w-6.76*amp*cos(a))
    v.set(x+.381+slope*z+q*amp*power*power*.22,
       y+.011*power*q*q*cos(phase*.82-u*5),z+amp*power*w)
    v.applyQuaternion(Q).multiplyScalar(L)
    const r=((P.x+v.x)**2+(P.z+v.z)**2)/(.988*R)**2
    floor=max(floor,(.009+.126*r+.055*r*r+.191*r*r*r)*R-v.y)
 }
 return floor
}

// Two actual sizes of folding drop net. Camera distance follows the
// selected hoop, so the same basket remains a size reference throughout.
export const netRadii=[.405,.712]
const radius=f=>netRadii[Number(f.length>.463)]
export function hoopRange(f,aspect){
 const R=radius(f)
 return (1.755*R+.038)*max(1,1.57/aspect)
}
// Net centre relative to water level. The same motion drives the
// offshore camera, the line and the immersed mesh seen by the fish.
export function motion(f,t){
 const L=f.length,R=radius(f)
 const lift=smooth(t,.012,.182),lower=smooth(t,.551,.748)
 const rise=lift-lower
 const hold=smooth(t,.121,.256)*(1-smooth(t,.527,.666))
 const settle=smooth(t,.106,.251)
 const force=exp(-max(0,t-.171)*12.8)
 const pulse=(.077*force+.011)*sin(t*48.34)
 const slope=.077*sin(t*23.64)*force-.192*lower
 const angle=.087*sin(t*14.75)-.213+.045*sin(t*5.25)
 const roll=-.569*settle+.125*force*sin(t*54.13)
 const offset=.043*sin(t*25.13)*force
 const h=R*(-.533+rise*1.196+.025*sin(12.51*t))-.037+.071*rise
 const seek=smooth(t,.664,.822)
 return {L,R,lift,rise,hold,settle,lower,force,pulse,slope,angle,roll,offset,h,seek}
}
export const releasedAt=.807

export function holdCatch(jump,t,surface=jump.start.y,light={}){
 const {model:m,net,start,f,yaw,mouth,center}=jump
 const {L,R,lift,rise,hold,lower,settle,force,pulse,slope,angle,roll,offset,h,seek}=motion(f,t)
 const x=cos(yaw),z=sin(yaw)
 const sway=R*.102*sin(21*t)*(1-.726*settle)
 const drift=R*.364*rise
 net.position.set(start.x+x*sway-z*drift,surface+h,start.z+z*sway+x*drift)
 net.rotation.set(.038*sin(12.83*t),-yaw,slope,'YXZ')
 net.userData.measure(R)
 net.scale.setScalar(R)
 net.visible=t<.828
 const P=vector(.128*L,0,offset*R)
 // The fish lies diagonally in the sling, with the widest section
 // centred on the loaded mesh. Keep the height in actual body lengths.
 const q=new T.Quaternion().setFromEuler(new T.Euler(roll*(1-seek),angle,.036+.49*pulse,'YZX'))
 const phase=f.beat+19.35*t+2.57*sin(8.62*t),power=.143+.463*force+.44*seek
 P.y=supportY(m,q,P,L,R,phase,power)+(1-settle)*L*(.038+pulse*.172)
 P.x+=seek*R*.753
 P.y+=seek*.238*R
 net.userData.contact.set((P.x-.05*L)/R,(P.z-.009*L)/R,L/R,settle*(1-seek))
 const {supportNet,netLoad}=m.userData
 supportNet.makeRotationFromQuaternion(q).scale(v.setScalar(L/R))
 supportNet.setPosition(v.set(.381*L,0,0).applyQuaternion(q).add(P).divideScalar(R))
 netLoad.set(R/L,1-smooth(seek,0,.44),(light?.day??1)*(1-.36*(light?.cover??0)))
 net.userData.water.set(t,R,surface,netLoad.z)
 P.applyQuaternion(net.quaternion).add(net.position)
 m.quaternion.multiplyQuaternions(net.quaternion,q)
 m.position.copy(P).addScaledVector(centre.set(1,0,0).applyQuaternion(m.quaternion),.381*L)
 m.visible=t<releasedAt
 m.scale.setScalar(L)
 m.userData.swim(phase,power,.132+.17*force+.079*sin(t*62))
 mouth.copy(m.position)
 m.localToWorld(center.set(-.476,0,0))
}
