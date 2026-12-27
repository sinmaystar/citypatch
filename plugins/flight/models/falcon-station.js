import * as T from 'three'
import {Cradle} from './sg-people-jet.js'
import {moulding} from '../../../src/models/actors/rig-blender.js'
import {joint,pi,half,sides,piece,v,distant} from '../../../src/models/actors/actors-model.js'
import {pipe} from '../../../src/models/actors/rig-surfaces.js'
import {web} from '../../../src/models/actors/gear-tailor.js'
import {twill} from '../../../src/models/actors/gear-weave.js'
import {hingeRams} from './falcon-glass.js'
import {instruments} from './falcon-mfd.js'

const {sin,cos,max,min}=Math
const {clamp,damp}=T.MathUtils
const ink=0x141a1c,pad=0x343733,graphite=0x252b2d,olive=0x5b614a,grey=0x535f62,
      alloy=0x83898a,bright=0xbebfb1,orange=0xde4629,amber=0xeab641
const brushed=new T.MeshStandardMaterial({vertexColors:true,roughness:.467,metalness:.267,side:T.DoubleSide})
const lens=new T.MeshStandardMaterial({color:0x6b958e,roughness:.064,metalness:.47,
   transparent:true,opacity:.406,depthWrite:false,envMapIntensity:1.64,side:T.DoubleSide})
const upholstery=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.15})
const cloth=[.716,.063,.9,0],hide=[.615,.042,.296,0],metal=[.39,.436,.131,0]
function classify(tint){
 if(tint===0x4a5149||tint===0x323933)return cloth
 if(tint===0x373931||tint===0x383e3d)return hide
 return metal
}
upholstery.onBeforeCompile=s=>{
  s.uniforms.seatFiber={value:twill()}
  const vary='varying vec3 cockpitP,matte;\n'
  s.vertexShader=vary+'attribute vec4 panel;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     cockpitP=position;
     matte=panel.xyz;
  `)
  s.fragmentShader=vary+'uniform sampler2D seatFiber;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec4 grain=texture2D(seatFiber,(cockpitP.xy+cockpitP.z*vec2(.57,-.91))*5.21)-.5;
       diffuseColor.rgb*=1.+matte.z*(grain.a*.57+grain.b*.284);
     `).replace('#include <metalnessmap_fragment>',`
       #include <metalnessmap_fragment>
       roughnessFactor=matte.x;
       metalnessFactor=matte.y;
     `)
}
let tub

