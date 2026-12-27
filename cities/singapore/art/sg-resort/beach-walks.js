// The street and the exhibition have separate vertical levels. Use
// actual plate or floor Y rather than pulling a destination to its roof.
const c=Math.cos(.646),s=Math.sin(.646)
const street=(u,v,y=2.149)=>[-3072.85+c*u-s*v,y,-2516.9083+s*u+c*v]
const upstairs=(u,v)=>street(33.742+u,-15.638+v,81.92)
const watch=(spot,look)=>{
 const [x,y,z]=upstairs(...spot),[u,,v]=upstairs(...look)
 return [x,y,z,Math.atan2(u-x,z-v)]
}
export const libraryWalks=[
 [[-52.,13.1],[-37,13.1],[-21,12.1],[-1,11.6],[23,12.4],[49.,14.3]],
 [[46.,21.3],[19.,21.3],[2.8,21.2],[-14.1,21.7],[-29.6,20.754],[-51.6,21.1]],
 [[-44.9,15.199],[-14.149,14.547],[14.561,14.464],[24.116,11.926],[24.8,1.33],[24.783,-12.322]],
 [[31.176,-13.62],[31.146,-1.246],[31.791,8.837],[35.826,18.137],[45.128,18.56]]
].map(path=>path.map(([u,v])=>street(u,v)))
// [x,y,z,yaw], look at the model rather than blocking its label.
export const visitors=[
 watch([-7.024,3.121],[-8.333,2.269]),  // old library
 watch([-1.915,5.773],[-2.658,6.883]),   // lighter
 watch([4.391,5.117],[4.326,6.658]),     // barrage
 watch([8.397,6.272],[17.,14.113]),     // skyline
 watch([-1.42,-6.968],[-1.712,-5.129])  // reception
]
// Short loop on the gallery side of the portico.
export const galleryWalk=[[-6.818,3.411],[-4.802,3.182],[-.471,3.247],[1.316,3.041],[5.589,3.286],[7.623,5.611]].map(([u,v])=>upstairs(u,v))
