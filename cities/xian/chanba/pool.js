import {pool} from './grade.js'

const {abs,max,min,cos,sin}=Math
const c=cos(pool.angle),s=sin(pool.angle)
export const deck=.145,water=.102
export const basins=[{left:-36,right:14,depth:2.5},{left:20,right:45,depth:5.5}]
export const board=water+10
export const lane=index=>(index-4.5)*2.5
export const starters=[basins[0].left-.54,basins[0].right+.54]

export function depth(x,z){
  const a=x-pool.x,b=z-pool.z
  if(abs(a)>50||abs(b)>20||abs(b*c-a*s)>=12.5)return 0
  const u=a*c+b*s
  for(const p of basins)if(u>p.left&&u<p.right)return p.depth
  return 0
}

export function aquatics(park){
  const swim=park.add('pool',pool.x,pool.z,pool)
  const y=pool.y+deck
  park.plot(swim,190,139,(x,z)=>depth(x,z)?0:y)
  park.roof(swim,0,0,174,124,30.15,22.8)
  for(const side of [-1,1]){
    park.block(swim,0,side*55,161,1,24)
    park.block(swim,0,side*34,106,24,13.5)
    park.block(swim,side*80,0,1,111,24,5.6)
    for(const sign of [-1,1])park.block(swim,side*80,sign*31,1,49,5.6)
    park.walk(park.point(swim,side*86,-54),park.point(swim,side*86,54),()=>y,21)
    park.walk(park.point(swim,-54,side*18),park.point(swim,53,side*18),()=>y,26)
    for(let i=0;i<10;i++)park.block(swim,starters[side<0?0:1],lane(i),1.04,.61,.84)
    for(const x of [-31,9])park.block(swim,x,side*13.2,.092,.092,3.78)
    park.block(swim,49,side*6.7,4.4,2.9,6.1)
    park.block(swim,44,side*6.7,5.6,2.5,6.06,5.61)
  }

  // A ten-metre diving deck overhangs the deep end. At the same X,Z
  // a swimmer underneath must get the submerged bed as their support.
  const slab=park.block(swim,46.5,0,9,4.2,board,board-.57)
  slab.platform=true
  const [bx,bz]=park.point(swim,46.5,0)
  park.plot({...swim,x:bx,z:bz},9,4.2,()=>pool.y+board)
  park.block(swim,50,0,2,4.2,board)
  const [x,z]=park.point(swim,60,0)
  const rise=(a,b)=>max(0,min(1,((x-a)*c+(z-b)*s+9)/18))
  const surface=(a,b)=>y+(board-deck)*rise(a,b)
  park.plot({...swim,kind:'step',x,z},18,4.2,surface)
  for(const sign of [-1,1]){
    const side=park.block(swim,60,sign*2,18,.2,board+1)
    side.roofY=(a,b)=>surface(a,b)+1
    park.block(swim,47,sign*2,8,.2,board+1,board)
  }
}
