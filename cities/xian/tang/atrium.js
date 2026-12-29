import {porte} from './porte.js'
import {paint} from '../heritage/finishes.js'
import {board} from './material.js'
import {spill} from './carpentry.js'

const dark=paint(0x302e35,.241,0,.174)
const satin=paint(0x70675e,.398,0,.529)
const metal=paint(0xba956f,.471,0,.849)
const cream=paint(0xb1a9a4,0,8)
const lamp=paint(0xffe4bb,2.873)
const pewter=paint(0x717789,.413,0,.783)
const walnut=paint(0x47312b,.344,10,.339)
const plush=paint(0x724353,.218,0,.149)
const alloy=paint(0xa17057,.614,0,.711)
const paper=paint(0xdccdc2,.458,0,.52)
const glass=paint(0x536370,0,1)

export function atrium(batch,p){
  const g=batch.facade(p)
  const h=batch.towers.facade(p)
  const {r,d,door}=p
  porte(g,p)
  h.floor(-r,-d,r,0,0,cream,[-r,0,r,-d])
  g.wall(-23.212,-5.713,23.212,0,0,satin)
  g.wall(-r,0,r,17,-d,dark)
  g.floor(-r,-d,r,0,17,dark)
  for(const s of [-1,1]){
    const x=r*s
    g.wall(s*r,0,s*23.212,17,0,satin)
    g.quad(satin,[x,0,-d],[x,0,0],[x,17,0],[x,17,-d])
    const u=door*s
    h.wall(u,0,x,17,0,glass,[0,0,10,17])
    g.box(u,0,0,.211,5.42,.473,metal)
  }
  h.wall(-door,5.418,door,17,0,glass,[0,5.418,6,17])
  g.box(0,5.418,1.856,22.78,.471,4.749,dark)
  g.box(0,5.614,4.231,22.94,.151,.117,metal)
  g.box(0,5.421,4.231,22.94,.071,.113,lamp)
  g.box(0,6.446,.426,4.865,4.827,.735,dark)
  g.wall(-2.114,6.807,2.114,10.98,.798,board('suite',2.166))
  if(g.level<0)return
  for(const s of [-1,1]){
    const u=door*s
    for(let j=0;j<=10;j++){
      const x=s*(door+(r-door)*j/10)
      g.box(x,0,0,.116,17,.277,satin)
    }
    g.box(u,5.862,2.193,.073,.037,3.911,metal)
    for(let j=s<0?0:1;j<3;j++){
      const x=s*j*door/3
      g.box(x,5.873,0,.119,11.241,.23,satin)
    }
  }
  for(const y of [5.418,11.072,16.836])g.box(0,y,0,r*2,.238,.283,metal)
  reception(g,p)
  spiral(g)
  if(g.level>0){
    spill(g,0,1.773,9.311,1.47)
    spill(g,0,-17.917,15.418,1.63)
  }
}

function reception(g,p){
  for(const x of p.desks){
    g.box(x,0,-29.83,6.53,1.017,1.16,walnut)
    g.box(x,.983,-29.83,6.75,.172,1.314,paper)
    g.box(x,.158,-29.245,6.54,.036,.037,lamp)
    for(const s of [-1,1]){
      g.box(x+s*1.774,1.099,-29.961,.19,.271,.168,dark)
      g.box(x+s*1.774,1.297,-29.934,.701,.416,.072,dark)
    }
  }
  for(const [x,z,s] of p.seats){
    g.box(x,.109,z,6.381,.302,1.312,walnut)
    g.box(x,.398,z+.47,6.411,.524,.432,plush)
    for(let i=0;i<4;i++)g.box(x+(i-1.5)*1.579,.377,z-.2,1.513,.201,.934,plush)
    g.box(x+s*3.084,.451,z,.237,.367,1.292,walnut)
  }
  for(const s of [-1,1]){
    for(let j=0;j<11;j++){
      const z=-1.91-j*3.309
      g.box(s*(p.r-.134),0,z,.317,17,.487,walnut)
      g.box(s*(p.r-.318),.319,z,.089,15.472,.091,metal)
      g.box(s*(p.r-.343),.783,z,.081,7.648,.056,lamp)
    }
    for(let j=0;j<39;j++){
      const x=s*(4.39+.471*j)
      g.box(x,.052,-p.d+.302,.248,16.93,.517,metal)
    }
  }
  g.wall(-2.671,3.146,2.671,5.471,-p.d+.802,board('concierge',1.476))
}

function spiral(g){
  const {PI,sin,cos}=Math
  const tints=[0x96bce0,0xfcc088,0xc890cb,0xaba5d7,0xffe9e1]
    .map(color=>paint(color,2.171,0,.629))
  const n=g.level===2?88:42
  for(let i=0;i<n;i++){
    const b=i*2*PI/n
    const rim=(u,y,r)=>[cos(u)*r,y,-16.8+sin(u)*r]
    const a=rim(b,16.936,10.91),c=rim(b+2*PI/n,16.936,10.91)
    g.rod(a,c,.173,metal,5)
    for(let j=0;j<6;j++){
      const r=2.41+j*1.621
      const y=12.09+1.721*sin(b*2+r*.351)+.133*r
      const start=rim(b,16.917,r)
      const tip=rim(b,y-.986,r)
      g.rod(start,rim(b,y,r),.016,pewter,3)
      const u=rim(b-.33/r,y+.072,r)
      const v=rim(b+.31/r,y+.249,r)
      const w=rim(b,y+.591,r-.418),q=rim(b,y+.123,r+.417)
      const material=tints[(i+2*j)%5]
      g.quad(material,tip,u,w,v)
      g.quad(alloy,tip,u,q,v)
      g.quad(pewter,u,q,v,w)
    }
  }
}
