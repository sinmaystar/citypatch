// The OSM strip under the wheel defines its horizontal axis. All lengths
// are metres, times seconds. The capsule centre approaches the boarding
// platform at phase zero and rises on the east side of the wheel.
export const FLYER=Object.freeze({
 x:-2100.59375,y:2,z:-1593.40625,angle:.663,
 hub:90,radius:73,count:28,period:1800,floor:-1.421,platform:15.579,
 lobby:-67.2,lobbyZ:-2.4,stair:-51.36,landing:-17.76,lane:-6.32
})
export const TAU=Math.PI*2
export const OMEGA=TAU/FLYER.period
export const PITCH=TAU/FLYER.count
const c=Math.cos(FLYER.angle),s=Math.sin(FLYER.angle)
export function stationWorld(out,x,y,z){
 return out.set(FLYER.x+c*x+s*z,FLYER.y+y,FLYER.z-s*x+c*z)
}
export function stationLocal(out,p){
 const x=p.x-FLYER.x,z=p.z-FLYER.z
 return out.set(c*x-s*z,p.y-FLYER.y,s*x+c*z)
}
export function cabinPosition(out,a){
 return out.set(FLYER.radius*Math.sin(a),FLYER.hub-FLYER.radius*Math.cos(a),0)
}
