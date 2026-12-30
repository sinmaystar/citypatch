import {lowerFloor} from './grade.js'
import {athletics} from './athletics.js'
import {shops} from './shops.js'

const {PI}=Math
const roof=434.46
const north=430.81,east=431.32
const point=(x,z,angle=0,y=lowerFloor)=>({x,z,angle,y})

function slab(q,left,top,right,bottom,covered=false){
  const x=(left+right)/2,z=(top+bottom)/2,w=right-left,d=bottom-top
  const h=roof-lowerFloor
  const s=q.place('slab',point(x,z),w,d,{h,covered})
  const beam=q.block(s,0,0,w,d,h,h-.51)
  beam.platform=true
  q.shelter(beam)
  q.plot(s,w,d,()=>roof)
}

function support(q,x1,z1,x2,z2,faces){
  const w=x2-x1,d=z2-z1
  const s=q.place('support',point((x1+x2)/2,(z1+z2)/2),w,d,{faces})
  q.solid(s,0,-1,0,w,roof-lowerFloor+.49,d,'sand')
}

// Way 1391539933 records two separate uses above and below grade. Only
// the two halls and the central shopping floor have space below the deck.
function envelope(q){
  slab(q,-7016.47,13642.2,-6902.57,13809.98,true)
  slab(q,-6987.81,13637.25,-6926.11,13642.2)
  support(q,-7016.47,13642.2,-6972.48,13809.98,[0,1])
  support(q,-6987.81,13637.25,-6972.48,13642.2)
  support(q,-6972.48,13637.25,-6963.49,13660.83)
  support(q,-6950.91,13637.25,-6926.11,13660.83)
  support(q,-6926.11,13642.2,-6902.57,13670.5,[3])
  support(q,-6926.11,13681.08,-6902.57,13809.98,[0,3])
  support(q,-6972.48,13710.6,-6926.11,13809.98,[0])
  q.deck(point(-6949.295,13685.715),46.37,49.77,lowerFloor,'marble')
}

function walkways(q){
  const low=()=>lowerFloor
  q.deck(point(-6957.2,13639.215),12.58,7.27,north)
  q.flight(point(-6957.2,13644.93),11.52,4.16,north,1,8,0,low)
  q.deck(point(-6957.2,13653.92),12.58,13.82,lowerFloor,'marble')
  q.deck(point(-6905.74,13675.79),6.34,10.58,east)
  q.flight(point(-6911.13,13675.79,PI/2),9.52,4.44,east,1,11,0,low)
  q.deck(point(-6919.73,13675.79),12.76,10.58,lowerFloor,'marble')
  q.pad({x:-6899.58,z:13675.88,angle:0},5.98,20.81)
  q.pad({x:-6975.65,z:13636.415,angle:0},24.32,1.67)
  q.pad({x:-6938.51,z:13636.415,angle:0},24.8,1.67)
  const board=q.place('directory',point(-6961.85,13636.92,PI,north),.91,.56)
  q.solid(board,0,.393,0,.912,1.608,.139,'maroon')
  q.block(board,0,0,.91,.56,.411)
  for(const [x,z,angle,y,w] of [[-6957.2,13638.91,PI,north,10.91],[-6902.57,13675.79,-PI/2,east,8.67]]){
    const s=q.place('arcadeGate',point(x,z,angle,y),w,6.84,{main:angle===PI})
    for(const sign of [-1,1]){
      q.block(s,sign*w/2,1.537,.067,3.09,2.47,.19)
      q.solid(s,sign*w/2,-.19,3.11,.245,2.78,.25,'frame')
      q.solid(s,sign*w/2,-.02,.17,.231,2.61,.254,'frame')
    }
    q.solid(s,0,2.39,3.11,w+.31,.206,.261,'frame')
    q.block(s,0,1.71,w+.75,3.39,2.82,2.58)
    if(s.main)q.block(s,0,2.65,8.86,1.135,4.91,2.74)
  }
}

function promenade(q){
  const aisle=(a,b,spacing=9.45)=>{
    const route=q.path(a,b,spacing,true)
    route.height=(x,z)=>q.data.surface(x,z,east+.24)
    return route
  }
  for(const x of [-6958.29,-6955.13]){
    aisle([x,13633.29],[x,13674.1],9.77)
  }
  for(const x of [-6963.16,-6957.05]){
    aisle([x,13662.13],[x,13709.14],11.5)
  }
  aisle([-6942.91,13662.91],[-6942.91,13707.33])
  aisle([-6966.31,13675.79],[-6898.63,13675.79],10.26)
  aisle([-6965.07,13687.26],[-6941.67,13687.26],8.07)
  aisle([-6965.07,13697.53],[-6941.67,13697.53],8.07)
}

export function shiguang(q){
  q.plot(point(-6959.5,13722.78),116.31,182.04)
  envelope(q)
  walkways(q)
  promenade(q)
  shops(q)
  athletics(q,roof)
}