function seatHardware({add,tube,box,bar,ring}){
 const marking=0xaaa28c
 for(const s of sides){
   // Runner hardware, lap-belt buckles and headbox retainers.
   tube(alloy,.173*s,.548,.275,.008,.021,0,half,.008,8)
   for(const y of [.519,.582])tube(bright,.171*s,y,.265,.004,.008,0,half,.004,6)
   bar(grey,[.19*s,.048,.208],[.19*s,.507,.268],.012)
   bar(alloy,[.19*s,.369,.25],[.19*s,.555,.284],.008)
   box(marking,s*.193,.375,.264,.011,.051,.033)
   for(let j=0;j<3;j++)box(ink,s*.199,.39-.01*j,.265,.003,.004,.024,0,.13)
   box(pad,s*.107,.691,.26,.042,.022,.051,.003)
   // Harness channels are anchored behind the padded headrest.
   web(add,olive,[[s*.102,.465,.224],[s*.108,.458,.146],[s*.132,.397,.121],
      [s*.148,.312,.111],[s*.144,.226,.092],[s*.146,.125,.079],[s*.142,.051,.053],[s*.168,-.061,.007]],.047,.007,[1,0,0],null,14)
   box(ink,s*.148,.311,.108,.049,.058,.019,.004,.146)
   for(let i of [-1,1])box(alloy,s*.148,.313+.017*i,.093,.052,.008,.006)
   box(grey,s*.145,.025,.044,.056,.057,.027,.004,.071)
   // Switch banks run diagonally toward the pilot.
   const rail=[[-.461,.082],[-.197,.073],[.087,.066]]
   for(const [k,[z,y]] of rail.entries()){
      box(grey,s*.288,y,z,.121,.01,.099,.003,.035)
      box(graphite,s*.288,y+.005,z,.115,.005,.093,0,.035)
      for(let i=0;i<3;i++){
         const x=s*(.25+.037*i)
         const p=z+.019
         if(k===2){
           tube(ink,x,y+.013,p,.013,.018,0,0,.014,9)
           box(bright,x+.004,y+.023,p,.009,.003,.002,0,.53)
         }else{
           box(ink,x,y+.012,p,.027,.006,.047)
           tube(alloy,x,y+.019,p,.007,.017,.29,0,.006,6)
           box(i===2&&k===0?orange:bright,x,y+.026,p+.006,.018,.009,.011)
         }
         box(bright,x,y+.009,z-.022,.016,.0018,.004)
      }
   }
   for(let k=0;k<13;k++)tube(k%3===0?bright:alloy,s*.365,.043,-.367+.057*k,.004,.006,0,0,.004,6)
   // Lock lever, stowed cable and branch pipe to the rear bulkhead.
   bar(ink,[s*.334,.075,-.107],[s*.339,.157,-.157],.007,6)
   bar(orange,[s*.339,.157,-.16],[s*.339,.151,-.109],.009,7)
   pipe(add,ink,[[s*.273,.077,.181],[s*.311,.121,.244],[s*.268,.149,.409],[s*.164,.121,.43]],.011,10,6)
   box(s<0?0x66634b:0x393b38,s*.222,.079,.313,.044,.049,.085,.007)
 }
 // Alternating stripes wrap a real tube, not a flat icon.
 const loop=new T.CatmullRomCurve3([v(-.093,.693,.269),v(-.083,.742,.288),v(-.059,.755,.294),
   v(.059,.755,.294),v(.083,.742,.288),v(.093,.693,.269)])
 for(let i=0;i<31;i++)bar(i%2?amber:ink,loop.getPointAt(i/31).toArray(),loop.getPointAt((i+1)/31).toArray(),.0093,7)
 const bezel=(x,y,z,w,h,d=0)=>{
   const a=-.202,pt=(u,v,k)=>[x+u,y+v*cos(a)-k*sin(a),z+v*sin(a)+k*cos(a)]
   for(const s of sides){
      for(let j=0;j<5;j++){
         const o=(j-2)*.023
         box(grey,...pt(s*w,o,.004-d),.011,.014,.009,0,a)
         box(s===1&&j===2?amber:marking,...pt(s*(w-.002),o,.009-d),.003,.007,.003,0,a)
         box(grey,...pt(o,h*s,.004-d),.015,.011,.009,0,a)
      }
      for(const k of sides)tube(alloy,...pt(s*w,k*h,.004-d),.004,.005,a+half,0,.004,6)
   }
 }
 for(let s of sides){
   bezel(.177*s,.144,-.487,.069,.071)
   // Magnified identification plates sit just outboard of each screen.
   for(let j=0;j<3;j++)box(j===0?amber:alloy,.244*s-j*.023*s,.234,-.521,.018,.007,.006,0,-.202)
   bar(grey,[.096*s,.303,-.619],[.101*s,.402,-.601],.006,7)
   tube(ink,s*.106,.347,-.608,.008,.009,0,half,.008,7)
 }
 bezel(0,.144,-.478,.063,.069)
 box(ink,0,.233,-.511,.13,.031,.039,.004,-.202)
 for(let i=-5;i<=5;i++)box(i===0?amber:grey,i*.01,.233,-.489,.006,.009,.003)
 box(ink,0,.287,-.636,.137,.016,.065,.003)
 ring(grey,0,.297,-.64,.026,.004,half,0,18)
 tube(0x397069,0,.299,-.641,.023,.003,0,0,.023,16)
}

