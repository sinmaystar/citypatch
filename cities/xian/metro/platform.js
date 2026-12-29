import signs from './inscriptions.json' with {type:'json'}
import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {EDGE,TRACK,SPAN,CAR,DECK} from './network.js'

const {PI}=Math
const trim=0x414a4d
const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const dark=0x1c2429,steel=0x9da8ab,white=0xf1f2ea,warm=0xfff8e5
const stone=new T.MeshBasicMaterial({color:0xa2a8a7,side:T.DoubleSide})
stone.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 local;varying vec3 eye;\n'+s.vertexShader
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      local=position;
      eye=(transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz));`)
  s.fragmentShader='varying vec3 local;varying vec3 eye;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=local.xz;
      vec2 tile=uv/vec2(.8,1.2);
      vec2 grid=abs(fract(tile+.5)-.5);
      vec2 joints=1.-smoothstep(vec2(.001),.003+fwidth(tile),grid);
      vec3 grain=fract(vec3(uv.xyx)*vec3(173.41,271.573,235.7));
      grain+=dot(grain,grain.zxy+17.3);
      float chip=fract(grain.x+grain.y*grain.z);
      float variation=fract(dot(floor(tile),vec2(.632,.298)));
      float pattern=1.-smoothstep(.04,.12,length(fwidth(uv)));
      float seam=max(joints.x,joints.y);
      diffuseColor.rgb*=.91+.076*variation+(.13*(chip-.5)-.26*seam)*pattern;
      vec3 ray=(local-eye)/max(eye.y,.32);
      vec2 ceiling=uv+3.67*ray.xz;
      float line=abs(abs(ceiling.x)-3.76);
      float band=.48-abs(fract(ceiling.y*.25)-.5);
      float pool=exp(-line*line*.9);
      float distanceFade=1.-smoothstep(4.,19.,length(local-eye));
      diffuseColor.rgb+=vec3(1.,.97,.89)*(.12*pool+.323*exp(-line*line*13.)*smoothstep(0.,.19,band))*distanceFade;
      diffuseColor.rgb*=1.-.61*smoothstep(4.28,6.04,abs(uv.x));
      diffuseColor.rgb*=.93+.07*cos(3.14*uv.y*.5);`)
}

function art(q,line){
  const page=document.createElement('canvas')
  page.width=1536;page.height=512
  const c=page.getContext('2d')
  const fill=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  const text=(copy,x,y,s,w,ink='#172831')=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
    c.font='600 '+s+'px system-ui,sans-serif';c.fillText(copy,x,y,w)
  }
  const tint='#'+line.color.toString(16).padStart(6,'0')
  fill('#f6f4eb',0,0,1536,512)
  fill(tint,0,0,1536,34)
  fill('#c9c4b8',0,406,1536,106)
  for(let j=0;j<32;j++)fill('#c9c4b8',48*j,389,28,30)
  for(const i of [-1,1]){
    const x=i<0?202:1334
    fill('#88766a',x-88,319,176,98)
    for(let k=-1;k<2;k++)fill('#f6f4eb',x-13+51*k,348,26,72)
    for(let k=0;k<3;k++){
      const y=326-68*k,r=111-18*k
      for(let j=-3;j<=3;j++)fill('#a56346',x-4+j*r*.23,y-52,8,61)
      c.beginPath();c.moveTo(x-r,y)
      c.quadraticCurveTo(x-r*.65,y+4,x-r*.41,y-43)
      c.lineTo(x+r*.41,y-43);c.quadraticCurveTo(x+r*.65,y+4,x+r,y)
      c.lineTo(x+r*.77,y+12);c.lineTo(x-r*.77,y+12)
      c.fillStyle='#46565b';c.fill()
    }
  }
  text(q.local,768,185,148,910)
  text(q.name,768,322,62,830)
  fill(tint,638,406,260,106)
  text(line.id+signs.line,768,452,61,205,'white')
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map})
}

function directions(q,line){
  const page=document.createElement('canvas')
  page.width=1024;page.height=192
  const c=page.getContext('2d')
  const here='#'+line.color.toString(16).padStart(6,'0')
  const title=(value,x,y,size,width,ink='white')=>{
    c.font='600 '+size+'px system-ui,sans-serif'
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    c.fillText(value,x,y,width)
  }
  c.fillStyle='#102028';c.fillRect(0,0,1024,192)
  c.fillStyle=here;c.fillRect(0,0,1024,8)
  c.fillStyle='#f6dc62';c.fillRect(18,24,139,152)
  c.strokeStyle='#142133';c.lineWidth=18
  c.beginPath();c.moveTo(42,98);c.lineTo(87,52);c.lineTo(132,98)
  c.moveTo(87,59);c.lineTo(87,151);c.stroke()
  title(signs.exit,260,72,76,183,'#f6dc62')
  title(signs.wayOut,260,145,44,168,'#f6dc62')
  c.fillStyle='#617276';c.fillRect(370,23,3,147)
  if(q.transfer){
    title(signs.transfer,509,72,74,224)
    title(signs.change,509,146,41,223)
    const others=q.lineIds.filter(id=>String(id)!==line.id)
    for(const [i,id] of others.entries()){
      const x=823+171*(i-(others.length-1)*.5)
      c.fillStyle='#ecf1e8';c.fillRect(x-76,24,152,152)
      title(id,x,94,102,129,'#13222a')
    }
  }else{
    title(q.local,693,73,71,588)
    title(q.name,693,147,37,588,'#d2ddd5')
  }
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map})
}

