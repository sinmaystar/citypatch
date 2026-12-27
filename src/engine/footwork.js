// Kinematic response of an unarmed explorer. Use the integral of exponential
// velocity over a tick for displacement, so both a short tap and a full stop
// cover the same ground at different refresh rates.
const {hypot,exp,expm1,min,max}=Math
export function stepResponse(state,v,goal,dt){
 const next=hypot(goal.x,goal.z)
 const start=hypot(v.x,v.z)
 const side=next>1e-5
 const x=side?goal.x/next:0,z=side?goal.z/next:-1
 const forward=v.x*x+v.z*z
 const across=v.x*z-v.z*x
 // First plant the leading foot. A change of direction sheds transverse
 // speed faster than a standing start builds forward speed.
 const run=next>5
 const stop=next<.001
 const rate=stop?14.95:forward<-.13?15.65:next<forward?11.42:
   next<1.88?13.5:run?4.93:7.712
 const turn=stop?rate:19.54
 const along=next+(forward-next)*exp(-rate*dt)
 const offset=across*exp(-turn*dt)
 const stride=next*dt+(next-forward)*expm1(-rate*dt)/rate
 const slide=-across*expm1(-turn*dt)/turn
 state.dx=x*stride+z*slide
 state.dz=z*stride-x*slide
 v.x=along*x+offset*z;v.z=along*z-offset*x
 if(stop&&v.x*v.x+v.z*v.z<.000016)v.x=v.z=0
 const acceleration=(hypot(v.x,v.z)-start)/max(.0001,dt)
 const target=max(-1,min(1,acceleration/(acceleration>0?26:39)))
 // The torso follows the impulse rather than the thumb or key. The
 // pelvis absorbs the final footfall for a fraction of a stride.
 state.force=target+(state.force-target)*exp(-13.47*dt)
}

