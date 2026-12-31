import {doorStructure} from './lantern.js'
import {escalatorTraffic} from '../mall/layout.js'
import {block,solid} from '../mall/shape.js'
import {inside,levels,lawn,lobby,rectangle,rim,street,terrace,roof} from './decks.js'
import {segment} from './footprint.js'

const {max,min}=Math
const shops=[
  [1241,4673,1251,4767],[1254,4661,1313,4671],
  [1264,4680,1314,4692],[1264,4703,1282,4731],[1293,4703,1314,4731],
  [1328,4661,1339,4692],[1340,4661,1354,4692],
  [1328,4704,1379,4731],[1396,4679,1406,4765],
  [1255,4743,1259,4766],[1301,4743,1314,4766],[1328,4743,1379,4766],
  [1241,4786,1251,4859],[1264,4788,1298,4810],[1309,4788,1328,4810],
  [1349,4788,1379,4806],[1394,4789,1406,4819],
  [1263,4822,1309,4856],[1321,4822,1339,4838],[1361,4818,1392,4824],
  [1253,4865,1307,4870],[1310,4842,1324,4867]
]

function retailers(data,site){
  for(let i=0;i<shops.length;i++){
    const bounds=shops[i]
    const [l,t,r,b]=bounds
    const top=inside(lawn,r,t)?terrace:roof
    if(top===terrace&&b>lawn[3]){
      shop([l,t,r,lawn[3]],i,terrace)
      shop([l,lawn[3],r,b],i,roof)
    }else shop(bounds,i,top)
  }
  function shop(bounds,index,h){
    const [l,t,r,b]=bounds
    const ring=rectangle(l,t,r,b).reverse()
    block(data,(l+r)/2,(t+b)/2,r-l,b-t,street,h)
    site.stores.push({ring,index,top:h,walls:rim(ring)})
  }
}

export const returns=[
  [[1340,4659.875],[1340,4734]],
  [[1406.75,4734],[1340,4734]]
]
export const pavilion=rectangle(...lobby).reverse()

export function envelope(data,site){
  for(const wall of site.walls){
    const {x,z,span,door}=wall
    const garden=inside(lawn,x,z)
    const h=garden?terrace:roof
    wall.h=h
    solid(data,wall,0,0,span+.023,.28,door?street+3.79:street-2.1,h)
    if(garden)site.rails.push({...wall,y:h,parapet:true})
  }
  for(const f of site.doors){
    const width=min(f.span-1.12,f.door===1?11.8:7.2)
    const {span,depth,end}=f
    f.width=width
    doorStructure(data,f)
    f.low=min(street-.01,data.land(...end)+.176)
    for(const s of [-1,1]){
      solid(data,f,s*(span+width)/4,0,(span-width)/2+.03,.29,street-.56,street+3.82)
      if(f.door===4)solid(data,f,s*(span/2-.074),depth/2,.149,depth,street-1.3,street+.28)
    }
  }
  for(const ring of site.annexes)data.obstacle(ring.flat(),0,street+6.8,street-1.8)
  for(const wall of site.rails)solid(data,wall,0,0,wall.span,.109,terrace-.08,terrace+1.24)
  for(const [i,w] of [...rim(pavilion),...returns.map(v=>segment(...v))].entries()){
    const half=w.span/2
    const door=i===1||i===3?3.1:i===0?4.7:0
    for(const s of [-1,1])solid(data,w,s*(door+half)/2,0,half-door,.18,terrace,roof)
    if(door)solid(data,w,0,0,door*2,.18,terrace+3.2,roof)
    site.pavilions.push({...w,door})
  }
  retailers(data,site)
}

export function promenade(data,site){
  const paths=[]
  function path(i,from,to,spacing,indoor=true){
    paths.push({from,to,spacing,y:levels[i],kind:'market',open:10,close:22,
      seed:paths.length+70,social:true,indoor})
  }
  for(let i=1;i<=4;i++){
    const off=i===1?0:1.91
    path(i,[1247,4769.31],[1402,4769.31],6.82+off)
    path(i,[1399,4784.3],[1247,4784.3],5.49+off)
    path(i,[1320.75,4667],[1320.75,4770],6.6+off)
    path(i,[1274,4815.64],[1389,4815.64],6.67+off)
    path(i,[1335.41,4782.9],[1335.41,4812.75],4.56+off)
    if(i===4)continue
    path(i,[1387.77,4691.19],[1387.77,4766],5.2)
    path(i,[1256.52,4697.31],[1391.65,4697.31],6.23)
    path(i,[1358,4683.19],[1381,4683.19],4.2)
  }
  path(1,[1356.46,4832.63],[1340.4,4808.1],2.3)
  path(1,[1398.23,4667.8],[1387.2,4678.55],4.41)
  path(1,[1406,4776.12],[1364.4,4776.12],3.49)
  path(0,[1283.81,4733],[1283.81,4793],5.9)
  path(0,[1258,4772],[1366,4772],5.22)
  path(0,[1359,4784],[1261,4784],4.14)
  escalatorTraffic(site.runs,(f,from,to,spacing)=>{
    const deck={from,to,spacing,kind:'market',open:10,close:22,indoor:true,y:f.y,seed:141+f.i}
    paths.push(deck)
    return deck
  },()=>data.joy.powered,()=>4693.18)
  return paths
}

export function apron(f,x,z){
  const dx=x-f.x,dz=z-f.z
  const u=f.c*dx+f.s*dz,v=f.c*dz-f.s*dx
  if(v<-.07||v>f.depth+.002||Math.abs(u)>f.span/2+.01)return
  if(f.door===1)return street+(f.low-street)*min(1,max(0,(v-4.9)/(f.depth-4.9)))
  return street+(f.low-street)*max(0,v)/f.depth
}
