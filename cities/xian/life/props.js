import * as T from 'three'
import {submit} from './instances.js'
import {CityKit,tau,rgb} from '../../../src/models/structures/kit.js'
import {courierColour} from './wardrobe.js'

const {sin,cos}=Math
const wheelRadius=.238
const charcoal=0x202328,tire=0x171717,steel=0xb2b4b0
const umbrellas=[0x326582,0x6b2d45,0xae7d68,0x36444e,0x62928c,0xb5c5cb,0x1e242f,0xcb464a]

function parasol(k,simple=false){
  const hub=[.071,2.109,-.064]
  k.rod(charcoal,[.191,1.137,-.309],hub,.009,.009,simple?3:5)
  if(!simple){
    k.rod(charcoal,[.189,1.116,-.314],[.174,1.281,-.277],.016)
    k.rod(charcoal,hub,[.069,2.154,-.061],.012)
  }
  for(let j=0;j<10;j++){
    const a=tau*j/10
    const panel=(r,u)=>{
      const phi=a+u*tau/10
      const sag=sin(u*Math.PI)
      const spread=r*(.56-.028*sag)
      return [hub[0]+spread*sin(phi),hub[1]-.199*r*r-.04*sag*r*r-.035*r*sin(phi),hub[2]+spread*cos(phi)]
    }
    if(simple){
      const left=panel(.59,0),right=panel(.59,1)
      k.face(0xffffff,hub,left,right,null,.931)
      k.face(0xffffff,left,panel(1,0),panel(1,1),right,.874)
      continue
    }
    for(let u=0;u<1;u+=.5){
      for(let i=0;i<3;i++){
        const r=i/3,t=(i+1)/3
        k.face(0xffffff,panel(r,u),panel(t,u),panel(t,u+.5),panel(r,u+.5),.961-.117*u-.063*r)
      }
      k.rod(0xb6b6b6,panel(1,u),panel(1,u+.5),.005)
    }
    k.rod(charcoal,[.092,1.954,-.102],panel(.574,0),.004)
    k.rod(charcoal,panel(.574,0),panel(1,0),.004)
  }
}

// Close the profile around the vertical axis of the fairing or across
// the wheel axle. Adjacent sections share vertices for rounded highlights.
function shell(k,tint,profile,axle){
  const n=axle?24:12,ink=rgb(tint)
  const curve=v=>Math.sign(v)*Math.abs(v)**.641
  for(let row=0;row<profile.length;row++){
    const [h,z,w,d,shade=1]=profile[row]
    for(let i=0;i<n;i++){
      const a=tau*i/n,j=k.p.length/3,q=i===n-1?j-n+1:j+1
      if(axle)k.p.push(h,wheelRadius+z*cos(a),axle+z*sin(a))
      else k.p.push(w*curve(sin(a)),h,z+d*curve(cos(a)))
      k.c.push(ink.r*shade,ink.g*shade,ink.b*shade)
      if(row)k.ix.push(j-n,j,q,q,q-n,j-n)
    }
  }
}

function wheel(k,z){
  const start=k.p.length/3
  shell(k,tire,[[-.024,.162],[-.044,.177],[-.047,.213],[-.029,.232],[0,wheelRadius],
    [.029,.232],[.047,.213],[.044,.177],[.024,.162]],z)
  shell(k,0x5b5b5c,[[-.032,.162],[-.032,.151],[.032,.151],[.032,.162]],z)
  for(const side of [-1,1]){
    const x=.019*side
    for(let j=0;j<6;j++){
      const a=tau*j/6,b=a+.248
      k.rod(0x45484b,[x,.238+.072*cos(a),z+.072*sin(a)],[x,.238+.16*cos(b),z+.16*sin(b)],.015,.01,4)
    }
    k.box(steel,.083*side,.238,z,.026,.04,.04)
  }
  k.rod(charcoal,[-.081,.238,z],[.081,.238,z],.086,.086,10)
  const end=k.p.length/3
  for(let i=-4;i<6;i++){
    const f=(t,s)=>[s*.067,.238+.267*cos(.233*t),z+.267*sin(.233*t)]
    k.face(charcoal,f(i,-1),f(i,1),f(i+1,1),f(i+1,-1))
  }
  return {start,end,z}
}

