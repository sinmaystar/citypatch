import {key} from '../../../src/engine/survey/data.js'

const {max,abs,hypot,cos,ceil,PI}=Math

// All vertices of the excavation are also 8 m terrain vertices. The
// diagonal follows the split in a terrain cell, not the radial kerb.
export const rim=[[-176,-80],[-112,-80],[-112,-72],[-152,-32],[-176,-32]]
export const below=(x,z)=>x>=-176&&x<=-112&&z>=-80&&z<=-32&&x+z<=-184
export const paved=(x,z)=>x>=-336&&x<=-104&&z>=-88&&z<=-16&&x+z<=-176

// A plane through the upper edge blends down to a level landing. Each
// tread uses its own pair of end heights across the width of the flight.
function stairs(grade,low,x,z,a,b,run,count){
 const width=hypot(a,b),ux=a/width,uz=b/width,depth=run/count
 const point=(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v]
 const h0=grade(x,z)-low,h1=grade(x+a,z+b)-low
 const top=(u,step)=>low+(h0+(h1-h0)*u/width)*(1-step/count)
 function tread(px,pz){
  const u=ux*(px-x)+uz*(pz-z),v=ux*(pz-z)-uz*(px-x)
  if(u<0||u>width||v<0||v>run)return low
  return top(u,ceil(v/depth))
 }
 return {width,run,depth,count,point,top,tread}
}

export function installCourt(data,trees){
 const grade=(x,z)=>data.grade(x,z)+.133
 const low=grade(-160,-55)-2.52
 const east=stairs(grade,low,-112,-72,-40,40,6*Math.SQRT2,22)
 const west=stairs(grade,low,-176,-35,0,-9,8.4,19)
 const north=stairs(grade,low,-161,-80,12,0,7,17)
 const flights=[east,west,north]
 const rails=[],beds=[],seats=[]
 function solid(x,z,w,d,y,h){
  data.obstacle([x-w,z-d,x+w,z-d,x+w,z+d,x-w,z+d],y,h)
 }
 function railing(x,z,a,b){
  const len=hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len
  rails.push({x,z,dx,dz,len})
  const s=dz*.145,t=dx*.145
  data.obstacle([x-s,z+t,x+s,z-t,a+s,b-t,a-s,b+t],low,max(grade(x,z),grade(a,b))-low+.97)
 }
 railing(-176,-32,-176,-35);railing(-176,-44,-176,-80)
 railing(-176,-80,-161,-80);railing(-149,-80,-112,-80)
 railing(-112,-80,-112,-72);railing(-176,-32,-152,-32)
 for(const flight of flights){
  for(const u of [0,flight.width]){
   const [x,z]=flight.point(u,0),[a,b]=flight.point(u,flight.run)
   railing(x,z,a,b)
  }
 }
 function planter(x,z,w,d,h,kind,y=grade(x,z)){
  beds.push({x,z,w,d,y,h})
  solid(x,z,w/2,d/2,y,h)
  if(kind)trees.push({x,z,y:y+h+.072,kind,h:kind==='pine'?6.44:w>6?8.6:3.76})
 }
 for(let i=0;i<=6;i++){
  const u=east.width*i/6
  const [x,z]=east.point(u,-1.68)
  planter(x,z,2.05,2.05,.82,'scholar')
  const [a,b]=east.point(u,1.3)
  planter(a,b,1.48,1.48,.55,null,east.top(u,3))
 }
 for(let i=0;i<6;i++){
  const [x,z]=east.point(east.width*(i+.5)/6,-3.1)
  planter(x,z,1.74,1.74,.62)
 }
 for(const x of [-326,-312,-298,-284,-270,-256,-242,-228,-214,-200]){
  for(const z of [-74,-24]){
   if(abs(x+228)<6||abs(x+326)<6&&z===-74)continue
   planter(x,z,7.2,3.05,.45,'scholar')
   const front=z===-74?z+2.25:z-2.25
   seats.push([x,front,grade(x,front),z===-74?0:PI])
   solid(x,front,1.44,.34,grade(x,front),.78)
   for(const dir of [-1,1])for(let i=0;i<3;i++){
    trees.push({x:x+dir*(i+.72),z,y:grade(x,z)+.49,kind:'shrub',h:.91+.22*cos(x+i)})
   }
  }
 }
 for(const x of [-313,-302,-287,-265,-250,-241,-195]){
  for(const z of [-35,-63]){
   if(abs(x+195)<1&&z===-63)continue
   planter(x,z,3.15,3.15,.49,'pine')
  }
 }
 // Low roadside ground may remain a single surface. Replace only the
 // short internal paths and bridges which otherwise span the stairwell.
 const inner=f=>f.left>=-336&&f.right<=-94&&f.top>=-90&&f.bottom<=-14&&
  (f.type===20||f.flags&1)&&!(f.flags&2)
 for(const x of [-330,-174]){
  const tile=data.tile(x,-55)
  if(tile.ways.some(inner))tile.ways=tile.ways.filter(f=>!inner(f))
 }
 for(const map of [data.lines,data.bridges]){
  for(let i=-6;i<=-2;i++)for(let j=-2;j<0;j++){
   const id=key(i,j),list=map.get(id)
   if(list?.some(inner))map.set(id,list.filter(f=>!inner(f)))
  }
 }
 function surface(x,z,y){
  if(!paved(x,z))return y
  if(!below(x,z))return max(y,grade(x,z))
  return max(east.tread(x,z),west.tread(x,z),north.tread(x,z))
 }
 return {id:'court',x:-212,z:-52,y:low,angle:0,grade,flights,rails,beds,seats,surface,
  land:(x,z,y)=>below(x,z)?low-.055:y}
}
