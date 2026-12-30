import * as T from 'three'
import {CityKit,random,tau} from '../../../src/models/structures/kit.js'
import signs from './inscriptions.json' with {type:'json'}

const steel=0xb6b9b5,chrome=0xdedfd5,shadow=0x343639,rubber=0x27201d
const oak=0xae642f,gold=0xe1b04d,paper=0xf7deb6
const sides=[-1,1]

function signboard(parent,text,fill,y,z,w,h,size){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=Math.round(1024*h/w)
  const g=canvas.getContext('2d')
  const {width,height}=canvas
  g.fillStyle='#'+fill.toString(16).padStart(6,'0')
  g.fillRect(0,0,width,height)
  const grain=random(fill)
  for(let i=0;i<3800;i++){
    g.fillStyle=i%2?'#62250f19':'#ffdc980e'
    g.fillRect(grain()*width,grain()*height,.8+grain()*6,1+grain()*1.6)
  }
  const lip=g.createLinearGradient(0,0,0,height)
  lip.addColorStop(0,'#210d0acf')
  lip.addColorStop(.16,'#38090400')
  lip.addColorStop(.8,'#eca4480c')
  lip.addColorStop(1,'#3a09104d')
  g.fillStyle=lip
  g.fillRect(0,0,width,height)
  g.strokeStyle='#d69d46'
  for(const b of [6,12]){
    g.lineWidth=b===6?4:2
    g.strokeRect(b,b,width-2*b,height-2*b)
  }
  for(const x of [20,width-20])for(const y of [20,height-20]){
    g.fillStyle='#d9a353'
    g.fillRect(x-6,y-6,12,12)
    const stepX=x>width/2?-1:1,stepY=y>height/2?-1:1
    for(let j=0;j<2;j++){
      g.strokeRect(x+stepX*(8+j*5),y+stepY*(8+j*5),stepX*(16-10*j),stepY*(16-10*j))
    }
  }
  g.font='900 '+Math.round(size*height)+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle='#ffecbb'
  g.shadowColor='#361909'
  g.shadowOffsetY=6
  g.shadowOffsetX=-3
  g.fillText(text,width/2,height*.51,width-148)
  g.shadowColor='transparent'
  g.fillStyle='#fff8dc'
  g.fillText(text,width/2,height*.495,width-148)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshBasicMaterial({map})
  const node=new T.Mesh(new T.PlaneGeometry(w,h),material)
  node.name='Painted menu'
  node.position.set(0,y,z)
  node.rotation.y=Math.PI
  parent.add(node)
  return material
}