function controls(root){
 const stick=joint(root,.256,.07,-.338)
 piece(stick,'Kestrel • hand controller',brushed,({box,bar,tube,ball})=>{
    tube(ink,0,.013,0,.033,.036,0,0,.046,12)
    for(let j=0;j<4;j++)tube(j%2?pad:graphite,0,.023+.008*j,0,.035-.003*j,.008,0,0,.039-.003*j,12)
    bar(grey,[0,.036,0],[0,.126,.009],.017,10)
    box(ink,0,.129,.013,.039,.118,.052,.015,.126)
    box(graphite,0,.183,.014,.072,.046,.061,.014,.27)
    box(grey,0,.191,.039,.066,.029,.021,.007,.27)
    for(let i of sides)tube(i>0?orange:ink,i*.017,.197,.051,.009,.009,half-.23,0,.01,8)
    ball(alloy,-.019,.206,.022,.009)
    bar(orange,[0,.179,-.015],[0,.145,-.02],.006,6)
 })
 const throttle=joint(root,-.268,.071,-.316)
 piece(throttle,'Kestrel • throttle',brushed,({box,bar,tube})=>{
    for(let i of sides){
       box(grey,.019*i,.048,0,.013,.101,.033,.003,.083)
       bar(ink,[.019*i,.045,0],[.021*i,.092,.032],.011,6)
       box(i>0?ink:pad,.023*i,.099,.019,.048,.056,.083,.012,-.152)
       box(ink,.023*i,.117,.05,.044,.029,.046,.006,-.152)
    }
    tube(orange,.05,.113,.023,.012,.014,0,half,.011,10)
    tube(ink,-.048,.106,.033,.013,.011,0,half,.013,10)
    box(alloy,-.017,.13,.029,.019,.003,.009)
 })
 return {stick,throttle}
}

// The seat is the existing gameplay anchor. Convert the physical points
// back to seat space for the hero rig after moving both lever pivots.
export function flightStation(parent,seat,hood,manta=false){
 const origin=joint(parent,0,manta?1.955:2.008,manta?-2.549:-2.383)
 const scale=manta?.918:.932
 seat.scale.setScalar(scale)
 seat.position.copy(origin.position)
 seat.position.y-=scale*.918+.017
 const seatOffset=origin.position.y-seat.position.y
 const cradle=new T.Mesh(tub??=moulding(Cradle,classify),upholstery)
 cradle.name='Flight • Blender station'
 cradle.castShadow=cradle.receiveShadow=true
 origin.add(cradle)
 const fittings=new T.Group()
 distant(origin,fittings,new T.Group(),12.8)
 piece(fittings,'Flight • harness and consoles',brushed,seatHardware)
 const glass=new T.Mesh(new T.PlaneGeometry(.184,.12),lens)
 glass.position.set(0,.351,-.606);glass.rotation.x=.176;glass.renderOrder=1
 fittings.add(glass)
 const rams=hingeRams(parent,manta,hood)
 const paint=instruments(fittings)
 const {stick,throttle}=controls(fittings)
 const handles=seat.userData.controls={
   hands:[v(),v()],axes:[v(-1,0,0),v(0,-1,0)],feet:sides.map(s=>v(s*.142,.503,-.571)),
   angles:[-.197,-.197],roll:0,turn:0,lift:0,load:0,force:0,look:0
 }
 const target=(i,joint,x,y,z)=>{
    handles.hands[i].set(x,y,z).applyQuaternion(joint.quaternion).add(joint.position)
    handles.hands[i].y+=seatOffset
    handles.hands[i].multiplyScalar(1/scale)
 }
 let previous=0,previousPitch=0
 return (t,dt,speed,thrust,bank,pitch,gear,boost,open,compression)=>{
   rams(open)
   const roll=clamp(bank,-1.16,1.16),lift=clamp(pitch,-1,1)
   const load=dt>0?clamp((pitch-previousPitch)/dt,-1,1):0
   const force=dt>0?clamp((speed-previous)*.031/dt,-1,1):0
   previous=speed;previousPitch=pitch
   for(let [key,value,rate] of [['roll',roll,7.7],['turn',roll,13],['lift',lift,8.46],['load',load+compression*7,11.5],['force',force,7.2]]){
     handles[key]=dt===0?value:damp(handles[key],value,rate,dt)
   }
   handles.look=(speed<6?1:0)*(.42*sin(t*1.04)+.21*sin(t*.567+.46))
   stick.rotation.set(lift*.246,0,-.247*roll)
   throttle.rotation.x=.34-.711*min(1,max(0,thrust,+boost))
   target(0,throttle,0,.111,.019)
   target(1,stick,0,.142,.018)
   handles.axes[1].set(0,-1,0).applyQuaternion(stick.quaternion)
   for(let i=0;i<2;i++)handles.feet[i].z=-.571+sides[i]*.044*roll
   paint(t,speed,min(1,max(0,thrust,+boost)),bank,pitch,gear,boost)
 }
}
