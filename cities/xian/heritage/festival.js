import {festivalMonth} from '../geo/displays.js'
import {LOD} from 'three'
import {M,finish,lightKind,paint} from './finishes.js'
import {Masonry} from './mesh.js'
import {bellRoofs} from './bell-section.js'
import {hipLevel} from './pitch.js'
import {bellTower,stoneBays,stoneCap} from './layout.js'
import {lantern} from './towers.js'

const silk=paint(0xd11c17,.61,3,.12,lightKind.banner)

function corner(roof,height,z,r){
 const under=hipLevel(roof,z,z)-roof.thickness
 const drop=under-bellTower.deck-height+.075
 return {height,z,r,drop}
}

// Short iron outriggers carry the two rows in front of the painted beam.
// Corner lanterns hang directly from the underside of the upward-curving hip.
export const hangers=[
 {height:3.01,z:10.65,r:.417,drop:.56,reach:.188},
 {height:10.88,z:9.8,r:.322,drop:.508,reach:.135},
 corner(bellRoofs[0],4.13,12.67,.527),
 corner(bellRoofs[1],11.77,11.74,.428)
]

function suspended(g,h,{height,z,r,drop,reach}){
 for(const x of reach?[-6.22,-3.12,0,3.12,6.22]:[z]){
  lantern(g,x,h+height,z,r,drop)
  if(!reach)continue
  const at=h+height+drop
  g.box(x,at-.067,z-reach+.023,.114,.148,.049,M.metal)
  g.box(x,at-.023,z-reach*.5+.011,.056,.056,reach+.053,M.metal)
  g.rod([x,at-.06,z],[x,at-.021,z],.041,M.bronze)
 }
}

function pennants(g,d,deck){
 // The poles sit on existing rail piers. Keep the stair landing open.
 for(const side of [-1,1])for(const m of [3,7,11,15,19]){
  const x=side*m*(g.frame.w-.18)/stoneBays
  const v=d-.18
  const y=deck+3.32
  g.rod([x,deck+stoneCap-.04,v],[x,y+.1,v],.032,M.metal,5,.019)
  g.rod([x,y+.092,v],[x,y+.187,v],.047,M.gilt,5,.009)
  const phase=x*3.92+g.frame.i*2.75
  const {c,s}=g.frame
  // One breeze across the square. Buckles differ at the free hem but
  // both corners at the hoist meet the same pole.
  const point=(t,k)=>{
   const fold=phase+10.3*t+.66*k
   const a=1.136*t+.058*t*Math.cos(fold),b=.37*t+.119*t*Math.sin(fold)
   const height=y-.892*k-t*(.13+.216*t+.101*Math.sin(fold*.57))
   return [x+a*c+b*s,height,v+b*c-a*s]
  }
  for(let j=0;j<8;j++){
   const a=j/8,b=(j+1)/8
   g.quad(silk,point(a,1),point(b,1),point(b,0),point(a,0),[a,0,b,1])
  }
 }
}

export function celebration(site,u){
 const lights=new Masonry(2),cloth=new Masonry(2)
 for(let i=0;i<4;i++){
  const g=lights.facade(site,i),h=site.deck
  for(const row of hangers)suspended(g,h,row)
  if(i!==site.entry)pennants(cloth.facade(site,i),g.frame.d,h)
 }
 const group=new LOD(),illumination=lights.mesh(finish(u)),banners=cloth.mesh(finish(u))
 illumination.name='Festival lanterns'
 banners.name='Silk pennants'
 banners.castShadow=false
 group.add(illumination,banners)
 group.layers.enableAll()
 group.update=()=>{
  const month=u.xaMonth.value
  illumination.visible=festivalMonth(month)
  banners.visible=month===10
 }
 group.update()
 return group
}
