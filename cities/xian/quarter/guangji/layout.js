import {face,position} from '../../heritage/layout.js'
import {refreshment,errands} from './errands.js'
import {plant} from './plant.js'
import {spotSeed} from '../../../../src/engine/sampling.js'
import titles from './inscriptions.json' with {type:'json'}
import trades from '../trades.json' with {type:'json'}

const {atan2,hypot,min,max}=Math
const point=(ring,i)=>[ring.pts[2*i],ring.pts[2*i+1]]

function span([a,b],[c,d],y){
  return {x:(a+c)/2,z:(b+d)/2,angle:atan2(d-b,c-a),w:hypot(c-a,d-b)/2,y}
}

// The south wing has a pitched perimeter around a flat roof. Intersect
// the two long outer walls with the courtyard's south line. Use the same
// four planes to place a descending player and to cut the roof panels.
function roof(house,court){
  const {h,pts:p,baseY}=house
  const z=court.bottom,run=6.12,rise=2.16
  const end=(a,b)=>[p[a]+(p[b]-p[a])*(z-p[a+1])/(p[b+1]-p[a+1]),z]
  const corners=[point(house,0),point(house,2),end(4,6),end(0,10)]
  const edges=corners.map((a,i)=>face(span(a,corners[(i+1)%4],baseY),0))
  const hips=edges.map(({c,s},i)=>{
    const next=edges[(i+3)%4]
    const t=run/(1+c*next.c+s*next.s)
    const [x,z]=corners[i]
    return [x+t*(s+next.s),z-t*(c+next.c)]
  })
  house.roofY=(x,v)=>{
    if(v<z)return baseY+h
    let d=run
    for(const {site,c,s} of edges)d=min(d,(x-site.x)*s-(v-site.z)*c)
    return baseY+h-rise*(1-max(0,d)/run)
  }
  return {corners,hips,rise,run}
}

// Left to right as seen from the street. Keep the frontage, counter
// apron and door clearance on the same datum as each surveyed wall.
function row(data,q,site,wall,names){
  site.rows.push(wall)
  wall.posts=[]
  const frame=face(wall,0)
  const widths=names.map(name=>name==='pastry'||name==='cloth'?2:1)
  const span=(wall.w*2-.74)/widths.reduce((a,b)=>a+b)
  let x0=-wall.w+.37
  for(const [i,name] of names.entries()){
    const bays=widths[i]
    if(i)wall.posts.push(x0)
    const [x,z]=position(frame,x0+bays*span/2,0)
    x0+=bays*span
    const y=data.land(x,z)+.068,seed=spotSeed(x*8,z*8)
    const h=site.y+site.bot-y,angle=wall.angle,w=bays*span/2-.069
    const s={x,z,y,h,w,seed,angle,name}
    const menu=titles.food[name]
    q.block(s,0,.143,w,.155,h-.38)
    if(menu){
      const dish=trades.dishes.findIndex(([item])=>item===menu)
      const kind=trades.dishes[dish][3]
      const shade=.942+.113*(seed%5),lintel=2.79+.083*(seed%3)
      const food={...s,id:'guangji',dish,kind,shade,lintel,title:dish}
      refreshment(data,q,food)
      q.block(s,0,food.shade/2,w,food.shade/2,lintel+.038,lintel-.6)
      q.add('shops',food)
      site.food.push(food)
    }else site.stores.push(s)
  }
}

// Set the two trees back from the entrance, keeping the crossing and
// its approach lights in the ordinary street plan.
export function forecourt(x,z,r){
  return x> -809-r&&x< -779+r&&z> -53-r&&z< -43+r
}

export function installGuangji(data,q){
  const tile=data.tile(-794,-96)
  // Relation 17351237. Keep the cut ground floors, inner ring and
  // collision bins. Only move the render job out of the generic block.
  const house=tile.buildings.find(f=>f.left===-816.125&&f.top===-129.625)
  if(!house?.arcade)return
  tile.buildings=tile.buildings.filter(f=>f!==house)
  const [court]=house.innerRings,[west,east]=house.arcade
  const {x,z,h,bot}=house,y=data.base(house)
  const site={x,z,y,h,bot,house,court,roof:roof(house,court),plant:plant(q,y,h),
    rows:[],stores:[],food:[],walls:[],passages:[],soffits:[]}
  const w=i=>point(west,i),e=i=>point(east,i)
  // The two long sides of a tunnel run in opposite directions. A positive
  // offset always points out of the building and into the public space.
  for(const [a,b,c,d] of [[w(7),w(0),e(5),e(6)],[w(3),w(4),e(1),e(2)]]){
    site.passages.push(span(a,b,y),span(c,d,y))
    site.soffits.push([a,b,c,d].map(([x,z])=>[x,bot,z]))
  }
  function front(a,b,c,d,left,right,kind){
    const wall={...span(a,d,y),kind,opening:span(b,c,y)}
    site.walls.push(wall)
    row(data,q,site,span(a,b,y),left)
    row(data,q,site,span(c,d,y),right)
  }
  front(w(6),w(7),e(6),e(7),['tea','pastry'],['cloth','fruit'],'avenue')
  front(e(4),e(5),w(0),w(1),['noodle','bun'],['nuts','tailor'],'inside')
  front(w(2),w(3),e(2),e(3),['hardware','soup'],['cold','grill'],'lane')
  front(e(0),e(1),w(4),w(5),['stew','cake','bread'],['deli','repair','dairy'],'rear')
  for(const [a,b,names] of [
    [w(1),w(2),['drink','fruit','door','cake','dumpling','sweet']],
    [e(3),e(4),['market','bread','door','tea','pharmacy','beef']]
  ]){
    const wall={...span(a,b,y),kind:'side'}
    site.walls.push(wall)
    row(data,q,site,wall,names)
  }
  for(const [x,z,h,kind] of [[-805.47,-48.7,8.23,'scholar'],[-784.45,-46.56,9.47,'plane']]){
    const y=data.land(x,z)
    q.trees.push({x,z,y,h,kind})
    q.add('pits',{x,z,y,h,angle:0,seed:2})
  }
  errands(data,q,site)
  q.add('guangji',site)
}
