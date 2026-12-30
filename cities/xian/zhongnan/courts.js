import {index} from '../../../src/engine/survey/data.js'

const {PI,abs,atan2,cos,hypot,max,min,sin}=Math

// OSM 479211671–679 and 479211681–690. The three irregular footprints
// use separate roof spans over one surveyed collision outline.
const courts=new Map([
  [2615.625,1349.4],[2697.625,1415.8],[2677.75,1416.2],[2657,1413.3],
  [2651.875,1413.3],[2642.5,1404.6],[2598.875,1414.9],[2680.5,1444.6],
  [2689.875,1448.6],[2625.5,1444.8],[2652.375,1479.9],[2645.25,1477.4],
  [2637.5,1468.9],[2640,1474.6],[2657.125,1477.6],[2662.625,1472.4],
  [2713.125,1482.6],[2712,1496.4],[2671.875,1490.4]
])

export function claimsZhongnan(f){
  return f.x>2597&&f.x<2720&&f.z>29590&&f.z<29898&&courts.has(f.pts[0])
}

function spans(p){
  if(p[0]===2657)return [[2663,29700.6,11.5,5.8,-.09],[2673.1,29706,17.6,8,1.481]]
  if(p[0]===2598.875)return [[2605.4,29759.6,15.3,9,1.19],[2617.6,29758.6,14.9,12.5,-.119]]
  if(p[0]===2645.25)return [[2643.2,29873.3,14.1,8.6,-.773]]
  const w=hypot(p[2]-p[0],p[3]-p[1]),d=hypot(p[4]-p[2],p[5]-p[3])
  const angle=atan2(p[3]-p[1],p[2]-p[0])+(w>d?0:PI*.5)
  return [[(p[0]+p[4])/2,(p[1]+p[5])/2,max(w,d),min(w,d),angle]]
}

// Place a threshold on the uphill side. A centre door repeated on both
// façades can lead out onto a drop of several metres.
function threshold(area,site){
  const bays=site.bays=max(2,Math.round(site.w/3.38))
  let best=Infinity
  for(const k of [-1,1])for(let i=0;i<bays;i++){
    const u=site.w*((i+.5)/bays-.5)
    const [a,b]=area.point(site,u*k,k*(site.d*.5+1.32))
    const height=abs(area.soil(a,b)-site.y)
    const cost=height+abs(u)*.079
    if(height>.28||cost>=best)continue
    site.front=k>0?0:2
    site.entry=i
    best=cost
  }
}

export function courtsAlongSteps(area){
  const houses=[]
  const {data}=area
  for(const f of data.buildings){
    if(!claimsZhongnan(f))continue
    const first=f.pts[0],y=courts.get(first)
    const floors=first===2713.125?3:[2677.75,2642.5,2671.875].includes(first)?2:1
    const eaves=floors*3.41+.24
    const wall=data.obstacle(f.pts,y,eaves+1.9)
    for(const [x,z,w,d,angle] of spans(f.pts)){
      const c=cos(angle),s=sin(angle)
      const rise=min(2.7,d*.246)
      const site=area.add('house',x,z,{angle,w,d,y,eaves,rise,floors})
      houses.push(site)
      area.plot(site,w+4.1,d+4.1)
      index(area.cuts,{...wall,x,z,w,d,c,s,y:y+.44,rise:0},10)
      const awning=area.block(site,0,0,w+.79,d+.79,eaves+rise,eaves-.18)
      awning.roofY=(a,b)=>y+eaves+rise*max(0,1-abs((b-z)*c-(a-x)*s)/(d*.5+.42))
      area.shelter(awning)
    }
  }
  for(const site of houses)threshold(area,site)
}