function panels(root,material,width,height,capacity){
  const signs=new T.InstancedMesh(new T.PlaneGeometry(width,height),material,capacity)
  const transform=new T.Object3D()
  signs.count=0
  root.add(signs)
  return (x,y,z,yaw)=>{
    transform.position.set(x,y,z)
    transform.rotation.y=yaw
    transform.updateMatrix()
    signs.setMatrixAt(signs.count++,transform.matrix)
  }
}

function stairs(k,start,end){
  const n=25
  const depth=(end-start)/n
  for(let i=0;i<n;i++){
    const h=(n-i)*.157
    k.box(0x777f7e,0,h*.5,-start-(i+.5)*depth,2.78,h,depth)
    k.box(0xf5ce61,0,h+.011,-start-(i+.945)*depth,2.73,.018,.032)
  }
  for(const x of [-1.46,1.46]){
    for(let j=0;j<=10;j++){
      const y=3.925*(1-j/10)
      k.box(steel,x,(y+.87)*.5,-start+(start-end)*j/10,.1,y+.87,.095)
    }
    k.rod(dark,[x,4.85,-start],[x,.94,-end],.065,.065,8)
  }
}

function benches(k){
  for(const z of [51,-19,-42]){
    for(const i of [-1,0,1]){
      const v=z+i*.542
      k.box(0x626e71,-.72,.39,v,.51,.087,.519)
      k.box(0xc3c9c6,-.72,.439,v,.48,.019,.486)
      k.box(steel,-.47,.654,v,.051,.48,.494)
    }
    for(const v of [z-.48,z+.48])k.box(0x5c6260,-.69,.17,v,.257,.34,.088)
  }
}

