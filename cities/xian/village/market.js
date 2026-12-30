import {lane} from './plan.js'

export const bay=5.82
const count=10
export const arcadeStart=19.11,arcadeWidth=4.64,arcadeEnd=arcadeStart+count*bay
export const eave=4.014,arch=.526
export const profile=t=>eave+arch*(1-t*t)

// The arcade runs down the centre of the gap, leaving two pedestrian
// lanes and the surveyed road at each end. The z axis points west.
function arcade(area){
  const w=arcadeWidth,d=count*bay
  const s=area.site('arcade',arcadeStart+d/2,lane,w,d,Math.PI/2,{count})
  for(let i=0;i<=count;i++)area.block(s,0,d/2-i*bay,.34,.34,eave)
  const roof=area.block(s,0,0,w,d,profile(0),eave-.144)
  area.shelter(roof)
  roof.roofY=(x,z)=>{
    const t=(Math.cos(s.angle)*(x-s.x)+Math.sin(s.angle)*(z-s.z))*2/w
    return s.y+profile(t)
  }
  return s
}

export function market(area){
  const shelter=arcade(area)
  for(const [u,v,w,h,sag,drop] of [
    [9.27,-37.28,11.1,6.23,.85],
    [25.2,-37.28,11.1,5.93,.93,true],
    [45.51,-37.32,10.74,5.66,.744,true],
    [68.81,-37.2,10.68,5.98,1.09,true]
  ])area.site('span',u,v,w,.27,Math.PI/2,{h,sag,drop,y:shelter.y})
  // Lower handcarts occupy breaks in the column line. Keep a clear
  // crossing opposite both side passages and a bay for the food kiosk.
  for(const [trade,u,v,facing,w] of [
    ['drinks',16.13,-37.72,.953,2.016],['skewers',12.98,-40.964,.149,2.12],
    ['cold',14.31,-33.14,1.98,2.26],['donut',22.46,-36.64,0,2.11],
    ['hot',28.03,-37.94,2,2.36],['pancake',33.16,-36.63,0,1.79],
    ['bread',46.44,-37.91,2,2.24],['fruit',51.23,-36.59,0,2.51],
    ['skewers',57.24,-37.91,2,1.84],['nuts',67.95,-36.61,0,2.22],
    ['drinks',75.11,-37.79,3,1.93]
  ]){
    const s=area.site('cart',u,v,w,.828,facing*Math.PI/2,{trade,seed:Math.round(33*u)})
    area.block(s,0,0,s.w,s.d,.93)
    area.block(s,0,0,s.w+.063,1.143,2.055,1.917)
    area.attendant(s,0,-.753,6,23,s.seed%2?7:8)
  }
  for(const [u,v,w,d,cane] of [[10.174,-38.156,1.933,.536,true],[11.996,-33.876,1.532,.671,false]]){
    const s=area.site('barrow',u,v,w,d,cane?0:Math.PI,{cane})
    area.block(s,0,0,w,d,cane?1.26:1.12)
    if(cane)area.attendant({...s,angle:s.angle+Math.PI/2},0,-1.434,7,21,7)
    else area.attendant(s,0,-.791,7,21,8)
  }
  const rack=area.site('rail',6.264,-38.132,1.926,.429)
  area.block(rack,0,0,rack.w,rack.d,1.247)
  area.attendant({...rack,angle:rack.angle+Math.PI/2},0,-1.407,7,21,6)
  area.route(5.83,-36.841,14.32,-36.53,2.96)
  for(const sign of [-1,1]){
    area.route(4.25,lane+sign*2.43,81.16,lane+sign*2.33,1.92)
    area.paths.at(-1).social=true
    area.route(6.07,lane+sign*1.57,12.73,lane+sign*1.65,1.42)
    area.route(sign<0?34.06:21.11,lane+sign*3.41,76.16,lane+sign*3.25,3.07)
  }
}
