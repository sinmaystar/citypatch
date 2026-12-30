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

function deliveries(q,height,sites){
  for(const [x,z,angle,hood] of sites){
    const cart={x,z,y:height(x,z),angle,seed:spotSeed(x*8,z*8),hood,delivery:true,street:titles.street}
    const f=face(cart,0)
    cart.grade=[[-.537,-.452],[-.537,.452],[1.027,0]].map(pair=>height(...position(f,...pair))-cart.y)
    q.block(cart,0,0,1.319,.516,1.025)
    q.block(cart,.607,0,.616,.481,hood?1.888:1.362,1.025)
    q.add('carts',cart)
  }
}

const ash=0xc9c7b8,ruby=0x88332f,sky=0x597387,black=0x383840,pink=0xbe8981,mint=0xa6b7ad
function parking(q,height,sites){
  for(const [x,z,angle,colour] of sites){
    const y=height(x,z),seed=spotSeed(x*11,z*23)
    const s={x,y,z,angle,seed,colour}
    s.grade=[-.526,.559].map(u=>height(...position(face(s,0),u,0))-y)
    q.block(s,0,0,.851,.287,1.045)
    q.add('parked',s)
  }
}

// Delivery scooters use the wider aprons, beyond the walking route.
// The northernmost bays are in front of small repair and hardware shops.
export function loading(q){
  // Across from Dapiyuan's shops use the space behind the walking
  // strip. Nine scooters share the shelter just inside No. 38.
  parking(q,q.grade,[
    [-770.47,-555.828,-1.386,ash],[-769.18,-555.952,-1.44,sky],
    [-754.19,-556.004,1.358,ruby],[-748.34,-555.839,1.607,black],
    [-746.711,-555.919,1.564,ash],[-743.659,-555.957,-1.198,mint],
    [-737.218,-555.74,1.455,pink],[-732.652,-555.874,1.442,sky],
    [-684.271,-556.899,-.039,black],[-609.412,-557.03,-.094,mint],
    [-559.136,-556.278,.214,ruby],[-557.284,-556.147,.089,black],
    [-523.058,-552.253,1.395,sky],
    [-509.666,-552.785,1.484,black],[-508.609,-552.799,1.604,ash],
    [-507.493,-552.849,1.681,mint],[-506.411,-552.747,1.492,ruby],
    [-504.903,-552.753,1.529,ash],[-503.81,-552.798,1.567,sky],
    [-502.723,-552.774,1.672,black],[-501.504,-552.816,1.626,ruby],
    [-500.525,-552.83,1.447,black],
    [-799.48,-182.973,.26,mint],[-799.54,-184.19,.216,black],
    [-800.19,-190.24,-1.411,ruby],[-800.11,-194.19,1.418,ash],
    [-798.24,-149.743,1.516,black],[-799.365,-241.59,1.634,sky],
    [-800.138,-277.481,-1.568,pink],[-790.386,-330.891,2.917,ruby],
    [-790.534,-332.044,2.873,black],[-790.913,-305.677,-1.411,mint],
    [-801.962,-401.262,.33,ash],[-801.84,-407.852,.239,black],[-801.837,-406.647,.336,sky],
    [-804.546,-565.017,.402,ash],[-804.421,-563.794,.216,pink],[-804.306,-562.587,.304,ruby],
    [-806.213,-619.261,1.626,mint],[-806.108,-629.435,1.492,black],[-806.237,-631.44,1.521,ruby],
    [-794.86,-644.176,2.757,sky],[-795.217,-645.593,2.87,black],
    [-794.937,-651.748,.074,ruby],[-794.741,-652.746,.167,pink],[-794.871,-653.765,.159,mint],
    [-795.538,-672.967,2.92,ash],[-795.615,-674.089,2.905,black],
    [-795.666,-675.233,3.115,mint],[-795.659,-682.42,3.212,ruby],
    [-796.486,-716.581,-1.364,black],[-796.511,-727.77,1.807,ash]
  ])
  deliveries(q,q.grade,[
    [-801.676,-404.374,1.652,true],[-804.583,-569.393,-1.498],
    [-795.129,-657.938,1.467,true],[-795.461,-678.751,-1.649]
  ])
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
  deliveries(q,height,[[-801.77,-46.42,3.244,true],[-799.97,-86.013,-1.516],[-787.54,-99.7,1.56]])
  parking(q,height,[
    [-811.62,-47.55,1.353,black],[-810.61,-47.32,1.296,ruby],[-809.6,-47.611,1.204,ash],
    [-780.34,-45.1,-1.303,pink],[-779.36,-45.3,-1.252,black],[-778.49,-45.27,-1.331,mint],[-777.41,-45.6,-1.41,ash],
    [-800.04,-91.39,.259,sky],[-799.91,-90.4,.325,pink],[-800.11,-89.37,.307,ruby],
    [-800.2,-103.81,-.218,black],[-799.97,-102.59,-.051,mint],
    [-787.54,-90.47,2.93,ash],[-787.71,-89.54,3.06,ruby],[-787.47,-88.44,3.093,sky]
  ])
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