export function platform(root,q,line){
  root.position.set(q.x,q.y,q.z)
  root.rotation.y=-q.yaw
  const k=new CityKit(),lit=new CityKit()
  const box=(...args)=>k.box(...args)
  const floor=new T.Mesh(new T.PlaneGeometry(2*EDGE,2*SPAN).rotateX(-PI/2),stone)
  root.add(floor)
  const poster=panels(root,art(q,line),4.39,1.46,48)
  const guide=panels(root,directions(q,line),3.22,.604,6)
  box(0x40464b,0,-.704,0,22.36,1,2*SPAN)
  box(0x383d40,0,-.116,0,2*EDGE,.228,2*SPAN)
  // The upper landing sits above the ceiling at the south end of
  // this local frame. Leave headroom along the whole sloped walk.
  box(0x1e2427,0,4.09,-4.25,22.36,.12,2*SPAN-8.5)
  for(const d of [-1,1])box(0x959e9e,0,1.923,d*SPAN,2*EDGE,4,.16)
  box(0xb5b5a8,0,5.556,SPAN+3.4,3.42,3.475,.14)
  box(0x777f7e,0,3.855,SPAN+1.284,3.42,.139,4.4)
  box(0xd4d9d6,0,7.236,SPAN-2.532,3.42,.144,12.09)
  box(0xb5b5a8,0,5.62,SPAN-8.5,3.36,3.29,.1)
  guide(0,5.571,SPAN+3.32,PI)
  for(let z=68;z<78;z+=1.8)lit.box(warm,0,7.112,z,2.45,.04,.19)
  for(const s of [-1,1]){
    const side=s*EDGE
    box(0xbabaae,s*1.66,5.563,SPAN-2.54,.13,3.382,12.21)
    box(0x1e2427,s*6.426,4.09,SPAN-4.25,9.507,.12,8.5)
    for(const y of [4.254,5.923,6.102])box(y===6.102?line.color:trim,s*1.583,y,SPAN-2.54,.033,.098,12.21)
    box(0x706e68,10.976*s,1.461,0,.302,5.09,2*SPAN)
    box(0x273337,10.76*s,1.5,0,.23,2.16,2*SPAN)
    box(line.color,10.634*s,2.549,0,.036,.088,2*SPAN)
    for(let j=-3;j<3;j++)for(const delta of [-8.517,-2.839,2.839,8.517]){
      const z=(j+.5)*CAR+delta
      poster(10.555*s,1.522,z,-s*PI/2)
      box(0x132027,10.62*s,1.522,z,.106,1.592,4.516)
      for(const h of [.768,2.276])box(0xa9b1af,10.556*s,h,z,.02,.028,4.467)
      box(line.color,10.606*s,1.496,z+2.832,.042,1.82,.538)
    }
    for(const u of [-.717,.717])box(steel,s*TRACK+u,-DECK+.065,0,.082,.153,2*SPAN)
    // Top of the platform screen and the gap beyond the last sliding door.
    box(0x525b5f,side,3.587,0,.38,.86,2*SPAN)
    box(line.color,s*(EDGE-.211),3.02,0,.06,.175,2*SPAN)
    for(const d of [-1,1]){
      box(0x3f4c53,side,1.6,d*(SPAN-2.83),.13,3.2,5.66)
      box(0x17242a,side,1.61,d*(SPAN-2.83),.16,1.85,4.82)
    }
    for(let j=-3;j<=3;j++)box(dark,side,1.56,j*CAR,.285,3.15,.41)
    box(0xeee2b8,s*5.42,.013,0,.342,.024,2*SPAN)
    box(0xe4ab28,s*5.817,.026,0,.101,.035,2*SPAN)
    for(const u of [4.872,4.918,4.965,5.012,5.058])box(0xc59735,u*s,.01,0,.025,.023,2*SPAN)
    for(let j=-18;j<=18;j++){
      const z=j*4
      box(0x898e8f,s*3.768,3.74,z,.51,.14,3.99)
      lit.box(0xfffced,s*3.768,3.66,z,.33,.034,3.784)
      for(const dx of [-.225,.225])lit.box(0xffedcf,s*3.768+dx,3.649,z,.031,.017,3.84)
      box(0x404447,s*2.41,3.832,z,.316,.082,3.892)
      box(0xc4c0ac,s*3.82,3.936,z+1.96,4.32,.113,.087)
      box(0x374349,side-.17*s,3.305,z,.11,.145,.104)
    }
    for(let j=0;j<20;j++){
      const x=s*(1.72+.195*j)
      if(Math.abs(x-3.768)>.29)box(white,x,3.894,0,.137,.18,2*SPAN)
    }
    for(let j=-3;j<3;j++)for(const delta of [-8.517,-2.839,2.839,8.517]){
      const v=(j+.5)*CAR+delta
      const x=s*5.41
      box(0x475052,x,.042,v,.695,.032,1.78)
      for(const edge of [-1,1]){
        const z=v+edge*1.04
        box(0x258087,s*5.024,.043,z,.95,.048,.089)
        k.face(0x258087,[5.467*s,.07,z-.179],[5.729*s,.07,z],[5.467*s,.07,z+.179])
        lit.box(warm,s*(EDGE-.248),2.59,v+edge*1.72,.01,.052,.38)
      }
      box(white,x,.069,v,.34,.026,.051)
      k.face(white,[x,.087,v-.105],[x,.087,v+.105],[x-.231*s,.087,v])
    }
  }
  for(const {dir,y,width,height,x,z} of q.signMounts){
    const v=(x-q.x)*q.fx+(z-q.z)*q.fz
    const u=-dir*(EDGE-.256)
    box(0x131b21,u-dir*.057,y-q.y,-v,.096,height+.05,width+.057)
    for(const side of [-1,1])box(trim,u-dir*.044,3.185,-v+side*.63,.036,1.175,.047)
  }
  for(let j=-18;j<=16;j++){
    const z=j*4
    box(0x8a918b,0,3.93,z,3.26,.22,3.963)
    box(0xc6c7bf,0,3.825,z,1.8,.118,3.974)
    for(const x of [-.99,.99])lit.box(0xffedd7,x,3.74,z,.114,.06,3.963)
  }
  for(const z of [-63,-25,0,25,61]){
    box(0x3a4d51,0,2.946,z,3.26,.66,.231)
    for(const x of [-1.166,1.166])box(steel,x,3.538,z,.053,.672,.061)
    guide(0,2.937,z-.12,PI)
    box(0x9ba6a5,0,2.94,z+.127,3.153,.53,.015)
    box(line.color,0,3.131,z+.138,3.07,.077,.011)
  }
  stairs(k,q.stair.start,q.stair.end)
  benches(k)
  k.put(root,'Metro / island',false,paint)
  lit.put(root,'Metro / luminaires',false,paint)
}

export function releasePlatform(root){
  const geometries=new Set()
  const details=new Set()
  root.traverse(node=>{
    if(node.isInstancedMesh)node.dispose()
    if(node.geometry)geometries.add(node.geometry)
    if(node.material?.map)details.add(node.material)
  })
  for(const g of geometries)g.dispose()
  for(const m of details){m.map.dispose();m.dispose()}
  root.removeFromParent()
}
