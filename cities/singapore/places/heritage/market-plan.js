// Public alley coordinates in the same local chart as sg-pagoda, then 
// rotate onto the slightly skew row identified by the four OSM parcels.
import {frame} from '../botanic/botanic-kit.js'
const {hypot,PI,abs}=Math
const street=frame(-4218,2.106,-945,.52328)
const datum=street(44.788,.042,3.881)
export const M=frame(...datum,street.angle+.0141)
export const fromMarket=(u,v)=>{const [x,,z]=street(u,0,v);return M.at(x,z)}
export const onMarket=(x,z)=>{const [X,,Z]=M(x,0,z);return street.at(X,Z)}
const junction=[142646,142638,142632,142626]
export const rowStops=[15.274,22.018,28.357]
export const front=[.204,1.528,4.342,5.961,6.997,8.455,10.666,11.846,14.653,16.144,18.086,19.32,20.379]
export const side=[.337,1.669,2.261,4.689,5.864,7.104,8.327,10.79,12.476,14.764]
export const glassSides=[
 {x:0,z:1.667,a:0,p:front,doors:[1,7]},
 {x:.093,z:0,a:PI/2,p:side,doors:[2,6]}
]
export const piers=[.027,5.919,10.636,15.138,20.444]
export const pergola=[.066,4.968,8.512,14.487]
// Permanent wayfinding matches the bilingual shop fascia.
export const stations={
 gift:{id:'gift',x:2.717,short:'茶礼',en:'GIFTS'},
 press:{id:'press',x:4.52,short:'套印',en:'PRINT'},
 bar:{id:'bar',x:15.782,short:'鲜奶茶',en:'MILK TEA'}
}
// The two front doors and the two Trengganu Street doors lead to the
// same shop. House numbers descend along +X. From Pagoda Street +X is
// the visitor's LEFT. From the return facade +Z is the visitor's RIGHT.
const {gift,press,bar}=stations
function direct(side,n,...to){
 const {x,z,p,doors}=glassSides[side],i=doors[n]
 const t=(p[i]+p[i+1])/2
 return {x:side?x:x+t,z:side?z+t:z,to,approach:side?[-3.743,z+t]:[x+t,-.841]}
}
export const entries=[
 direct(0,0,gift,press),direct(0,1,bar),direct(1,0,gift),direct(1,1,press)
]
export const fascia=[
 {no:51,door:entries[0],zh:gift.short+' · '+press.short,en:gift.en+'  &  '+press.en},
 {no:49,zh:'花间茶集',en:'PAGODA  HOUSE'},
 {no:47,door:entries[1],zh:bar.short+' · 取餐',en:bar.en+'  &  PICKUP'},
 {no:45,zh:'茶器小铺',en:'TEAWARE'}
]
// On the side pilaster point left around the corner to the tea counter,
// right to the two doors on this return. On the street-facing pilaster,
// point towards the numbered entrance on that same frontage.
export const directories=[
 {x:piers[1],z:-.036,a:PI,width:.333,route:[1,0,0]},
 {x:-.165,z:.181,a:PI/2,width:.366,route:[1,2,3]}
].map(q=>({...q,lines:q.route.map((j,i)=>{
 const point=entries[j]
 const [x,z]=point.approach
 const right=(x-q.x)*Math.cos(q.a)+(z-q.z)*Math.sin(q.a)
 return {site:[bar,gift,press][i],dir:Math.sign(right)}
})}))
// Chair positions are paired with sitting directions for the pose system.
export const rounds=[
 [-1.461,1.36],[-1.491,6.544],[-1.504,11.784],
 [8.132,3.343],[11.238,3.479],[18.693,3.519],
 [8.037,10.264]
]
export const cases=[
 // Tall shelving is stocked individually. Keep the full internal aisle.
 [2.044,12.173,2.915,.61,2.472],[5.371,12.189,3.185,.59,2.497],[8.891,12.049,2.871,.656,2.58],
 [7.119,8.426,.574,2.821,1.346],[8.032,6.51,2.847,.662,1.293],
 [9.405,1.997,2.134,.507,1.163],[18.213,2.044,3.208,.542,1.196],
 [20.028,6.179,.552,3.571,2.332]
]
export const beds=[[-2.924,.693,.43,.865],[-2.91,2.264,.437,1.147],[-2.901,5.643,.479,.936],
 [-2.913,7.535,.461,1.614],[-2.941,11.62,.462,2.583],[-2.94,13.831,.462,.879],
 [-.547,.683,.425,.826],[.509,2.27,.467,.541],[5.446,2.351,.427,.513],[11.236,2.221,.511,.433],
 [19.676,4.966,.542,.535],[7.203,12.105,.419,.475]]
