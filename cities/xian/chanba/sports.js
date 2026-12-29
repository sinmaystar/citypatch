import {trail,plant} from './parks.js'
import {gym} from './grade.js'

const {PI,cos,sin,hypot,abs,round,atan2,max}=Math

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
  for(const [x,z,w,d,h,angle,ridge] of [
    [6758,-13149,15,52,6.8,0],[7155,-12642,22,27,5.6,.08],
    [7255.45,-13062.55,8.3,30.7,4.55,.069,true],[7346.99,-12893.75,22.86,9.21,4.42,.091]
  ]){
    const kiosk=park.add('booth',x,z,{w,d,h,angle,ridge})
    park.plot(kiosk,w+4,d+4,null)
    const roof=park.block(kiosk,0,0,w,d,h+.124,-.61)
    if(ridge){
      roof.roofY=(u,v)=>{
        const a=(u-x)*cos(angle)+(v-z)*sin(angle),b=(v-z)*cos(angle)-(u-x)*sin(angle)
        const peak=abs(b)<d*.5-.88?max(0,1-abs(a)/(.39*w)):0
        return kiosk.y+h+.124+.746*peak
      }
    }else for(const side of [-1,1]){
      park.block(kiosk,0,side*d*.22,w*.42,3.61,h+.78,h+.11)
    }
  }
  trail(park,[[7244,-13063.3],[7250.82,-13062.87]],4.66,'slate',{offset:.167})
  for(const side of [-1,1])for(let j=0;j<9;j++){
    const d=side*(3.32+j*1.21)
    plant(park,7249.86-d*.069,-13063+d,'shrub',.65+.13*sin(j*3.67))
  }
  const wing=park.data.buildings.find(f=>f.pts[0]===7358.625&&f.pts[1]===-12651)
  if(wing){
    const {pts,h}=wing,x=7405,z=-12667
    const boundary=Array.from({length:pts.length/2},(_,i)=>[pts[i*2]-x,pts[2*i+1]-z])
    const site=park.add('annex',x,z,{h,boundary})
    park.data.obstacle(pts,site.y,h,-1.32)
    park.plot(site,98,113,null)
    const side=boundary.findIndex(([x,z],i)=>{
      const [a,b]=boundary[(i+1)%boundary.length]
      return x>0&&a>0&&hypot(a-x,b-z)>63
    })
    if(side!==-1){
      const [a,b]=boundary[side],[u,v]=boundary[(side+1)%boundary.length]
      const door={x:x+(a+u)/2,z:z+(b+v)/2,y:site.y,angle:atan2(v-b,u-a)}
      site.entrance={side,door}
      park.block(door,0,.28,12.41,.62,4.17)
      park.block(door,0,2,14.61,4.1,4.56,4.17)
    }
    trail(park,[[7450.35,-12698],[7441.45,-12631]],6.9,'stone',{offset:.153})
    trail(park,[[7445.4,-12664],[7452,-12663]],11.4,'slate',{offset:.161})
  }
}
