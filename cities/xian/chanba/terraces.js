import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'

const {cos,sin}=Math
const gravel=paint(0x4c3929,.16,3)
const foliage=paint(0x566725,.17,33)
const carmine=paint(0xba4654,.18,33)
const shell=paint(0xf1cfa7,.12,33)
const gold=paint(0xdc8d29,.14,33)

function flowers(f,at,a,b,i){
  const count=f.level>1?13:f.level>0?6:2
  const tint=i%3===0?gold:i%3===1?shell:carmine
  for(let j=0;j<count;j++){
    const w=(j+.5)/count,t=a+(b-a)*w
    const u=1.79+.193*sin(j*2.14+2.3*i),h=1.098+.087*sin(i+j*1.63)
    const r=f.level>0?.053:.126
    const [x,y,z]=at(t,u,h)
    const tip=(d,n,bend)=>[x+d*cos(t)-n*sin(t),y+bend,z+n*cos(t)+d*sin(t)]
    f.quad(foliage,tip(-r,.039,-.26),tip(r,-.038,-.26),tip(.018,0,.006),tip(-.018,0,.006))
    if(f.level>0)f.quad(foliage,tip(0,-r,-.259),tip(0,r,-.259),tip(0,.012,0),tip(0,-.013,0))
    f.quad(tint,tip(-r,-r,0),tip(-r,r,.041),tip(r,r,0),tip(r,-r,.04))
    if(f.level>0){
      f.quad(tint,tip(-r,0,-.03),tip(r*.8,0,-.029),tip(r,0,.076),tip(-r,0,.076))
      f.quad(tint,tip(0,-r,-.024),tip(0,r,-.024),tip(0,r,.051),tip(0,-r,.061))
    }
  }
}

export function curvedBench(f,site){
  const {x,z,r,start,end,height,depth,n}=site
  const at=(a,d,h)=>{
    const u=cos(a)*(r+d),v=sin(a)*(r+d)
    return [u,height(x+u,z+v)-site.y+h,v]
  }
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
    const band=(u,y,v,h,p)=>f.quad(p,at(a,u,y),at(b,u,y),at(b,v,h),at(a,v,h))
    if(f.level<0){
      band(0,.61,depth,.82,M.stone)
      continue
    }
    band(.09,-.37,.09,.33,M.steel)
    band(0,.31,0,.418,M.stone)
    band(0,.418,.91,.418,M.stone)
    band(.91,.418,.91,.736,M.steel)
    band(.82,.73,.82,.84,M.stone)
    band(.82,.84,1.57,.84,M.stone)
    band(1.57,.84,depth,.81,gravel)
    band(depth,.81,depth-.12,.84,M.white)
    band(depth,-.23,depth,.81,M.slate)
    if(f.level>0){
      band(.08,.267,.08,.31,M.light)
      band(.9,.68,.9,.73,M.light)
      band(0,.314,.12,.314,M.stone)
      band(.82,.731,.94,.731,M.stone)
    }
    flowers(f,at,a,b,i)
  }
  if(f.level>=0)for(const a of [start,end]){
    const side=(u,v,h)=>f.quad(M.edge,at(a,u,-.24),at(a,v,-.24),at(a,v,h),at(a,u,h))
    side(0,.92,.418)
    side(.82,depth,.82)
  }
}