// x, z, width, depth, top. Every item in this inventory has a matching
// physical body. Doors are permanently passable from every direction.
export const islands=[
 // Leave 1.163 m to the rear press, through the gap by the first pier.
 [3.06,6.283,3.004,1.108,.977],[4.522,11.202,2.39,1.032,.872],
 [15.634,9.559,7.784,1.096,1.003],[15.731,11.924,7.904,.804,1.126],
 [20.044,10.545,.675,3.456,2.754],[10.01,9.245,.625,2.094,1.349],
 [13.534,6.598,2.108,.803,1.12],[17.656,6.581,2.549,.845,1.089],
 [1.068,6.467,.789,1.293,1.028]
]
export function reserveHouse(sg){
 if(sg.pagodaHouse)return sg.pagodaHouse
 const l=junction.map(i=>sg.buildings[i])
 if(!l.every((f,i)=>f&&hypot(...M.at(f.x,f.z).map((v,j)=>v-(j?7.49:[2.947,8.31,12.942,17.811][i])))<.667))return
 const props=[]
 const rectangle=(x,z,w,d,h=3.596,y=0,bot=0)=>{
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,b])=>{
     const [u,,v]=M(x+a*w/2,0,z+b*d/2);return[u,v]
   })
   const f=sg.obstacle(pts,M.y+y,h,bot)
   props.push(f)
   return f
 }
 for(const f of l){
   sg.customBuildings.add(f)
   f.bot=3.48;f.baseY=M.y;f.h=10.536
 }
 rectangle(W/2,D/2,W+.013,D,.131,-.131).platform=true
 rectangle(-1.694,7.422,3.429,15.584,.122,-.155).platform=true
 rectangle(-4.879,7.451,3.046,15.941,.121,-.153).platform=true
 rectangle(-1.491,7.293,3.174,14.635,3.472,0,2.954)
 rectangle(W/2,13.802,W,2.289)
 rectangle(W-.113,6.835,.226,13.67)
 for(const s of glassSides){
    const {p,a}=s
    const wall=(start,end)=>{
      const l=end-start+.089,t=(start+end)*.5
      if(a)rectangle(s.x,s.z+t,.117,l,2.829)
      else rectangle(s.x+t,s.z,l,.121,2.821)
    }
    let from=p[0]
    for(const i of s.doors){
       wall(from,p[i]);from=p[i+1]
    }
    wall(from,p.at(-1))
 }
 for(const u of piers)rectangle(u,.136,.478,.521)
 for(const v of pergola){
    rectangle(-3.002,v,.172,.181,3.18)
    if(v>.5)rectangle(-.239,v,.172,.181,3.18)
 }
 for(const x of [5.954,10.61,15.16])for(const v of [6.608,12.686])rectangle(x,v,.459,.461)
 for(const [x,z,w,d,h] of [...cases,...islands])rectangle(x,z,w,d,h)
 for(const [x,z] of rounds){
   rectangle(x,z,.695,.709,.739)
   for(const s of [-1,1])rectangle(x+s*.663,z,.471,.464,.81)
 }
 for(const [x,z,w,d] of beds)rectangle(x,z,w,d,.664)
 // The racks and the signboard at the corner are deliberately off the
 // original axis of the public walk, including its two abreast clearance.
 rectangle(-.846,-.286,.584,.502,1.012)
 rectangle(-3.301,12.692,.351,1.782,1.167)
 rectangle(4.618,3.78,.851,.851,1.31)
 rectangle(1.027,10.974,.867,.905,1.185)
 rectangle(6.348,3.49,.534,1.681,1.425)
 return sg.pagodaHouse={props,leaves:[],doors:[],agents:[],details:{},motion:[],staff:{},timer:0}
}
const W=20.478,D=14.911
export function roomSpot(x,z){
 const [u,v]=M.at(x,z)
 return u> -3.14&&u<20.53&&v>.092&&v<14.97
}

