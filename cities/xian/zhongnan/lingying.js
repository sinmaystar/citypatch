import {contains} from '../../../src/engine/survey/data.js'
import {hall,piece,plinth,rail,shelter,solid,templeStairs,visitors} from './structures.js'

const {PI,cos,sin}=Math
export const lingying={x:3139.2,z:29763,angle:-.189}

function forecourt(area,join,point){
  const court={...lingying,y:1647}
  const front=[[7.62,-37.98],[5.36,-38.68],[2.37,-39.24],[-2.37,-39.24],[-5.36,-38.68],[-7.62,-37.98]]
  const points=[...front,[-7.62,-31],[7.62,-31]]
  const slab=piece(area,court,'bastion',0,-35,{points:points.map(([u,v])=>[u,v+35])})
  const deck=area.data.obstacle(points.flatMap(p=>area.point(court,...p)),court.y,0)
  deck.platform=true
  deck.roofY=(x,z)=>contains(deck,x,z)?court.y:-Infinity
  area.plot(slab,15.25,8.5,deck.roofY)
  area.plot(slab,23.7,16.4)
  const brace=piece(area,court,'trestle',1.18,-39.88)
  solid(area,brace,0,0,2.31,1.88,-.216)
  area.path([join,point(7.61,-37,1647)],2.8,'ridge')
  rail(area,court,[...front,[-7.62,-31.17],[-1.62,-31.17]])
  rail(area,court,[[1.62,-31.17],[7.55,-31.17],[7.55,-35.45]])
  const gate=piece(area,court,'gate',0,-33.97)
  for(const k of [-1,1]){
    for(const x of [1.34,3.25])solid(area,gate,k*x,0,.44,.44,x>2?2.92:3.63)
    const lion=piece(area,court,'lion',k*2.27,-36.01,{side:k})
    solid(area,lion,0,0,.73,.88,1.55)
  }
  area.roof(gate,0,0,3.32,1.93,4.85,3.18)
  for(const k of [-1,1])area.roof(gate,2.45*k,0,2.3,1.51,3.66,2.52)
  templeStairs(area,point(0,-31,1647),point(0,-25.4,1650.4),3.24,20)
}

// Visitors describe a spiral stair within the lower hall. The aperture,
// centre and radius are estimates. The stone deck remains solid elsewhere.
function gallery(area,point){
  const tier={...lingying,y:1656,foundation:1650.4}
  const cap=(a,b,x,z)=>plinth(area,tier,a,b,x,z,.316)
  cap(-7.54,7.54,-24.96,-23.24)
  cap(-7.54,-6.84,-23.24,-17.31)
  cap(-3.88,7.54,-23.24,-17.31)
  cap(-7.54,7.54,-17.31,5.17)
  rail(area,tier,[[-3.88,-23.14],[-6.75,-23.14],[-6.75,-17.41],[-3.88,-17.41],[-3.88,-21.48]])
  rail(area,tier,[[7.42,-24.84],[-7.42,-24.84],[-7.42,5.05],[7.42,5.05],[7.42,-24.84]],'votive')
  const turn=[]
  for(let i=0;i<=32;i++){
    const a=PI*1.5*i/32
    turn.push([...point(-3.88+cos(a)*2.03,-20.35+sin(a)*2.03,1650.4+i*.175),1])
  }
  for(const run of area.path(turn,1.58,'steps',2))run.finish='spiral'
  const drum=piece(area,lingying,'drum',-3.88,-20.35,{y:1650.4})
  solid(area,drum,0,0,1.56,1.56,5.54)
  for(const k of [-1,1])shelter(area,tier,4.98*k,-20.24,3.55,5.79,2.46,1.32,{hip:true})
  const arch=piece(area,tier,'arch',0,-19.76)
  for(const k of [-1,1])solid(area,arch,k*1.48,0,.31,.36,3.38)
  area.roof(arch,0,0,3.34,.36,3.52,2.58)
  templeStairs(area,point(0,-19.85,1656),point(0,-14.25,1660),2.6,23)
}

function upper(area,point){
  const tier={...lingying,y:1660,foundation:1650.4}
  plinth(area,tier,-6.97,6.97,-14.25,5.14,4)
  rail(area,tier,[[-1.46,-14.13],[-6.85,-14.13],[-6.85,5.02],[6.85,5.02],[6.85,-14.13],[1.46,-14.13]],'votive')
  for(const k of [-1,1])hall(area,tier,4.1*k,-10.71,2.34,2.43,2.09,1.03,{bays:1,overhang:.43,glaze:'plain'})
  shelter(area,tier,0,-13.86,3.02,.94,2.93,1.12)
  templeStairs(area,point(0,-13.45,1660),point(0,-7.1,1664.65),2.48,27)
  const top={...tier,y:1664.65}
  plinth(area,top,-6.67,6.67,-7.1,5.97,4.65)
  rail(area,top,[[-1.31,-6.96],[-6.54,-6.96],[-6.54,5.84],[6.54,5.84],[6.54,-6.96],[1.31,-6.96]],'ribbons')
  visitors(area,top,5.65,-5.57,5.65,4.62)
  hall(area,top,0,0,9.49,8.06,4.43,3.51,{overhang:2.31,main:true})
}

export function lingyingTower(area,join){
  const point=(u,v,h)=>[...area.point(lingying,u,v),h]
  forecourt(area,join,point)
  const ground={...lingying,y:1650.4}
  plinth(area,ground,-7.7,7.7,-25.4,5.4,13)
  hall(area,ground,0,-9.8,13.96,28.72,4.18,1.18,{door:2.48,bays:5,skirt:[7.48,15.03],overhang:1.87})
  const screen=piece(area,ground,'screen',0,-16.92)
  solid(area,screen,0,0,13.7,.26,5.57)
  gallery(area,point)
  upper(area,point)
}
