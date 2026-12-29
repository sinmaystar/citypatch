import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {sides,band} from './timber.js'
import {plaque,layers as L} from './prints.js'
import {carvingRings} from './stone.js'

const {PI,sin,cos}=Math
const pale=paint(0xb7aa91,.474,L.mottle,.11)
const robe=paint(0x96897b,.43,L.mottle,.09)
const face=paint(0xc4b7a3,.67,L.mottle,.08)
const gilded=paint(0xe9b755,1.243,L.mottle,.62)
const bronze=paint(0x646343,.61,L.mottle,.51)

function base(g,s,h){
  const {w,d}=s
  g.box(0,.012,0,2*w,h-.012,2*d,M.slab)
  g.box(0,h-.106,0,2*w+.046,.073,2*d+.049,M.stone)
  if(g.level>=2)g.box(0,.027,0,2*w+.079,.044,2*d+.078,M.stone)
}

function mount(g,s){
  const y=s.h-1.651
  base(g,s,y)
  const p=s.h>2?robe:pale
  carvingRings(g,p,[
    [y+.52,.087,0,.568,.107],[y+.612,.067,0,.786,.231],
    [y+.846,.068,0,.872,.331],[y+1.113,.058,0,.818,.281],
    [y+1.206,.038,0,.733,.133],[y+1.247,.027,0,.66,0]
  ],14)
  for(const a of sides){
    const front=a<0
    for(const b of sides){
      const x0=a*.637+.036,z=b*.153
      const stagger=(front?-.105:.072)*b
      carvingRings(g,p,[
        [y,x0+stagger,z,.174,.129],[y+.08,x0+stagger,z,.152,.117],
        [y+.169,x0+stagger+.054,z,.087,.099],[y+.401,x0+stagger*.4,z,.096,.107],
        [y+.48,x0+stagger*.378,z,.118,.129],[y+.793,x0,z,.197,.151],
        [y+.968,x0*.97,z*.91,.197,.157],[y+1.119,x0*.92,z*.84,.026,.087]
      ],7)
    }
  }
  carvingRings(g,p,[
    [y+.774,-.55,0,.282,.224],[y+1.15,-.623,0,.316,.245],
    [y+1.36,-.741,0,.28,.193],[y+1.544,-.797,0,.167,.147],
    [y+1.561,-.806,0,.02,.024]
  ])
  carvingRings(g,p,[
    [y+.887,-1.127,.032,.029,.063],[y+.935,-1.103,.03,.131,.117],
    [y+1.021,-1.094,.017,.153,.128],[y+1.163,-1.007,.001,.172,.121],
    [y+1.334,-.932,0,.21,.187],[y+1.491,-.891,0,.166,.155],
    [y+1.548,-.882,0,.078,.087]
  ],10)
  carvingRings(g,p,[
    [y+.281,.999,-.021,.022,.057],[y+.536,.919,-.005,.069,.126],
    [y+.84,.891,0,.081,.131],[y+1.115,.732,0,.093,.099]
  ],7)
  for(const a of sides){
    g.rod([-.854,y+1.448,a*.107],[-.796,y+1.66,a*.167],.074,p,6,.019,false)
    if(g.level<2)continue
    g.rod([-1.016,y+1.362,a*.141],[-1.036,y+1.34,a*.179],.029,M.limestone,6)
    g.rod([-1.185,y+1.038,a*.075],[-1.207,y+1.021,a*.091],.021,M.slab,5)
    g.rod([-1.033,y+1.279,a*.192],[-.769,y+1.503,a*.13],.022,M.stone,5,.04,false)
    for(let j=0;j<6;j++){
      const x=-.444-j*.046,h=y+1.27+j*.052
      g.rod([x+.076,h-.159,a*.15],[x-.013,h,a*.059],.042,M.limestone,5,.077,false)
    }
  }
  if(s.h>2)plaque(g,'horse',0,.045,s.d+.009,.804,.218,.76)
}

