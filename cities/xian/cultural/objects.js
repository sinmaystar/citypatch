import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {sides,band} from './timber.js'
import {layers as L} from './prints.js'
import {carvingRings} from './stone.js'

const {PI,sin,cos}=Math

const bookcloth=paint(0x293143,.29,L.grain,.06)

function openBook(g,x,h,lesson){
  const leaf=paint(0xffffff,.613,L.lesson+lesson%4,.061)
  g.box(x,h,.014,.559,.018,.457,bookcloth)
  g.box(x,h+.016,.014,.542,.016,.442,M.vellum)
  const spine=[.003,.019,.031,.018,.006]
  for(const a of sides)for(let j=0;j<4;j++){
    const page=(n,z)=>[x+.067*a*n,h+.032+spine[n],z]
    const left=.5+a*j*.125,right=left+a*.125
    g.quad(leaf,page(j,.235),page(j+1,.235),page(j+1,-.207),page(j,-.207),
      [left,0,right,1],[.694+spine[j]*9,.694+spine[j+1]*9,.855,.889])
    for(const z of [-.207,.235]){
      const q=page(j,z),r=page(j+1,z)
      g.quad(M.vellum,[q[0],h+.03,z],[r[0],h+.03,z],r,q)
    }
  }
}

function boundBook(g,x,h,n){
  for(let j=0;j<n;j++){
    const y=h+.031*j
    g.box(x,y,0,.24,.03,.341,bookcloth)
    g.box(x-.003,y+.004,.004,.242,.02,.339,M.vellum)
  }
  const y=h+.031*n
  for(let i=0;i<4;i++)g.box(x+.104,y,-.12+.078*i,.036,.004,.008,M.vellum)
  g.box(x-.078,y,-.067,.037,.004,.143,M.vellum)
  for(let i=0;i<6;i++)g.box(x-.078,y+.004,-.119+i*.018,.019,.003,.008,M.ink)
}

function brush(g,x,h,tilt){
  const z=.299
  for(const a of sides)g.rod([x+.083*a,h,z],[x+.091*a,h+.043,z],.024,M.patina,5,.009,false)
  g.rod([x-.181,h+.041,z-tilt],[x+.138,h+.041,z+tilt],.011,M.pine,6,.014)
  g.rod([x+.138,h+.041,z+tilt],[x+.172,h+.041,z+tilt],.014,M.carbon,6)
  g.rod([x+.171,h+.041,z+tilt],[x+.23,h+.036,z+tilt],.017,M.ink,6,.001,false)
}

function desk(g,s){
  const {w,d,h}=s
  g.box(0,h-.131,0,2*w,.123,2*d,M.beam)
  g.box(0,h-.082,0,2*w+.041,.082,2*d+.041,M.wood)
  for(const a of sides){
    const x=a*(w-.134)
    for(const b of sides)g.box(x,.016,b*(d-.11),.084,h-.138,.073,M.beam)
    g.box(x,.21,0,.069,.061,d*2-.117,M.deep)
    g.box(0,h-.249,a*(d-.077),2*w-.113,.143,.056,M.beam)
  }
  if(s.stool){
    const {x,z}=s.stool
    g.box(x,.409,z,1.012,.062,.302,M.wood)
    g.box(x,.342,z,.909,.067,.223,M.deep)
    for(const a of sides){
      const u=x+a*.386
      g.box(u,.005,z,.063,.354,.224,M.beam)
      g.box(u,.006,z,.117,.056,.279,M.deep)
    }
    g.box(x,.126,z,.803,.053,.071,M.wood)
  }
  if(g.level<2)return
  const j=s.lesson??3
  for(const a of sides){
    const x=a*w*.371
    for(const b of sides)g.beam(a*(w-.314),h-.235,a*(w-.156),h-.378,b*(d-.114),.055,.071,M.deep)
    if((a>0)!==Boolean(j%2)){
      openBook(g,x,h,j)
    }else{
      g.box(x,h,.012,.503,.019,.531,M.vellum)
      if(j%3!==2)g.floor(x-.237,-.237,x+.237,.257,h+.023,paint(0xeadebf,.642,L.ink+j%4))
      else g.box(x-.149,h+.019,.187,.063,.031,.052,M.cedar)
      g.box(x+.027,h+.024,-.186,.371,.024,.038,j%3?M.bronze:M.steel)
      g.rod([x-.236,h+.034,-.231],[x-.236,h+.034,.255],.026,M.vellum,8)
    }
    brush(g,x,s.h,.028*sin(j*2.6+a))
  }
  boundBook(g,-w+.183,h,1+j%3)
  g.box(w-.18,h,.184,.211,.037,.162,M.slab)
  g.rod([w-.18,h+.033,.184],[w-.18,h+.043,.184],.067,M.ink,10)
  const offset=.027*cos(j*.711)
  band(g,offset,-.153,h,[.066,.138,.07,.016,.079],j%3?M.brown:M.patina)
  for(let i=-2;i<=2;i++){
    const top=h+.31+sin(i+j)*.059
    g.rod([offset+i*.022,h+.073,-.153],[offset+i*.052,top,-.123],.011,M.pine,5,.009,false)
    g.rod([offset+i*.052,top,-.123],[offset+i*.064,top+.066,-.108],.017,M.ink,5,.002,false)
  }
}

