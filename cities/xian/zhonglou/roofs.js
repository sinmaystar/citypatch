import {face,position} from '../heritage/layout.js'

const {abs,min,max,hypot,atan2,PI,cos,sin,floor}=Math

export const tileLift=(rise,u,t)=>.25+rise*(.37*t+.63*t*t)+.68*u**8*(1-t)**2
export const halfBays=12,courses=4

// At each hip the shorter run determines which of the four faces is above
// the player. The vertical component interpolates across the quad diagonal.
function pitch(roof,x,z){
  const {frame:{c,s,site},a,b,rise}=roof
  const u=abs(c*(x-site.x)+s*(z-site.z))
  const v=abs(c*(z-site.z)-s*(x-site.x))
  const side=a-u<b-v
  const cross=min(side?v:u,side?b:a)
  const half=side?b:a
  const inset=min(a,b)
  const span=max(0,min(a-u,b-v))
  const t=span/inset
  const low=min(courses-1,floor(t*courses)),p=low/courses,q=(low+1)/courses,f=t*courses-low
  const unit=cross/max(.0001,half-span)
  const l=min(halfBays-1,floor(unit*halfBays))/halfBays,r=l+1/halfBays
  const next=l*(half-inset*p)*(1-f)+r*(half-inset*q)*f
  const h0=tileLift(rise,l,p),h1=tileLift(rise,r,q)
  let y=h0+(h1-h0)*f
  if(cross>next)y+=(cross-next)*halfBays/(half-inset*p)*(tileLift(rise,r,p)-h0)
  else if(q<1||half>inset)y+=(next-cross)*halfBays/(half-inset*q)*(tileLift(rise,l,q)-h1)
  if(a!==b&&inset-span<.275&&cross<half-inset+.294)y=.51+rise
  else if(abs((a-u)-(b-v))<.155)y+=.124
  return site.y+roof.base+max(.4,y)
}

function pad(origin,x,z){
  const [a,b]=position(face(origin,0),x,z)
  return face({x:a,z:b,y:origin.y,angle:origin.angle},0)
}

export function fanPlan(w,d){
  const n=max(1,floor(w/2.4)),r=min(d*.33,w*.41/n)
  return Array.from({length:n},(_,i)=>({x:w*((i+.5)/n-.5),r}))
}

function fanCaps(data,{frame,base,rise,fans}){
  const top=base+rise+.16
  for(const {x,r} of fans){
    const outline=[]
    for(let j=0;j<10;j++){
      const angle=j*PI/5
      outline.push(...position(frame,x+cos(angle)*r,sin(angle)*r))
    }
    data.obstacle(outline,frame.site.y,top+.36,top)
  }
}

export function installRoofs(data,site,rect){
  const {id,y,h}=site
  const world={x:0,z:0,y,angle:0}
  function plant(x,z,w,d,rise,base=h,from=site){
    const frame=pad(from,x,z)
    const room={frame,w,d,base,rise,fans:fanPlan(w,d)}
    rect(data,frame,0,0,w,d,base+rise+.16,base)
    fanCaps(data,room)
    site.rooms??=[]
    site.rooms.push(room)
  }
  function hip(x,z,w,d,rise,eave,base=h,from=world){
    const frame=pad(from,x,z)
    const roof={frame,w,d,rise,eave,base,a:w/2+eave,b:d/2+eave}
    const box=rect(data,frame,0,0,roof.a*2+.232,roof.b*2+.232,base+rise+.51,base-.16)
    box.roofY=(x,z)=>pitch(roof,x,z)
    site.hips??=[]
    site.hips.push(roof)
  }
  if(site.commercial)for(const args of site.commercial.plant)plant(...args,h,world)
  if(id==='kaiyuan'){
    for(let i=-1;i<=1;i++)plant(73+17*i,79,14.3,6.29,1.91,30.46,world)
    plant(34,-45,15,9.2,3.34)
    plant(12,-30,10,6.3,2.01)
  }
  if(id==='seasons'){
    plant(-151,-219,17,7.1,2.33,h,world)
    plant(-119,-262,8.8,8.4,2.58,h,world)
  }
  if(id==='east'||id==='north')plant(0,0,7.06,4.8,1.86)
  if(id==='hotel'){
    plant(-24,-15,12,5.5,1.86)
    plant(25,-14,8.8,4.4,2.44)
    plant(2,-17,7,3.9,2)
    for(const dir of [-1,1])rect(data,face(site,0),dir*36,-11.4,9.8,7.65,h+(dir===1?site.foyer.pavilion+.41:2.81),h)
  }
  if(id==='post'){
    plant(-21,-16,12,5,1.72)
    plant(24,-17,7,5.1,1.2)
    for(const x of [-34,34])rect(data,face(site,0),x,-11,7.4,8.31,h+2.52,h)
  }
  if(id==='fuhao')hip(-11.37,193.1,37.31,53.74,3.15,1.42)
  if(id==='waimao'){
    hip(-122.18,210.02,16.6,18.32,3.65,1.83)
    hip(-122.18,210.02,9.14,9.14,2.77,1.46,h+3.61)
    rect(data,pad(world,-122.18,210.02),0,0,8.71,8.71,h+3.77,h)
    plant(-113.85,187.2,17.33,7.4,2.64,h,world)
    plant(-101.24,200.57,6.42,12.2,2.43,h,world)
  }
  if(id==='haida'){
    hip(-18.9,250.4,23.03,22.12,3.41,1.73)
    plant(9.42,279.8,11.02,27.66,4.26,h,world)
    plant(-7.58,292.4,8.36,18.11,2.24,h,world)
  }
  if(id==='arcade')hip(8,2,23,12.31,2.31,1.23,5.48,site)
  if(id==='cafe')hip(-2,.02,20.6,9.5,2.02,1.67,5.91,site)
  if(id==='kiosk')hip(0,0,site.f.right-site.f.left,site.f.bottom-site.f.top,1.33,.92,h-.46,site)
  if(id==='wenbao'||id==='dumplings'){
    const pts=site.f.pts
    for(const i of [0,id==='wenbao'?2:4]){
      const j=(i+2)%pts.length
      const dx=pts[j]-pts[i],dz=pts[j+1]-pts[i+1]
      const w=hypot(dx,dz)
      if(w<4.3)continue
      const from={x:pts[i]+dx/2,z:pts[i+1]+dz/2,y,angle:atan2(dz,dx)}
      hip(0,-6,w-.4,12,3.13,2.12,h-.35,from)
    }
  }
}
