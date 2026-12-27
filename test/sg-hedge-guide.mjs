import {parkStairs,parkHeight} from '../cities/singapore/places/resort/canopy-park.js'
import {placement} from '../cities/singapore/layers/canopy-maze.js'
import {mazeSite} from '../plugins/canopy/route.js'
import {guidance} from '../plugins/canopy/index.js'
import {solve,steps,goal} from '../plugins/canopy/board.js'
import boards from '../cities/singapore/art/sg-resort/finger-maze.json' with {type:'json'}
import plan from '../cities/singapore/art/sg-resort/jewel-attractions.json' with {type:'json'}
import assert from 'node:assert/strict'
import * as T from 'three'
const {maze:m}=plan
const xy=(u,v)=>[u,v]
const map=mazeSite({...placement,origin:[0,0],yaw:0})
const stairway=parkStairs(xy)
const {max,min,cos,sin,hypot,abs,atan2}=Math
const [X,Z]=m.center,A=cos(m.rotation),B=sin(m.rotation)
const local=q=>[(q.x-X)*A+(q.z-Z)*B,(q.z-Z)*A-(q.x-X)*B]
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const grid=(x,z)=>({x:X+x*A-z*B,z:Z+z*A+x*B,y:27.18})
function walkable(q){
   const [x,z]=local(q)
   const i=Math.round(x/m.step+5.5),j=Math.round(z/m.step+3.5)
   // Clearance for a walking shoulder at right angle turns.
   const a=abs(x-(i-5.5)*m.step),b=abs(z-(j-3.5)*m.step)
   const h=m.step*.5-m.width*.5-.203
   if(a<=h&&b<=h)return true
   if(a>h&&b>h)return false
   if(a>h)return m.plan[2*j+1]?.[2*i+(x>(i-5.5)*m.step?2:0)]!=='#'
   return m.plan[2*j+(z>(j-3.5)*m.step?2:0)]?.[2*i+1]!=='#'
}
let routes=0,travel=0,maxTime=0,probes=0,cells=0,ends=0,bends=0,paths=0
for(const [j,board] of boards.entries())for(let i=0;i<board.length;i++){
 const path=solve(board,i)
 assert.equal(path.at(-1),goal)
 assert.equal(new Set(path).size,path.length)
 for(let k=1;k<path.length;k++){
    const a=path[k-1],b=path[k],dir=steps.indexOf(b-a)
    assert.ok(dir>=0&&(board[a]&(1<<dir))&&(board[b]&(1<<((dir+2)%4))))
 }
 paths++
}
const speed=+(process.argv[2]||3.17),hz=+(process.argv[3]||30)
const go=(start,k)=>{
  let t=0
  const p=new T.Vector3().copy(start),round={goUntil:Infinity,hintTick:0}
  p.yaw=1.312
  const target=k<3?map.plaques[k]:map.tower
  for(let i=0;i<hz*89;i++){
     const q=guidance(map,p,round,k,t)
     if(!q){
        assert.ok(gap(p,target)<1.026&&abs(p.y-target.y)<.25,JSON.stringify([start,k,p,local(p)]))
        routes++;maxTime=max(maxTime,t)
        return
     }
     const ds=(stairway(p)?min(speed,speed>6?3.49:2.59):speed)/hz
     const prev=local(p)
     p.yaw+=q.bearing
     p.x+=sin(p.yaw)*ds;p.z-=cos(p.yaw)*ds
     const h=parkHeight(p.x,p.z,p.y+.47)??27.18
     assert.ok(abs(h-p.y)<.305,JSON.stringify([h,p,prev,local(p)]))
     p.y=h
     assert.ok(walkable(p),JSON.stringify({k,start,g:p,q,prev,at:local(p),tip:round.tip}))
     probes++;travel+=ds;t+=1/hz
  }
  throw Error(JSON.stringify({start,k,stuck:local(p),tip:round.tip}))
}
for(let j=0;j<8;j++)for(let i=0;i<12;i++){
   const x=i*2+1,z=j*2+1
   if(m.plan[z][x]!==' ')continue
   const q=grid((i-5.5)*m.step,(j-3.5)*m.step)
   const dirs=[1,0,-1,0,1].slice(0,4).map((a,k)=>m.plan[z+[0,1,0,-1][k]][x+a]!=='#')
   const count=dirs.filter(Boolean).length
   if(count===1)ends++
   if(count===2&&dirs[0]!==dirs[2])bends++
   cells++
   for(let k=0;k<4;k++)go(q,k)
}
for(let k=0;k<4;k++){
   go(map.approach,k)
   go(map.exit,k)
   if(k<3)go(map.tower,k)
}
console.log({speed,hz,routes,paths,travel,probes,maxTime,cells,ends,bends})
