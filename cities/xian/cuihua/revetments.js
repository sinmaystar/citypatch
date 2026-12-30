import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const {max,hypot}=Math
const joint=paint(0x61594f,0,1)
const facing=paint(0x736e61,0,2)
const shadow=[.51,.51,.93,.93]

export function roadWall(f,site){
  const {x,y,z,ring,offset}=site
  const p=ring.map(([a,top,b])=>[a-x,top-y-.04,b-z])
  const low=ring.map(([a,,b,ground])=>[a-x,ground-y-3.2,b-z])
  f.quad(M.wall,...p)
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=p[i],b=p[j],c=low[j],d=low[i]
    const length=hypot(b[0]-a[0],b[2]-a[2]),u=i===2?-offset-length:offset,v=u+length
    const uv=[u,d[1]+y,v,c[1]+y,v,b[1]+y,u,a[1]+y]
    f.quad(facing,d,c,b,a,uv,shadow)
    if(f.level<1||i%2)continue
    const dx=.04*(a[2]-b[2])/length,dz=.04*(b[0]-a[0])/length
    const lip=(p,h)=>[p[0]+dx,p[1]+h,p[2]+dz]
    f.quad(M.concrete,lip(a,-.29),lip(b,-.29),lip(b,.03),lip(a,.03))
    f.quad(joint,lip(a,-.33),lip(b,-.33),lip(b,-.29),lip(a,-.29))
    if(f.level<2)continue
    const centre=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5]
    for(let h=1.53;h<max(a[1]-d[1],b[1]-c[1])-2;h+=2.62){
      const m=lip(centre,-h)
      f.rod([m[0]-2*dx,m[1],m[2]-2*dz],m,.085,joint,7,.079,false)
      f.rod(m,[m[0]+dx*.27,m[1],m[2]+dz*.27],.065,M.black,7)
    }
  }
}
