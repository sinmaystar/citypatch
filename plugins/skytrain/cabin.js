const {max,min,abs,sin,cos,hypot,atan2}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const ease=t=>(t=clamp(t),t*t*(3-2*t))

export const rollerSlot=sign=>[sign>0?.982:-1.429,-.709]

function clearCompanions(r,lastX,lastZ,dt){
 // The two empty blue seats across the aisle are the player's. Allow
 // leaning over the sill, but keep the eye outside the occupied seat.
 const chosen=r.sign>0?1:-1
 const x=chosen*1.88-.245*cos(.1178)-.37*sin(.1178*chosen)
 const z=-.973-.245*sin(.1178*chosen)+.37*cos(.1178)
 const dx=r.seatX-x
 if(abs(dx)<.48){
    r.seatZ=max(r.seatZ,z+Math.sqrt(.48**2-dx*dx))
    if(!r.returning)r.walkZ=max(r.seatZ,r.walkZ)
 }
 const [caseX,caseZ]=rollerSlot(chosen)
 const roll=r.seatX-caseX
 if(abs(roll)<.511){
    r.seatZ=max(r.seatZ,caseZ+Math.sqrt(.511**2-roll*roll))
    if(!r.returning)r.walkZ=max(r.seatZ,r.walkZ)
 }
 const d=abs(r.seatX)
 if(d>3.071){
    const a=min(1,(d-3.071)/.996)
    const v=.816-.803*a*a*(3-2*a)
    r.seatZ=Math.min(r.seatZ,v)
    if(!r.returning)r.walkZ=Math.min(v,r.walkZ)
 }
 // Follow the gap around a case at walking speed. Keep the seat
 // approach continuous if a directional step hits the end of a case
 // or the passenger is already leaning into the clearance envelope.
 const vx=r.seatX-lastX,vz=r.seatZ-lastZ,length=Math.hypot(vx,vz)
 const limit=dt*(r.returning?2.772:1.97)
 if(length>limit){
    const ratio=limit/length
    r.seatX=lastX+vx*ratio;r.seatZ=lastZ+vz*ratio
    if(!r.returning){r.walkX=r.seatX;r.walkZ=r.seatZ}
 }
}

export function moveCabin(r,input,dt,yaw,trackYaw,sound){
   const {keys,taps}=input,k=code=>+keys.has(code)
   const x=k('KeyD')-k('KeyA')+(input.mx||0)
   const z=k('KeyW')-k('KeyS')+(input.mz||0)
   const speed=min(1,hypot(x,z))
   if(speed>.071){
      if(r.seat||r.returning){r.walkX=r.seatX;r.walkZ=r.seatZ;r.returning=false}
      r.guide=false;r.seat=false
      const a=yaw-trackYaw
      const v=dt*1.97/max(1,hypot(x,z))
      r.walkX=clamp(r.walkX+v*(sin(a)*z+cos(a)*x),-4.634,4.634)
      const gap=.383+.437*ease((3.945-abs(r.walkX))/.571)
      r.walkZ=clamp(r.walkZ+v*(-cos(a)*z+sin(a)*x),-gap,gap)
   }
   r.walkPower+=(speed-r.walkPower)*(1-Math.exp(-10*dt))
   r.walk+=speed*dt*8.8
   if(taps.has('Space')){
     r.seat=!r.seat
     const end=abs(r.seatX)>1.96?Math.sign(r.seatX):-r.sign
     r.walkX=r.seat?end*(abs(r.seatX)>4.46?4.614:4.185):end*4.243
     r.walkZ=r.seat?-.814:.28;r.returning=true
     r.guide=true
     sound('seat')
   }
   if(taps.has('KeyF')){
     r.guide=true;r.seat=false;r.walkX=0;r.walkZ=.382;r.returning=true
   }
   // Return from the ends of the car through the aisle. A seat request
   // is a short walk followed by a lateral step and a lowering of the eye.
   const clearing=r.returning&&!r.seat&&abs(r.seatX)>4.06&&r.seatZ<-.296
   const dx=clearing?0:r.walkX-r.seatX
   const aisle=r.returning&&abs(dx)>.11
   const lane=aisle?clamp(r.walkZ,-.324,.324):r.walkZ
   const dz=lane-r.seatZ
   const reach=hypot(dx,dz)
   const factor=min(1-Math.exp(-dt*(r.returning?9:21)),dt*2.772/max(.001,reach))
   const lastX=r.seatX,lastZ=r.seatZ
   r.seatX+=dx*factor;r.seatZ+=dz*factor
   clearCompanions(r,lastX,lastZ,dt)
   // Both centres are measured to the upright in the exported saloon.
   const endPost=r.seatX<0?-2.098:2.098
   const xOffset=r.seatX-endPost,gap=hypot(xOffset,r.seatZ)
   if(gap<.234){
      const phi=atan2(r.seatZ,xOffset)
      r.seatX=endPost+.234*cos(phi);r.seatZ=.234*sin(phi)
      if(!r.returning){r.walkX=r.seatX;r.walkZ=r.seatZ}
   }
   const guard=Math.sign(r.seatX)*(3.946-.128*(1.09-.331*r.how)/1.655)
   const margin=hypot(r.seatX-guard,abs(r.seatZ)-.624)
   if(margin<.211){
      const a=atan2(abs(r.seatZ)-.624,r.seatX-guard)
      r.seatX=guard+.211*cos(a)
      r.seatZ=Math.sign(r.seatZ)*(.624+.211*sin(a))
      if(!r.returning){r.walkX=r.seatX;r.walkZ=r.seatZ}
   }
   if(!clearing&&reach<.008)r.returning=false
 }
