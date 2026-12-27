import assert from 'node:assert/strict'
import {writeFileSync as write} from 'node:fs'
import {innKeys,innFacing,innPoint} from '../cities/singapore/people/people-inn.js'
import {site} from '../cities/singapore/art/sg-resort/jewel.js'
const {cos,sin,PI,hypot}=Math
const lobby=([u,y,v])=>{
   const [x,z]=innPoint(u,v)
   return [x,y+innKeys.floor,z]
}
const counter=([u,y,v])=>[site.X+u*cos(site.yaw)-v*sin(site.yaw),y-6.22,site.Z+u*sin(site.yaw)+v*cos(site.yaw)]
const main=[
 ['foyer',[0,1.586,.162],[.03,1.43,12.68],55],
 ['checkIn',[-.46,1.609,8.366],[-.38,1.433,13.528],53],
 ['queue',[-4.228,1.557,9.396],[-2.599,1.178,12.285],48],
 ['case',[-4.339,1.108,11.733],[-2.661,.743,11.349],53],
 ['lounge',[-5.463,1.575,6.05],[-7.84,.908,3.418],51],
 ['window',[-5.559,1.421,10.435],[-8.182,.807,12.36],58],
 ['left',[-1.517,1.647,10.66],[-2.589,1.42,13.856],28],
 ['right',[1.617,1.601,10.46],[2.603,1.44,13.735],29],
 ['keys',[-1.921,1.51,13.067],[-2.635,1.171,13.402],42],
 ['reach',[1.968,1.488,13.041],[2.686,1.165,13.437],42],
 ['shoulder',[-1.881,1.688,14.29],[-2.742,1.32,13.119],48],
 ['face',[2.004,1.698,12.854],[2.625,1.598,13.813],27]
]
const b2=[
 ['aisle',[9.63,1.635,-31.62],[9.724,1.288,-27.535],73],
 ['counterA',[8.504,1.649,-31.642],[4.56,1.358,-27.64],46],
 ['counterB',[11.56,1.562,-30.184],[15.211,1.316,-27.884],49],
 ['chefA',[5.645,1.738,-28.827],[3.924,1.292,-27.799],41],
 ['chefB',[14.406,1.716,-26.702],[16.11,1.345,-27.937],37],
 ['plateA',[4.642,1.734,-28.216],[4.234,1.22,-27.577],37],
 ['plateB',[15.323,1.688,-27.359],[15.894,1.218,-28.087],41]
]
export async function inn(page,shot,out,mode){
  async function place(xyz,yaw){
     await page.evaluate(([x,y,z,yaw])=>{
        const {g,hud}=qa
        g.sg.weather.set({hour:13.94,mode:'clear',rate:0})
        qa.clear();g.arrive({x,y,z,yaw,pitch:-.092,raw:true})
        g.city.graphics.update(true);qa.advance(8)
        hud.hidden=true
     },[...xyz,yaw])
  }
  async function view(transform,[name,pos,target,fov]){
     await page.evaluate(([pos,target,fov])=>{
       const {g}=qa,c=g.camera
       g.hero.visible=false;c.position.fromArray(pos);c.lookAt(...target);c.fov=fov;c.near=.026
       c.updateProjectionMatrix();c.updateMatrixWorld()
     },[transform(pos),transform(target),fov])
     await shot(name)
  }
  const waypoints=[[0,-7.62],[0,10.257],[5.115,10.267],[5.115,14.836],[12.692,14.836]]
  const path=[]
  for(let i=1;i<waypoints.length;i++){
     const [x,z]=waypoints[i-1],u=waypoints[i][0]-x,v=waypoints[i][1]-z
     const count=Math.ceil(hypot(u,v)/.1)
     for(let j=0;j<=count;j++)path.push(lobby([x+u*j/count,0,z+v*j/count]))
  }
  await place(lobby([0,0,7.614]),innFacing+PI)
  const survey=await page.evaluate(path=>{
      const {g}=qa,{people}=g.city
      const actors=people.reception
      let padding=99,conflicts=0
      for(const [x,y,z] of path){
         const q={x,z}
         if(g.sg.push(q,y,.376,1.773,.32))conflicts++
         for(const actor of actors)padding=Math.min(padding,Math.hypot(x-actor.x,z-actor.z))
      }
      const prev=g.p.clone()
      const checks=actors.map(w=>{
         g.p.set(w.x,w.y,w.z)
         const x=w.x,z=w.z,q={x,z}
         const y=g.sg.ground(x,z,w.y+.38),hit=!!g.sg.push(q,w.y,.296,1.746,.313)
         return {x,y,z,role:w.role??'waiting',style:w.style,visible:people.airport.visible.includes(w),
                 prompt:g.near()?.text,hit,delta:Math.hypot(x-q.x,z-q.z)}
      })
      g.p.copy(prev)
      return {padding,conflicts,checks}
  },path)
  console.log('Inn',survey)
  write(out+'/survey.json',JSON.stringify(survey,null,2))
  await shot('arrival')
  for(const v of main)await view(lobby,v)
  if(mode.includes('Motion')){
     const frames=[]
     for(let i=0;i<84;i++){
        await page.evaluate(()=>qa.advance(2))
        const [id,pos,target,fov]=main[8]
        const tag='type'+String(i).padStart(3,'0')
        await view(lobby,[tag,pos,target,fov])
        frames.push(await page.evaluate(()=>qa.g.t))
     }
     write(out+'/times.json',JSON.stringify(frames))
  }
  await place(counter([9.56,0,-30.66]),site.yaw+PI)
  const staff=await page.evaluate(()=>qa.g.city.people.airport.visible.filter(w=>w.kitchen).map(w=>[w.x,w.y,w.z,w.yaw]))
  console.log('B2',staff)
  for(const v of b2)await view(counter,v)
  if(mode.includes('Motion')){
     for(let i=0;i<74;i++){
       await page.evaluate(()=>qa.advance(3))
       const [id,pos,target,fov]=b2[5]
       await view(counter,['serve'+String(i).padStart(3,'0'),pos,target,fov])
     }
  }
  if(mode.includes('Strict')){
     assert.equal(staff.length,2)
     assert.equal(survey.checks.length,5)
     assert.ok(survey.padding>.84&&survey.conflicts===0)
     assert.ok(survey.checks.every(c=>c.visible&&!/服务员问路|和旅客聊聊/.test(c.prompt??'')))
  }
}
