import * as T from 'three'
import { joint, piece, sides, pi, half, glow } from '../../../src/models/actors/actors-model.js'
import { loft } from '../../../src/models/actors/rig-surfaces.js'

const ink=0x0c1826, dark=0x263546, steel=0x74818a, silver=0xb9c7c8
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.402,metalness:.32,side:T.DoubleSide})
const titanium=new T.MeshStandardMaterial({vertexColors:true,roughness:.315,metalness:.74,side:T.DoubleSide})
function foil({quad},color,side,a,b,c,d,w) {
  const edge=[a,b,c,d],top=[],bottom=[]
  for(const [x,y,z] of edge){top.push([x*side,y+w,z]);bottom.push([x*side,y-w,z])}
  quad(color,...top);quad(color,...bottom)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(color,top[i],bottom[i],bottom[j],top[j])
  }
}
function duct({add},color,x,vertices,n=24,round=.77){
  add(loft(vertices.map(([z,w,h,y,q])=>[-z,w,h,y,q??1,0,x]),n,round).rotateX(-half),color)
}
export function base(parent,foe,coarse=false){
  const ivory=foe?0x3a4251:0xcfd3cb, navy=foe?0xc33329:0x173549, gold=foe?0xff6825:0xe5a530
  const line=foe?0xe2955d:0x159b9b
  piece(parent,'manta-fittings'+foe+coarse,enamel,parts=>{
    const {bar,ball,tube,box,quad}=parts
    for(const s of sides){
      const x=.825*s,n=coarse?9:28
      duct(parts,ivory,x,coarse?[[-1.715,.302,.382,1.555],[-.483,.38,.479,1.544],[2.88,.013,.016,1.542]]:
      [[-1.714,.319,.398,1.582],[-1.55,.34,.43,1.58],[-1.13,.373,.466,1.577],[-.42,.392,.488,1.55],
      [.183,.357,.455,1.531],[.928,.289,.366,1.497],[1.799,.18,.257,1.499],[2.61,.07,.083,1.511,.86],[2.84,.006,.011,1.531,.63]],n)
      // Recess the mouth and sculpt the rim in profile, avoiding flat decals
      // where the intake catches the sun during a roll.
      duct(parts,navy,x,[[-1.54,.348,.435,1.58],[-1.721,.328,.404,1.584],[-1.76,.303,.388,1.58],[-1.757,.298,.379,1.58]],n)
      duct(parts,ink,x,[[-1.757,.298,.379,1.58],[-1.53,.272,.339,1.566,.56],[-1.29,.004,.003,1.56,.4]],n)
      if(coarse){
        foil(parts,navy,s,[.49,1.955,-1.81],[2.146,1.92,-.797],[2.08,1.926,-.483],[.64,1.995,-.598],.04)
        continue
      }
      duct(parts,gold,x,[[-1.751,.32,.398,1.581],[-1.78,.306,.382,1.58],[-1.776,.285,.373,1.58],[-1.73,.284,.363,1.58]],n)
      bar(dark,[s*.618,1.345,-1.765],[s*.618,1.826,-1.766],.021)
      for (let i=0;i<8;i++){
        const y=1.338+i*.066
        bar(0x26303a,[x-.191,y,-1.559],[x+.191,y,-1.559],.009,4)
      }
      foil(parts,navy,s,[1.171,1.675,-1.471],[1.224,1.666,-.811],[1.216,1.663,.105],[1.103,1.667,.698],.018)
      // A dorsal strip of overlapping access covers, crash rails, vents
      // and antennae. Small details stay in this single merged draw.
      for (let i=0;i<5;i++) {
        box(dark,s*(.835+.035*i),1.984-i*.002,-1.37+.067*i,.124,.015,.04,0,0,0,-s*.2)
        box(steel,s*.327,2.282-i*.005,.375+i*.088,.217,.016,.039,0,.045,0,-s*.351)
      }
      box(dark,s*.101,2.38,1.126,.065,.04,.682)
      bar(silver,[s*.11,2.411,1.28],[s*.11,2.366,1.686],.012)
      bar(ink,[s*.216,1.268,-3.88],[s*.345,1.224,-4.013],.019)
      // Rails cap the wingtips. Thin lights are merged separately.
      bar(ink,[s*4.045,1.577,2.145],[s*4.045,1.571,3.686],.071,10,.056)
      bar(navy,[s*4.045,1.58,2.13],[s*4.045,1.576,3.39],.078,12,.068)
      bar(gold,[s*4.045,1.58,2.093],[s*4.045,1.58,2.41],.074,12,.039)
      bar(steel,[s*4.045,1.577,3.66],[s*4.045,1.576,3.812],.02,8,.054)
      for (let k=0;k<2;k++){
        const x=s*(k?3.03:1.93),z=k?2.35:1.1
        // Painted fairings above the individual removable stores.
        box(dark,x,1.404,z,.123,.057,.826)
        quad(steel,[x,1.404,z-.421],[x,1.55,z-.373],[x,1.55,z+.677],[x,1.404,z+.416])
        for(let u of [-1,1]){
          box(ivory,x+u*.041,1.469,z+.034,.023,.129,.722)
          box(navy,x+u*.046,1.463,z+.124,.026,.102,.104)
        }
        box(silver,x,1.371,z,.137,.025,.474)
      }
      // Hinge fairing under cambered wing.
      for(let k of [1.214,2.48,3.559]){
        bar(steel,[k*s,1.487,2.681],[k*s,1.493,3.264],.044,8,.012)
        bar(steel,[k*s,1.493,3.264],[k*s,1.516,3.5],.009,8,.044)
      }
      foil(parts,dark,s,[.243,1.133,2.81],[.417,.731,3.588],[.443,.719,3.968],[.287,1.158,3.973],.022)
      bar(gold,[s*.417,.739,3.577],[s*.44,.714,3.976],.023)
      for(let i=0;i<8;i++){
        box(ink,s*.548,1.352,3.831+i*.061,.191,.025,.032,0,0,0,s*.812)
      }
    }
    if(coarse){
      tube(dark,0,1.694,5.161,.43,.73,half,0,.533,14)
      return
    }
    // The non-player silhouette retains the inexpensive one-piece interior.
    if(foe){
      ball(ink,0,1.936,-2.74,.499,.13,1.091,16)
      box(ink,0,2.165,-2.229,.478,.643,.153,.051,-.113)
      box(dark,0,2.537,-2.178,.335,.275,.24,.049,-.089)
      ball(dark,0,2.21,-2.562,.221,.279,.154,10)
      ball(0x9a2d21,0,2.561,-2.539,.147,.159,.162,14)
      ball(ink,0,2.56,-2.618,.141,.087,.119,14)
      ball(dark,0,2.46,-2.68,.079,.084,.069,8)
      bar(ink,[0,2.41,-2.699],[.108,2.299,-2.659],.027)
      for(const s of sides)bar(dark,[s*.173,2.331,-2.511],[s*.218,2.111,-2.666],.056)
      box(ink,0,2.096,-3.093,.622,.266,.254,.047,-.21)
      quad(0x2f7880,[-.106,2.175,-3.183],[.106,2.175,-3.183],[.103,2.327,-3.223],[-.103,2.327,-3.223])
    }else{
      box(ink,0,2.014,-1.982,.632,.134,.357,.046,.083)
      for(const s of sides){
         bar(ink,[s*.421,1.896,-3.167],[s*.441,1.954,-1.973],.056)
         box(ink,s*.377,1.894,-2.585,.12,.137,1.175,.032,-.044)
      }
    }
    bar(dark,[0,1.492,-5.88],[0,1.505,-5.511],.043,8,.009)
    bar(silver,[0,1.49,-5.93],[0,1.496,-5.746],.019,8,.005)
    bar(dark,[0,3.95,3.834],[0,3.95,5.091],.072,10,.046)
    bar(gold,[0,3.95,3.909],[0,3.95,4.201],.068)
    bar(dark,[0,2.308,3.489],[0,2.19,5.566],.117,10,.128)
    bar(steel,[0,2.194,5.49],[0,2.172,5.698],.055,10,.109)
    quad(navy,[-.008,2.368,.219],[-.008,2.657,.521],[-.008,2.662,.653],[-.008,2.376,.58])
    bar(steel,[0,2.358,.219],[0,2.65,.526],.016,6)
    box(steel,0,1.012,-.016,.235,.049,1.365)
    bar(ink,[0,1.03,.735],[0,.92,2.134],.065)
    tube(silver,0,.923,2.114,.037,.274,0,half)
  })
  if(coarse)return
  piece(parent,'manta-light'+foe,glow,({ball,box})=>{
    for (const s of sides){
      if(foe)box(0xff6b27,s*.109,2.108,-2.951,.124,.086,.024)
      ball(s>0?0x3dffc5:0xff3824,s*4.09,1.58,2.495,.035,.041,.133,8)
      if(foe)box(0xf7e4a7,s*.226,2.092,-2.983,.029,.028,.032)
    }
    ball(0xfaf1dc,0,3.945,5.079,.053,.05,.065,8)
  })
}

