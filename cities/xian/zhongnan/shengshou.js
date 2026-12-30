import {climb,trail} from './flights.js'
import {bench,hall,piece,rail,solid,visitors} from './structures.js'

const {PI}=Math
const pagoda={x:1445.26,z:28108.05,angle:-.087,y:971.46}
const court=[1452.125,28116.875]
const fork=[1093.375,28099.875]

function tower(area){
  bench(area,pagoda,-10.96,11.24,-13,10.24,13)
  const base=piece(area,pagoda,'pagoda',0,0)
  solid(area,base,0,0,8.43,8.43,.86)
  for(const [width,y,top] of [[6.93,.86,8.56],[5.92,8.56,13.38],[4.85,13.38,18.28],[3.84,18.28,23]]){
    solid(area,base,0,0,width,width,top,y)
  }
  rail(area,pagoda,[[-10.75,-11.52],[-10.75,-12.78],[6.57,-12.78]])
  rail(area,pagoda,[[9.73,-12.78],[11.03,-12.78],[11.03,10.01],[8.97,10.01]])
  rail(area,pagoda,[[4.91,10.01],[2.49,10.01]])
  rail(area,pagoda,[[-.54,10.01],[-6.46,10.01]])
  rail(area,pagoda,[[-9.75,10.01],[-10.75,10.01],[-10.75,-7.89]])
  visitors(area,pagoda,-8.14,-7.64,-8.14,8.46)
  visitors(area,pagoda,-5.91,6.43,7.84,6.43)
}

// Projected wings south and north of the pagoda. Bench each footprint
// independently rather than flattening the intervening hillside.
function wings(area){
  const south={x:1451.71,z:28138.59,y:969.18,angle:-.211}
  const west={x:1428.37,z:28132.21,y:976.27,angle:.014}
  const north={x:1480.58,z:28060.53,y:969.51,angle:-.125}
  const at=(s,u,v)=>[...area.point(s,u,v),s.y]
  const old={glaze:'plain',overhang:.49,aged:true}
  bench(area,south,-9.5,9.5,-7,5,16)
  hall(area,south,0,0,13.74,6.41,4.25,2.31,{...old,bays:5})
  area.path([at(pagoda,1,10.24),at(south,0,-7)],2.03,'ridge',2)
  bench(area,west,-4.05,6.58,-6,6,13)
  hall(area,west,0,0,7.57,5.44,3.82,1.94,{...old,angle:west.angle-PI*.5})
  area.path([at(pagoda,-8.1,10.24),at(west,4.72,-6)],1.74,'ridge',2)
  bench(area,north,-18.07,18.07,-3.44,6.42,20)
  hall(area,north,0,0,32.93,3.64,5.63,1.74,{...old,bays:9,angle:north.angle})
  climb(area,[at(pagoda,8.15,-13),[1460.73,28087.74],[1461.04,28076.1],
    at(north,-18.07,4.87)],1.72,2)
  visitors(area,north,-16.37,4.82,16.37,4.82)
}

function gate(area,entry){
  const [x,z,y]=entry
  const front={x,z,y,angle:-1.669}
  bench(area,front,-3.94,3.94,-2.49,2.49,6)
  const portal=piece(area,front,'timberGate',0,0,{w:5.74,d:2.71})
  for(const k of [-1,1]){
    solid(area,portal,k*2.19,0,1.37,2.41,3.59)
  }
  area.roof(portal,0,0,6.78,3.79,4.86,2.65)
  const lodge={x:1696.78,z:28095.3,y:902.68,angle:-.043}
  bench(area,lodge,-6.76,6.76,-8.24,10.69,11.5)
  hall(area,lodge,0,0,10.56,13.27,4.26,2.69,{angle:lodge.angle,glaze:'plain',aged:true,overhang:.52})
}

export function shengshou(area){
  const {data}=area
  const foot=trail(data,court,[1752.625,28122.75])
  foot[0]=[...foot[0],pagoda.y,3.11]
  foot[8]=[...foot[8],904.08,3.44]
  foot[10]=[...foot[10],data.grade(...foot[10])+.065,5.42]
  climb(area,foot.slice(0,9),2.1)
  climb(area,foot.slice(8),2.1)
  const traverse=trail(data,fork,court,1326.375)
  traverse[0][2]=data.grade(...fork)+.065
  traverse[44]=[...traverse[44],pagoda.y,2.35]
  climb(area,traverse.slice(0,45),1.6,0)
  const west=trail(data,[1442.5,28809],fork)
  west[0]=[...west[0],data.grade(...west[0])+.065,5.43]
  west.at(-1)[2]=traverse[0][2]
  climb(area,west,1.6,0)
  tower(area)
  wings(area)
  gate(area,foot[8])
}