function basket(k){
  k.box(0x373c40,0,.676,-.714,.298,.022,.246)
  for(const [y,w,d] of [[.877,.37,.308],[.788,.341,.277]]){
    for(const sign of [-1,1]){
      k.box(charcoal,sign*w*.5,y,-.714,.014,.015,d)
      k.box(charcoal,0,y,-.714+sign*d*.5,w,.015,.014)
    }
  }
  for(const sign of [-1,1]){
    for(let j=-4;j<=4;j++){
      k.rod(charcoal,[j*.036,.678,-.714+sign*.12],[j*.046,.877,-.714+sign*.151],.005)
      k.rod(charcoal,[sign*.147,.678,-.714+j*.03],[sign*.184,.877,-.714+j*.038],.005)
    }
    k.rod(steel,[sign*.108,.472,.426],[sign*.116,.687,.719],.014)
    k.rod(steel,[sign*.116,.694,.72],[sign*.11,.653,.306],.012)
  }
  k.box(charcoal,0,.704,.579,.253,.048,.259)
  k.box(steel,0,.688,.711,.236,.022,.028)
  k.box(0x9ca895,0,.744,-.716,.181,.137,.096)
  k.box(0x51443e,0,.799,-.688,.182,.028,.086)
}

function scooter(k,personal=false){
  if(personal){
    shell(k,0xffffff,[[.67,.228,.147,.296],[.58,.247,.186,.306],[.49,.236,.162,.279,.743],
      [.392,.151,.119,.212,.48]])
    shell(k,0xffffff,[[.904,-.519,.128,.098],[.702,-.514,.161,.114],[.518,-.478,.187,.181,.834]])
    k.box(0xffffff,0,.958,-.615,.269,.053,.028)
  }else{
    k.box(0xffffff,0,.866,.571,.511,.403,.436)
    k.box(0xf1f0ef,0,1.097,.571,.534,.026,.454)
  }
  const paint=k.p.length/3
  const wheels=[wheel(k,-.583),wheel(k,.536)]
  for(const s of [-1,1]){
    const u=.083*s
    k.rod(steel,[u,.238,-.583],[u,.673,-.453],.024)
    k.rod(charcoal,[u,.254,.536],[u,.517,.328],.031)
    k.rod(steel,[u,.233,.536],[u,.293,.058],.021)
    k.rod(charcoal,[u,.551,.391],[u,.726,-.059],.041)
    k.rod(0x3b3e42,[s*.278,1.116,-.527],[s*.132,1.104,-.471],.008)
    k.rod(0x202122,[s*.297,1.098,-.47],[s*.184,1.098,-.47],.022)
    k.box(0xd58126,.116*s,.956,-.581,.046,.026,.031)
  }
  k.box(charcoal,0,.211,-.143,.371,.061,.647)
  k.box(0x393b3f,0,.244,-.148,.356,.015,.629)
  shell(k,0x383b40,[[.672,.134,0,0],[.647,.134,.16,.235],[.532,.141,.154,.238],
    [.292,.133,.117,.191,.831],[.173,.134,.106,.138,.571],[.163,.13,0,0,.419]])
  shell(k,0x28272a,[[.756,.119,0,0],[.749,.119,.128,.231],[.726,.119,.17,.261],
    [.668,.119,.17,.259],[.642,.119,.139,.239,.794],[.64,.119,0,0]])
  shell(k,0x393d44,[[1.134,-.481,0,0],[1.093,-.499,.151,.094],
    [.995,-.518,.144,.106],[.947,-.522,.131,.073],[.929,-.509,0,0]])
  shell(k,0x292e38,[[.952,-.495,.083,.077],[.695,-.523,.114,.093],
    [.548,-.512,.167,.118],[.507,-.497,.178,.123],[.418,-.418,.185,.103],[.215,-.376,.176,.087]])
  k.box(0xfbf1cf,0,1.043,-.611,.127,.071,.021)
  k.box(0xe8d89b,0,1.022,-.623,.11,.017,.009)
  k.rod(steel,[-.23,1.098,-.47],[.23,1.098,-.47],.016)
  k.box(charcoal,0,.594,.551,.407,.069,.478)
  if(personal)basket(k)
  else{
    k.box(charcoal,0,1.067,.571,.534,.039,.462)
    k.box(charcoal,0,.652,.571,.531,.054,.462)
    k.box(charcoal,0,.919,.794,.492,.207,.016)
    k.box(0xebe3da,0,.97,.804,.439,.022,.008)
  }
  k.box(0x36383a,0,.493,.734,.224,.195,.035)
  k.box(0xe7af42,0,.494,.753,.193,.107,.008)
  for(const s of [-1,1]){
    if(!personal){
      k.box(charcoal,.257*s,.887,.572,.014,.294,.402)
      k.box(0xe3d8af,.266*s,.943,.572,.006,.034,.357)
      for(const z of [.422,.721])k.box(tire,.269*s,.871,z,.012,.401,.031)
      k.box(charcoal,s*.173,.859,.803,.034,.436,.017)
    }
    k.rod(steel,[.165*s,1.101,-.47],[.246*s,1.28,-.527],.0065)
    k.box(charcoal,.254*s,1.292,-.519,.094,.059,.027)
    k.box(0x95a2b2,.254*s,1.292,-.504,.087,.05,.005)
    k.box(0xc12719,.103*s,.597,.801,.135,.039,.011)
  }
  return {paint,wheels}
}

