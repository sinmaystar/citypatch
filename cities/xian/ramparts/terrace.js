import {index} from '../../../src/engine/survey/data.js'
import {volute} from './carving.js'
import {paint} from './materials.js'

const {min,max}=Math
const riser=.118,going=.482
const grey=paint(0x777875,16,.135),granite=paint(0xcbc7bb,16,.292)
const lip=paint(0x666864,2,.141),pale=paint(0xd8d3c9,2,.216),iron=paint(0x554a3a,9,.089)
const glow=paint(0xffdd9a,0,-1.135)

function outline(i){
 const w=13.283-going*i,d=11.471-going*i
 const gate=3.051-going*i
 return [[-w,-d],[-gate,-d],[-gate,-d-1.638],[gate,-d-1.638],[gate,-d],[w,-d],
  [w,d],[gate,d],[gate,d+1.638],[-gate,d+1.638],[-gate,d],[-w,d]].map(([x,z])=>[-63+x,1030.692+z])
}

export function terrace(data,floors,place,grade,axisY){
 function floor(points,y){
  const values=points.map(([x,z])=>y(x,z)),high=max(...values),low=min(...values)-.31
  const f=data.obstacle(points.flat().map(Math.fround),low,high-low,.051)
  f.platform=true
  f.roofY=y
  index(floors,f,0)
 }
 // A three-step apron wraps the light stone square. Carry the central
 // stair out to the approaching walk on both sides of the platform.
 const courses=[]
 for(let i=0;i<3;i++){
  const y=(x,z)=>axisY(x,z)+(i+1)*riser
  const outer=outline(i)
  floor(outer,y)
  courses.push({outer,inner:outline(i+1),y})
 }
 // Continue the landing over all three nosings. Clip the grade at
 // either end since movement samples beyond the person's centre.
 const start=courses[2].outer[8][1],end=courses[0].outer[8][1]+.538
 const y=(x,z)=>axisY(x,z)+.018+.364*min(1,max(0,(end-z)/(end-start)))
 const r=2.026,s=2.395
 const points=[[-63-r,start],[-63+r,start],[-63+s,end],[-63-s,end]]
 floor(points,y)
 place([-63,0,1030],{kind:'terrace',courses,inset:{points,y,start,end}})
 const lawn=(x,z)=>grade(x,z)+.066
 for(const west of [true,false]){
  const [l,r]=west?[-124.12,-83.58]:[-42.42,-4.45]
  const path=[[l,1028.866],[r,1028.866],[r,1033.665],[l,1033.665]]
  const high=(x,z)=>lawn(x,z)+.061
  floor(path,high)
  const center=west?-119.625:-7.16
  const steps=[]
  for(let j=0;j<10;j++){
   const end=1024.68-j*.914,start=j===9?1012.48:end-.914
   const y=(x,z)=>lawn(x,z)+(j+1)*riser
   const left=center-2.143,right=center+2.143
   const points=[[left,start],[right,start],[right,end],[left,end]]
   floor(points,y)
   steps.push({points,y})
   for(const x of [left,right]){
    const base=lawn(x,start)
    data.obstacle([x-.152,start,x+.152,start,x+.152,end,x-.152,end],base,(j+1)*riser+.846)
   }
  }
  const z=1012.48,y=lawn(center,z)
  data.obstacle([center-2.143,z,center+2.143,z,center+2.143,z+.222,center-2.143,z+.222],y,2.116)
  place([center,0,1021],{kind:'sideSteps',steps,path,high,lawn})
 }
}

const corners=(points,y,h=0)=>points.map(([x,z])=>[x,y(x,z)+h,z])

const cut=paint(0x9d9786,13,.177),ridge=paint(0xd8d4c9,13,.356)
const marble=paint(0xbebbad,13,.273)
function carving(k,{points,y,start,end}){
 const top=corners(points,y),base=corners(points,y,-.178)
 k.tread(marble,...top)
 for(const [j,a] of top.entries()){
  const n=(j+1)%4,b=top[n]
  k.face(cut,a,b,base[n],base[j])
  if(k.near)k.rod(ridge,a,b,.026,.026,5)
 }
 if(!k.near)return
 const p=(u,v,h)=>{
  const x=-63+u,z=(start+end)*.5-v
  return [x,y(x,z)+h+.002,z]
 }
 for(const t of [-.621,.621])k.rod(ridge,p(-1.891,t,0),p(1.891,t,0),.029,.029,5)
 for(const s of [-1,1]){
  k.rod(ridge,p(s*1.891,-.621,0),p(s*1.891,.621,0),.029,.029,5)
  for(const t of [-1,1]){
   const hand=s*t
   volute(k,p,ridge,cut,1.61*s,.31*t,.46*hand,.258,hand)
   volute(k,p,ridge,cut,.827*s,.332*t,2.13*hand,.269,-hand)
   volute(k,p,ridge,cut,.301*s,.379*t,.832*hand,.211,hand)
  }
  volute(k,p,ridge,cut,1.179*s,0,-1.6*s,.348,s)
  volute(k,p,ridge,cut,.562*s,0,1.994*s,.295,-s)
 }
 volute(k,p,ridge,cut,0,0,1.93,.392)
}

export function podium(k,{courses,inset}){
 carving(k,inset)
 for(const [j,{outer,inner,y}] of courses.entries()){
  const upper=corners(outer,y),lower=corners(outer,y,-riser-.018)
  const next=corners(inner,y)
  for(const [i,a] of upper.entries()){
   const n=(i+1)%outer.length,b=upper[n]
   const bevel=([x,h,z])=>[x,h-.032,z]
   k.face(lip,bevel(a),bevel(b),lower[n],lower[i])
   k.face(pale,a,b,bevel(b),bevel(a))
   k.tread(j===2?pale:grey,a,b,next[n],next[i])
  }
  if(j===courses.length-1){
   for(const [a,b,c,d] of [[0,5,6,11],[1,2,3,4],[7,8,9,10]]){
    k.tread(granite,next[a],next[b],next[c],next[d])
   }
  }
 }
}

export function sideSteps(k,{steps,path,high,lawn}){
 k.tread(granite,...corners(path,high))
 for(const [i,{points,y}] of steps.entries()){
  const [a,b,c,d]=corners(points,y)
  const [l,r,u,v]=corners(points,lawn)
  k.tread(granite,a,b,c,d)
  k.face(grey,a,d,v,l)
  k.face(grey,b,c,u,r)
  const lower=([x,h,z])=>[x,h-riser-.004,z]
  k.face(lip,c,d,lower(d),lower(c))
  if(i===steps.length-1){
   k.face(grey,a,b,r,l)
   k.face(pale,a,b,[b[0],b[1]+.92,b[2]],[a[0],a[1]+.92,a[2]])
  }
  if(k.level<0)continue
  for(const [s,t] of [[a,d],[b,c]]){
   const h=i===steps.length-1?0:riser
   const p=v=>[s[0],s[1]+v+h,s[2]],q=v=>[t[0],t[1]+v,t[2]]
   k.rod(pale,q(.09),p(.09),.155,.155,4)
   k.rod(iron,q(.82),p(.82),.069,.069,5)
   k.rod(grey,q(.16),q(.853),.087,.066,4)
   if(k.near){
    k.rod(iron,q(.383),p(.383),.035,.035,4)
    k.rod(glow,q(.164),q(.202),.088,.088,5)
   }
  }
 }
}
