import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {sides,band} from './timber.js'
import {layers as L} from './prints.js'
import {carvingRings} from './stone.js'

const {PI,sin,cos}=Math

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
  if(g.level<2)return
  for(const a of sides){
    const x=a*w*.378
    g.box(x,h+.002,.012,.51,.028,.543,M.vellum)
    g.floor(x-.239,-.241,x+.239,.267,h+.032,paint(0xe5dabc,.89,L.ink+(w>1.1?2:0)))
    g.box(x+.074,h+.043,-.186,.464,.024,.047,M.bronze)
    g.rod([x-.21,h+.041,.295],[x+.16,h+.041,.304],.014,M.pine,6,.014,false)
    g.rod([x+.16,h+.041,.304],[x+.216,h+.037,.304],.021,M.ink,6,.001,false)
  }
  g.box(w-.22,h+.006,.184,.211,.037,.162,M.ink)
  band(g,.013,-.153,h,[.081,.138,.083,.017,.086],M.brown)
  for(let i=-2;i<=2;i++){
    const top=h+.31+sin(i)*.073
    g.rod([i*.024,h+.073,-.153],[i*.054,top,-.123],.011,M.pine,5,.009,false)
    g.rod([i*.054,top,-.123],[i*.064,top+.066,-.108],.017,M.ink,5,.002,false)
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
