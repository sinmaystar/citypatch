// Mount Faber Plaza, red-tile shelter, both trail entrances and the stairs
// to Henderson Road. Heights are shared with the visitor ground sampler.
import * as T from 'three'
import {CityKit,hash,mesh,random,tau} from '../../streets/kit.js'
import {point,edgeAt} from './henderson-grid.js'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
import {canopyShade} from '../plants/flora-shade.js'
const {PI,sin,cos,atan2,abs,floor,hypot,min,max,ceil}=Math
const p=(q,h=0)=>[q.x,q.y+h,q.z]
const dark=0x393c35,stone=0x8f8b84,flashing=0x6d5645,metal=0xa3a59f,bark=0x61493a
const finishes=new WeakMap()
function patina(sg,stairs){
  let kit=finishes.get(sg)
  if(!kit){kit={};finishes.set(sg,kit)}
  if(kit[+stairs])return kit[+stairs]
  const rock=plate('rock'),grain=plate('wood'),u=weatherUniforms(sg)
  const m=new T.MeshStandardMaterial({roughness:.693,metalness:.035,vertexColors:true,side:T.DoubleSide})
  if(!rock||!grain)return m
  if(stairs)m.defines={...m.defines,HW_PAVERS:1}
  m.customProgramCacheKey=()=> 'Southern Ridges fieldstone '+stairs
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{limestoneHW:{value:rock},balauHW:{value:grain},darkHW:u.sgNight,weatherHW:u.sgWet})
    const fields='varying vec3 hwPark;\n'
    s.vertexShader=fields+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      hwPark=position;
    `)
    s.fragmentShader=fields+
      'uniform sampler2D limestoneHW,balauHW;uniform float darkHW,weatherHW;\n'+
      s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 fN=abs(normalize(cross(dFdx(hwPark),dFdy(hwPark))));
        vec2 fUv=fN.y>.646?hwPark.xz:vec2(dot(hwPark.xz,vec2(.827,.571)),hwPark.y);
        float fRock=texture2D(limestoneHW,fUv*.608).b-.492;
        float fBark=texture2D(balauHW,fUv*.613).b-.502;
        #ifdef HW_PAVERS
        vec2 pavers=vec2(fUv.x*.946+fUv.y*.324,fUv.y*.946-fUv.x*.324);
        vec2 tiles=pavers/vec2(.101,.217);
        tiles.y+=mod(.5*floor(tiles.x),1.);
        vec2 box=abs(fract(tiles)-.5);
        vec2 aa=max(vec2(.005),.512*fwidth(tiles));
        float grout=max(smoothstep(.471-aa.x,.471+aa.x,box.x),smoothstep(.484-aa.y,.484+aa.y,box.y));
        vec3 hwHash=fract(floor(tiles).xyx*vec3(.1031,.103,.0973));
        hwHash+=dot(hwHash,hwHash.yzx+33.33);
        float salt=fract((hwHash.x+hwHash.y)*hwHash.z);
        float paver=smoothstep(.941,.985,fN.y);
        diffuseColor.rgb*=clamp(.994+fRock*1.191+paver*(.269*(salt-.5)-.376*grout),.454,1.72);
        #else
        vec3 c=diffuseColor.rgb;
        float timber=step(1.392*c.b,c.r);
        float green=step(1.067*c.r,c.g);
        diffuseColor.rgb*=clamp(1.014+mix(.704*fRock,1.29*fBark,timber)+.434*fRock*green,.517,1.604);
        #endif
        diffuseColor.rgb*=1.-.211*weatherHW;
      `).replace('#include <opaque_fragment>',`
        float marker=step(.918,vColor.r)*step(.65,vColor.g)*(1.-step(.594,vColor.b));
        outgoingLight+=vec3(2.55,1.885,.82)*marker*darkHW;
        outgoingLight+=darkHW*diffuseColor.rgb*vec3(.105,.076,.039);
        #include <opaque_fragment>
      `)
  }
  canopyShade(m,'hwPark')
  return kit[+stairs]=m
}
// One atlas for trail maps, rules plaques, direction blades and stamps.
class Lettering {
  labels=[];points=[];idx=[]
  sign(fn,a,b,c,d){
    const n=this.points.length/3
    this.labels.push(fn)
    this.points.push(...a,...b,...c,...d);this.idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  put(root){
    if(!this.labels.length||typeof document==='undefined')return
    const sheet=document.createElement('canvas')
    const n=2**ceil(Math.log2(max(2,this.labels.length*.5)))
    sheet.width=1536;sheet.height=n*192
    const ctx=sheet.getContext('2d'),uv=[]
    for(let i=0;i<this.labels.length;i++){
      const j=i>>1
      ctx.save();ctx.translate((i%2)*768,j*192)
      ctx.beginPath();ctx.rect(0,0,768,192);ctx.clip()
      ctx.textBaseline='middle';ctx.textAlign='center';this.labels[i](ctx)
      ctx.restore()
      const x=(i%2)*.5+.00035,w=.4993,t=1-j/n-.00029,b=t-1/n+.00058
      uv.push(x,b,x+w,b,x+w,t,x,t)
    }
    const map=new T.CanvasTexture(sheet);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
    const m=new T.MeshLambertMaterial({map,alphaTest:.197,alphaToCoverage:true,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1.9})
    m.userData.disposable=true
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(this.idx);g.computeVertexNormals()
    mesh(root,'Henderson Waves · route map and height stamps',g,m,false)
  }
}
function blade(message,small,left=false){
  return c=>{
    c.fillStyle='#374234';c.fillRect(0,0,768,192)
    c.fillStyle='#edead0';c.font='bold 56px Arial, sans-serif'
    c.fillText(message,left?422:344,73,602)
    c.font='35px Arial, sans-serif';c.fillStyle='#e9b866'
    c.fillText(small,left?422:344,139,524)
    c.font='104px Arial';c.fillStyle='#f0dfb5'
    c.fillText(left?'‹':'›',left?54:716,87)
  }
}
function mapImage(c){
  c.fillStyle='#e4e0c9';c.fillRect(0,0,768,192)
  c.fillStyle='#26362c';c.fillRect(0,0,768,46)
  c.fillStyle='#f2f0d9';c.font='bold 33px Arial';c.fillText('T H E   S O U T H E R N   R I D G E S',384,24)
  c.lineWidth=9;c.lineCap='round';c.strokeStyle='#ac6234'
  const pts=[[54,108],[203,71],[398,105],[539,76],[714,102]]
  c.beginPath()
  for(const [x,y] of pts)c.lineTo(x,y)
  c.stroke()
  let i=0
  for(const [x,y] of pts){
    c.fillStyle=i===2?'#ae4227':'#446245'
    c.beginPath();c.arc(x,y,14,0,tau);c.fill()
    c.font='bold 22px Arial';c.fillText(['Canopy','Forest Walk','Henderson Waves','Faber Point','Marang Trail'][i++],x,153,143)
  }
}
function signpost(k,ink,x,y,z,yaw,main){
  const dx=cos(yaw),dz=sin(yaw)
  const at=(u,h,v)=>[x+dx*u+dz*v,y+h,z+dz*u-dx*v]
  k.box(dark,...at(0,1.146,0),.121,2.388,.121,yaw)
  k.box(0x746956,...at(0,2.356,0),.157,.046,.14,yaw)
  k.box(0x615548,...at(0,.136,0),.223,.27,.216,yaw)
  const front=[['Mount Faber Park','Marang Trail'],['Telok Blangah Hill Park','Forest Walk']]
  for(let i=0;i<2;i++){
    const h=2.107-i*.367,w=1.336+.161*i,u=(i?-.11:.053)
    k.box(0x46483b,...at(u,h,0),w,.341,.144,yaw)
    for(const d of [-1,1]){
      const r=w*.497*d
      ink.sign(blade(...front[i],(d>0)===(!!i!==main)),
        at(u+r,h-.167,.076*d),at(u-r,h-.167,.076*d),
        at(u-r,h+.167,.076*d),at(u+r,h+.167,.076*d))
    }
  }
  const a=(u,h,v)=>at(u,h+.322*v,.07+v)
  k.box(0x332d29,...at(0,1.14,.189),1.25,.395,.217,yaw)
  ink.sign(mapImage,a(.612,.949,.238),a(-.612,.949,.238),a(-.612,1.261,.238),a(.612,1.261,.238))
}
function lamp(k,x,y,z,tall){
  const h=tall?5.521:3.938
  k.rod(0x3b3d35,[x,y-.26,z],[x,y+h,z],.09,.055,10)
  k.rod(0x313733,[x,y-.09,z],[x,y+.522,z],.138,.114,10)
  k.rod(0x67695e,[x,y+h,z],[x,y+h+.085,z],.088,.266,12)
  k.rod(0xffe7b1,[x,y+h+.085,z],[x,y+h+.29,z],.231,.276,12)
  for(let i=0;i<4;i++){
    const a=i*PI*.5
    k.rod(dark,[x+.228*cos(a),y+h+.076,z+.228*sin(a)],[x+.28*cos(a),y+h+.301,z+.28*sin(a)],.018,.016)
  }
  k.rod(0x303731,[x,y+h+.286,z],[x,y+h+.454,z],.374,.076,12)
}
function pave(k,a,sg){
  for(let i=1;i<a.marks.length;i++){
    const u=a.marks[i-1],v=a.marks[i],h=a.heights[i-1],t=a.heights[i]
    const j=a.rise?h:t
    const b=(x,d,y)=>p(a.point(x,d,y))
    const l=b(u,-1,h),r=b(u,1,h),L=b(v,-1,j),R=b(v,1,j)
    k.face(a.stone?0x928e88:0xa59d90,l,L,R,r)
    for(const d of [-1,1]){
      const z=d<0?l:r,Z=d<0?L:R
      // The exposed skirt follows the cut bank. Keep a small exposed
      // kerb even where the slope reaches the edge of a tread.
      const foot=(q,y)=>Math.min(y-.13,sg.land(q[0],q[2])-.065)
      k.face(0x65605b,z,Z,b(v,d,foot(Z,j)),b(u,d,foot(z,h)))
      k.face(a.stone?0x777269:0x66564a,z,b(u,1.068*d,h-.012),b(v,1.068*d,j-.012),Z)
      if(a.id==='Hill link')k.face(0x4a493f,b(u,d,h-1.097),b(v,d,j-1.097),b(v,d,j-3.68),b(u,d,h-3.68))
    }
    if(t!==j){
      k.face(0x65615e,L,R,b(v,1,t),b(v,-1,t))
      // The grit strip belongs on the upper tread in both directions.
      const y=max(j,t)+.004,after=t>j?1:-1
      const near=v+after*.012,far=v+after*.054
      k.face(0xb7ac98,b(near,-.952,y),b(far,-.952,y),b(far,.952,y),b(near,.952,y))
    }
  }
}

export function approachTile(root,sg,level){
  const k=new CityKit(),paving=new CityKit(),ink=new Lettering()
  const q=sg.henderson
  for(const a of q.approach){
    if(a.polygon){
      const y=a.level+.006,o=a.polygon
      const indices=T.ShapeUtils.triangulateShape(o.map(f=>new T.Vector2(f.x,f.z)),[])
      const R=i=>[o[i].x,y,o[i].z]
      for(const [i,j,h] of indices)paving.face(0x97918a,R(i),R(j),R(h))
      for(let i=0;i<o.length;i++){
        const j=(i+1)%o.length,A=R(i),B=R(j)
        k.face(0x6d655d,A,B,[B[0],y-1.9,B[2]],[A[0],y-1.9,A[2]])
      }
    }else{
      pave(paving,a,sg)
      if(level)for(const {a:A,b:B} of a.rail||[]){
        k.rod(0x544d41,p(A,-.31),p(A,.979),.043,.043,7)
        k.rod(0x696157,p(A,.962),p(B,.962),.036,.036,8)
        k.rod(0x484438,p(A,.54),p(B,.54),.021,.021,6)
      }
    }
  }
  if(level){
    // Retaining cheeks at the plaza landing. Beyond the newel the rail
    // follows the bank for the last steps, then gives way to the lawn.
    const p0=point(273.93,-3.89)
    const x=-7303.92,z=-71.39,h=61.462
    for(let i=0;i<6;i++){
      const q=(j,d)=>[p0.x+(x-p0.x)*j/6,h+d,p0.z+(z-p0.z)*j/6]
      k.rod(0x645d54,q(i,-.043),q(i,1.024),.045,.045,8)
      k.rod(0x514c46,q(i,1.001),q(i+1,1.001),.038,.038,8)
      k.rod(0x635d56,q(i,.573),q(i+1,.573),.021,.021,6)
    }
    k.rod(0x645d54,[x,h,z],[x,h+1.024,z],.045,.045,8)
  }
  hillside(k,ink,level)
  panel(k,ink,level)
  if(q.shelterY)porch(k,sg,q.shelterY,level)
  k.put(root,'Henderson Waves · park details',level===2,patina(sg,false))
  paving.put(root,'Southern Ridges · stair flights',false,patina(sg,true))
  ink.put(root)
}

function leaves(k,x,y,z,r,seed,light){
  const a=seed*tau,h=.87*r
  const u=r*cos(a),v=r*sin(a)
  const m=hash(x*7.29,z*7.19,237)
  const c=light?m<.37?0x859754:0x758c43:m<.37?0x4f6734:0x394d27
  const t=[x-u*.53,y,z-v*.53],b=[x+u*.21,y+h*.55,z+v*.21]
  k.face(c,t,[x-v*.445,y+h*(m-.119),z+u*.445],b,[x+u,y+h,z+v],.76+.425*m)
  k.face(c,t,b,[x+u,y+h,z+v],[x+v*.474,y+h*.477,z-u*.474],.62+.411*m)
}
function hillside(k,ink,level){
  const rng=random(43989),detail=level===2
  const edge=(s,d,y)=>p(point(s,edgeAt(s)+d,y))
  const stations=detail?133:52
  for(let j=0;j<stations;j++){
    const i=1.15+j*30.849/stations,t=i+30.849/stations
    const a=.619+.032*sin(i*1.666),b=.604+.045*cos(t*1.11)
    k.face(0x516333,edge(i,.177,.043),edge(i,.111,a),edge(t,.111,b),edge(t,.177,.043))
    k.face(0x647b3f,edge(i,.111,a),edge(i,.8,a+.132),edge(t,.8,b+.132),edge(t,.111,b))
    k.face(0x4e5f36,edge(i,.8,a+.132),edge(i,1.2,-.17),edge(t,1.2,-.17),edge(t,.8,b+.132))
    k.face(0x8c785b,edge(i,.849,-.017),edge(i,3.224,.289),edge(t,3.224,.283),edge(t,.849,-.017))
    k.face(0x596135,edge(i,3.224,.289),edge(i,3.238,-1.98),edge(t,3.238,-1.98),edge(t,3.224,.283))
    k.face(0x6e675d,edge(i,.047,.064),edge(t,.047,.064),edge(t,.047,-1.27),edge(i,.047,-1.27))
    if(detail)for(let z=0;z<38;z++){
      const v=rng(),u=rng(),f=v<.461
      const q=edge(i+(t-i)*u,f?.079+rng()*.089:.122+.76*rng(),
        f?.094+rng()*.504:.59+rng()*.107+(.5-u)*.034)
      leaves(k,...q,.052+rng()*.085,rng(),rng()<(f?.347:.7))
    }
  }
  if(detail){
    lamp(k,...edge(13.7,-.074,.012),true)
    const q=point(2.64,2.874)
    signpost(k,ink,q.x,q.y,q.z,q.yaw+PI,true)
  }
}
function porch(k,sg,y,level){
  const x=-7312.1,z=-100.6,cream=0xd4c7a9,rust=0x944830
  const box=(color,u,h,v,w,l,d,a=0)=>k.box(color,x+u,y+h,z+v,w,l,d,a)
  for(const u of [-1.812,1.812])for(const v of [-1.911,1.911]){
    box(cream,u,1.247,v,.299,2.494,.299)
    box(0xb69d76,u,.231,v,.48,.481,.48)
    box(0xe3d4bb,u,2.382,v,.496,.179,.496)
    box(flashing,u,2.574,v,.627,.117,.627)
    if(level)for(const side of [-1,1]){
      k.rod(bark,[x+u,y+1.91,z+v],[x+u-side*.461,y+2.48,z+v],.061,.073)
    }
  }
  for(let i=0;i<4;i++){
    const a=i*PI*.5,c=cos(a),s=sin(a)
    const F=(r,d,h)=>[x+r*c+d*s,y+h,z+r*s-d*c]
    box(bark,2.138*c,2.597,2.138*s,.272,.199,4.278,a)
    k.face(0x6e4133,F(2.64,-2.64,2.632),F(2.64,2.64,2.632),F(.123,.123,4.103),F(.123,-.123,4.103))
    box(0x773f30,2.64*c,2.606,2.64*s,.082,.165,5.347,a)
    if(level===2){
      for(let r=0;r<14;r++){
        const R=2.64-r*.1798,h=2.68+.105*r
        k.face(r%2?0xa55c3d:rust,F(R,-R,h),F(R,R,h),F(R-.18,R-.18,h+.101),F(R-.18,.18-R,h+.101))
      }
      for(let j=-18;j<=18;j++){
        const t=j/19
        k.rod(0x97472f,F(2.654,2.654*t,2.684),F(.121,.121*t,4.159),.056,.018,6)
      }
    }
    k.rod(0xa96347,F(2.69,2.69,2.649),F(.098,.098,4.237),.117,.097,8)
    if(i!==0)for(let u=0;u<5;u++){
      const d=1.522+.086*u
      box(0x87644b,d*c,.471,d*s,.073,.075,3.177,a)
      box(0x845e44,1.94*c,.642+.086*u,1.94*s,.071,.075,3.177,a)
    }
  }
  box(flashing,0,2.516,0,4.278,.149,4.278)
  box(0xffe2b4,0,2.413,0,.893,.069,.493)
  box(0x89422c,0,4.241,0,.286,.182,.286)
  box(0x8c8178,0,-1.531,0,6.053,3.051,6.389)
}
function panel(k,ink,level){
  const y=61.462,x=-7300.43,z=-74.231,a=.634
  const O=(d,l,h)=>[x+d*cos(a)-l*sin(a),y+h,z+d*sin(a)+l*cos(a)]
  k.box(0x70594a,...O(0,0,.04),6.93,.083,2.182,a)
  for(const j of [-1,1]){
    k.box(dark,...O(0,j*1.103,.231),6.47,.429,.221,a)
    for(let i=0;i<6;i++)k.box(i%3===0?0x946d56:0x865f4c,...O(0,j*(1.03+i*.086),.447),6.56,.059,.076,a)
    k.box(0x8b705a,...O(j*3.419,0,.09),.118,.237,2.195,a)
    k.box(0x725a47,...O(j*3.419,0,.209),.174,.046,2.22,a)
  }
  if(level!==2)return
  const [bx,by,bz]=O(-3.768,.201,0)
  k.rod(dark,[bx,by,bz],[bx,by+.778,bz],.287,.287,12)
  k.rod(0x161d1f,[bx,by+.781,bz],[bx,by+.787,bz],.246,.246,12)
  for(let i=0;i<22;i++){
    const d=i*PI/11
    k.box(bark,bx+cos(d)*.288,by+.422,bz+sin(d)*.288,.029,.709,.074,d)
  }
  signpost(k,ink,-7303.52,61.443,-82.331,-1.02,false)
  lamp(k,-7294.64,61.296,-76.873,false)
  // A narrow brass legend is stamped into the real boards at intervals.
  // Give the player the elevation of the deck being traversed here.
  for(const [s,d] of [[8,1],[39,1],[78,1],[117,1],[145,1],[166,-1],[197,-1],[238,-1],[267,-1]]){
    const text=Math.round(point(s).y*10)/10+/* on sign */' m above sea level'
    const Q=(u,v)=>p(point(s+u*d,-2.429+v*d,.009))
    ink.sign(c=>{
      c.fillStyle='#403730';c.font='bold 73px Arial';c.fillText(text,384,95,723)
    },Q(-.116,.61),Q(-.116,-.61),Q(.116,-.61),Q(.116,.61))
  }
  for(const [s,d] of [[16,1],[262,-1]]){
    const Q=(u,v)=>p(point(s+u*d,-1.137+v*d,.013))
    ink.sign(c=>{
      c.fillStyle='#43352a';c.font='bold 67px Arial';c.fillText(/* on sign */'HENDERSON WAVES',384,73,715)
      c.font='40px Arial';c.fillText('T H E    S O U T H E R N    R I D G E S',384,139,687)
    },Q(-.174,.858),Q(-.174,-.858),Q(.174,-.858),Q(.174,.858))
  }
}