function bell(g,s){
  const n=g.level>1?36:12
  const p=paint(0x8b917b,.611,L.mottle,.223)
  base(g,s,.412)
  plaque(g,'bell',0,.058,s.d+.011,.801,.196,.92)
  // The six shallow scallops follow the lower edge of the casting. Keep
  // the front panel contiguous across the centre to carry the inscription.
  const at=(t,r,y)=>[r*sin(t),y,r*cos(t)]
  const lip=(a,r)=>at(a,r,.484+.108*(1-cos(6*a))*.5)
  const start=-PI/6
  const verse=paint(0xe2e6be,.684,L.verse+12,.324)
  const branch=paint(0xb6b994,.64,L.lotus,.23)
  for(let j=0;j<n;j++){
    const a=start+2*PI*j/n,b=start+2*PI*(j+1)/n
    g.quad(p,lip(a,.823),lip(b,.823),at(b,.788,.871),at(a,.788,.871))
    g.quad(bronze,lip(a,.827),lip(a,.721),lip(b,.721),lip(b,.827))
    const inscription=j<n/6
    const u=j%(n/6)*6/n
    g.quad(inscription?verse:p,at(a,.788,.871),at(b,.788,.871),at(b,.748,1.644),at(a,.748,1.644),[u,0,u+6/n,1])
    const boss=(Math.floor(j/(n/6))%2)===1
    g.quad(boss?p:branch,at(a,.748,1.644),at(b,.748,1.644),at(b,.684,2.258),at(a,.684,2.258),[u,0,u+6/n,1])
  }
  band(g,0,0,2.258,[.684,.19,.631,.166,.483,.097,.113],p,n)
  g.box(0,3.135,0,6.22,.431,.387,M.deep)
  for(const a of sides){
    g.rod([a*.136,3.243,0],[a*.204,2.71,0],.123,bronze,7,.092,false)
    g.rod([a*.184,2.71,0],[a*.422,2.657,0],.137,p,8,.067,false)
    g.rod([a*.269,2.689,.04],[a*.307,2.863,.12],.049,p,5,.017,false)
    g.rod([a*.30,2.728,.093],[a*.309,2.739,.124],.022,M.bronze,5)
  }
  if(g.level<2)return
  for(const [y,r] of [[.836,.797],[1.598,.753],[1.653,.753],[2.24,.693],[2.446,.64]]){
    band(g,0,0,y,[r,.012,r+.017,.028,r+.009,.017,r-.011],p,n)
  }
  for(let j=0;j<6;j++){
    const a=start+j*PI/3
    g.rod(at(a,.786,.872),at(a,.754,1.633),.021,p,6,.023,false)
    g.rod(at(a,.754,1.633),at(a,.681,2.251),.024,p,6,.026,false)
    g.rod(at(a,.684,2.251),at(a,.482,2.614),.021,p,6,.017,false)
    if(j%2){
      const t=a+PI/6
      for(const k of [-1,0,1])for(const i of [-1,0,1]){
        const d=t+i*.251,h=1.958+k*.185,r=.725-.02*k
        g.rod(at(d,r,h),at(d,r+.046,h),.036,bronze,7,.021)
      }
      for(const b of sides)g.rod(at(t+b*.052,.744,1.796),at(t+b*.289,.713,2.158),.013,p,4,.013,false)
    }
  }
}

// Local units are metres on the seated stone figure. Scale and shift the
// same anatomical landmarks for the smaller carved figure on the altar.
function sculptor(g,y,z,scale){
  const pos=([a,b,c])=>[a*scale,y+b*scale,z+c*scale]
  function body(p,rings,n){
    carvingRings(g,p,rings.map(([h,x,z,w,d])=>{
      const [u,v,t]=pos([x,h,z])
      return [v,u,t,w*scale,d*scale]
    }),n)
  }
  function arc(p,points,r,n=6){
    let a=pos(points[0])
    for(let i=1;i<points.length;i++){
      const b=pos(points[i])
      g.rod(a,b,r*scale,p,n,r*scale,false)
      a=b
    }
  }
  function rod(p,a,b,r,t=r,n=6,caps=false){
    g.rod(pos(a),pos(b),r*scale,p,n,t*scale,caps)
  }
  return {body,arc,rod}
}

function head({body,rod,arc},tao){
  const p=tao?gilded:face,hair=tao?M.ink:M.limestone
  body(p,[
    [1.72,0,0,.187,.217],[1.925,0,.047,.167,.189],[1.97,0,.114,.149,.186],
    [2.027,0,.081,.227,.231],[2.168,0,.062,.284,.264],[2.32,0,.034,.291,.289],
    [2.459,0,.016,.269,.271],[2.534,0,.01,.213,.204]
  ],14)
  body(hair,[
    [2.287,0,-.136,.311,.236],[2.426,0,.011,.313,.319],[2.551,0,-.002,.277,.266],
    [2.667,0,-.036,.151,.129],[2.693,0,-.039,.072,.043],[2.695,0,-.039,0,0]
  ],12)
  body(hair,[
    [2.585,0,-.061,.101,.113],[2.722,0,-.058,.134,.121],[2.813,0,-.055,.102,.084],[2.832,0,-.053,0,0]
  ],10)
  body(p,[[2.127,0,.318,.038,.024],[2.163,0,.333,.048,.049],[2.287,0,.283,.036,.047]],7)
  for(const a of sides){
    body(p,[
      [tao?2.103:1.962,a*.287,.025,.026,.026],[2.123,a*.29,.024,.049,.047],
      [2.262,a*.294,.026,.053,.063],[2.288,a*.275,.049,.01,.01]
    ],7)
    arc(p,[[a*.051,2.266,.315],[a*.116,2.292,.31],[a*.194,2.284,.253]],.021)
    arc(tao?M.ink:M.limestone,[[a*.052,2.228,.317],[a*.117,2.216,.296],[a*.184,2.244,.259]],.011)
    arc(tao?M.cedar:robe,[[0,2.077,.326],[a*.036,2.07,.324],[a*.079,2.082,.303]],.009)
    if(!tao)for(let j=0;j<5;j++){
      const t=(j+.5)*.302
      rod(hair,[a*.248*sin(t),2.456,.266*cos(t)],[a*.318*sin(t),2.495,.302*cos(t)],.036,.027,5,true)
    }
  }
  if(tao)rod(M.latch,[-.233,2.703,-.049],[.283,2.674,-.049],.017,.026,6,true)
  else rod(M.stone,[0,2.342,.303],[0,2.342,.331],.021,.017,6,true)
}

