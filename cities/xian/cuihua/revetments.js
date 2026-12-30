import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {max,hypot}=Math
const joint=paint(0x61594f,0,1)
const facing=paint(0x736e61,0,15)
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
    const dx=.04*(b[2]-a[2])/length,dz=.04*(a[0]-b[0])/length
    const lip=(p,h)=>[p[0]+dx,p[1]+h,p[2]+dz]
    f.quad(M.concrete,lip(a,-.29),lip(b,-.29),lip(b,.03),lip(a,.03))
    f.quad(joint,lip(a,-.33),lip(b,-.33),lip(b,-.29),lip(a,-.29))
    if(f.level<2||a[1]-d[1]<4&&b[1]-c[1]<4)continue
    const centre=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5]
    for(let h=1.53;h<max(a[1]-d[1],b[1]-c[1])-3.16;h+=2.62){
      const m=lip(centre,-h)
      f.rod([m[0]-2*dx,m[1],m[2]-2*dz],m,.085,joint,7,.079,false)
      const foot=[dz*1.76,0,-dx*1.76]
      const edge=t=>{
        const angle=t*Math.PI/3
        return [m[0]+foot[0]*Math.cos(angle),m[1]+.071*Math.sin(angle),m[2]+foot[2]*Math.cos(angle)]
      }
      f.quad(M.black,edge(0),edge(1),edge(2),edge(3))
      f.quad(M.black,edge(3),edge(4),edge(5),edge(0))
    }
  }
}

const zinc=paint(0x9a9ea1,0,0,.54)
const iron=paint(0x697176,0,0,.26)
const amber=paint(0xe59232,.16,0,.48)
const profile=[[-.165,.745],[-.065,.699],[-.057,.653],[-.127,.61],
  [-.057,.56],[-.074,.487],[-.164,.446]]

const leaves=[0x424628,0x4a582d,0x556535,0x717336].map(v=>paint(v,0,1))
const stem=paint(0x58473b,0,5)

function creeper(f,site){
  const {length,rise,drop}=site
  const seed=random(spotSeed(site.x*32,site.z*32))
  if(drop<3.24||seed()>.61)return
  const root=(seed()-.5)*length*.68
  const height=drop*(.36+.49*seed())
  const near=f.level===2
  const count=near?2:1
  for(let j=0;j<count;j++){
    const step=near?.313:.51,y=rise*(.5+root/length)
    let a=[root,y-.16,-.033]
    const n=Math.ceil(height*(.48+.62*seed())/step)
    const lean=length*(seed()-.5)*.62
    for(let i=1;i<=n;i++){
      const x=root+lean*i/n+.13*(seed()-.5),z=-.129-.148*seed()
      const b=[x,y-.19-i*step,z]
      if(near)f.quad(stem,a,b,[x+.019,b[1],z],[a[0]+.022,a[1],a[2]])
      const r=step*(1-i/n*.63)*(.77+.49*seed())
      for(const k of [-1,1]){
        const h=.09+.24*seed(),d=k*r,w=(near?.105:.22)*seed()
        const tip=[x+d,b[1]-h,z-w]
        const tint=leaves[Math.floor(4*seed())]
        f.quad(tint,a,[x+d*.79,a[1]-.016,z+.041],tip,b,undefined,[.62,.96,.99,.56])
        if(near&&k===(i%2?1:-1)){
          f.quad(tint,[x,b[1]+.07,z],tip,[x+d*.52,b[1]-h-.153,z-w-.095],b,undefined,[.81,.72,.66,.52])
        }
      }
      a=b
    }
  }
}

export function barrier(f,site){
  const {length,rise}=site
  const l=length*.5+.077
  if(f.level<1){
    f.beam(-l,.44,l,.44+rise,-.09,.3,.092,zinc)
    return
  }
  creeper(f,site)
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[b,y]=profile[i]
    f.quad(zinc,[-l,h,a],[l,h+rise,a],[l,y+rise,b],[-l,y,b],undefined,
      i%2?[.91,.91,.52,.52]:[.48,.48,.81,.81])
  }
  const y=.5*rise
  f.box(0,y-.24,-.19,.118,1.021,.111,iron)
  if(f.level<2)return
  f.box(0,y+.66,-.19,.137,.132,.127,zinc)
  f.box(0,y+.683,-.19,.151,.073,.115,amber)
  for(const h of [.531,.67])f.rod([0,h+y,-.191],[0,h+y,-.031],.023,iron,5)
}