function cart(kit,tint){
  for(const side of sides){
    const u=1.061*side
    for(const z of [-.64,.64]){
      kit.rod(rubber,[u-.044,.151,z],[u+.044,.151,z],.164,.164,16)
      for(const s of sides){
        const v=u+.044*s
        kit.rod(steel,[v,.151,z],[v+.008*s,.151,z],.104,.104,12)
        kit.rod(shadow,[v+.008*s,.151,z],[v+.013*s,.151,z],.104,.002,12)
      }
      kit.box(shadow,u,.248,z,.117,.114,.061)
    }
    kit.box(steel,u,.271,0,.12,.079,1.66)
    kit.box(steel,1.195*side,.599,0,.062,.64,1.743)
    for(const z of [-.799,.804]){
      const x=1.18*side
      kit.box(shadow,x,1.31,z,.048,2.237,.05)
      kit.box(steel,x,1.31,z-.026,.027,2.221,.004)
    }
    kit.box(steel,.598*side,.546,-.894,1.182,.578,.035)
    kit.box(shadow,.598*side,.56,-.916,1.074,.492,.017)
    kit.box(tint,.598*side,.56,-.928,1.04,.451,.015)
    for(const x of [.11,1.101])for(const y of [.37,.759])kit.box(chrome,side*x,y,-.945,.016,.016,.018)
    for(const x of [.37,.96])kit.box(shadow,side*x,.211,-.733,.076,.094,.352)
  }
  kit.box(shadow,0,.295,0,2.34,.116,1.741)
  kit.box(steel,0,.858,-.498,2.453,.112,.853)
  kit.box(chrome,0,.919,-.499,2.492,.021,.889)
  kit.box(steel,0,.664,.847,2.417,.804,.049)
  for(let j=0;j<5;j++)kit.box(steel,0,1.29+.17*j,.822,2.44,.164,.045)
  kit.box(shadow,0,1.283,.588,2.371,.056,.415)
  kit.box(chrome,0,1.328,.588,2.371,.023,.412)
  for(let i=-4;i<=4;i++){
    const x=i*.23
    const cap=1.568+.07*Math.sin(i*4.586)
    cylinder(kit,i%2?0x683417:0x4b291c,x,1.339,.565,.094,cap-1.339,.086)
    cylinder(kit,i%3?0x7b2312:0x1f201f,x,cap,.565,.091,.027)
    cylinder(kit,0xdbc69c,x,1.383,.565,.095,.085)
    for(let j=0;j<4;j++)kit.box(0x873b20,x,1.394+.017*j,.467,.076-.013*(j%2),.009,.006)
  }
  kit.box(shadow,0,2.205,0,2.51,.084,1.849)
  kit.box(tint,0,2.311,-.922,2.548,.493,.12)
  kit.box(gold,0,2.58,-.91,2.57,.031,.167)
  for(const side of sides){
    kit.box(tint,1.22*side,2.315,0,.063,.454,1.784)
    for(let i=0;i<3;i++)kit.box(gold,1.252*side,2.215+i*.084,0,.009,.028,1.52)
  }
  kit.box(tint,0,2.325,.897,2.51,.448,.06)
  kit.box(shadow,0,2.55,0,2.48,.037,1.79)
  for(let j=0;j<14;j++){
    const a=-1.331+.19*j,b=a+.19
    const stripe=j%2?tint:0xe8d7b8
    kit.face(stripe,[a,2.118,-.867],[b,2.118,-.867],[b,1.999,-1.234],[a,1.999,-1.234])
    kit.face(stripe,[a,1.999,-1.234],[b,1.999,-1.234],[b-.025,1.936,-1.234],[a+.025,1.936,-1.234])
  }
}

function cylinder(k,c,x,y,z,r,h,top=r){
  k.rod(c,[x,y,z],[x,y+h,z],r,top,16)
  k.rod(c,[x,y+h,z],[x,y+h+.001,z],top,0,16)
}

function steamer(k){
  const x=.786,z=-.477
  cylinder(k,shadow,x,.929,z,.256,.137)
  for(let i=0;i<3;i++){
    const y=1.066+i*.093
    cylinder(k,i%2?0xb3773f:0xc68d56,x,y,z,.241,.091)
    cylinder(k,0x8f542c,x,y,z,.246,.012)
    cylinder(k,0xdba46a,x,y+.075,z,.246,.018)
  }
  cylinder(k,0xe2b475,x,1.345,z,.248,.066,.124)
  k.rod(oak,[x-.068,1.436,z],[x+.068,1.436,z],.012)
}

function fruit(k,rand){
  for(const x of [-.768,.718]){
    for(let j=0;j<3;j++)k.box(oak,x,.958+.054*j,-.769,.682,.049,.036)
    for(let i=0;i<18;i++){
      const u=x+(i%4-1.5)*.137,v=-.642+.133*Math.floor((i%12)/4)
      const h=i>=12?1.151:1.033
      const skin=rand()<.42?0xa43020:rand()<.63?0xd0542c:0xe09c48
      for(let j=0;j<6;j++){
        const a=j*Math.PI/6,b=(j+1)*Math.PI/6
        k.rod(skin,[u,h-.073*Math.cos(a),v],[u,h-.073*Math.cos(b),v],.072*Math.sin(a),.072*Math.sin(b),9)
      }
      cylinder(k,oak,u,h+.068,v,.009,.013,.019)
    }
  }
}