function rock(g){
  const rand=random(1492)
  for(let i=0;i<13;i++){
    const angle=i*2.413,d=1.95*i/13
    const x=cos(angle)*d,z=sin(angle)*d
    const p=i%3===1?M.limestone:M.stone
    const h=i===0?2.17:2.93-d*.54-rand()*.911
    const body=[[0,x,z,.947,.789]]
    for(let j=0;j<5;j++){
      const u=(j+1)/5
      const r=(.88+rand()*.27)*(.92-.59*u)
      body.push([h*u,x+rand()*.4-.2,z+rand()*.481-.214,r,r*(.69+.147*rand())])
    }
    body.push([h+.161,x+.152,z-.066,.001,.001])
    carvingRings(g,p,body,7)
  }
  for(const a of sides){
    g.box(0,-.178,a*2.569,6.102,.408,.162,M.slab)
    g.box(a*2.97,-.172,0,.165,.411,5.23,M.slab)
  }
  g.floor(-3,-2.5,3,2.51,.008,M.grass,[0,0,4,5])
}

function well(g){
  band(g,0,0,-.094,[.72,.279,.721,.067,.585,.439,.576,.052,.681,.113,.688,.018,.424,-.112,.412,-.602,.396],M.stone,8)
  g.rod([0,.026,0],[0,.047,0],.419,M.water,8)
  band(g,0,0,.312,[.592,.081,.595],M.limestone,8)
  for(const a of sides)g.box(a*.532,.797,0,.086,.053,.276,M.bronze)
}

function censer(g){
  const brass=M.bronze
  band(g,0,0,.446,[.104,.036,.432,.128,.558,.273,.578,.058,.518,.123,.523,.094,.577,.018,.441,-.118,.422],M.patina,16)
  band(g,0,0,1.07,[.424,.007,0],M.earth,16)
  for(const y of [.572,.801,1.103])band(g,0,0,y,[.569,.016,.59,.028,.57],brass,16)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3
    const at=(r,y)=>[r*sin(a),y,r*cos(a)]
    g.rod(at(.449,.648),at(.43,.061),.101,M.patina,8,.073,false)
    g.rod(at(.431,.126),at(.486,.029),.083,brass,7,.091,true)
  }
  for(const a of sides){
    g.box(.517*a,.913,0,.083,.482,.099,brass)
    g.box(.681*a,.903,0,.072,.496,.106,brass)
    g.box(.593*a,1.347,0,.211,.077,.116,brass)
    g.box(.593*a,.912,0,.216,.087,.119,brass)
    g.wall(.183*a,.611,.412*a,.847,.451,M.relief)
  }
  if(g.level<2)return
  for(let j=-4;j<=4;j++){
    const x=j*.054,z=.024*sin(j*8),h=1.521+cos(j*11)*.114
    g.rod([x,1.061,z],[x*1.26,h,z+.052],.009,j%2?M.cedar:M.pine,5,.009,false)
    g.rod([x*1.26,h,z+.052],[x*1.26,h+.016,z+.052],.011,M.lantern,5,.007,false)
  }
}

export function furnish(batch,s){
  const g=batch.facade(s)
  switch(s.kind){
    case 'rock':return rock(g)
    case 'desk':return desk(g,s)
    case 'well':return well(g)
    case 'censer':return censer(g)
  }
}