export function canard(parent,side,foe){
  const mount=joint(parent,0,1.982,-1.126)
  piece(mount,'manta-canard'+foe+side,enamel,parts=>{
    const {bar,quad}=parts
    const p=(x,y,z)=>[side*x,y,z]
    const main=foe?0x343d4c:0xd1d4cd,navy=foe?0xbe312b:0x17364b
    foil(parts,main,side,[.484,.009,-.838],[2.101,-.038,.194],[2.088,-.038,.562],[.524,.006,.471],.047)
    const a=p(.486,.063,-.84),b=p(2.108,.012,.194),c=p(2.088,.012,.563),d=p(1.756,.024,.551)
    quad(navy,a,b,c,d)
    bar(foe?0xff5b23:0xd69c3f,a,b,.022)
    bar(navy,p(.565,.004,-.842),p(2.116,-.032,.185),.051)
    bar(dark,p(2.119,-.029,.187),p(2.101,-.042,.557),.049)
    bar(foe?0xf66724:0x2ebbb0,p(1.611,.029,.126),p(1.611,.029,.537),.018,6)
    bar(steel,p(.837,.051,.296),p(1.688,.026,.358),.009,4)
    bar(ink,p(.446,-.017,0),p(.719,-.031,0),.086,10)
  })
  return mount
}