function food(k,id,rand){
  const fruitStand=id==='qujiang',steam=id==='dates'||id==='shuyuan'||id==='campus'||id==='xiaozhai'
  if(fruitStand)fruit(k,rand)
  else{
    if(steam)steamer(k)
    else{
      cylinder(k,steel,.766,.929,-.463,.286,.083)
      cylinder(k,shadow,.766,1.012,-.463,.281,.018)
      for(let i=0;i<7;i++){
        const a=i*tau/6,r=i<6?.173:0
        const cx=.766+r*Math.sin(a),cz=-.463+r*Math.cos(a)
      cylinder(k,i%2?0xc9863d:0xe0ab64,cx,1.03,cz,.078,.039,.069)
      for(let j=0;j<9;j++)k.box(j%3?0xa35626:0xc67437,cx+rand()*.087-.043,1.071,cz+rand()*.077-.035,.008,.002,.024,rand()*tau)
      }
    }
    k.box(chrome,-.783,.974,-.521,.787,.089,.619)
    for(let i=0;i<12;i++){
      const x=-1.056+i%4*.18,z=-.694+Math.floor(i/4)*.179
      if(id==='xiaozhai'){
        cylinder(k,0xf3e6c3,x,1.018,z,.067,.031,.074)
        cylinder(k,i%3?0x9e2631:0xb47a24,x,1.049,z,.056,.007)
        for(let j=0;j<6;j++)k.box(j%3?0xe4b767:0x97291f,x+rand()*.066-.033,1.058,z+rand()*.066-.033,.006,.004,.012,rand()*tau)
        for(const side of sides)k.box(oak,x+side*.018,1.04,z+.071,.003,.004,.13)
      }else if(id==='dates'){
        k.box(0xa25223,x,1.062,z,.169,.071,.157)
        for(let j=0;j<4;j++)cylinder(k,0x691a13,x+rand()*.116-.058,1.091,z+rand()*.111-.055,.017,.017,.013)
      }else if(steam){
        cylinder(k,paper,x,1.017,z,.048,.085,.083)
        cylinder(k,i%2?0xc85121:0xe7ad5c,x,1.102,z,.077,.005)
        for(let j=0;j<3;j++)k.box(0x477125,x+rand()*.084-.042,1.115,z+rand()*.08-.04,.012,.008,.026,rand()*tau)
      }else{
        cylinder(k,0xdda156,x,1.018,z,.084,.039,.076)
        cylinder(k,0xf3c988,x,1.057,z,.077,.014,.059)
        for(let j=0;j<4;j++)k.box(0xaa6028,x+rand()*.07-.035,1.073,z+rand()*.08-.04,.006,.003,.012,rand()*tau)
      }
    }
  }
  for(let j=0;j<2;j++){
    const u=.248+j*.101
    cylinder(k,j%2?0x78201b:0xa54222,u,.929,-.343,.045,.157,.042)
    cylinder(k,0xc9c0ac,u,1.086,-.343,.042,.014,.028)
    cylinder(k,0xecb76c,u,1.1,-.343,.028,.015)
    cylinder(k,0xe7dece,u,1.115,-.343,.014,.036,.005)
  }
  for(const x of [-.227,.12]){
    for(let i=0;i<(x<0?6:3);i++){
      const y=.932+i*.026
      cylinder(k,0xf3ecdf,x,y,-.42,.062,.086,.101)
      cylinder(k,0x4d5d72,x,y+.069,-.42,.097,.006,.099)
      cylinder(k,0xdad4bf,x,y+.086,-.42,.091,.001)
    }
  }
  for(let i=0;i<12;i++){
    const u=-.276+.008*i
    k.rod(i%2?0x825027:0xae713a,[u,1.121,-.409],[u+.006*i,1.321+rand()*.052,-.409+rand()*.05],.005)
  }
  for(const x of [-1.131,-.424,.412,1.132])k.box(chrome,x,1.124,-.851,.017,.375,.017)
  for(const x of [-.772,.772])k.box(chrome,x,1.318,-.713,.791,.018,.346)
}

function lights(k){
  k.box(0xffe4ba,0,2.146,-.347,1.853,.047,.063)
  for(const x of [-1.166,1.166]){
    const z=-.909
    k.rod(shadow,[x,1.871,z],[x,2.147,z],.012)
    const p=(a,t)=>{
      const r=.045+.058*Math.sin(Math.PI*t)**.58
      return [x+r*Math.sin(a),1.589+t*.283,z+r*Math.cos(a)]
    }
    for(let i=0;i<20;i++)for(let j=0;j<8;j++){
      const a=i*tau/20,b=(i+1)*tau/20,s=j/8,t=(j+1)/8
      const shade=.714+.391*Math.sin(Math.PI*(s+.06))
      k.face(i%2?0xcb2716:0xc22714,p(a,s),p(b,s),p(b,t),p(a,t),shade)
      if(i%4===0)k.rod(0xa1230c,p(a,s),p(a,t),.0025)
    }
    for(const y of [1.584,1.863])cylinder(k,gold,x,y,z,.05,.017)
    for(let i=-3;i<4;i++)k.rod(i%2?gold:0x962912,[x+i*.005,1.435,z],[x,1.606,z],.003,.006)
  }
}

