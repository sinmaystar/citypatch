import {face,position} from '../../heritage/layout.js'
import {spotSeed} from '../../../../src/engine/sampling.js'
import {browsing} from '../customers.js'
import titles from './inscriptions.json' with {type:'json'}
import trades from '../trades.json' with {type:'json'}

const counters={
  nuts:[.443,1.988],soup:[-.68,2.071],drink:[.24,2.211],
  dumpling:[.41,2.001],cake:[-.391,2.084],cold:[.428,2.114],bread:[-.647,1.991],beef:[.304,2.011]
}

export function refreshment(data,q,shop){
  const {z,name,w,angle,seed}=shop
  if(!counters[name]||z< -114)return
  const [u,d]=counters[name],half=Math.min(w-.95,1.207)
  const frame=face(shop,0)
  shop.counter={u,d,half}
  shop.shade=d+.064
  q.block(shop,u,d-.42,half,.42,1.02)
  const [a,b]=position(frame,u,d-1.237)
  q.staff.push({x:a,z:b,y:data.land(a,b),yaw:angle+Math.PI,role:'vendor',style:7+(seed>>>6)%2,seed})
  q.block(shop,u,(d-.85)/2,.422,(d-.85)/2,.936)
}

function deliveries(q,height){
  for(const [x,z,angle,hood] of [[-801.77,-46.42,3.244,true],[-799.97,-86.013,-1.516],[-787.54,-99.7,1.56]]){
    const cart={x,z,y:height(x,z),angle,seed:spotSeed(x*8,z*8),hood,delivery:true}
    const f=face(cart,0)
    cart.grade=[[-.537,-.452],[-.537,.452],[1.027,0]].map(pair=>height(...position(f,...pair))-cart.y)
    q.block(cart,0,0,1.319,.516,1.025)
    q.block(cart,.607,0,.616,.481,hood?1.888:1.362,1.025)
    q.add('carts',cart)
  }
}

const ash=0xc9c7b8,ruby=0x88332f,sky=0x597387,black=0x383840,pink=0xbe8981,mint=0xa6b7ad
function parking(q,height){
  for(const [x,z,angle,colour] of [
    [-811.62,-47.55,1.353,black],[-810.61,-47.32,1.296,ruby],[-809.6,-47.611,1.204,ash],
    [-780.34,-45.1,-1.303,pink],[-779.36,-45.3,-1.252,black],[-778.49,-45.27,-1.331,mint],[-777.41,-45.6,-1.41,ash],
    [-800.04,-91.39,.259,sky],[-799.91,-90.4,.325,pink],[-800.11,-89.37,.307,ruby],
    [-800.2,-103.81,-.218,black],[-799.97,-102.59,-.051,mint],
    [-787.54,-90.47,2.93,ash],[-787.71,-89.54,3.06,ruby],[-787.47,-88.44,3.093,sky]
  ]){
    const y=height(x,z),seed=spotSeed(x*11,z*23)
    const s={x,y,z,angle,seed,colour}
    s.grade=[-.526,.559].map(u=>height(...position(face(s,0),u,0))-y)
    q.block(s,0,0,.851,.287,1.045)
    q.add('parked',s)
  }
}

// OSM node 4516348989 is in the eastern forecourt. Set the counter back
// from the marker so the customer, the player and the queue can approach.
function forecourt(data,q,site,height){
  const point=data.places.find(([x,z,kind,name])=>kind==='restaurant'&&name===titles.boards.roast[0]&&
    x> -788&&x< -777&&z< -35&&z> -43)
  if(!point)return
  const [x,z]=point
  const y=height(x,z-2.13),seed=spotSeed(x*8,z*8)
  const booth=site.roast={x,z:z-2.13,y,angle:0,w:1.879,d:1.089,h:3.596}
  q.block(booth,0,0,booth.w+.09,booth.d+.086,booth.h)
  q.staff.push({x:x+.381,z:booth.z-.252,y,yaw:Math.PI,role:'vendor',style:7,seed})
  q.paths.push({from:[x-2.189,z+.272],to:[x+4.571,z+.197],height,spacing:1.567,
    waiting:0,kind:'market',street:titles.street,open:trades.opening,close:trades.closing})
}

export function errands(data,q,site){
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.276)
  forecourt(data,q,site,height)
  deliveries(q,height)
  parking(q,height)
  // Split at the road. The shortest straight path between opposing
  // counters can run through moving traffic even if all fixtures clear.
  const street=titles.street
  for(const side of [-1,1]){
    const row=site.food.filter(s=>(s.x+794)*side>0)
    browsing(data,q,row,height,street)
  }
  const {opening:open,closing:close}=trades
  for(const [from,to,spacing,social] of [
    [[-813.93,-52.72],[-799.91,-52.81],3.586,true],
    [[-788.46,-52.92],[-774.02,-52.84],4.149,true],
    [[-804.47,-108.38],[-805.19,-83.94],7.247,false],
    [[-784.69,-109.07],[-784.655,-82.18],6.141,true]
  ]){
    q.paths.push({from,to,height,spacing,social,kind:'market',street,open,close})
  }
}
