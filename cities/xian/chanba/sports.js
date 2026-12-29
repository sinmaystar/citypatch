import {trail} from './parks.js'
import {gym} from './grade.js'

const {PI,cos,sin,hypot,abs,round}=Math

export const front=[24,33],back=[63,72],wall=[85.4,85.4]
export const opening=t=>abs(t-4*round(t/4))<.25
export function corner(t,rx,rz,y=0){
  const a=t*PI/8
  return [rx*cos(a),y,rz*sin(a)]
}

function gymnasium(park){
  const site=park.add('gym',gym.x,gym.z,gym)
  park.plot(site,228,228,(x,z)=>hypot(x-site.x,z-site.z)<112?site.y+.022:0)
  for(let i=0;i<4;i++){
    const a=i*PI/2,p=r=>park.point(site,cos(a)*r,sin(a)*r)
    trail(park,[p(110),p([121,119,156,153][i])],19.8,'stone',{offset:.114})
  }
  const point=(t,p)=>{
    const [u,,v]=corner(t,...p)
    return park.point(site,u,v)
  }
  const rim=[]
  for(let i=0;i<64;i++){
    const t=i/4,u=t+.25
    const wedge=(a,b,h,bot=0)=>park.data.obstacle([
      ...point(t,a),...point(u,a),...point(u,b),...point(t,b)
    ],site.y,h,bot)
    const gate=opening(t+.125)
    wedge(front,back,25,gate?4.6:0)
    wedge([84.8,84.8],wall,28,gate?5.5:0)
    rim.push(...point(t,[92,92]))
    if(i%4===2){
      const [x,,z]=corner(t,90,90)
      park.block(site,x,z,2,2,22)
      const [a,,b]=corner(t,95.8,95.8)
      park.block(site,a,b,.57,.57,2.4)
    }
  }
  park.shelter(park.data.obstacle(rim,site.y,38,30))
  park.block(site,0,0,15.7,15.7,29,14.9)
  for(const side of [-1,1]){
    park.walk(park.point(site,side*16.7,-16),park.point(site,side*16.7,16),()=>gym.y+.022,15)
    for(const sign of [-1,1]){
      park.block(site,side*12.34,sign*7.2,.87,6.7,1.1)
      for(const v of [-3.17,3.17])park.block(site,side*14.1,sign*7.1+v,.6,2.9,.98)
    }
  }
  for(let i=0;i<16;i++){
    const a=point(i,[103,103]),b=point(i+1,[103,103])
    park.walk(a,b,()=>gym.y+.022,24)
  }
}

export function sports(park){
  gymnasium(park)
  for(const [x,z,w,d,h,angle] of [
    [6758,-13149,15,52,6.8,0],[7155,-12642,22,27,5.6,.08]
  ]){
    const kiosk=park.add('booth',x,z,{w,d,h,angle})
    park.plot(kiosk,w+4,d+4,null)
    park.block(kiosk,0,0,w,d,h)
  }
}