function kiosk(scene,stall,data){
  const {id,x,y,z,yaw,tint}=stall
  const root=new T.Group()
  root.name='Neighbourhood kiosk'
  root.position.set(x,y,z)
  root.rotation.y=-yaw
  scene.add(root)
  const body=new CityKit(),display=new CityKit(),light=new CityKit(),closed=new CityKit()
  cart(body,tint)
  food(display,id,random(stall.vendor.seed))
  lights(light)
  closed.box(0x585e5e,0,1.54,-.829,2.287,1.214,.043)
  for(let i=0;i<21;i++)closed.box(0x777977,0,.959+.056*i,-.862,2.299,.044,.03)
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x171617,shininess:27})
  const level={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.stallLamp=level
    shader.vertexShader='varying vec3 stallPos;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n stallPos=position;')
    shader.fragmentShader='uniform float stallLamp; varying vec3 stallPos;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float grain=fract(43.85*sin(dot(floor(stallPos*383.),vec3(3.19,9.29,11.91))));
        float lamp=1.-smoothstep(.24,1.48,length(stallPos.xz+vec2(0.,.372)));
        float grade=smoothstep(.11,1.31,stallPos.y);
        float gap=1.-smoothstep(.27,.78,stallPos.z);
        float metal=1.-smoothstep(.024,.089,abs(diffuseColor.r-diffuseColor.b));
        float streak=sin(stallPos.x*19.+sin(3.*stallPos.z)+3.*vNormal.x);
        diffuseColor.rgb*=.61+.161*grade+.111*gap+.058*grain+.091*metal*streak;
        totalEmissiveRadiance+=stallLamp*diffuseColor.rgb*vec3(1.34,.947,.631)*(.28+.52*lamp+.25*grade);`)
  }
  body.put(root,'Kiosk / fittings',true,material)
  const tray=display.put(root,'Kiosk / food',true,material)
  const shutter=closed.put(root,'Kiosk / shutters',true)
  const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  light.put(root,'Kiosk / lanterns',false,lamp)
  const [name,short,extra]=signs[id]
  const head=signboard(root,name,tint,2.342,-.986,2.508,.424,.81)
  const label=signboard(root,short+'   ·   '+extra,tint,.56,-.957,2.317,.406,.593)
  const glass=new T.Mesh(new T.BoxGeometry(.752,.331,.009),new T.MeshBasicMaterial({
    color:0xb3efff,transparent:true,opacity:.093,depthWrite:false}))
  glass.position.set(-.773,1.115,-.85)
  root.add(glass)
  const second=glass.clone()
  second.position.x=.773
  root.add(second)
  const poolMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{level},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float level;void main(){
      vec2 offset=abs(v-.5);
      float shade=1.-smoothstep(.23,.465,length(offset));
      float light=level*(1.-smoothstep(.1,.5,length(v-vec2(.5,.66))));
      gl_FragColor=vec4(.401*light,.142*light,.038*light,.49*shade+.39*light);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  const plane=new T.PlaneGeometry(4.37,3.61,7,6)
  const position=plane.attributes.position
  for(let i=0;i<position.count;i++){
    const a=position.getX(i),b=position.getY(i)+.322,c=Math.cos(yaw),s=Math.sin(yaw)
    position.setZ(i,data.surface(x+c*a+s*b,z+s*a-c*b,y+.25)-y)
  }
  const pool=new T.Mesh(plane,poolMaterial)
  pool.rotation.x=-Math.PI/2
  pool.position.set(0,.016,-.322)
  root.add(pool)
  return function show(visible,open,night){
    root.visible=visible
    if(!visible)return
    tray.visible=open
    shutter.visible=!open
    const value=open?1+.46*night:.68-.48*night
    head.color.setScalar(value)
    label.color.setScalar(value)
    lamp.color.setScalar(open?1+1.77*night:.52-.43*night)
    level.value=night*(open?1:.062)
  }
}

export function kiosks(scene,data){
  const {life}=data
  const views=new Map()
  return function update(p,hour,night){
    life.trading(p,hour,(stall,near,open)=>{
      if(near&&!views.has(stall))views.set(stall,kiosk(scene,stall,data))
      views.get(stall)?.(near,open,night)
    })
  }
}