function deity(g,tao){
  const shape=tao?sculptor(g,.89,-.16,.683):sculptor(g,.958,0,1)
  const {body,arc,rod}=shape
  const p=tao?M.cedar:robe,hand=tao?gilded:face,border=tao?gilded:pale
  const halo=tao?M.bronze:pale
  rod(halo,[0,2.02,-.512],[0,2.02,-.356],.93,.928,24,true)
  if(g.level>1){
    const rays=paint(tao?0xffc960:0xcab899,.87,L.lotus,.245)
    rod(rays,[0,2.02,-.352],[0,2.02,-.323],.856,.857,24,true)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      const at=r=>[r*sin(a),2.02+r*cos(a),-.368]
      rod(border,at(.786),at(.959),.048,.016,6)
    }
  }
  body(p,[
    [.037,0,0,.876,.617],[.182,0,.053,.996,.676],[.42,0,.032,.982,.628],
    [.584,0,.025,.748,.497],[.672,0,-.04,.526,.367],[.91,0,-.048,.466,.335],
    [1.348,0,-.024,.542,.36],[1.621,0,-.004,.663,.345],
    [1.711,0,-.009,.574,.284],[1.81,0,-.018,.223,.174]
  ],12)
  head(shape,tao)
  for(const a of sides){
    body(p,[
      [.207,a*.693,.27,.279,.312],[.361,a*.717,.293,.327,.348],[.58,a*.698,.263,.281,.318],
      [.657,a*.623,.273,.202,.272],[.683,a*.572,.233,0,0]
    ])
    rod(p,[a*.448,1.533,0],[a*.626,.914,.157],.235,.212,9)
    const end=tao?[a*.242,1.434-a*.106,.503]:[a*.168,.761,.576]
    rod(p,[a*.628,.944,.151],end,.265,.132,9)
    rod(hand,end,[.024*a,end[1]+.066,.587],.107,.071,7,true)
    arc(border,[[a*.26,1.789,.137],[a*.234,1.603,.337],[0,1.297,.347],[-a*.369,.881,.193]],.04)
    if(g.level<2)continue
    for(let j=0;j<3;j++){
      const t=.48-j*.099
      arc(border,[[a*.175,t+.107,.642],[a*.473,t,.692],[a*.796,t+.038,.636],[a*.95,t+.095,.457]],.021,5)
      if(!tao)arc(pale,[[a*.136,t+1.021,.327],[a*.339,t+.983,.289],[a*.445,t+1.064,.233]],.015,5)
    }
  }
  if(tao){
    rod(gilded,[-.678,1.837,.616],[.866,1.241,.51],.046,.043,8,true)
    for(let i=0;i<6;i++)rod(M.ink,[.09*i,1.579-.0348*i,.575],[.09*i,1.579-.0348*i,.635],.014,.012,5,true)
    rod(M.vermilion,[.75,1.28,.529],[.793,.895,.568],.012,.056)
  }
}

