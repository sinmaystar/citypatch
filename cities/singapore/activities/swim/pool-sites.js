// Elevated basins retain their own reference level. A query in the hotel
// below one of them must continue to see the street, never a water column.
import sky from '../../art/sg-resort/sky-pool.json' with {type:'json'}
import {hotelPoint,hotelAxis} from '../../places/heritage/raffles-plan.js'
const {abs,min,max,sin,cos}=Math
const poolCentre=hotelPoint(-.427,-85.795)
function plan(id,data){
 const {sections,origin:[cx,,cz],rotationY,water,bed,deck}=data
 const c=cos(rotationY),s=sin(rotationY)
 const start=sections[0][0],end=sections.at(-1)[0]
 const radius=abs(end-start)*.804+24
 const width=sections[0][2]-sections[0][1]
 function point(u,b,y=deck){return {x:cx+u*c+b*s,y,z:cz-u*s+b*c}}
 function local(x,z){
    x-=cx;z-=cz
    const u=x*c-z*s,b=x*s+z*c
    return {u,b,v:b-edge(u)}
 }
 function edge(u){
    let k=1
    while(k<sections.length-1&&u>sections[k][0])k++
    const a=sections[k-1],b=sections[k]
    return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])
 }
 function at(x,z){
    if(abs(x-cx)>radius||abs(z-cz)>radius)return false
    const u=(x-cx)*c-(z-cz)*s
    if(u<start||u>end)return false
    const v=(x-cx)*s+(z-cz)*c-edge(u)
    return v>=0&&v<=width
 }
 function top(x,z){
    const {u,v}=local(x,z)
    if(u<start||u>end)return 209
    if(v<0||v>width+9.71)return 209
    return v<=width?bed:deck
 }
 return {...data,id,cx,cz,c,s,radius,start,end,width,point,local,edge,at,top}
}
export const infinity=plan('SkyPark',sky)
export const terrace=plan('Raffles',{origin:[poolCentre.x,2,poolCentre.z],rotationY:hotelAxis-.014,water:12.968,deck:13.102,bed:11.713,sections:[[-4.01,-9.915,9.915],[4.01,-9.915,9.915]]})
export const pools=[terrace,infinity]
export function inPool(p){
 const pool=p.y>195?infinity:p.y>11.37&&p.y<49?terrace:null
 return pool&&pool.at(p.x,p.z)?pool:null
}
export function waterAt(g,p){
 return (g.sg&&inPool(p)?.water)??g.sg?.water?.(p.x,p.z)??0
}
export function siteBarriers(sg){
 const park=sg.buildings[infinity.key]
 if(park?.name!=='SkyPark')return
 // The building remains a single map feature. Its cap is evaluated in
 // the pool's frame, retaining the guard against cuts from below.
 park.roofY=infinity.top
 const {point,edge,sections,stairs,start,deck}=infinity
 const wall=(pts,y,height,bot=0)=>{
    const ring=[]
    for(const [u,b] of pts){
       const {x,z}=point(u,edge(u)+b);ring.push(x,z)
    }
    return sg.obstacle(ring,y,height,bot)
 }
 for(let i=1;i<sections.length;i++){
   const u=sections[i-1][0],v=sections[i][0]
   // Contain the swimmer on the city side. The edge is deliberately
   // low in the camera so the horizon runs directly into the water.
   const lip=wall([[u,-.29],[u,-.068],[v,-.068],[v,-.29]],209,1.024,.035)
   lip.noLens=true
 }
 // Omit beds in front of each of the six handrail pairs. The gaps
 // between adjoining rows are walkable, also when coming out wet.
 for(let j=0;j<96;j++){
    const x=start+1.392+1.532*j
    if(stairs.some(u=>abs(x-u)<1.5))continue
    for(let k=0;k<2;k++){
       if(k&&j%7<2)continue
       const b=k?16.976:12.677
       wall([[x-.389,b-.993],[x+.389,b-.993],[x+.389,b+.989],[x-.389,b+.989]],209,.852,.142)
    }
 }
 for(const x of stairs)for(const s of [-1,1]){
    const p=x+s*.374
    wall([[p-.031,10.551],[p+.031,10.551],[p+.031,10.971],[p-.031,10.971]],209,.886,.092)
 }
 for(const [u,b] of [[-84,10.39],[-64.6,10.39],[-38,10.39],[-10,10.39],[15,10.39],[39,10.39]]){
   const a=point(u,b+edge(u))
   sg.landmarkLamps.push([a.x,deck+.161,a.z,.611,2,0,8.541])
 }
}
