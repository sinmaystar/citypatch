// Match the lookout stairs and raised planting beds in the Blender floor.
import attractions from '../../art/sg-resort/jewel-attractions.json' with {type:'json'}
const {maze:a,fog}=attractions
const {cos,sin,ceil,hypot,min,max,abs}=Math
const [mx,mz]=a.center,mc=cos(a.rotation),ms=sin(a.rotation),level=27.18
const [fx,fz]=fog.center,fc=cos(fog.rotation),fs=sin(fog.rotation)
const [cx,cz,riseRadius,rise]=a.tower,[toe,lip,trail,treads,span]=a.steps
const local=(x,z)=>[(x-mx)*mc+(z-mz)*ms,(z-mz)*mc-(x-mx)*ms]
const smooth=t=>t<0?0:t>=1?1:t*t*(3-2*t)
function bowlHeight(x,z){
 const u=(x-fx)*fc+(z-fz)*fs,v=(z-fz)*fc-(x-fx)*fs
 if(abs(u)>=fog.width*.5||abs(v)>=fog.depth*.5)return 0
 const radius=2.464
 const ledge=radius-hypot(max(0,abs(u)-fog.width*.5+radius),max(0,abs(v)-fog.depth*.5+radius))
 if(ledge<0)return 0
 let height=.686
 for(const [a,b,r,d] of fog.bowls)height-=d*smooth(1-hypot(u-a,v-b)/r)
 return .026+smooth(ledge/2.36)*height
}
function loft(u,v){
 if(u<toe||u>cx+riseRadius||abs(v-cz)>riseRadius)return 0
 if(u<=lip&&abs(v-trail)<=span*.5)return ceil((u-toe)/(lip-toe)*treads)*rise/treads
 if(u>=lip-.009&&(u-cx)**2+(v-cz)**2<riseRadius**2)return rise
 return 0
}
export function parkHeight(x,z,upTo){
 if(x<28||x>79||upTo<level+.02||abs(z)<19)return
 const height=z<0?loft(...local(x,z)):bowlHeight(x,z)
 if(height>0&&height+level<=upTo)return level+height
}
export function parkStairs(terminal){
 return ({x,y,z})=>{
    if(abs(y-28.4)>1.51)return false
    const [u,v]=local(...terminal(x,z))
    return u>toe-1.04&&u<lip+.713&&abs(v-trail)<span*.5+.136
 }
}
export function parkBowls(){
 return fog.bowls.map(([u,v])=>{
    const x=fx+u*fc-v*fs,z=fz+v*fc+u*fs
    return {x,y:level+bowlHeight(x,z),z}
 })
}
