import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {sign} from './signs.js'
import {tau} from './parks.js'
import {scaled,exhibition,venues,crossing,rotunda,atrium,heading,podium} from './culture.js'

const {cos,sin,hypot}=Math
const ceramic=paint(0xe2e3e1,.81,30,.31)
const zinc=paint(0xcbd2d6,.79,29,.57)
const plenum=paint(0x686d70,.22,24,.26)
export const ribbon=paint(0x354652,1.96,31,.87)
export const accent=paint(0xfff0d5,2.18)

export function inscription(f,id,{x,z},side=1){
  const g=f.batch.facade(f.frame.site,side)
  const u=z*side,v=-x*side
  g.box(u,-1.51,v,15,2.21,.76,M.dark)
  for(const offset of [0,.163,.33])g.wall(u-7.12,.608,u+7.12,3.073,v+offset,sign(id))
  g.box(u,.664,v+.414,15.07,.064,.056,accent)
}

function axis(a,b,p,q){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
  const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u
  const h=hypot(i,j,k)||1
  return [i/h,j/h,k/h]
}

function wrap(f,part,cloud){
  const near=f.level>=0,glass=cloud?.841:.764
  const n=(near?52:f.level===-1?27:18)*(cloud?2:1)
  const rings=cloud?[
    [glass,-2.58,0],[glass,6.67,0,ribbon],[.901,6.67,0,M.steel],[.935,6.93,0,accent],
    [.962,7.48,0,zinc],[.991,7,.113,zinc],[1,6.45,.33,zinc],[.998,1,.82,zinc],
    [.984,0,.955,zinc],[.962,0,1,zinc],[.942,0,1,M.alu],[.924,-.81,1,M.steel]
  ]:[
    [glass,-2.58,0],[glass,6.67,0,ribbon],[.897,6.67,0,M.steel],[.916,6.72,0,accent],
    [.949,7.16,0,ceramic],[.966,6.28,.164,ceramic],[.98,4,.49,ceramic],
    [.996,.18,.968,ceramic],[1,0,1,ceramic],[.981,0,1,M.white],[.969,-.62,1,M.steel]
  ]
  const start=rings.at(-1)[0]
  const station=i=>rings.map(([radius,y,k])=>{
    const [x,z]=scaled(part,i/n,radius)
    return [x,y+k*part.top(x,z),z]
  })
  const cols=Array.from({length:n},(_,i)=>station(i))
  const seams=cols.map((profile,i)=>{
    const prev=cols[(i+n-1)%n],next=cols[(i+1)%n]
    return profile.map((_,j)=>j<3||j>rings.length-3?null:axis(prev[j],next[j],profile[j-1],profile[j+1]))
  })
  const levels=near?rings.map((_,i)=>i):[0,1,3,6,8,10]
  let u=0
  for(let i=0;i<n;i++){
    const a=cols[i],b=cols[(i+1)%n],p=seams[i],q=seams[(i+1)%n]
    const v=u+hypot(b[8][0]-a[8][0],b[8][2]-a[8][2])
    for(let k=1;k<levels.length;k++){
      const j=levels[k],l=levels[k-1],paint=rings[j][3]
      const metal=paint===zinc||paint===ceramic
      const uv=metal?[u,a[l][1],v,b[l][1],v,b[j][1],u,a[j][1]]:[u*.71,-.82,v*.71,1.8]
      const normals=metal&&p[l]&&p[j]?[p[l],q[l],q[j],p[j]]:null
      const shade=metal?null:j===1?[.77,.77,.33,.33]:j===2?[.49,.49,.63,.63]:null
      f.quad(paint,a[l],b[l],b[j],a[j],uv,shade,normals)
    }
    if(f.level>=1){
      f.rod(a[0],a[1],.104,M.alu,5,.098,false)
      if(i%4===0){
        const [x,z]=scaled(part,i/n,glass+.036)
        f.rod([x,-1.98,z],[x,6.68,z],.334,M.white,7,.404,false)
      }
    }
    u=v
  }
  cap(f,part,start,n,cloud)
}

function cap(f,part,start,n,cloud){
  const profile=cloud?[start,.81,.79,.32,.307,.23,0]:[start,.91,.884,.64,.247,.231,0]
  const courses=f.level<0?[start,.65,0]:profile
  const pt=(i,r)=>{
    const [x,z]=scaled(part,i/n,r)
    const y=part.top(x,z)-(cloud?.81:.62)
    const lift=1-r/start
    return [x,y+(cloud?0:lift*2.23),z]
  }
  const finish=cloud?M.roof:plenum
  for(let i=0;i<n;i++){
    let a=pt(i,start),b=pt(i+1,start)
    for(let k=1;k<courses.length;k++){
      const c=pt(i+1,courses[k]),d=pt(i,courses[k])
      const rib=k===2||k===5
      const skin=k===6?ribbon:rib?accent:!cloud&&k===3?M.stainless:finish
      f.quad(skin,a,b,c,d,[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]])
      a=d;b=c
    }
  }
}

function skywalk(f){
  const {x,z,w,d,angle}=crossing
  const s=f.frame.site
  const g=f.batch.facade({...s,x:s.x+x,z:s.z+z,angle})
  g.box(0,32,0,w,.85,d,M.steel)
  g.box(0,32.85,0,w+.39,.52,d,zinc)
  g.box(0,39.13,0,w+.46,.41,d,M.white)
  g.box(0,45.18,0,w+.344,1.22,d,M.alu)
  for(const side of [-1,1]){
    const a=side*w*.5,b=d*.5
    g.quad(ribbon,[a,33.37,-b],[a,33.37,b],[a,45.18,b],[a,45.18,-b],[0,0,d*.65,2])
    g.rod([a,32.16,-b],[a,32.16,b],.154,accent,4,.154,false)
    if(f.level<0)continue
    for(let j=-7;j<=7;j++){
      g.box(a,33.37,j*6.38,.27,11.85,.3,M.white)
      g.rod([a,33.37,j*6.38],[a,39.16,j*6.38+3],.18,M.stainless,4,.16,false)
      g.rod([a,45.18,j*6.38],[a,39.16,j*6.38+3],.18,M.stainless,4,.16,false)
    }
  }
}

function cylinder(f){
  const {x,z,r}=rotunda
  const n=f.level<0?19:46
  const pt=(i,y,width=r)=>[x+width*cos(i*tau/n),y,z+width*sin(i*tau/n)]
  for(let j=0;j<n;j++){
    f.quad(ribbon,pt(j,-2),pt(j+1,-2),pt(j+1,20.7),pt(j,20.7),[j*2,-.44,j*2+2,5])
    for(let k=1;k<=5;k++){
      const y=k*4.14
      f.quad(k===5?accent:M.alu,pt(j,y-.51,r+.33),pt(j+1,y-.51,r+.33),pt(j+1,y,r+.33),pt(j,y,r+.33))
    }
    f.quad(M.roof,pt(j,20.7),pt(j+1,20.7),[x,20.7,z],[x,20.7,z])
  }
  f.box(atrium.x,-2,atrium.z,atrium.w,13.4,atrium.d,M.glass)
  f.box(atrium.x,11.4,atrium.z,atrium.w+.7,.42,atrium.d+.7,M.alu)
}

export function cloudHouse(f){
  for(const body of exhibition)wrap(f,body,true)
  skywalk(f)
  inscription(f,'cloud',heading)
}

export function operaHouse(f){
  cylinder(f)
  for(const body of venues)wrap(f,body,false)
  inscription(f,'opera',podium)
}
