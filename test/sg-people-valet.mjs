// Exercise the actual Digit8 / E driving route from the valet test.
// Inspect every pedestrian in the vicinity, including fixed hotel routes.
import {hotelPoint as P} from '../cities/singapore/places/heritage/raffles-plan.js'
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
const route=[[79.53,-165.555],[72.945,-158.172],[69.549,-154.017],[66.912,-150.643],[65.657,-149.106],[63.438,-148.143],[58.356,-148.619],[43.831,-149.543],[36.639,-149.877],[33.186,-150.288],[30.447,-152.058],[28.471,-155.221],[26.561,-161.775]].map(([u,b])=>P(u,b))
export async function valet(page,shot,out,mode){
  const results=[],inspect=mode.startsWith('pedestrianValetDoors')
  for(const id of inspect?['altis','e200','alphard']:mode==='pedestrianValetFleet'?['altis','e200','alphard']:mode==='pedestrianValet'?['altis']:[mode.slice('pedestrianValet'.length)]){
   await page.evaluate(({x,z,yaw})=>{
      const {g}=qa
      qa.clear();qa.hud.hidden=true
      g.arrive({x,z,yaw,y:2.156,pitch:-.199,raw:true})
      g.sg.weather.set({mode:'clear',hour:14.221,rate:0})
      g.city.graphics.update(true);qa.advance(22)
   },{...route[0],yaw:Math.atan2(route[1].x-route[0].x,route[0].z-route[1].z)})
   await page.keyboard.press('Shift+Digit8')
   await page.locator('#motItems [data-id="'+id+'"]').click()
   await page.locator('#motSave').click()
   const {images,...record}=await page.evaluate(({route,id,inspect})=>{
      const {g,input,push,stop,render,advance,step}=qa
      const {atan2,hypot,max,min,sin,cos,abs}=Math
      const wrap=a=>atan2(sin(a),cos(a))
      const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
      const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z)
      const tap=k=>{push(k);step();stop(k);step()}
      const stations=[0],images={},events=[]
      const capture=k=>{render();images[id+'-'+k]=g.renderer.domElement.toDataURL('image/jpeg',.964).split(',')[1]}
      for(let j=1;j<route.length;j++)stations.push(stations.at(-1)+distance(route[j-1],route[j]))
      const length=stations.at(-1)
      function at(d){
         let j=1;while(j<stations.length-1&&d>stations[j])j++
         const p=route[j-1],q=route[j],s=(d-stations[j-1])/(stations[j]-stations[j-1])
         return {x:p.x+(q.x-p.x)*s,z:p.z+(q.z-p.z)*s}
      }
      qa.clear();tap('Digit8');capture('call')
      const delivery=g.waypoint
      if(delivery&&distance(g.p,delivery)>5.24){
         push('KeyW')
         for(let n=0;n<216&&distance(g.p,delivery)>3.85;n++){g.yaw=bearing(g.p,delivery);step()}
         stop('KeyW')
      }
      const offer=g.near()?.text
      tap('KeyE');advance(127)
      const people=g.city.people
      if(g.plugins.states.driving.active!==id)return {id,error:'Could not board '+id+' from '+offer,images}
      const driver=g.plugins.current
      let model=g.mount?.seat
      while(model&&!model.userData.state?.hinge)model=model.parent
      if(!model)return {id,error:'No visible car rig',images}
      const fmt=p=>+p.toFixed(4)
      let closest,mark=0,s=0,stopFor=0,worst=0,collision
      for(let i=0;i<1550;i++){
         const {position,speed,yaw}=driver.body
         const last=s
         for(let j=0;j<190&&s<length&&distance(position,at(s+.04))<=distance(position,at(s));j++)s+=.04
         const turn=wrap(bearing(position,at(s+3.119))-yaw)
         input.mx=max(-1,min(1,3.429*turn))
         const goal=min(s<17||s>39?3.5:4.824,Math.sqrt(max(0,length-s-.031)*15))
         if(speed<goal-.06&&length-s>.115)push('KeyW');else stop('KeyW')
         if(speed>goal+.181||length-s<.095)push('Space');else stop('Space')
         step()
         const {position:p,yaw:nextYaw,width,length:vehicleLength,speed:nextSpeed,yawRate}=driver.body
         const {impacts}=g.plugins.states.driving
         if(impacts&&!collision){
            const cars=g.plugins.states.traffic.vehicles
            collision={i,s,p:p.toArray(),yaw:nextYaw,
               traffic:cars.filter(t=>distance(t.position,p)<10).map(t=>[t.kind,t.position,t.width,t.length]),
               parked:g.vehicles.filter(t=>t.p!==p&&distance(t.p,p)<10).map(t=>[t.kind,t.p.toArray()])}
            capture('bump')
         }
         const rx=cos(nextYaw),rz=sin(nextYaw)
         if(i%19===0)render()
         if(s>=mark){capture('m'+mark);mark+=7}
         for(const [group,actors] of [['street',people.crowd],['hotel',people.hotel.visible],['venue',people.venues],['market',people.market]]){
            for(const actor of actors){
               if(!actor.visible||actor.occupancy<.1||abs(actor.y-p.y)>1.57)continue
               const dx=actor.x-p.x,dz=actor.z-p.z
               const x=dx*rx+dz*rz,z=dx*rz-dz*rx
               const a=abs(x)-width*.5,b=abs(z)-vehicleLength*.5
               const gap=max(a,b)<0?max(a,b):hypot(max(a,0),max(b,0))
               if(gap>3.3)continue
               const e={i,s:fmt(s),group,p:actor.identity,key:actor.style,role:actor.role,gap:fmt(gap),x:fmt(x),z:fmt(z),w:[fmt(actor.x),fmt(actor.z)],yaw:fmt(actor.yaw),speed:fmt(nextSpeed),turn:fmt(yawRate),car:[fmt(p.x),fmt(p.z),fmt(nextYaw)],yield:!!actor.yielding}
               events.push(e)
               if(!closest||e.gap<closest.gap)closest=e
            }
         }
         if(length-s<.175&&abs(nextSpeed)<.054)break
         stopFor=s-last>.032?0:stopFor+1
         if(stopFor>80)break
      }
      qa.clear();advance(41);capture('arrive')
      if(inspect&&id==='e200'){tap('KeyF');advance(31);capture('cabin')}
      const {impacts}=g.plugins.states.driving
      const position=driver.body.position.clone()
      tap('KeyE')
      const exit=[],p=model.worldToLocal(g.p.clone()).toArray(),side=Math.sign(p[0])
      let previous=g.camera.position.clone(),peak=0
      for(let i=0;i<(inspect?181:41);i++){
         step()
         if(inspect){
            const c=g.camera,h=g.hero.userData.headJoint
            const hip=h.parent.parent.getWorldPosition(g.p.clone())
            const screen=hip.clone().project(c)
            const delta=previous.distanceTo(c.position)
            previous.copy(c.position)
            peak=max(peak,delta)
            const d=model.userData.state.hinge.value.w
            exit.push({i,hinge:d,hip:model.worldToLocal(hip).toArray(),delta,eye:model.worldToLocal(c.position.clone()).toArray(),at:screen.toArray()})
            if([0,16,26,34,41,52,59,66,73,79,85,91,96,102,109,116,123,130,138,148,169].includes(i))capture('out'+i)
         }
      }
      const trees=inspect?g.sg.streetTrees.filter(q=>distance(q,position)<9).map(q=>[...model.worldToLocal(g.p.clone().set(q.x,q.y,q.z)).toArray(),q.radius,q.height,!!q.masonry]):[]
      return {id,images,events,closest,collision,unreached:length-s,impacts,peak,exit,p,side,trees,exited:!g.plugins.id}
   },{route,id,inspect})
   for(const [k,b] of Object.entries(images))write(out+'/'+k+'.jpg',Buffer.from(b,'base64'))
   console.log(record.id,record.closest,record.unreached,record.impacts,record.collision)
   if(inspect)console.log('exit',record.p,record.side,record.peak,record.exit.at(-1).hip)
   results.push(record)
  }
  write(out+'/valet.json',JSON.stringify(results))
  for(const r of results){
     assert.ok(!r.error&&!r.impacts&&r.unreached<.345&&r.exited)
     assert.ok(!r.closest||r.closest.gap>.464)
     if(inspect){
        assert.ok(r.peak<.502,'Abrupt change of camera boom at '+r.id+': '+r.peak)
        assert.ok(r.exit.some(p=>r.side*p.hinge>.837))
        assert.ok(r.exit.every(p=>r.side*p.hinge>=-.001))
        assert.ok(r.exit.at(-1).hinge===0)
        assert.ok(r.side*r.exit.at(-1).hip[0]>1.176)
     }
  }
}
