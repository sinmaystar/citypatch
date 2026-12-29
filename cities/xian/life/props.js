import * as T from 'three'
import {CityKit,tau} from '../../../src/models/structures/kit.js'

const {sin,cos,abs}=Math
const charcoal=0x202328,tire=0x171717,steel=0xb2b4b0
const umbrellas=[0x326582,0x6b2d45,0xae7d68,0x36444e,0x62928c,0xb5c5cb,0x1e242f,0xcb464a]

function parasol(k){
  const hub=[.071,2.109,-.064]
  k.rod(charcoal,[.191,1.137,-.309],hub,.009)
  k.rod(charcoal,[.189,1.116,-.314],[.174,1.281,-.277],.016)
  k.rod(charcoal,hub,[.069,2.154,-.061],.012)
  for(let j=0;j<10;j++){
    const a=tau*j/10
    const panel=(r,u)=>{
      const phi=a+u*tau/10
      const sag=sin(u*Math.PI)
      const spread=r*(.56-.028*sag)
      return [hub[0]+spread*sin(phi),hub[1]-.199*r*r-.04*sag*r*r-.035*r*sin(phi),hub[2]+spread*cos(phi)]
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

function wheel(k,z){
  const rim=(x,a,r)=>[x,.238+r*cos(a),z+r*sin(a)]
  for(let i=0;i<24;i++){
    const a=tau*i/24,b=tau*(i+1)/24
    k.rod(tire,rim(0,a,.196),rim(0,b,.196),.043,.043,6)
    for(const side of [-1,1]){
      k.rod(steel,rim(.024*side,a,.164),rim(.024*side,b,.164),.008)
      if(i%4===0)k.rod(steel,rim(.024*side,0,0),rim(.024*side,b,.16),.012)
    }
  }
  k.rod(charcoal,[-.081,.238,z],[.081,.238,z],.081,.081,10)
  for(const side of [-1,1])k.box(steel,.08*side,.238,z,.048,.052,.052)
}

function scooter(k){
  const jacket=0xe6ac0c
  wheel(k,-.583)
  wheel(k,.536)
  for(const s of [-1,1]){
    const u=.083*s
    k.rod(steel,[u,.238,-.583],[u,.673,-.453],.024)
    k.rod(charcoal,[u,.254,.536],[u,.517,.328],.031)
    k.rod(steel,[u,.233,.536],[u,.293,.058],.021)
    k.rod(charcoal,[u,.551,.391],[u,.726,-.059],.041)
  }
  k.box(charcoal,0,.211,-.143,.371,.061,.647)
  k.box(0x252932,0,.435,.094,.277,.436,.27)
  k.box(jacket,0,.467,.113,.291,.23,.293)
  k.box(tire,0,.691,.119,.343,.115,.523)
  k.box(charcoal,0,.594,.551,.407,.069,.478)
  k.box(jacket,0,.858,.571,.522,.476,.45)
  k.box(charcoal,0,1.094,.571,.531,.044,.462)
  k.box(charcoal,0,.675,.571,.531,.035,.462)
  for(const s of [-1,1]){
    k.box(0xeee2b3,.262*s,.841,.572,.009,.101,.317)
    k.box(charcoal,.27*s,.844,.571,.01,.026,.231)
    k.box(charcoal,s*.173,.856,.798,.029,.46,.012)
    k.rod(steel,[.207*s,1.101,-.47],[.245*s,1.234,-.527],.0065)
    k.box(charcoal,.241*s,1.252,-.519,.092,.047,.027)
    k.box(0xa9bdc8,.241*s,1.252,-.504,.087,.041,.005)
    k.box(0xeb270f,.103*s,.597,.782,.135,.039,.011)
  }
  k.rod(charcoal,[0,.223,-.402],[0,1.062,-.453],.084,.041,8)
  k.rod(steel,[-.296,1.098,-.47],[.296,1.098,-.47],.019)
  k.box(charcoal,0,1.018,-.481,.143,.134,.147)
  k.box(0xffe4b2,0,1.028,-.561,.112,.073,.017)
}

function prop(scene,limit,draw){
  const kit=new CityKit()
  draw(kit)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(kit.p,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(kit.c,3))
  geometry.setIndex(kit.ix)
  geometry.computeVertexNormals()
  const mesh=new T.InstancedMesh(geometry,
    new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),limit)
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  return mesh
}

export function gear(scene,limit){
  const bikes=prop(scene,limit,scooter),canopy=prop(scene,limit,parasol)
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){
      v=uv-.5;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 v;void main(){
      gl_FragColor=vec4(.031,.019,.034,.435*(1.-smoothstep(.033,.5,length(v))));
    }`
  }),limit)
  scene.add(shadows)
  const group=[bikes,canopy,shadows]
  const root=new T.Object3D(),color=new T.Color()
  for(const mesh of group){
    mesh.frustumCulled=false
    mesh.name='Street / '+(mesh===bikes?'delivery':mesh===canopy?'umbrellas':'contact')
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  return function draw(actors){
    for(const mesh of group)mesh.count=0
    for(const a of actors){
      if(a.role==='vendor'||a.opacity<.46)continue
      const rides=a.role==='courier'
      root.position.set(a.x,a.y,a.z)
      if(rides||a.umbrella){
        root.rotation.set(0,-a.yaw,0)
        if(rides){
          root.scale.setScalar(1)
          root.updateMatrix()
          bikes.setMatrixAt(bikes.count++,root.matrix)
        }else{
          root.scale.set(a.width,a.height,a.width)
          root.updateMatrix()
          canopy.setColorAt(canopy.count,color.set(umbrellas[a.seed%umbrellas.length]))
          canopy.setMatrixAt(canopy.count++,root.matrix)
        }
      }
      const span=rides?1.769:.817
      let angle=0
      if(a.floorAt){
        const dx=.32*sin(a.yaw),dz=-.32*cos(a.yaw)
        const rise=a.floorAt(a.x+dx,a.z+dz)-a.floorAt(a.x-dx,a.z-dz)
        if(abs(rise)<.157)angle=Math.atan(rise/.64)
      }
      root.position.y+=.018
      root.rotation.set(-Math.PI/2+angle,-a.yaw,0,'YXZ')
      root.scale.set(rides?1.033:.92,span,1)
      root.updateMatrix()
      shadows.setMatrixAt(shadows.count++,root.matrix)
    }
    for(const mesh of group){
      mesh.visible=!!mesh.count
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
    }
    if(canopy.count)canopy.instanceColor.needsUpdate=true
  }
}
