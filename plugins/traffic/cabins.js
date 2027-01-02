// Seated people use the city skeleton and hand targets at the true wheel.
// Keep the passenger model and its rotating controls in one local frame.
import * as T from 'three'
import {CityKit,tau} from '../../src/models/structures/kit.js'
const {sin,cos,min,max}=Math
const steering=v=>min(.752,max(-.752,-3.312*v.steer))
const busSeat=[.616,.952,-4.436],busWheel=[.616,1.377,-4.922]
const radius=.204,tilt=.629
function controls(v,makeGuest){
 const model=v.model,bus=v.kind==='bus'
 const [x,y,z]=bus?busSeat:model.driverSeat
 const [X,Y,Z]=bus?busWheel:model.wheel
 const c=model.category
 const ground=bus?.517:c==='van'||c==='mpv'?.297:c==='suv'||c==='crossover'?.226:.145
 const driver=makeGuest(0,1017+v.seed%131701,'driver')
 driver.seatHeight=y-ground
 driver.height=bus?1.006:min(1.016,(model.height-y-.084)/.945)
 driver.width=.991
 driver.wheelY=Y-y;driver.wheelZ=Z-z
 driver.wheelR=bus?radius:model.wheelRadius
 driver.wheelTilt=bus?tilt:model.wheelTilt
 return {driver,x,y:ground,z,model}
}
function place(v,guest,w,x,y,z){
 if(v.damage?.phase==='wreck')return
 const sx=sin(v.pitch),cx=cos(v.pitch),sz=sin(v.roll),cz=cos(v.roll)
 const across=x*cz-y*sz,up=x*sz+y*cz,back=z*cx+up*sx
 w.x=v.p.x+v.rx*across-v.fx*back
 w.z=v.p.z+v.rz*across-v.fz*back
 w.y=v.p.y+up*cx-z*sx
 w.yaw=v.yaw;w.pitch=v.pitch;w.bank=v.roll;w.steer=steering(v)
 guest(w)
}
export function seatedDriver(v,makeGuest,guest){
 if(v.upper)return
 if(v.cockpit?.model!==v.model)v.cockpit=controls(v,makeGuest)
 const {driver:w,x,y,z}=v.cockpit
 place(v,guest,w,x,y,z)
}
// The exterior seats are exported from the same saloon as the front
// glass. A short wheelbase, second staircase or high floor can move
// those seats without breaking the hands or leaving riders in the aisle.
export function passingCrew(v,makeGuest,guest){
 const m=v.model
 if(v.crew?.m!==m){
   const [x,y,z,X,Y,Z,r,tilt]=m.pilot
   const p=makeGuest(0,1017+v.seed%131701,'driver')
   p.height=min(1.012,(m.height-y-.075)/.959)
   p.seatHeight=.449;p.width=.989
   p.wheelY=Y-y;p.wheelZ=Z-z;p.wheelR=r;p.wheelTilt=tilt
   const seats=[[p,x,y-p.seatHeight,z]]
   for(let j=0;j<(m.saloon?.length||0);j++){
     if((v.seed>>j&1)&&j>2)continue
     const [u,b,t]=m.saloon[j]
     const q=makeGuest([3,1,1,0,3,1,0][(v.seed*19+j)%7],v.seed+j*7171,'seated')
     q.height=min(q.height,.984);q.width=min(q.width,.991)
     seats.push([q,u,b-q.seatHeight,t])
   }
   v.crew={m,seats}
 }
 for(const seat of v.crew.seats)place(v,guest,...seat)
}
export function installWheel(bus){
 const k=new CityKit(),rubber=0x23282e,steel=0x677477,edge=0x474e53
 const wheel=new T.Group()
 wheel.position.fromArray(busWheel);wheel.rotation.x=-tilt
 bus.add(wheel)
 const point=(u,a,z)=>[u*radius*cos(a),u*radius*sin(a),z]
 for(let j=0;j<34;j++){
   const a=tau*j/34,b=tau*(j+1)/34
   k.rod(rubber,point(1,a,0),point(1,b,0),.017,.017,7)
 }
 for(const a of [3.37,4.72,6.086]){
   k.rod(rubber,point(.21,a,-.016),point(.961,a,0),.036,.024,7)
   k.rod(steel,point(.42,a,.016),point(.845,a,.023),.006,.006,5)
 }
 k.rod(edge,[0,0,-.056],[0,0,.009],.082,.071,16)
 k.rod(steel,[0,0,.009],[0,0,.016],.033,.029,14)
 k.box(rubber,0,-.047,.018,.043,.014,.006)
 const turn=k.put(wheel,'Transit • steering rim',false)
 const base=new CityKit()
 base.rod(rubber,[0,0,-.359],[0,0,-.031],.108,.043,11)
 base.put(wheel,'Transit • column',false)
 bus.userData.steer=v=>{turn.rotation.z=steering(v)}
}
function cockpitMaterial(){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const uniforms={cabRear:{value:null},cabReflect:{value:0},cabSteer:{value:0},cabTilt:{value:0},cabColour:{value:new T.Color()}}
 material.userData.livery=uniforms
 material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader=`
     attribute vec4 pivot;attribute vec3 treatment;
     varying float cabPart;varying vec2 mirrorUv;
     uniform float cabSteer,cabTilt;
     vec3 rotateCabin(vec3 p){
       if(pivot.w<2.5||pivot.w>3.5)return p;
       vec3 axis=vec3(0.,sin(cabTilt),cos(cabTilt));
       float co=cos(cabSteer);
       return co*p+cross(axis,p)*sin(cabSteer)+(1.-co)*dot(axis,p)*axis;
     }
   `+s.vertexShader.replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     objectNormal=rotateCabin(objectNormal);
   `).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed=rotateCabin(position-pivot.xyz)+pivot.xyz;
     cabPart=treatment.x;mirrorUv=treatment.yz;
   `)
   s.fragmentShader='varying float cabPart;varying vec2 mirrorUv;uniform vec3 cabColour;uniform sampler2D cabRear;uniform float cabReflect;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(cabPart>1.5&&cabPart<2.5)discard;
        if(cabPart>.5&&cabPart<1.5)diffuseColor.rgb*=cabColour;
     `)
     .replace('#include <opaque_fragment>',`
        outgoingLight+=.154*diffuseColor.rgb;
        // Use the electrochromic glass in the actual saloon mesh. Its
        // slightly angled optical axis is different on each car body.
        if(cabReflect>.5&&cabPart>8.5&&cabPart<11.5){
          vec2 uv=clamp(mirrorUv,.003,.997);
          if(cabPart>9.5)uv=vec2((cabPart<10.5?.011:.596)+uv.x*.394,.169+uv.y*.622);
          vec3 rear=texture2D(cabRear,vec2(1.-uv.x,uv.y)).rgb;
          outgoingLight=rear*vec3(.833,.92,.971)+vec3(.003,.006,.009);
        }
        #include <opaque_fragment>
     `)
 }
 return material
}
function taxiHeadliner(model){
 const group=new T.Group()
 group.name='Taxi • '+model.title+' • front passenger'
 const k=new CityKit(),[x,y,z]=model.eye
 const grey=0x444d54
 const headroom=min(model.roofY-.026,y+.27)
 const span=model.width*.779
 k.box(0x65696a,0,headroom+.008,z-.107,span,.059,1.199)
 k.box(0x494f51,0,headroom-.021,z-.679,span,.089,.095)
 for(const side of [-1,1]){
   k.box(grey,side*span*.482,headroom-.009,z-.264,.086,.091,.771)
   k.box(0x908d85,side*.301,headroom-.041,z-.494,.377,.016,.116)
 }
 k.box(grey,-x,headroom-.044,z-.367,.501,.021,.199)
 k.box(0x7a8081,-x,headroom-.057,z-.367,.432,.005,.167)
 k.put(group,'Taxi • sun visors and lining',false)
 return group
}
export function taxiCabin(scene,{roadCar,cabin:carCabin}){
 const cabin=new T.Group(),options=new Map()
 cabin.name='Taxi • passenger cabin'
 const material=cockpitMaterial()
 cabin.userData.livery=material.userData.livery
 let current
 cabin.userData.fit=(v,c)=>{
   const m=v.model
   if(current?.userData.id!==m.id){
      if(current)current.visible=false
      current=options.get(m)
      if(!current){
        current=taxiHeadliner(m)
        current.userData.id=m.id
        const body=new T.Mesh(roadCar(m,2),material),interior=new T.Mesh(carCabin(m),material)
        body.receiveShadow=interior.receiveShadow=true
        current.add(body,interior)
        options.set(m,current);cabin.add(current)
      }
      current.visible=true
   }
   const a=material.userData.livery
   a.cabSteer.value=steering(v);a.cabTilt.value=m.wheelTilt;a.cabColour.value.copy(c)
 }
 cabin.visible=false
 scene.add(cabin)
 return cabin
}
// The near-side first seat on the upper deck looks through the real
// upper windscreen. The stair return and windscreen rail carry the same
// ochre grab poles as the lower saloon and the open passenger doors.
export function observationDeck(scene){
 const k=new CityKit(),rubber=0x1b2126,ceiling=0xc9ccc4,leather=0x244f67
 const yellow=0xe4ac3a,steel=0x919d9e,grey=0x4d5a60
 k.box(0x3a4747,0,2.42,0,2.46,.163,11.749)
 k.box(ceiling,0,4.104,0,2.479,.144,11.91)
 k.box(rubber,0,2.649,-5.756,2.453,.522,.197)
 k.box(0x38474d,0,2.911,-5.691,2.313,.062,.322)
 k.box(0x677577,0,2.944,-5.671,2.271,.017,.289)
 k.box(rubber,0,4.01,-5.834,2.401,.117,.102)
 k.box(0x282f33,0,2.714,-5.539,2.291,.341,.193)
 k.box(0xccac58,0,2.797,-5.422,.658,.104,.013)
 k.box(0x171e26,0,2.797,-5.414,.623,.074,.006)
 for(let j=0;j<9;j++)k.box(0xd2c272,-.261+j*.064,2.796,-5.408,.041,.007,.003)
 for(const s of [-1,1]){
   const x=1.159*s
   k.box(0x344048,x,2.708,-3.2,.118,.538,5.273)
   k.box(0x647578,x,2.988,-3.2,.119,.049,5.279)
   k.box(rubber,x,3.49,-5.708,.155,1.254,.168)
   k.box(rubber,x,3.486,-4.046,.108,1.236,.091)
   k.box(0x424c51,x,3.601,-4.123,.074,.749,.037)
   k.rod(steel,[x,3.223,-5.644],[x,3.226,-4.081],.015,.015,7)
   k.rod(yellow,[s*1.027,2.501,-5.216],[s*1.027,3.138,-5.216],.024,.026,9)
   k.rod(steel,[s*1.027,2.975,-5.216],[s*1.027,3.057,-5.216],.029,.029,8)
   k.rod(yellow,[0,3.126,-5.216],[s*1.027,3.126,-5.216],.025,.024,9)
   k.box(rubber,s*.839,4.044,-4.381,.432,.079,2.939)
   k.box(0xffedd4,s*.839,3.998,-4.381,.084,.013,2.632)
   for(let row=0;row<2;row++)for(const u of [.339,.792]){
     const z=-4.62+row*.756
     k.box(grey,s*u,2.811,z,.396,.094,.268)
     k.box(leather,s*u,2.927,z,.426,.109,.409)
     k.box(leather,s*u,3.231,z+.201,.429,.619,.132)
     k.rod(yellow,[s*u-.169,3.519,z+.201],[s*u+.169,3.519,z+.201],.017,.017,7)
   }
 }
 const mesh=k.put(scene,'City panorama • upper-deck front seat',false)
 mesh.visible=false
 return mesh
}

