import * as T from 'three'
import {piece,joint,sides,half,distant} from '../../../src/models/actors/actors-model.js'
import {warning} from './actors-accessories.js'
import {flightMaterial,alloy,leather,enamel,lens,lit,pipe,loft} from '../../../src/models/actors/rig-surfaces.js'

// Original coastal patrol airframe. Four braced outriggers surround two
// removable rear batteries. The suspended camera has a separate gimbal.
const rubber=leather(0x222725),dark=0x090e0e
const charcoal=enamel(0x343c3c),cab=enamel(0x5a615c),carbon=alloy(0x242b2e)
const iron=alloy(0x454d4b),edge=alloy(0x797f77),ribbon=enamel(0xbf552d)
const red=lit(0xfc3826),green=lit(0x39dd95),amber=lit(0xf38722)
const mx=.393,mz=.327,my=.099,prop=.286

function body({add,box,bar,tube,ring,ball}){
  add(loft([[.132,.05,.081,-.018],[.123,.113,.143,-.017],[.086,.147,.224,-.021],
    [.055,.162,.251,-.025],[.031,.165,.254,-.026],[.018,.158,.251,-.026]],20,.517),cab)
  add(loft([[.022,.162,.248,-.024],[.013,.166,.255,-.02],[-.062,.168,.24,-.02],
    [-.083,.137,.212,-.014],[-.103,.102,.171,-.017],[-.11,0,0]],20,.558),charcoal)
  add(loft([[.032,.165,.254,-.024],[.022,.165,.255,-.024],[.015,.16,.25,-.024]],20,.511),rubber)
  box(rubber,0,.122,-.028,.188,.014,.189,.007)
  box(cab,0,.133,-.028,.147,.016,.155,.005)
  box(charcoal,0,.143,-.034,.131,.008,.131,.004)
  box(ribbon,0,.149,.009,.086,.005,.018,.002)
  for(let k=0;k<3;k++)box(k===1?amber:rubber,0,.148,-.065+k*.017,.04,.005,.006)
  // Recessed light bar and forward alert projector at the game socket.
  box(carbon,0,.011,-.269,.257,.083,.036,.014,-.113)
  tube(iron,0,0,-.303,.061,.084,half,0,.069,18)
  tube(carbon,0,0,-.363,.055,.072,half,0,.053,18)
  tube(ribbon,0,0,-.393,.056,.013,half,0,.056,18)
  tube(iron,0,0,-.414,.057,.027,half,0,.057,18)
  tube(rubber,0,0,-.43,.049,.013,half,0,.049,18)
  tube(dark,0,0,-.437,.042,.006,half,0,.042,18)
  ring(red,0,0,-.441,.026,.003,0,0,20)
  ball(lens(0x15232c),0,0,-.44,.021,.021,.007)
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3
    box(carbon,.055*Math.sin(a),.055*Math.cos(a),-.373,.018,.009,.061,.002,0,0,-a)
  }
  for(const s of sides){
    box(charcoal,.093*s,.014,-.287,.052,.042,.012,.005)
    tube(dark,.091*s,.013,-.293,.018,.006,half)
    ball(lens(0x242d28),.091*s,.013,-.296,.013,.013,.006)
    box(ribbon,.092*s,.067,-.21,.029,.013,.072,.003,-.534,-s*.103)
    box(rubber,s*.163,-.018,0,.015,.089,.192,.006)
    for(let j=0;j<7;j++)box(iron,s*.171,-.021,-.051+.017*j,.014,.058,.008,.002,-.249)
    for(const t of sides)tube(edge,s*.17,-.017,t*.079,.005,.012,0,half,.005,6)
    // Power pack, latch, indicator, and a short receiver stalk.
    box(rubber,.067*s,.001,.221,.129,.159,.166,.019)
    box(charcoal,.067*s,.012,.24,.124,.147,.145,.013)
    box(iron,.067*s,.024,.312,.088,.04,.012,.005)
    box(dark,.067*s,.024,.319,.064,.017,.006)
    box(ribbon,.067*s,.024,.323,.041,.01,.004)
    for(let j=0;j<4;j++)box(j===3?rubber:green,s*.067+(j-1.5)*.012,-.028,.314,.007,.009,.004)
    bar(rubber,[s*.107,.067,.232],[s*.152,.168,.27],.007,8,.012)
    ring(iron,s*.166,-.015,0,.073,.005,0,half,16)
    // Landing skids and carbon support struts.
    for(const t of sides){
      bar(carbon,[s*.126,-.04,t*.082],[s*.214,-.286,t*.13],.015,8,.022)
      bar(iron,[s*.125,-.049,t*.082],[s*.148,-.109,t*.094],.024)
      bar(rubber,[s*.208,-.264,t*.124],[s*.221,-.308,t*.132],.021)
      bar(iron,[s*.219,-.304,t*.102],[s*.219,-.304,t*.152],.023)
      box(rubber,s*.219,-.322,t*.13,.053,.018,.093,.006)
    }
    bar(carbon,[s*.219,-.304,-.19],[s*.219,-.304,.192],.015)
    bar(rubber,[s*.219,-.304,-.185],[s*.219,-.293,-.214],.017)
    bar(rubber,[s*.219,-.304,.185],[s*.219,-.299,.209],.017)
    for(const t of sides){
      const x=mx*s,z=mz*t
      const at=(a,y=.041)=>[x*a,y+(a-.36)*.079,z*(.139+.861*a)]
      const shaft=(tint,a,b,r,end=r)=>bar(tint,at(a),at(b),r,10,end)
      shaft(charcoal,.258,.555,.037,.047)
      shaft(iron,.477,.531,.04)
      shaft(carbon,.502,.96,.025)
      shaft(rubber,.569,.611,.028)
      shaft(ribbon,.829,.878,.029)
      shaft(iron,.877,.979,.034)
      tube(iron,x,my-.031,z,.051,.071,0,0,.059,16)
      tube(rubber,x,my-.068,z,.047,.021,0,0,.052,16)
      tube(t<0?red:green,x,my-.079,z,.036,.006,0,0,.036,16)
      tube(charcoal,x,my-.003,z,.059,.023,0,0,.059,16)
      tube(carbon,x,my+.022,z,.05,.032,0,0,.051,20)
      for(let k=0;k<10;k++){
        const a=k*.2*Math.PI
        box(rubber,x+.05*Math.sin(a),my+.023,z+.05*Math.cos(a),.017,.018,.003,0,0,a)
      }
      tube(edge,x,my+.041,z,.047,.007,0,0,.047,18)
      tube(rubber,x,my+.054,z,.041,.019,0,0,.047,18)
      tube(iron,x,my+.072,z,.024,.023,0,0,.031,16)
      tube(ribbon,x,my+.084,z,.011,.007,0,0,.011,8)
      pipe(add,rubber,[at(.33,.075),at(.508,.079),at(.619,.069),at(.82,.069),at(.989,.068)],.0048,9,6)
    }
  }
  tube(carbon,0,-.096,-.127,.071,.047)
  tube(iron,0,-.117,-.127,.084,.021)
  for(const s of sides) {
    box(rubber,.083*s,-.159,-.127,.035,.107,.062,.009)
    tube(iron,.089*s,-.188,-.127,.034,.052,0,half,.034,16)
    tube(charcoal,.116*s,-.188,-.127,.029,.013,0,half,.029,16)
  }
}
function camera({box,ball,tube,ring}){
  box(rubber,0,0,.004,.158,.113,.136,.026)
  box(charcoal,0,-.007,-.027,.159,.121,.098,.018)
  box(carbon,0,-.004,-.079,.149,.097,.017,.007)
  const objective=(x,y,r)=>{
    tube(iron,x,y,-.091,r,.027,half,0,r,16)
    tube(dark,x,y,-.107,r*.84,.019,half,0,r*.84,16)
    ring(edge,x,y,-.117,r*.71,.002)
    ball(lens(0x163545),x,y,-.117,r*.648,r*.648,.009,16)
  }
  objective(-.025,0,.044);objective(.044,-.018,.022)
  tube(amber,.043,.02,-.089,.008,.005,half)
}
// One draw covers all four disks. Analytically soften a swept two-blade
// profile across the exposure. A sharp spinning propeller aliases badly
// when the frame rate falls below the motor frequency.
let rotorDisks
function rotors(rig){
  if(!rotorDisks){
    const p=[],polar=[],index=[]
    for(const s of sides)for(const t of sides){
       const k=p.length/3
       for(const i of sides)for(const j of sides){
         p.push(mx*s+i*prop,my+.059,mz*t+j*prop)
         polar.push(i,j,s*t,.75*s+1.18*t)
       }
       index.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    rotorDisks=new T.BufferGeometry()
    rotorDisks.setAttribute('position',new T.Float32BufferAttribute(p,3))
    rotorDisks.setAttribute('polar',new T.Float32BufferAttribute(polar,4))
    rotorDisks.setIndex(index)
  }
  const time={value:0},material=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{time},
    vertexShader:`
    attribute vec4 polar; varying vec4 blade;
    void main(){
      blade=polar;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec4 blade; uniform float time;
    void main(){
      float r=length(blade.xy);
      float alpha=smoothstep(.076,.16,r)*(1.-smoothstep(.958,1.,r));
      float phi=atan(blade.y,blade.x)*blade.z+time*8.9+blade.w-.34*r*r;
      float blur=pow(.5+.5*cos(2.*phi),2.);
      float dye=smoothstep(.874,.884,r)*(1.-smoothstep(.937,.952,r));
      vec3 c=mix(vec3(.009,.013,.012),vec3(.53,.235,.037),dye);
      gl_FragColor=vec4(c,alpha*(.055+(.37-.136*r)*blur+.021/max(.03,r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  material.forceSinglePass=true
  const mesh=new T.Mesh(rotorDisks,material)
  mesh.name='rotor'
  rig.add(mesh)
  return time
}
export function drone(){
  const root=new T.Group(),frame=joint(root),rig=joint(frame),mat=flightMaterial()
  const tell=warning(root,'drone')
  piece(rig,'quadcopter',mat,body)
  const gimbal=piece(rig,'navcamera',mat,camera)
  gimbal.position.set(0,-.188,-.127)
  const spin=rotors(rig)
  const low=piece(frame,'small-drone',mat,({box,tube,bar})=>{
    box(charcoal,0,0,0,.346,.224,.521)
    tube(red,0,0,-.322,.058,.22,half,0,.059,8)
    box(carbon,0,-.178,-.126,.161,.134,.187)
    for(const s of sides)for(const t of sides) {
       bar(carbon,[s*.089,0,t*.124],[s*mx,.107,t*mz],.031,5)
       tube(iron,s*mx,.099,t*mz,.058,.126,0,0,.058,6)
       bar(carbon,[s*.122,-.053,t*.094],[s*.213,-.311,t*.128],.021,5)
       if(t>0)box(rubber,s*.213,-.311,0,.042,.041,.416)
    }
  })
  distant(frame,rig,low,29)
  root.userData.muzzle=joint(frame,0,0,-.453)
  root.userData.pose=({t=0,speed=0,attack=0,hit=0,pitch=0,wind=0})=>{
    tell(t,wind)
    const impulse=Math.pow(hit,4)*.32
    mat.emissive.setRGB(impulse,impulse*.35,impulse*.26)
    frame.rotation.set(pitch-Math.min(.32,speed*.035)+attack*.17,0,Math.sin(t*3.1)*.06)
    gimbal.rotation.set(-frame.rotation.x*.64-.15+.091*Math.sin(1.07*t),.233*Math.sin(.79*t)*(1-wind),-frame.rotation.z)
    spin.value=t
  }
  root.userData.pose({})
  return root
}
