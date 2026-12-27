import {deckSlabs} from './volumes.js'
import {dir, V} from '../../src/engine/math.js'

export function airbase(ctx){
 const {base}=ctx.config
 const origin=V(base.x,base.y,base.z)
 const aft=dir(base.yaw).negate(), across=dir(base.yaw-Math.PI/2)
 const relative=V()
 const point=(x,y,z)=>origin.clone().addScaledVector(aft,x).addScaledVector(across,z).add(V(0,y,0))
 const lengthwise=p=>relative.copy(p).sub(origin).dot(aft)
 const crosswise=p=>relative.copy(p).sub(origin).dot(across)
 const onDeck=p=>Math.abs(lengthwise(p))<base.halfLength&&Math.abs(crosswise(p)-base.centerOffset)<base.halfWidth&&Math.abs(p.y-origin.y)<3.5
 function inside(zone,x,z){
   const p={x,y:origin.y,z}
   return Math.abs(lengthwise(p)-zone.x)<zone.halfLength&&Math.abs(crosswise(p)-zone.z)<zone.halfWidth
 }

 for(const row of deckSlabs(base))ctx.physics.block(...row)
 const deck=ctx.layers?.['flight-deck']?.deck(base.slabs.map(({x,z,width,depth})=>[x,z,width,depth]))
 if(deck){
   ctx.stage.add(deck.root)
   for(const {volume,roof} of deck.colliders){
     const handle=ctx.physics.block(...volume)
     if(roof)handle.setRoof(roof)
   }
 }
 function update(planes){
   if(!deck)return
   deck.spin(ctx.time)
   deck.updateShadows(planes.map(v=>v.mode==='park'&&!v.field?
      ctx.stage.quality?smoothShadow(v.p.distanceTo(ctx.player)):1:0))
   const camera=ctx.camera.view,{x,y,z,halfLength}=deck.detailBounds
   const d=Math.hypot(Math.max(0,Math.abs(camera.position.x-x)-halfLength),camera.position.y-y,camera.position.z-z)
   const range=Math.max(1,Math.tan(.532)/Math.tan(camera.fov*Math.PI/360))
   deck.detail.visible=d<(deck.detail.visible?119:109)*range
 }
 return {...base,origin,aft,carrier:!!deck,point,lengthwise,crosswise,onDeck,inside,update}
}

function smoothShadow(distance){
 const t=Math.max(0,Math.min(1,(distance-29)/8))
 return t*t*(3-2*t)
}
