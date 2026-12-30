import {contains} from '../../../src/engine/survey/data.js'

const {PI}=Math
const point=(x,z,angle=0)=>({x,z,angle})
export const hours={open:17,close:23.5}
const frontage=PI/2

// OSM 1391582567. Clip the east edge against the finer infill that
// the street survey adds behind the Hanlin South Road shopfronts.
const pts=[-7277.98,13448.57,-7241.3,13443.63,-7241.06,13451.54,-7237.4,13451.39,
  -7237.4,13489.12,-7254.94,13490.94,-7276.62,13486.63,-7282.82,13487.49,
  -7283.56,13475.5,-7277.5,13473.65]
const food=[
  ['skewer','maroon',13451.3,2.57],['juice','jade',13455.11,2.18],
  ['steamed','indigo',13459.69,2.68],['pancake','ochre',13469.12,2.91],
  ['noodles','red',13473.16,2.78],['fruit','jade',13478.47,2.5],
  ['tea','maroon',13482.16,2.26]
]
const stalls=[
  ['wrap','ochre',13450.5,2.74],['fried','maroon',13455.15,2.31],
  ['rice','jade',13459.56,2.82],['gluten','red',13464.97,2.71],
  ['milk','indigo',13469.2,2.27],['bun','maroon',13479.94,2.5],
  ['lemon','jade',13484.02,2.15]
]

function aisle(q,a,b,spacing,browse){
  const route=q.path(a,b,spacing)
  Object.assign(route,hours,{kind:'market'})
  if(browse){
    route.browse=[browse,browse]
    route.spectator=true
  }else route.social=true
}

function booths(q,x,angle,rows){
  for(const [dish,colour,z,w] of rows){
    const s=q.place('stand',point(x,z,angle),w,2.17,{dish,colour,y:q.grade(x,z)})
    q.block(s,0,-.38,w,1.64,.93)
    q.block(s,0,-.179,w+.1,2.071,2.61,1.956)
    q.attendant(s,0,-.837,hours.open,hours.close,z%2>1?7:8)
    const a=q.point(s,-w*.34,1.41),b=q.point(s,w*.34,1.41)
    aisle(q,a,b,5.04,angle)
  }
}

function dinner(q){
  for(const x of [-7262.18,-7269.24])for(const z of [13457.67,13463.37,13469.07,13480.63]){
    const s=q.place('dinner',point(x,z),1.14,1.14)
    q.block(s,0,0,1.14,1.14,.775)
    for(const sign of [-1,1]){
      q.block(s,sign*.86,0,.39,.39,.47)
      q.block(s,0,sign*.86,.39,.39,.47)
    }
  }
  for(const z of [13455.51,13476.48,13483.21]){
    const at=point(-7274.47,z)
    q.hedge(at,2.13,3.53,.71)
    q.plant(at,5.81,'scholar')
  }
  aisle(q,[-7258.22,13474.5],[-7272.65,13474.5],6.61)
  aisle(q,[-7265.91,13454.02],[-7265.91,13482.41],6.83)
}

function festive(q){
  for(const [x,z,w,a] of [[-7246.98,13446.31,6.15,PI],[-7242.67,13488.21,6.11,0]]){
    const s=q.place('marketGate',point(x,z,a),w,.36)
    for(const sign of [-1,1])q.block(s,sign*w/2,0,.219,.28,4.01)
    q.block(s,0,0,w+.32,.43,4.09,3.13)
  }
  for(const z of [13451.25,13461.54,13471.88,13482.59]){
    const s=q.place('festoon',point(-7248.87,z),15.53,.28)
    for(const sign of [-1,1])q.block(s,sign*7.765,0,.159,.159,4.45)
    q.block(s,0,0,15.53,.22,4.44,3.32)
  }
  for(const z of [13456.91,13467.35,13477.21]){
    const s=q.place('festoon',point(-7264.19,z),16.83,.28)
    for(const sign of [-1,1])q.block(s,sign*8.415,0,.159,.159,4.45)
    q.block(s,0,0,16.83,.22,4.44,3.32)
  }
}

function approaches(q){
  q.pad(point(-7228.18,13429.22),18.11,3.31)
  q.pad(point(-7237.96,13433.81),2.13,11.28,'granite',.009)
  q.pad(point(-7242.49,13439),10.87,3.52)
  q.pad(point(-7246.83,13442.93),3.97,5.12,'granite',.009)
  q.pad(point(-7241.75,13507.37),4.74,38.07,'granite',.009)
  q.pad(point(-7228.11,13525.58),23.13,3.99)
  q.pad(point(-7216.51,13524.77),4.38,4.72,'granite',.019)
  aisle(q,[-7236.11,13429.14],[-7218.77,13429.14],8.35)
  aisle(q,[-7241.81,13525.55],[-7241.81,13487.59],8.41)
  aisle(q,[-7216.43,13488.57],[-7216.43,13524.98],9.35)
  for(const z of [13497.7,13517.5])q.lamp(point(-7243.5,z))
}

export function nightMarket(q){
  const s=q.add('marketGround',-7256.84,13466.92,{pts,height:q.grade,
    left:-7283.56,right:-7237.4,top:13443.63,bottom:13490.94})
  q.plot(s,56,50,(x,z)=>contains(s,x,z)?q.grade(x,z):-Infinity)
  approaches(q)
  booths(q,-7244,frontage,food)
  booths(q,-7253.62,-frontage,stalls)
  dinner(q)
  festive(q)
  for(const x of [-7248.34,-7250.78,-7258.01]){
    aisle(q,[x,13448.02],[x,13486.51],x===-7258.01?9.13:5.76)
  }
  aisle(q,[-7246.94,13441.08],[-7246.94,13459.23],7.8)
  aisle(q,[-7242.27,13487.26],[-7257.19,13487.26],7.1)
  aisle(q,[-7247.36,13474.43],[-7257.53,13474.43],6.07)
}
