// The four working services on the centre aisle replace the offline
// porcelain group. Cook works in centimetres, interaction works in metres.
import * as T from 'three'
import {Cook,aroma} from '../../src/models/structures/cook.js'
import {closedPalm} from '../../src/models/mounts/grip.js'
const {PI,sin,cos,min,max,sqrt,exp,pow}=Math
const tau=2*PI,cream=0xfff8e8,green=0x235952,gold=0xc8a35b,silver=0xd0cac3
const line=(points,r,col,material)=>{
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),false,'catmullrom',.5)
 const g=new T.TubeGeometry(path,25,r,9,false)
 return new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.258,metalness:material?.741:.027}))
}
function looseLeaf(k,u,b,h,r,seed){
 const q=[0xdaed9c,0x346042,0x51732c]
 for(let j=0;j<3;j++){
    const a=2.39996*j+seed
    k.oval(q[j],u+r*cos(a)*.364,h+.14,b+r*sin(a)*.364,r,.089,r*.361,a,.934,11,4,.076)
 }
}
function lemon(e,x,z,y,a){
 // A twisted curl of peel.
 let prev
 for(let i=0;i<17;i++){
   const t=i/16*7.551
   const p=[x+cos(t)*1.2,y+.2*t,z+sin(t)*1.1]
   if(prev)e.rod(i%2?0xe6bf40:0xedc948,prev,p,.139,.143,5)
   prev=p
 }
}
function silverStand(parent){
 const service=new T.Group()
 const glass=new Cook(62),cakes=new Cook(86),metal=new Cook(1)
 metal.curve(silver,0,0,[[.12,.3],[6.2,.31],[6.44,.692],[5.752,1.256],[4.194,1.24],[.542,2.942],[.491,38.161],[.338,40.631]],45)
 for(const h of [3.61,16.873,29.517,39.742]){
    metal.curve(0xe0d3b0,0,0,[[.3,h-.91],[.89,h-.242],[.942,h+.039],[.821,h+.359],[.395,h+.77]],16)
 }
 const ring=new T.Mesh(new T.TorusGeometry(.028,.0038,8,32),new T.MeshStandardMaterial({color:0xd5c387,metalness:.692,roughness:.263}))
 ring.position.y=.426;ring.name='Silver tea stand • finial';service.add(ring)
 for(const [j,h,r,n] of [[0,4.1,13.76,6],[1,17.293,11.01,5],[2,30.039,9.329,4]]){
    glass.curve(cream,0,0,[[.07,h-.369],[r*.71,h-.293],[r-.108,h+.137],[r,h+.289],[r-.131,h+.541],[r*.674,h+.08],[0,h+.061]],48)
    metal.curve(silver,0,0,[[r-.27,h-.034],[r+.061,h+.168],[r+.111,h+.441],[r-.146,h+.548]],48)
    for(let i=0;i<n;i++){
       const a=i*tau/n-.53,x=r*.613*cos(a),z=r*.613*sin(a)
       if(!j){
         const spread=i%2===0?0xb57854:i===1?0xb64735:0x69934b
         for(const [t,d,tone] of [[.542,.391,0xe8ce8d],[1.297,.466,spread],[1.83,.139,0x88a33d],[2.341,.479,0xffefb6],[2.878,.174,0xecd6a3]]){
            cakes.oval(tone,x,h+t,z,2.173,d,3.291,a,.18,16,7)
         }
         looseLeaf(cakes,x,z,h+3.116,1.168,a)
       }else if(j===1){
         // Clotted cream, jam, then the rough torn crown of each scone.
         cakes.oval(0xd19145,x,h+1.743,z,2.64,1.806,2.441,a,.686,16,9)
         cakes.oval(0xf4da9b,x,h+1.643,z,2.691,.515,2.554,a,.79,15,4)
         cakes.oval(0x9d3029,x,h+2.135,z,2.652,.247,2.453,a,.611,15,4)
         for(let k=0;k<28;k++){
            const q=36.034*k,dist=2.181*sqrt(cakes.rng())
            const y=h+3.514-.16*dist*dist
            cakes.oval(k%2?0xd69b51:0xe0ad69,x+dist*cos(q),y,z+dist*sin(q),.234+.33*cakes.rng(),.203+.363*cakes.rng(),.469,q,.724,7,4)
         }
         cakes.oval(0xf4e9c9,x,h+3.66,z,1.592,.519,1.499,a,.856,13,6)
         cakes.oval(0xa62b25,x-.482,h+4.075,z+.184,1.016,.47,.899,a,.736,14,6)
       }else if(i%2===0){
         cakes.curve(0x934f31,x,z,[[2.121,h+.176],[2.356,h+1.102],[2.288,h+2.89],[2.111,h+3.11],[.011,h+3.163]],18)
         cakes.disc(0x522916,x,h+3.264,z,2.178,.207,17)
         lemon(cakes,x,z,h+3.158,a)
       }else{
         cakes.curve(0xd59a62,x,z,[[1.796,h+.119],[2.29,h+1.447],[2.262,h+1.793],[.019,h+1.799]],18)
         cakes.oval(0xfff4d8,x,h+1.922,z,2.145,.635,2.114,a,.873,18,7)
         for(let k=0;k<5;k++){
           const q=k*tau/5
           cakes.oval(k%2?0xd64347:0xa22438,x+1.211*cos(q),h+2.811,z+1.202*sin(q),.817,.989,.732,q,.835,12,6)
         }
         looseLeaf(cakes,x,z,h+3.134,.801,a)
       }
    }
 }
 glass.part(service,'Tea stand • china',0)
 cakes.part(service,'Tea stand • patisserie',1)
 metal.part(service,'Silver rims and handle',3)
 service.position.set(-.073,.004,-.094);parent.add(service)
}

