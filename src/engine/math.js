import * as T from 'three'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const ease=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt))
export const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
export const dir=(a,p=0)=>V(Math.sin(a)*Math.cos(p),Math.sin(p),-Math.cos(a)*Math.cos(p))
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const rnd=(a,b)=>a+Math.random()*(b-a)
