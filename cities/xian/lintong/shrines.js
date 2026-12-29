import {random} from '../../../src/engine/sampling.js'
import {C} from './pigments.js'
import {sign} from './inscriptions.js'
import {bracket,lathe,tablet,pillar,balusters,lamp} from './woodwork.js'
import {roof} from './roofs.js'

const {cos,sin,PI}=Math

export function hillGate(batch,p){
  const g=batch.facade(p)
  for(const j of [-1,1]){
    const x=j*1.72
    pillar(g,x,-.12,0,4.55,.193)
    g.box(x,-1.42,0,.524,1.549,.55,C.ash)
    if(batch.level>0){
      g.box(x,.269,0,.348,.117,.448,C.railRed)
      g.box(x,.382,0,.343,.179,.431,C.coral)
    }
  }
  g.box(0,3.37,0,p.w,.651,.531,C.teak)
  g.box(0,3.29,0,p.w+.08,.123,.591,C.railRed)
  g.box(0,3.93,0,p.w+.431,.167,.79,C.red)
  for(const i of [0,2]){
    const f=batch.facade(p,i)
    if(batch.level>0){
      for(const j of [-1,1]){
        bracket(f,j*1.72,3.636,0,false,batch.level>1)
        lamp(f,j*2.14,3.107,.426,.154)
      }
    }
    tablet(f,p.label,0,3.197,.381,2.484,.816)
  }
  roof(batch,{...p,eave:4.56,ridge:5.867,hip:true})
}

// The 1946 concrete pavilion has a flat projecting cap. Its dimensions
// and plain posts distinguish it from the timber shelters elsewhere.
export function memorial(batch,p){
  const g=batch.facade(p)
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=i*1.056,v=j*1.056
    g.box(u,0,v,.319,3.477,.319,C.white)
    g.box(u,0,v,.432,.387,.432,C.ash)
    g.box(u,.383,v,.461,.098,.461,C.rail)
    g.box(u,3.212,v,.462,.198,.462,C.stone)
    g.box(u,3.4,v,.564,.108,.564,C.white)
  }
  g.box(0,3.46,0,2.498,.341,2.498,C.rail)
  g.box(0,3.789,0,2.927,.092,2.927,C.white)
  g.box(0,3.881,0,3.043,.119,3.043,C.ash)
  for(const i of [0,2]){
    const f=batch.facade(p,i)
    f.box(0,3.373,1.274,1.811,.441,.098,C.white)
    f.wall(-.643,3.372,.643,3.807,1.337,sign('bingjian',C.iron))
  }
  if(batch.level>0)g.rod([0,3.424,0],[0,3.452,0],.211,C.lamp,9)
}

function boulder(g,x,z,w,d,h,n,rng,material){
  let first,last
  for(let i=0;i<=n;i++){
    const a=i*PI*2/n
    const u=w*sin(a),v=d*cos(a)
    const row=i===n?first:[
      [x+u*.94,-7.21,z+v],
      [x+u*(.83+.19*rng()),-.041+rng()*.947,z+v*.973],
      [x+u*(.91+.197*rng()),h*(.31+.22*rng()),z+v*(.86+.25*rng())],
      [x+u*(.77+.12*rng())+.31,h*(.64+.233*rng()),z+v*.87],
      [x+u*.65,h*(.84+.162*rng()),z+v*.624-.417],
      [x+.257,h,z-.381]
    ]
    if(!i)first=row
    else for(let j=1;j<row.length;j++){
      const shade=.63+.087*j
      g.quad(material,last[j-1],row[j-1],row[j],last[j],undefined,
        [shade-.127,shade-.131,shade-.048,shade-.052])
    }
    last=row
  }
}

function vertical(g,name,count,x,y,z,w){
  for(let i=0;i<count;i++){
    const top=y-i*w*1.063
    g.wall(x-w*.5,top-w,x+w*.5,top,z,sign(name,C.red),[i/count,0,(i+1)/count,1])
  }
}

export function cleft(batch,p){
  const g=batch.facade(p),r=random(3721)
  const n=batch.level>=1?11:6
  boulder(g,-4.77,-1.63,4.2,3.37,8.59,n,r,C.rock)
  boulder(g,4.7,-1.94,4.4,3.78,7.52,n,r,C.chalk)
  boulder(g,1.91,-3.6,3.03,2.198,8.06,n,r,C.rock)
  boulder(g,-2.11,.38,1.31,1.05,6.41,n,r,C.chalk)
  boulder(g,2.79,.83,2.38,.942,4.95,n,r,C.rock)
  for(let j=0;j<9;j++){
    const x=-7.64+r()*14.19
    if(x<3&&x> -2.43)continue
    boulder(g,x,2.1+r(),1.46+r(),.61+r(),.99+r()*1.32,6,r,C.rock)
  }
  if(batch.level<1)return
  g.quad(C.chalk,[.79,.271,1.97],[3.04,.39,1.896],[3.08,4.57,1.833],[1.58,5.01,1.824])
  vertical(g,'rockMemorial',7,2.19,4.463,1.994,.477)
  vertical(g,'upright',4,1.477,2.842,1.994,.36)
}

export function enclosure(batch,p){
  const g=batch.facade(p),half=p.w*.5
  if(p.fence){
    balusters(g,-half,half,0,0,true,true)
    return
  }
  g.box(0,0,0,p.w,2.17,.379,C.red)
  g.box(0,0,0,p.w,.54,.437,C.brick)
  g.box(0,1.923,0,p.w,.187,.484,C.umber)
  g.box(0,2.129,0,p.w,.137,.696,C.tile)
  for(const s of [-1,1]){
    g.quad(C.roof,[-half,2.21,s*.423],[half,2.21,s*.423],[half,2.499,0],[-half,2.499,0],[0,0,p.w*6.1,2.6])
    if(g.level>=1)for(let j=-1;j<=1;j++){
      const x=j*half*.827
      lathe(g,x,.534,s*.221,[[0,.046],[1.439,.043]],C.umber,5)
    }
  }
  g.box(0,2.494,0,p.w,.124,.153,C.drip)
}
