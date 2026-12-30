import {festivalMonth} from '../geo/displays.js'
import {LOD} from 'three'
import {M,finish,lightKind,paint} from './finishes.js'
import {Masonry} from './mesh.js'
import {stoneBays,stoneCap} from './layout.js'
import {lantern} from './towers.js'

const silk=paint(0xd11c17,.61,3,.12,lightKind.banner)

function pennants(g,d,deck){
 // The poles sit on existing rail piers. Keep the stair landing open.
 for(const side of [-1,1])for(const m of [3,7,11,15,19]){
  const x=side*m*(g.frame.w-.18)/stoneBays
  const v=d-.18
  const y=deck+3.32
  g.rod([x,deck+stoneCap-.04,v],[x,y+.1,v],.032,M.metal,5,.019)
  g.rod([x,y+.092,v],[x,y+.187,v],.047,M.gilt,5,.009)
  const point=(t,k)=>[x+1.43*t,y-1.04*k-.19*t+.075*Math.sin(t*8.3)*t,v+.27*t+.086*Math.sin(t*11)]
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
  for(const x of [-6.22,-3.12,0,3.12,6.22]){
   lantern(g,x,h+3.01,10.65,.417,.56)
   lantern(g,x,h+10.88,9.8,.322,.508)
  }
  lantern(g,12.67,h+4.13,12.67,.527,1.53)
  lantern(g,11.74,h+11.77,11.74,.428,1.31)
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
