// Removable equipment in the west gable photograph. Keep the north
// parapet accessible at both ends and leave the central cycle line open.
import {paint} from './materials.js'
import {bins} from './facilities.js'

const steel=paint(0x777e86,9,.116),iron=paint(0x484c56,9,.097)
const stone=paint(0x9e9c99,5,.137),brass=paint(0xbba172,10,.255)
const dark=paint(0x333840,13,.189),board=paint(0xede4cc,13,.171)
const start=-141.73,end=-99.83,line=835.81
const furniture=[
 [-114.457,837.013,1.048,.556,1.071],
 [-111.31,836.721,2.213,.531,.486],
 [-135.23,836.23,1.49,.562,.841]
]

export function approachFixtures(data,place,y){
 const box=(x,z,w,d,h)=>{
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
  // Positive undersides preserve the road vaults below these fixtures.
  data.obstacle([a,c,b,c,b,e,a,e],y-1,h+1,1)
 }
 box((start+end)/2,line,end-start,.108,1.052)
 for(const item of furniture)box(...item)
 place([start,y,line],{kind:'barrier',y})
}

function information(k,x,z,y){
 for(const s of [-1,1]){
  k.box(steel,x+s*.641,y+.337,z,.071,.704,.109)
  k.box(iron,x+s*.641,y+.047,z,.13,.103,.507)
 }
 const q=(u,d,h=0)=>[x+u,y+.755+h-.322*d,z+d]
 k.face(iron,q(-.75,-.281),q(.75,-.281),q(.75,.281),q(-.75,.281))
 k.face(dark,q(-.75,.281),q(.75,.281),q(.75,.281,-.081),q(-.75,.281,-.081))
 if(!k.near)return
 for(const s of [-1,1]){
  const p=(u,v,h)=>q(s*.361+u,v,h)
  k.tread(board,p(-.316,-.207,.008),p(.316,-.207,.008),p(.316,.206,.008),p(-.316,.206,.008))
  k.rod(brass,p(-.284,-.161,.015),p(.251,-.161,.015),.011,.011,4)
  if(k.fine)for(let i=0;i<6;i++){
   const v=i*.047-.096
   k.face(iron,p(-.27,v,.012),p(i===5?.116:.27,v,.012),p(i===5?.116:.27,v+.013,.012),p(-.27,v+.013,.012))
  }
 }
}

export function barrier(k,y){
 const spans=20,step=(end-start)/spans
 for(const h of [.138,1.027]){
  k.box(steel,(start+end)/2,y+h,line,end-start,.064,.063)
 }
 for(let i=0;i<=spans;i++){
  const x=start+i*step
  k.box(steel,x,y+.528,line,.061,1.056,.079)
  if(!k.near)continue
  k.box(iron,x,y+.041,line,.088,.082,.402)
  if(i===spans)break
  if(i%5===0)k.box(iron,x+step/2,y+.747,line,.376,.361,.093)
  const n=k.fine?16:8
  for(let j=1;j<n;j++){
   const u=x+step*j/n
   k.box(steel,u,y+.577,line,.022,.873,.026)
  }
 }
 const [bin,seat,sign]=furniture
 bins(k,bin[0],bin[1],y)
 const [x,z,w,d]=seat
 for(const h of [-.894,0,.894])k.box(iron,x+h,y+.195,z,.115,.39,.378)
 k.box(stone,x,y+.436,z,w,.099,d)
 information(k,sign[0],sign[1],y)
}