function standing(g,variant){
  const p=variant%3===0?M.stone:variant%3===1?robe:pale
  const shape=sculptor(g,1.19,.018,.912)
  const {body,arc,rod}=shape
  body(p,[
    [-.212,0,-.014,.459,.304],[-.128,0,-.017,.512,.311],[.076,0,0,.467,.29],
    [.673,0,0,.421,.274],[.911,0,0,.376,.222],[1.361,0,.027,.421,.268],
    [1.61,0,.006,.507,.301],[1.732,0,0,.421,.267],[1.81,0,0,.216,.152]
  ],14)
  head(shape,false)
  for(const a of sides){
    const bent=(variant%2?1:-1)===a
    const elbow=[a*.507,1.019,.004]
    const hand=bent?[a*.434,1.313,.22]:[a*.463,.464,.126]
    const finger=bent?[a*.437,1.592,.253]:[a*.442,.291,.152]
    rod(p,[a*.392,1.556,-.035],elbow,.169,.138,9)
    rod(p,elbow,hand,.192,.123,9)
    rod(face,hand,finger,.072,.043,7,true)
    body(pale,[
      [-.333,a*.191,.092,.148,.298],[-.28,a*.191,.079,.143,.324],
      [-.21,a*.192,.064,.13,.258],[-.114,a*.183,.026,.107,.185]
    ])
    arc(pale,[[a*.23,1.761,.161],[a*.211,1.591,.278],[0,1.325,.294]],.039)
    if(bent)for(let k=-1;k<=1;k++){
      rod(face,[a*.434+.026*k,1.479,.231],[a*.444+.032*k,1.633-.047*Math.abs(k),.264],.016,.01,5)
    }
    for(let j=0;j<7;j++){
      const y=j*.172-.021
      const x=.314+.065*sin(j+variant)
      arc(j%2?robe:pale,[[0,y,.29],[a*.154,y+.037,.261],[a*x,y+.197,.158]],.024,5)
    }
  }
}

function backdrop(g,s){
  const {w,d,h,spacing}=s
  g.box(0,.01,0,2*w,h-.01,2*d,M.slab)
  const n=Math.round(2*w/spacing)
  for(let i=0;i<n;i++){
    const x=(i+.5)*spacing-w
    const p=paint(i&&i<n-1?0xe69e68:0xc76045,2.31,L.mottle,.011,6)
    g.wall(x-spacing*.5,.208,x+spacing*.5,h-.37,d+.021,p)
    g.box(x,h-.519,d+1.143,.092,.211,2.529,M.steel)
    g.box(x,h-.699,d+2.31,.269,.296,.163,M.shadows)
    g.rod([x,h-.62,d+2.31],[x,h-.797,d+2.17],.081,M.lamp,7,.102)
    g.box(x,h-.457,d+.043,spacing+.01,.125,.12,M.bronze)
  }
  g.box(0,.008,d+.069,w*2,.267,.149,M.shadows)
  g.box(0,h-.15,d+.093,w*2,.247,.211,M.brown)
}

function statue(g,s){
  base(g,s,.487)
  band(g,0,0,.445,[1.102,.169,.914,.197,1.111,.151,.948,.012,0],pale,16)
  if(g.level>1)for(let i=0;i<18;i++){
    const a=i*PI/9
    const at=(r,h)=>[r*cos(a),h,r*sin(a)]
    g.rod(at(.914,.587),at(1.114,.858),.14,robe,7,.063,false)
  }
  if(s.standing)standing(g,s.variant)
  else deity(g,false)
  const z=s.d+.014
  g.box(.814,.066,z,.687,.301,.069,M.shadows)
  plaque(g,s.standing?'standing':'sitting',.814,.083,z+.047,.652,.261,.67)
}

function altar(g,s){
  const {w,d}=s
  g.box(0,.016,0,w*2,.829,d*2,M.cedar)
  g.box(0,.781,0,2*w+.168,.099,d*2+.091,M.deep)
  g.wall(-w+.07,.127,w-.07,.667,d+.015,M.fret,[0,0,5,1])
  deity(g,true)
  for(const a of sides){
    g.box(1.744*a,.857,-.801,2.38,2.181,.139,M.vermilion)
    for(let j=0;j<6;j++)g.box(a*(.709+j*.419),.861,-.711,.046,2.152,.071,M.latch)
    for(let j=0;j<3;j++){
      const x=a*(1.04+j*.56)
      band(g,x,.321,.873,[.154,.084,.14,.076,.062,.181,.114,.088,.087,.19,.043,.026,.096],gilded)
      band(g,x,.321,1.491,[.071,.276,.071,.026,.01],M.vermilion)
      g.rod([x,1.797,.321],[x+.021,1.913,.316],.037,M.lamp,6,.008,false)
      const z=.691
      band(g,x,z,.872,[.116,.056,.18,.044,.182,.019,0],pale)
      for(let k=0;k<3;k++){
        const u=x+(k-1)*.113
        band(g,u,z+.028*sin(k*4),.985,[.034,.071,.069,.059,.047,.018,0],k%2?M.ochre:M.vermilion,7)
      }
    }
  }
}

export function sculpture(batch,s){
  const g=batch.facade(s)
  switch(s.kind){
    case 'altar':return altar(g,s)
    case 'horse':return mount(g,s)
    case 'backdrop':return backdrop(g,s)
    case 'buddha':return statue(g,s)
    case 'bell':return bell(g,s)
  }
}
