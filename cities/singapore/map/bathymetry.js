const {abs,hypot,min,max,sin,cos,floor}=Math
// The same coordinates are used for the mesh and for collectable placement.
// Interpolate the two half-metre triangles instead of sampling a smoother
// function than the actual rendered surface at steep banks.
function bed(sg,x,z){
 let y=sg.land(x,z)-sg.water(x,z)
 // Bedok's concrete jetty sits over a silty coastal shelf, about four
 // metres deep near the crossbar (NUS Nature in Singapore 17:e2024017).
 // Blend toward the synthetic bathymetry beyond the surveyed location.
 if(abs(x-6678)<341&&abs(z+3407)<423&&y<-.8){
   const u=max(-231,min(0,z+3347))
   const d=hypot(x-6703-.335*u,z+3347-u)
   const g=max(0,min(1,1-(d-44)/195))
   const shelf=-4.23-.0059*(z+3347)+.163*cos(.03*x-.023*z)
   y+=(max(y,shelf)-y)*g*g*(3-2*g)
 }
 const contour=.043*sin(1.17*x+.59*z)+.059*cos(.84*z-.43*x)+.025*sin(2.91*x-.89*z)
 return min(.37,y+contour*min(1,max(0,-y-.07)))
}
export function seaFloor(sg,x,z){
 const u=floor(2*x)*.5,v=floor(2*z)*.5
 const a=(x-u)*2,b=(z-v)*2
 const B=bed(sg,u+.5,v),C=bed(sg,u,v+.5)
 return a+b<=1?bed(sg,u,v)*(1-a-b)+B*a+C*b:bed(sg,u+.5,v+.5)*(a+b-1)+B*(1-b)+C*(1-a)
}