export function nozzle(parent) {
  piece(parent,'manta-burner',titanium,({quad,ring,tube})=>{
    const point=(r,a,z)=>[Math.cos(a)*r,1.697+Math.sin(a)*r,z]
    tube(ink,0,1.697,5.055,.46,.621,half,0,.539,36)
    ring(ink,0,1.697,4.772,.526,.033,0,0,36)
    ring(steel,0,1.697,4.819,.534,.018,0,0,36)
    ring(0x6b5242,0,1.697,4.866,.521,.027,0,0,36)
    ring(0x877665,0,1.697,5.006,.526,.013,0,0,36)
    ring(ink,0,1.697,5.456,.418,.026,0,0,36)
    ring(0x816250,0,1.697,5.478,.435,.009,0,0,36)
    tube(ink,0,1.697,5.421,.429,.017,half,0,.431,36)
    for(let i=0;i<24;i++){
      const a=i*pi/12,b=a+pi/12
      const q=(color,r,z,r2,z2,gap=0)=>quad(color,point(r,a+gap,z),point(r,b-gap,z),point(r2,b-gap,z2),point(r2,a+gap,z2))
      q(i%2?0x715d4d:0x65717c,.543,4.829,.543,4.996,.008)
      q(i%2?0x574e50:0x393842,.54,5.019,.448,5.403,.006)
      q(i%2?0x81858a:0x706d72,.55,5.043,.46,5.39,.038)
      q(i%2?0x60514a:0x423b3b,.46,5.39,.435,5.481,.02)
      q(0x252026,.428,5.484,.39,5.389,.005)
    }
    ring(0x5a392c,0,1.697,5.43,.328,.013,0,0,32)
    ring(0x593c31,0,1.697,5.442,.213,.008,0,0,24)
  })
}

export function store(anchor) {
  const prop=joint(anchor)
  piece(prop,'manta-rack',enamel,({tube,quad,ball})=>{
    tube(0xd0d5ce,0,0,.091,.1,1.589,half,0,.094)
    tube(0x4d5f6a,0,0,-.786,.094,.183,half,0,.052)
    ball(0x173244,0,0,-.879,.053,.053,.089,10)
    tube(0xd39c3c,0,0,-.561,.098,.09,half)
    tube(0x343e43,0,0,.458,.103,.047,half)
    tube(0x5f676a,0,0,.901,.079,.07,half,0,.102)
    tube(ink,0,0,.944,.066,.024,half)
    for(let i=0;i<4;i++){
      const a=(i+.5)*half,p=(r,z)=>[r*Math.sin(a),r*Math.cos(a),z]
      quad(steel,p(.085,.44),p(.26,.796),p(.25,.941),p(.079,.903))
      quad(silver,p(.081,-.411),p(.171,-.194),p(.168,-.087),p(.081,-.12))
    }
  })
  return prop
}

// Pairs of recessed thrust ports under the intakes and the aft chines.
// The louvres open outboard to leave the deck clear on vertical departure.
const ports=[[-.85,1.041,-.439],[.85,1.041,-.439],[-.428,1.061,2.256],[.428,1.061,2.256]]
export function liftVents(parent,exhaust) {
  piece(parent,'manta-ports',titanium,({tube,add})=>{
    for(const [x,y,z] of ports){
      tube(steel,x,y+.097,z,.264,.188,0,0,.232,16)
      tube(ink,x,y+.008,z,.22,.015,0,0,.218,16)
      add(new T.TorusGeometry(.212,.021,4,16).rotateX(Math.PI/2),dark,x,y,z)
      add(new T.TorusGeometry(.162,.013,4,16).rotateX(Math.PI/2),0x604e46,x,y,z)
    }
  })
  const shutters=[]
  for(const [x,y,z] of ports){
    const s=Math.sign(x),door=joint(parent,x+s*.211,y-.018,z)
    piece(door,'manta-cover'+s,enamel,({tube,box})=>{
      tube(steel,-s*.211,0,0,.21,.021,0,0,.208,16)
      for(let i=-2;i<=2;i++)box(ink,-s*.213,-.012,i*.064,.357-.048*Math.abs(i),.008,.023)
      box(dark,-s*.017,.014,0,.05,.029,.187)
    })
    const nozzle=joint(parent,x,y,z)
    nozzle.rotation.x=half
    nozzle.rotation.z=s*.11
    nozzle.scale.set(.476,.476,.91)
    shutters.push({door,nozzle,s,jet:exhaust(nozzle,0,true)})
  }
  return (t,k,speed)=>{
    for(const {door,nozzle,s,jet} of shutters){
      const open=Math.min(1,k*2)
      door.rotation.z=s*open*1.56
      nozzle.visible=k>.22
      if(nozzle.visible){
        nozzle.rotation.x=half-.25*Math.min(1,speed/36)
        jet(t,(k-.22)/.78,.343*k)
      }
    }
  }
}
