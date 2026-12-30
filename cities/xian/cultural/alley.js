import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {band,inset,sides} from './timber.js'

const {PI,cos,sin}=Math
const steel=paint(0x292226,.13,L.mottle,.34)
const tube=paint(0xff3554,2.434,0,.28,7)
const flax=paint(0xb6a28f,.36,L.mottle,.042)
const blue=paint(0x3a5b84,.43,L.mottle,.24)
const edge=paint(0x9b661b,.413,L.mottle,.4)
const painted=paint(0xa23a28,.39,L.grain,.143)

export function blade(g,s){
  const {x,d,w,y,h,kind}=s.blade
  const sign=inset(s,x,s.d+d,PI*.5)
  const f=g.batch.facade(sign)
  const peak=kind==='gable',captain=kind==='sail'
  const layer=peak?L.gable:captain?L.sail:L.neon
  const print=paint(0xffffff,1.686,layer,.229,7)
  for(const a of [.084,h-.114])g.box(x,y+a,s.d+d*.5,.094,.074,d+.368,steel)
  f.box(0,y,0,2*w,h,.196,steel)
  for(const i of [0,2]){
    const q=g.batch.facade(sign,i)
    if(peak||captain)q.wall(.027-w,y+.039,w-.027,y+h-.036,.112,print)
    else{
      const j=kind==='records'?3:kind==='cafe'?1:kind==='tea'?2:0
      const v=1-.25*j
      const uv=[1,v,1,v-.25,0,v-.25,0,v]
      q.wall(.018-w,y+.026,w-.018,y+h-.022,.106,print,uv)
    }
    for(const a of sides){
      if(peak)q.beam(0,y+h+.238,a*w,y+h-.014,.108,.034,.032,tube)
      else q.box(a*(w-.012),y,.103,.034,h,.023,steel)
    }
  }
  if(peak)for(const a of sides){
    f.beam(0,y+h+.175,a*(w+.064),y+h-.069,0,.076,.247,steel)
    for(let j=1;j<9;j++){
      const x=w*j/9
      f.box(x*a,y+h+.174-.247*x/w,0,.091,.029,.281,tube)
    }
  }
  f.box(0,y,0,w*2+.058,.038,.224,edge)
}

function lights(g,s){
  const neon=paint(s.cool?0x8653ff:0xb3b5ff,s.cool?3.747:2.912,0,.26,7)
  for(const a of sides){
    g.rod([a*.193,.029,0],[a*.193,2.146,0],.012,steel,5)
    g.rod([0,.029,a*.193],[0,2.146,a*.193],.012,steel,5)
  }
  const point=(i,h)=>{
    const a=i*2*PI/14,y=.22+1.916*i/112
    const r=.266-.026*y
    return [r*cos(a),y+h,r*sin(a)]
  }
  for(let j=0;j<112;j++){
    g.quad(neon,point(j,0),point(j+1,0),point(j+1,.023),point(j,.023))
    g.quad(steel,point(j,-.012),point(j+1,-.012),point(j+1,0),point(j,0))
  }
  for(const y of [.193,2.108])band(g,0,0,y,[.214,.021,.216],steel,12)
}

function parasol(g){
  g.rod([0,.001,0],[0,.093,0],.283,M.slab,10,.213)
  g.rod([0,.082,0],[0,2.382,0],.036,steel,8,.021)
  const panel=(j,k)=>{
    const a=j*PI/8
    const r=[.289,.148,.151,.049][k]*(j%2?.611:1)
    const y=[.847+.06*sin(2.43*j),1.361,1.534,2.32][k]
    return [r*sin(a),y,r*cos(a)]
  }
  for(let j=0;j<16;j++)for(let k=0;k<3;k++){
    const tint=j%2?[.59,.96,.86,.54]:[.96,.59,.54,.86]
    g.quad(flax,panel(j,k),panel(j+1,k),panel(j+1,k+1),panel(j,k+1),[0,0,1,1],tint)
  }
  band(g,0,0,1.36,[.154,.072,.153],M.brown,12)
  band(g,0,0,2.301,[.074,.064,.039,.031,.002],edge)
}

function railing(g){
  for(const a of sides){
    g.box(0,.069,a*.221,1.649,.293,.039,M.brown)
    g.box(a*.801,.069,0,.048,.287,.494,M.brown)
    for(let i=-4;i<=4;i++){
      const x=.181*i
      g.box(x,.012,a*.234,.092,.626,.04,painted)
      g.rod([x,.594,a*.234],[x,.722,a*.234],.049,painted,4,.019)
    }
    g.box(0,.532,a*.224,1.639,.057,.038,painted)
  }
  g.floor(-.786,-.213,.786,.213,.321,M.earth)
  for(let i=0;i<87;i++){
    const x=.742*cos(i*1.573),z=.179*sin(i*2.817),r=.721+.108*sin(i*.45)
    const u=x+.214*cos(i*1.618)
    g.quad(i%2?M.grass:M.jade,[x,.351,z],[u-.039,r-.113,z+.096],
      [u,r,z+.107],[u+.054,r-.122,z-.027])
  }
}

function lamp(g,s){
  const z=s.side
  g.rod([0,0,0],[0,4.78,0],.083,steel,8,.044)
  g.rod([0,4.359,0],[0,4.824,z*.813],.036,steel,7,.063)
  g.rod([0,4.757,z*.778],[0,4.886,z*.778],.196,steel,8,.067)
  g.rod([0,4.683,z*.778],[0,4.756,z*.778],.141,M.lamp,8,.197)
  band(g,0,0,0,[.134,.104,.124,.421,.089],steel,8)
}

export function furniture(batch,s){
  const g=batch.facade(s)
  switch(s.kind){
    case 'sconce':return lamp(g,s)
    case 'parasol':return parasol(g)
    case 'railPlanter':return railing(g)
    case 'stringLights':return lights(g,s)
    case 'kerbPost':
      band(g,0,0,0,[.117,.061,.12,.054,.074,.398,.074,.05,.029,.013,0],steel)
      band(g,0,0,.424,[.078,.047,.076],M.vellum)
      break
    case 'pail':
      band(g,0,0,.006,[.193,.491,.251,.021,.264,.036,.259,.012,.231,-.369,.192],blue,11)
      g.rod([0,.193,0],[0,.213,0],.204,M.carbon,11)
      band(g,0,0,.485,[.256,.023,.271,.018,.266],steel,11)
      for(const a of sides)g.box(a*.26,.449,0,.048,.086,.167,steel)
      break
  }
}
