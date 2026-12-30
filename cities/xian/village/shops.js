import {contact} from './contact.js'
import {ceiling} from './tenancies.js'
import {p} from './palette.js'
import {stock} from './stock.js'
import {words} from './lettering.js'

function shopDoor(g,a,x,h){
  const end=x*(a-.387)
  g.box(end,.023,-.079,.078,h,.159,p.lead)
  g.box(end-.042*x,.739,-.08,.032,.443,.041,p.chrome)
  g.box(x*(a-.305),0,-.128,.113,h,.341,p.shutter)
}

function yardDoor(g,r,a){
  const v=-r.d+.1
  for(const side of [-1,1]){
    g.box((a+.864)*.5*side,0,v,a-.864,ceiling,.2,p.tile)
    g.box(.875*side,0,v,.094,2.266,.254,p.jade)
  }
  g.box(0,2.261,v,1.728,ceiling-2.261,.2,p.tile)
  g.box(0,2.252,v,1.854,.111,.291,p.jade)
  words(g,'yard',0,2.471,v+.111,1.294,.311)
}

export function shop(batch,r){
  const g=batch.facade(r),a=r.w*.5,d=r.d
  const floorTone=r.type==='books'?p.wood:p.floor
  g.box(0,-.273,-d*.5,r.w-.022,.273,d+.054,floorTone)
  g.floor(-a,-d,a,0,ceiling,p.plaster)
  g.wall(-a,2.573,a,ceiling,.025,p.shutter)
  g.box(0,2.519,-.04,r.w-.457,.097,.212,p.lead)
  for(const side of [-1,1]){
    const x=side*(a-.127)
    g.box(x,0,-d*.5,.254,ceiling,d,p.plaster)
    if(g.level>0){
      g.box(x,0,-d*.5,.273,.987,d,r.seed%2?p.tea:p.tile)
      g.box(x,.987,-d*.5,.28,.048,d,p.lead)
      shopDoor(g,a,side,2.554)
    }
  }
  if(r.through)yardDoor(g,r,a)
  else{
    g.wall(-a,0,a,ceiling,-d,p.plaster)
    g.box(0,0,-d+.017,r.w,1.06,.04,p.tile)
  }
  if(g.level<1)return
  stock(g,r)
  const z=-d+.042
  if(g.level>1)for(const item of r.items){
    const {u,v,w,d}=item
    contact(g,floorTone,u,v,w,d)
  }
  if(!r.through&&!r.items.some(o=>o.kind==='sink')){
    const w=Math.min(['barber','tea','coffee','shoes'].includes(r.trade)?1.377:2.366,r.w*.581)
    g.box(0,2.271,z,w,.549,.072,p.rust)
    words(g,r.trade,0,2.284,z+.049,w-.065,.527)
  }
  for(const v of [-d*.71,-d*.216]){
    g.box(0,ceiling-.112,v,2.438,.109,.195,p.frame)
    g.box(0,ceiling-.136,v,2.297,.039,.121,p.strip)
  }
  if(g.level<2)return
  g.box(r.entry,.001,-.339,1.595,.018,.608,r.seed%2?p.plum:p.lead)
  for(const x of [-.73,.73])g.box(r.entry+x,.021,-.34,.037,.005,.529,p.stone)
  if(r.type==='dining'||r.type==='steamer'){
    g.rod([0,ceiling-.358,-d*.473],[0,ceiling,-d*.473],.037,p.steel)
    g.rod([0,ceiling-.455,-d*.473],[0,ceiling-.317,-d*.473],.124,p.lead,8)
    // Store the spindle's world coordinates in this blade's UVs.
    const pivot=[r.x+g.frame.s*d*.473,r.z-g.frame.c*d*.473]
    const edge=(t,rise)=>[Math.sin(t)*.619,ceiling-.377+rise,-d*.473+Math.cos(t)*.619]
    for(let j=0;j<3;j++){
      const t=j*Math.PI*2/3
      g.quad(p.rotor,[0,ceiling-.34,-d*.473],edge(t,.012),edge(t+.193,-.012),
        [0,ceiling-.393,-d*.473],[...pivot,...pivot])
    }
  }
}