function pottery(parent){
 const pot=new T.Group()
 const e=new Cook(8),metal=new Cook(6)
 e.curve(cream,0,0,[[.001,0],[4.84,0],[5.244,.39],[5.107,.814],[5.924,1.177],[7.321,2.466],
   [8.476,4.381],[8.852,6.671],[8.639,8.791],[7.927,10.253],[6.213,12.14],[4.632,13.444],[4.949,13.961],[5.159,14.401],[0,14.407]],52)
 e.curve(green,0,0,[[8.667,5.023],[8.921,6.543],[8.894,7.256],[8.836,7.606]],48)
 for(const [d,h] of [[8.668,5.198],[8.858,7.62],[5.361,.383],[5.1,14.151]])metal.curve(gold,0,0,[[d,h-.082],[d+.039,h+.145]],48)
 // The lip and the start of the simulated water share one position.
 // Continuous section from bell to lip. Avoid the little serrations
 // that appear when a stack of short cones is viewed at arm's length.
 const p=u=>[-6.739-11.161*u,5.276+9.224*(.438*u+.562*u*u*(2.9-1.9*u))]
 const shell=(m,col,a,b,lo,hi,count)=>{
   m.skin(col,32,count,(t,u)=>{
     const k=a+(b-a)*u,[x,y]=p(k),[x1,y1]=p(k+.0001)
     const alpha=Math.atan2(y1-y,x1-x)
     const r=max(.766,2.721-3.584*k+1.734*k*k)+lo*(1-u)+hi*u
     return [x+sin(alpha)*r*cos(t),y-cos(alpha)*r*cos(t),r*sin(t)]
   })
 }
 shell(e,cream,0,.975,0,0,27)
 shell(metal,gold,.975,1,0,.042,3)
 shell(metal,gold,1,1,.042,-.167,2)
 shell(e,0x746756,1,.903,-.167,-.306,4)

 e.curve(cream,0,0,[[.211,14.39],[5.246,14.44],[5.361,14.615],[4.366,15.233],[3.251,15.682],[1.153,15.969],[.542,16.241]],45)
 metal.curve(gold,0,0,[[.843,15.914],[.484,16.647],[1.251,17.279],[1.146,17.853],[.042,18.189]],24)
 e.part(pot,'Teapot • porcelain and celadon',0);metal.part(pot,'Teapot • gilding',3)
 const loop=line([[.073,.107,0],[.105,.131,0],[.144,.139,0],[.152,.112,0],[.151,.047,0],[.136,.023,0],[.071,.041,0]],.0101,0xf7f1de,false)
 loop.name='Teapot • handle';pot.add(loop);parent.add(pot)
 return pot
}
function cup(parent){
 const crocks=new Cook(113),metal=new Cook(657)
 const mug=new T.Group()
 crocks.curve(cream,0,0,[[.01,.006],[2.611,0],[2.962,.323],[2.841,.896],[3.806,2.006],[4.467,3.41],[4.81,5.71],[4.934,7.513],[5.031,7.91],[4.87,8.02],[4.677,7.933],[4.543,5.71],[4.194,3.391],[3.422,2.063],[2.599,1.338],[.014,1.297]],54)
 crocks.curve(green,0,0,[[4.811,5.6],[4.956,7.116]],54)
 for(const [r,h] of [[4.84,5.588],[4.942,7.123],[5.061,7.869]])metal.curve(gold,0,0,[[r,h-.113],[r+.022,h+.081],[r-.061,h+.136]],54)
 const handle=line([[.046,.062,0],[.066,.074,0],[.084,.075,0],[.09,.063,0],[.089,.041,0],[.087,.026,0],[.074,.018,0],[.034,.019,0]],.0058,0xfaf0d7,false)
 handle.name='Hand painted loop';mug.add(handle)
 metal.part(mug,'Cup • gilt lip',3)
 crocks.part(mug,'Cup • bowl',0)
 parent.add(mug)
 return mug
}
function setting(parent,x,z){
 const e=new Cook(1),silverware=new Cook(1)
 e.curve(cream,x,z,[[.014,.111],[4.423,.104],[6.94,.502],[7.981,1.344],[8.103,1.509],[7.864,1.612],[6.822,1.133],[4.28,.752],[.014,.693]],50)
 e.curve(green,x,z,[[7.863,1.62],[7.415,1.477],[7.112,1.337]],50)
 silverware.curve(gold,x,z,[[8.052,1.43],[8.132,1.598],[7.987,1.648]],50)
 silverware.oval(0xbdc5c0,x-8.511,1.892,z+4.514,1.198,.291,1.834,.272,.797,15,6,.1)
 silverware.rod(silver,[x-8.71,1.918,z+3.682],[x-10.912,.37,z-5.781],.233,.389,9)
 silverware.oval(silver,x-11.034,.479,z-5.92,.494,.249,.948,1.21,.694,9,5)
 // Small almond biscotti and a creased damask napkin.
 e.oval(0xe8dfc9,x-14.416,.619,z+.729,4.267,.536,7.663,.1,.158,16,5)
 e.oval(0xf6efe0,x-14.778,1.381,z+.632,3.613,.343,7.391,.054,.158,16,5)
 e.oval(0xd1a55b,x-15.32,2.418,z+.529,1.211,.912,3.465,.204,.541,17,8)
 for(let i=0;i<8;i++){
    const a=i*11.47
    e.oval(i%2?0x9d5b37:0xeda263,x-15.32+.74*sin(a),3.224,z-2.133+i*.747,.31,.24,.44,a,.615,7,4)
 }
 silverware.part(parent,'Silver • teaspoon',3);e.part(parent,'Napkin and saucer',0)
}

