// Paths in the local frame of the North Bridge Road arcade.
const hotel={x:-3040.499417965,z:-2174.80863243,a:.976}
const frame=(x,z,a)=>(u,b)=>[x+u*Math.cos(a)+b*Math.sin(a),z-u*Math.sin(a)+b*Math.cos(a)]
const convert=frame(hotel.x,hotel.z,hotel.a)
export const north=frame(...convert(47.031,-152.665),hotel.a+Math.PI-.0453)
export const routes={}
for(const side of [-1,1]){
 const points=[[3.146,-2.911],[3.124,-.293],[3.038,1.557],[3.277,2.886],[2.51,2.927],[.371,2.952],[-2.303,2.952],
       [-3.514,2.974],[-3.466,4.842],[-1.614,4.855],[1.78,4.871],[3.466,4.877]]
 const path=points.map(([x,y])=>north(side*(15.327+x),-8.779-y))
 const key=side===1?'West':'East'
 routes['Stair'+key]={Y:2.173,path}
 routes['Down'+key]={Y:6.61,path:[...path].reverse()}
}