function prop(scene,limit,draw){
  const kit=new CityKit()
  const body=draw(kit)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(kit.p,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(kit.c,3))
  geometry.setIndex(kit.ix)
  geometry.computeVertexNormals()
  const mesh=new T.InstancedMesh(geometry,
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),limit)
  if(body){
    // Keep the fork and fender fixed while the rim turns. Each rider
    // supplies one rotation for both axles in the existing scooter draw.
    const parts=new Float32Array(kit.p.length/3)
    parts.fill(1,0,body.paint)
    for(const {start,end,z} of body.wheels)parts.fill(z,start,end)
    geometry.setAttribute('part',new T.BufferAttribute(parts,1))
    geometry.setAttribute('spin',new T.InstancedBufferAttribute(new Float32Array(limit*2),2))
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader=`
        attribute float part;
        attribute vec2 spin;
        mat2 roll(){return mat2(spin.x,-spin.y,spin.y,spin.x);}
      `+shader.vertexShader
        .replace('#include <color_vertex>',`#include <color_vertex>
          if(part!=1.)vColor.rgb=color;
        `)
        .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
          if(part!=1.&&part!=0.)objectNormal.yz=roll()*objectNormal.yz;
        `)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          if(part!=1.&&part!=0.){
            vec2 axle=vec2(${wheelRadius},part);
            transformed.yz=axle+roll()*(transformed.yz-axle);
          }
        `)
    }
  }
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  return mesh
}

export function gear(scene,limit){
  const bikes=prop(scene,limit,scooter),canopy=prop(scene,limit,parasol)
  const far=prop(scene,limit,k=>parasol(k,true))
  far.castShadow=false
  const group=[bikes,canopy,far],motion=new WeakMap()
  const enamel=[0x84312a,0xbfc9b4,0xcbb688,0x3b4b68,0xd8dfdf,0x5d5859,0xead0c2,0x39463c]
  let personal
  const root=new T.Object3D(),color=new T.Color()
  for(const mesh of group){
    mesh.frustumCulled=false
    mesh.name='Street / '+(mesh===bikes?'delivery':'umbrellas')
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  return function draw(actors,eye,sizeOf){
    for(const mesh of group)mesh.count=0
    for(const a of actors){
      const rides=a.role==='courier'
      if(a.opacity<.46||!rides&&!a.umbrella)continue
      root.position.set(a.x,a.y,a.z)
      root.rotation.set(a.pitch??0,-a.yaw,a.bank??0,'YXZ')
      if(rides){
        let state=motion.get(a)
        if(!state){
          state={x:a.x,z:a.z,angle:0}
          motion.set(a,state)
        }
        state.angle=(state.angle+Math.hypot(a.x-state.x,a.z-state.z)/wheelRadius)%tau
        state.x=a.x
        state.z=a.z
        if(a.personal&&!personal){
          personal=prop(scene,limit,k=>scooter(k,true))
          personal.count=0
          personal.name='Street / shopping scooters'
          personal.frustumCulled=false
          personal.instanceMatrix.setUsage(T.DynamicDrawUsage)
          group.push(personal)
        }
        const vehicle=a.personal?personal:bikes
        vehicle.geometry.attributes.spin.setXY(vehicle.count,cos(state.angle),sin(state.angle))
        root.scale.setScalar(1)
        root.updateMatrix()
        const paint=a.personal?enamel[a.seed%enamel.length]:courierColour(a.seed)
        vehicle.setColorAt(vehicle.count,color.set(paint))
        vehicle.setMatrixAt(vehicle.count++,root.matrix)
      }else{
        const {height,width}=sizeOf?.(a)??a
        root.scale.set(width,height,width)
        root.updateMatrix()
        const distant=eye&&(eye.x-a.x)**2+(eye.y-a.y-1)**2+(eye.z-a.z)**2>31**2
        const roof=distant?far:canopy
        roof.setColorAt(roof.count,color.set(umbrellas[a.seed%umbrellas.length]))
        roof.setMatrixAt(roof.count++,root.matrix)
      }
    }
    for(const mesh of group)submit(mesh,mesh.geometry.attributes.spin)
  }
}