// The same fused knuckles as the steering grip. Turn through ninety
// degrees about X. Flatten the fingertips around the smaller contact
// radii of the loop while retaining a full adult palm and wrist.
const handShapes=[]
function shape(small){
 if(handShapes[+small])return handShapes[+small]
 const g=closedPalm(1),p=g.attributes.position,o=g.attributes.occlusion
 const colours=new T.BufferAttribute(new Float32Array(p.count*3),3)
 for(let i=0;i<p.count;i++){
    const y=p.getY(i)+.319,z=p.getZ(i)
    const x=p.getX(i)+2.37*z*z*smooth((.069-y)/.06)
    const r=max(.007,Math.hypot(x,y))
    const pinch=(small?.0092:.00524)*(1-smooth((r-.016)/.036))
    const scale=1-pinch/r
    const fall=smooth((y-.036)/.047)
    const tilt=small?.317:.108
    const X=x*scale,Y=-z*(small?.773:.944),Z=y*scale
    p.setXYZ(i,X*cos(tilt)+Z*sin(tilt),Y-.007*fall+.002*sin(84*z),Z*cos(tilt)-X*sin(tilt))
    const f=o.getX(i)*(.95-.104*fall)
    colours.setXYZ(i,.483*f,.232*f*(1-.039*scale),.125*f)
 }
 g.setAttribute('color',colours)
 g.computeVertexNormals()
 return handShapes[+small]=g
}
export function teaArm(parent){
 const sleeve=new T.MeshStandardMaterial({roughness:.85,vertexColors:true,side:T.DoubleSide})
 const hand=new T.MeshStandardMaterial({roughness:.641,vertexColors:true})
 const palm=new T.Mesh(shape(false),hand)
 palm.name='Right hand • tea service'
 const cover=new Cook(17)
 // Continuous shell. The cloth wraps the turned-back shirt edge, so
 // oblique angles never expose intersecting dark and white cylinders.
 cover.curve(0x503332,0,0,[[.1,-1.1],[2.1,-1.1],[3.491,-.41]],36)
 cover.curve(0xeae2d1,0,0,[[3.41,-.423,.62],[3.562,-.58,.9],[3.68,-.481],[3.689,.68],[3.754,1.61],[3.85,2.61,.74]],36)
 cover.curve(0x314146,0,0,[[3.78,1.713],[3.995,1.704],[4.089,1.893],[4.296,5.964],[4.889,17.48],[5.194,18.512],[5.843,28.419],[5.98,32]],36)
 cover.curve(0x293639,0,0,[[4.132,2.882],[4.192,2.98],[4.178,3.147]],36)
 cover.oval(gold,-3.702,.534,.083,.311,.496,.511,0,.781,12,6)
 const forearm=cover.put(parent,'Jacket and cuff',false,sleeve)
 const armRoot=new T.Vector3(),wrist=new T.Vector3(),axis=new T.Vector3(),yAxis=new T.Vector3(0,1,0)
 parent.add(palm)
 palm.visible=forearm.visible=false
 return (q,h,action,small)=>{
   palm.visible=forearm.visible=action>.001
   if(!palm.visible)return
   const u=1-action
   palm.geometry=shape(small)
   palm.position.set(small?.089:.151,small?.046:.079,.0005).applyQuaternion(q).add(h)
   palm.position.x+=u*.126
   palm.position.z+=u*(.423+.145*u)
   palm.position.y+=u*(.164-.477*u)
   palm.quaternion.copy(q)
   wrist.set(small?.0223:.008,-.006,small?.0717:.0733).applyQuaternion(q).add(palm.position)
   armRoot.set(.361,.051,.804)
   axis.subVectors(armRoot,wrist)
   forearm.scale.set(.01,max(.004,axis.length()/32),.01)
   forearm.quaternion.setFromUnitVectors(yAxis,axis.normalize())
   forearm.position.copy(wrist)
 }
}

