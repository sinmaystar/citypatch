// Run with node test/sg-build-island.mjs. Walk the curved piers both
// ways, open and close the sliding doors at running speed and climb all
// 35 individual risers of the north pavilion without changing the camera.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import * as north from '../cities/singapore/art/sg-resort/island-north.js'
import * as south from '../cities/singapore/art/sg-resort/island-south.js'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {sg} from './sg-build-data.mjs'
const root=new T.Group()
const update=buildIcons(root,sg)
let ticks=0,now=0
const positions=(data)=>{
 const {site:{X,Z,name},door}=data,local=xz=>[X+xz[0],Z+xz[1]]
 const entry=[door.x,door.z]
 const southPier=[[15.6,39.2],[12.66,37.134],[8.57,34.327],[1.63,29.372],[-5.735,24.159],
                  [-9.936,20.563],[-11.618,17.725],[-11.537,14.939],[-10.419,12.918]]
 const northPier=[[35,39],[31.562,36.229],[26.231,32.57],[21.477,28.73],[17.562,26.133],
                  [12.389,25.812],[7.16,25.795]]
 const route=(data===north?northPier:southPier).concat([entry],data===north?
    [[1.524,21.789],[1.524,14.582],[1.524,.541],[1.524,-1],[1.524,-5.8]]:
    [[0,0],[-door.x*.59,-door.z*.59]])
 const venue=root.getObjectByName(name)
 assert.ok(venue,'Missing pavilion')
 const leaves=venue.children.filter(m=>m.name.includes('leaf'))
 assert.equal(leaves.length,4)
 assert.ok(sg.ways.some(f=>f.civic===name&&f.civicY()),'Pier paving was not substituted')
 let count=0,worst=.0,y=2.074,risers=0
 const problems=[]
 const step=(p,q)=>{
    const dx=q[0]-p[0],dz=q[1]-p[1]
    const n=Math.ceil(Math.hypot(dx,dz)/.081)
    for(let i=0;i<=n;i++){
       const a=p[0]+dx*i/n,b=p[1]+dz*i/n
       const [x,z]=local([a,b])
       const last=y
       y=sg.ground(x,z,y+.45)
       const pos={x,z}
       const hit=sg.push(pos,y,.439,1.84,.45)
       if(y-last>.166)risers++
       worst=Math.max(worst,Math.abs(y-last))
       if(hit||Math.abs(y-last)>.404||y<1.995||y>8.341)
          problems.push({a,b,y,last,hit,push:[pos.x-x,pos.z-z]})
       update({x,y:y+1.649,z},now+=1/72)
       const distance=Math.hypot(door.x-a,door.z-b)
       if(distance<.36)assert.ok(leaves.every(m=>m.position.length()>1.734),'Door did not open')
       if(distance>11.4)assert.ok(leaves.every(m=>m.position.length()<.023),'Door stayed open')
       count++
    }
 }
 for(let i=1;i<route.length;i++)step(route[i-1],route[i])
 const end=y
 for(let i=route.length-1;i>0;i--)step(route[i],route[i-1])
 console.log(name,{shore:local(route[0]),door:local(entry),inside:local(route.at(-1)),count,worst,risers,end,errors:problems.length})
 for(const e of problems.filter((p,i)=>!i||Math.hypot(problems[i-1].a-p.a,problems[i-1].b-p.b)>.081).slice(0,10))console.log(e)
 assert.equal(problems.length,0)
 assert.equal(risers,data===north?35:0)
 assert.equal(end,data===north?8.339:2.073)
 ticks+=count
}
positions(south)
positions(north)
console.log(ticks,'deck, stair and door samples')

