import {spotSeed} from '../../../src/engine/sampling.js'
import {fixture} from './plan.js'

export function planter(area,x,z,w,angle=0){
  const s=fixture(area,'planter',x,z,w,.94,.51,angle)
  const n=Math.ceil(w/.93)
  for(let i=0;i<n;i++){
    const [a,b]=area.point(s,w*((i+.5)/n-.5),0)
    area.trees.push({x:a,y:s.y+.45,z:b,h:.7+.35*Math.cos(2*i+1),kind:'shrub'})
  }
}

function booth(area,x,z,angle,name){
  const w=3.23,d=2.29
  const s=area.add('booth',x,z,{w,d,angle,name})
  for(const side of [-1,1])area.block(s,0,side*.877,w,.536,1.034)
  for(const side of [-1,1])for(const v of [-.889,.889])area.block(s,side*1.507,v,.121,.121,2.715)
  area.roof(s,0,0,3.65,2.76,3.036,2.31)
  return {x,z,y:s.y,role:'vendor',seed:spotSeed(x*16,z*16),style:name==='teaHouse'?7:8,yaw:angle+Math.PI}
}

export function court(area){
  const staff=[booth(area,-129.9,1832.37,0,'drinks'),booth(area,-119.3,1841.85,Math.PI,'teaHouse'),
    booth(area,-129.9,1892.67,Math.PI,'sweets')]
  area.vendorLimit=staff.length
  area.vendors=(visible,eye,hour)=>{
    if(hour<10||hour>=22)return
    for(const p of staff)if((p.x-eye.x)**2+(p.y-eye.y)**2+(p.z-eye.z)**2<33**2)visible.push(p)
  }
  for(const [x,z,side] of [[-130.6,1841.81,-1],[-119.3,1832.41,1],[-130.6,1883.13,1],[-119.3,1892.8,-1]]){
    planter(area,x,z-side*1.77,4.83)
    for(const dx of [-1.18,1.18])fixture(area,'table',x+dx,z,1.86,.79,.88)
  }
  for(const [x,z] of [[-182,1828.3],[-178.21,1849],[-178.21,1864],[-182,1876],
    [-148.46,1816],[-152.4,1828.43],[-148.46,1860.4],[-152.4,1873.12]]){
    planter(area,x,z,1.94,Math.PI/2)
  }
  for(const z of [1802,1819,1856,1870,1904,1923]){
    planter(area,-101.25,z,6.2,Math.PI/2)
    fixture(area,'bench',-102.36,z,2.54,.61,.912,Math.PI/2)
    fixture(area,'bin',-102.4,z+2.14,1.141,.537,1.12,Math.PI/2)
  }
  for(const z of [1837,1888])for(const dir of [-1,1]){
    const name=z===1837?'retail':'food'
    fixture(area,'directory',-108.23,z+dir*4.79,1.12,.262,2.08,-Math.PI/2,{name})
    for(const d of [2.073,4.06,7.05])fixture(area,'bollard',-101,z+dir*d,.292,.292,.77)
  }
}
