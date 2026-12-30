import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {sin,cos,max}=Math
const cane=paint(0x839349,.04,1,.12),node=paint(0xa0a450,.07,1)
const leaf=[0x7a9735,0x66872e,0x49772c,0x809641,0x9da449].map(h=>paint(h,.06,0,.11,12))

function spray(f,r,a,x,y,z,size){
  const c=cos(a),s=sin(a)
  const start=[x,y,z],len=(.41+r()*.56)*size
  const point=t=>[x+len*c*t,y+len*(.63*t-.51*t*t),z+len*s*t]
  f.rod(start,point(.5),.009,cane,3,.006,false)
  f.rod(point(.5),point(1),.006,cane,3,.004,false)
  const count=f.level===2?10:6
  for(let j=0;j<count;j++){
    const angle=a+(j%2?1:-1)*(.17+1.14*r())
    const base=point(.23+.72*j/count)
    const reach=(.142+.226*r())*size,half=(.026+.029*r())*size
    const slope=.25-.94*r()
    const u=cos(angle),v=sin(angle)
    const at=(t,k)=>[base[0]+reach*t*u-half*k*v,
      base[1]+reach*t*(slope+.71-.91*t)+k*.017,base[2]+reach*t*v+half*k*u]
    const p=leaf[Math.floor(r()*leaf.length)]
    f.quad(p,base,at(.42,1),at(1,0),at(.29,-1),[0,0,1,.19,1,.52,0,.17],[.58,.81,1,.93])
  }
}

export function canes(f,site){
  const {h}=site,r=random(spotSeed(site.x,site.z))
  for(let j=0;j<8;j++){
    const a=2.397*j,c=cos(a),s=sin(a)
    const d=.14+r()*.53,tilt=.61*r()
    const top=h-r()*1.34
    const at=t=>[(d+t*tilt)*c,top*t,(d+t*tilt)*s]
    f.rod(at(0),at(1),.027,cane,5,.009)
    const count=Math.max(5,Math.round(top/.43))
    if(f.level===2)for(let i=1;i<count;i++){
      const t=i/count
      f.rod(at(t),at(t+.021/h),.032-.018*t,node,5)
    }
    for(let i=0;i<5;i++)spray(f,r,a+2.397*i,...at(1-i*.53/max(3,h)),.74+.61*r())
  }
}