const cupX=-.026,cupZ=.199
export const blends=[
 {id:'earlGrey',color:0x7d3409,target:.804},
 {id:'jasmine',color:0xbe8c28,target:.676},
 {id:'pandan',color:0xb66a2f,target:.885}
]
// All surfaces share this profile. Heights are integrated from the actual
// inner radii so a given volume change near the rim raises the water less.
const profile=[[.013,.023],[.0206,.03422],[.03391,.04194],[.0571,.04543],[.0793,.04677]]
const lut=new Float32Array(129)
function inner(y){
 for(let j=1;j<profile.length;j++){
    const [h,r]=profile[j],e=profile[j-1]
    if(y<h)return e[1]+(r-e[1])*max(0,y-e[0])/(h-e[0])
 }
 return profile[4][1]
}
for(let j=1;j<129;j++){
   const r=inner(.013+.0663*(j-.5)/128)
   lut[j]=lut[j-1]+r*r
}
export function waterline(volume){
 const amount=max(0,min(1,volume))*lut[128]
 let i=1
 while(i<128&&lut[i]<amount)i++
 return .013+.0663*(i-1+(amount-lut[i-1])/(lut[i]-lut[i-1]))/128
}
export const ml=Math.round(PI*lut[128]*.0663*1e6/128)

const smooth=t=>min(1,max(0,t))**2*(3-2*min(1,max(0,t)))
const lip=new T.Vector3(-.179,.145,0)
// The cup sits underneath the three-storey gallery. A small analytic
// reflection of its bright arched windows is stable even with the windows
// off screen. Optical depth is supplied per vertex across the tipped cup.
function liquid(parent,gloss=false){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:gloss?.091:.183,metalness:.031,color:0xba5920})
 m.defines={...m.defines,TEA_BOWL:gloss?1:0}
 m.onBeforeCompile=s=>{
   if(gloss){
     s.vertexShader='attribute float steep; varying float opticalPath;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       opticalPath=steep;`)
     s.fragmentShader='varying float opticalPath;\n'+s.fragmentShader
   }
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eye=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float rim=1.-clamp(dot(eye,normal),0.,1.);
    float u=atan(r.z,r.x)*3.183098862;
    float v=r.y*.814+.123;
    float b=abs(fract(u)-.5);
    float blur=clamp(.031+abs(fwidth(u))*.43,.023,.289);
    float arch=1.-smoothstep(.351-blur,.351+blur,length(vec2(b,max(0.,v-.521)*1.378)));
    float col=1.-smoothstep(.058,.082+blur,abs(fract((u+.5)*3.)-.5));
    float window=arch*smoothstep(.151,.218,v)*(1.-.797*col);
    float light=pow(max(0.,dot(r,normalize(vec3(-.24,.769,.531)))),43.);
    float sky=smoothstep(.66,.91,r.y);
    float f=.036+.821*pow(rim,4.);
    #if TEA_BOWL == 1
      float path=max(.0001,opticalPath)*(1.+.604*rim);
      vec3 beer=exp(-path*vec3(22.,52.,80.));
      outgoingLight=outgoingLight*mix(vec3(.641,.583,.547),vec3(1.172),beer)
           +vec3(.282,.147,.038)*beer*beer;
    #else
      outgoingLight+=vec3(.09,.046,.012);
    #endif
    outgoingLight+=vec3(1.,.919,.742)*(light*.817+sky*.048)
       +f*(vec3(1.,.981,.857)*(.292+1.39*window+sky*.562));
    #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>gloss?'tea-dish':'tea-stream'
 return m
}
function movingGeometry(parent,name,n,layers,mat){
 const g=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(n*layers*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',points)
 const idx=[]
 for(let i=0;i<n;i++)for(let j=0;j<layers-1;j++){
   const a=n*j+i,b=n*j+(i+1)%n
   idx.push(a,a+n,b,b,a+n,b+n)
 }
 g.setIndex(idx)
 const m=new T.Mesh(g,mat);m.name=name;m.frustumCulled=false;parent.add(m)
 return m
}
function teaBowl(parent){
 const n=82,bands=22,tea=movingGeometry(parent,'Tea • meniscus',n,bands,liquid(parent,true))
 const v=tea.geometry.attributes.position
 const path=new T.BufferAttribute(new Float32Array(n*bands),1).setUsage(T.DynamicDrawUsage)
 tea.geometry.setAttribute('steep',path)
 let damp=0,drift=0
 return (time,dt,amount,angle,activity,id)=>{
   tea.visible=amount>.001
   if(!tea.visible)return
   tea.material.color.setHex(blends[id].color)
   damp=damp*exp(-dt*5.12)+activity*(1-exp(-dt*5.12))
   drift+=dt
   // Intersect a plane horizontal in world space with the tipped bowl.
   // Include a small capillary rise at the circumference.
   const tan=Math.tan(angle),H=min(waterline(amount),.0781-.04677*tan)
   for(let i=0;i<n;i++){
      const t=i*tau/n,c=cos(t),s=-sin(t)
      let r=inner(H)
      for(let j=0;j<4;j++)r=inner(H+r*s*tan)
      for(let j=0;j<bands;j++){
         const u=1-pow((bands-1-j)/(bands-1),1.49)+.000002
         const x=u*r*c,z=u*r*s
         const d=Math.hypot(x+.007,z)
         const ripple=sin(352*d-31*time)*.00185*damp*exp(-d*22)
         const wave=.00035*sin(5.2*drift+128*x+z*86)*(.19+.81*damp)
         const rise=exp(-71*(1-u))*.00078
         const height=max(.013,H+z*tan+wave+ripple+rise)
         v.setXYZ(j*n+i,x,height,z)
         path.setX(j*n+i,max(.002,(height-.013)*(1-pow(u,5.44))+.0037*(1-u)))
      }
   }
   path.needsUpdate=v.needsUpdate=true
   tea.geometry.computeVertexNormals()
 }
}
function streamMesh(parent){
 // Independent history across the stream. The final slug continues to
 // fall after the spout has been righted. Each sample follows gravity.
 const n=8,layers=35,m=movingGeometry(parent,'Tea • pour',n,layers,liquid(parent))
 const pos=m.geometry.attributes.position
 let particles=[]
 const step=(dt,v,at,flow)=>{
    if(v.reset){particles=[];v.reset=false}
     if(flow>.001){
       particles.unshift({x:at.x,y:at.y,z:at.z,dx:-.122-.009*flow,dy:-.23-flow*.146,
              dz:.009*cos(v.time*18),flow,t:0,amount:dt*flow*.423})
    }
    let impact=0,spill=0
    for(let i=particles.length-1;i>=0;i--){
       const q=particles[i]
       q.t+=dt
       q.x+=q.dx*dt;q.z+=q.dz*dt
       q.y+=q.dy*dt-4.905*dt*dt;q.dy-=9.81*dt
       const h=waterline(v.volume)
       const d=Math.hypot(q.x-cupX,q.z-cupZ)
       if(q.y<=h+.007||q.y<.011){
          if(d<inner(h)+.003){
            v.volume+=q.amount;impact+=q.amount
            spill+=max(0,v.volume-1);v.volume=min(1,v.volume)
          }else spill+=q.amount
          particles.splice(i,1)
       }
    }
    v.waste+=spill
    v.impact+=impact
    v.inFlight=particles.length
    v.falling=0
    for(const q of particles)v.falling+=q.amount
    // The return stroke is governed by a fixed angular speed. The bead
    // marks where the fill will stop if the player releases the grip now.
    for(let a=v.tilt-4.483*dt;a>.529;a-=4.483*dt)v.falling+=smooth((a-.529)/.376)*.423*dt
 }
 const render=(v)=>{
    const N=particles.length
    m.visible=N>0
    if(!N)return
    m.material.color.setHex(blends[v.index].color)
    for(let j=0;j<layers;j++){
       const t=j*(N-1)/(layers-1),k=Math.floor(t),a=particles[k],b=particles[min(N-1,k+1)]
       const x=a.x+(b.x-a.x)*(t-k),y=a.y+(b.y-a.y)*(t-k),z=a.z+(b.z-a.z)*(t-k)
       const r=(.0046+.00212*a.flow)*sqrt(.349/max(.27,-a.dy))*(1+.051*cos(a.t*138-v.time*41))*sqrt(a.flow)
       for(let i=0;i<n;i++)pos.setXYZ(j*n+i,x+r*sin(i*tau/n),y,z+r*cos(i*tau/n))
    }
    pos.needsUpdate=true;m.geometry.computeVertexNormals()
 }
 return {step,render,clear(){particles=[];m.visible=false}}
}
function shadows(parent){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 const radial=c.createRadialGradient(64,64,0,64,64,64)
 radial.addColorStop(0,'#080400b2');radial.addColorStop(.634,'#130d0257')
 radial.addColorStop(1,'#130d0200')
 c.fillStyle=radial;c.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(canvas)
 const shade=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 function disk(x,z,w,light=shade){
    const s=new T.Mesh(plane,light)
    s.name='Contact • linen'
    s.rotation.x=-PI/2;s.scale.set(w,w*.924,w)
    s.position.set(x,.0025,z);s.renderOrder=2;parent.add(s)
    return s
 }
 disk(-.073,-.092,.317)
 disk(cupX,cupZ,.236)
 disk(.108,-.246,.179)
 const s=disk(.262,.204,.218,shade.clone())
 return pot=>{
   s.scale.setScalar(.223+pot.position.y*.519)
   s.material.opacity=exp(-pot.position.y*7)
   s.position.x=pot.position.x
 }
}
function movable(parent){
 const cup1=cup(parent),pot=pottery(parent)
 const active=teaBowl(cup1),arm=teaArm(parent),stream=streamMesh(parent),ao=shadows(parent)
 const vapour=new T.Group();cup1.add(vapour);vapour.scale.set(.49,.811,.49)
 const heat=aroma(vapour)
 const puddle=new T.Mesh(new T.SphereGeometry(1,26,8),liquid(parent))
 puddle.position.set(cupX,.012,cupZ)
 parent.add(puddle);puddle.name='Saucer • spill'
 const tip=new T.Vector3()
 let last=0
 function pose(v,dt){
    const u=smooth(v.raise),grip=smooth(v.reach),ang=v.tilt
    const c=cos(ang),s=sin(ang)
    const x=lip.x*c-lip.y*s,y=lip.x*s+lip.y*c
    const pourH=.154+.019*ang
    const aimedX=cupX+.0127-x,aimedY=pourH-y
    pot.rotation.z=ang
    pot.position.set(.248+(aimedX-.248)*u,.001+u*aimedY+.046*sin(u*PI),
       .191+(cupZ-.191)*u+.021*sin(PI*u))
    tip.copy(lip).applyQuaternion(pot.quaternion).add(pot.position)
    const flow=smooth((ang-.529)/.376)
    stream.step(dt,v,tip,flow)
    const lift=smooth(v.lift)
    const sip=smooth(v.sip)
    cup1.position.set(cupX+lift*.024,.009+.278*lift+.059*sip,
        cupZ+lift*.357+.0407*sip)
    cup1.rotation.x=lift*.05+.729*sip
    if(v.drinking)arm(cup1.quaternion,cup1.position,grip,true)
    else arm(pot.quaternion,pot.position,grip,false)
    ao(pot)
    last=flow
 }
 function finish(v,dt){
    active(v.time,dt,v.volume*(1-v.drank*.861),cup1.rotation.x,v.impact>0?1:0,v.index)
    stream.render(v)
    vapour.position.set(.029,.038+waterline(v.volume)*.49,-.017)
    heat(v.volume>.006&&v.lift<.23?.812+v.hot:-1,1)
    puddle.visible=v.waste>.004
    if(puddle.visible){
       const size=.042+.037*sqrt(min(1,v.waste*9))
       puddle.scale.set(size,.0026,size);puddle.material.color.setHex(blends[v.index].color)
    }
 }
 function rest(){
    stream.clear()
    cup1.position.set(cupX,.009,cupZ);cup1.rotation.x=0
    pot.position.set(.248,.001,.191);pot.rotation.z=0
    ao(pot);arm(pot.quaternion,pot.position,0,false);active(0,0,0,0,0,0)
    puddle.visible=false;heat(-1,1)
 }
 rest()
 return {pose,finish,rest,get flow(){return last}}
}
export function teaSetting(){
 const root=new T.Group();root.name='Afternoon tea • silver service'
 silverStand(root)
 setting(root,cupX*100,cupZ*100)
 const other=new T.Group()
 setting(other,0,0);const guest=cup(other);guest.position.y=.009
 other.rotation.y=PI;other.position.set(.108,0,-.246);root.add(other)
 const kit=movable(root)
 return Object.assign(kit,{root})
}

