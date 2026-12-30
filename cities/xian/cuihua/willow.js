import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {log} from './boardwalk.js'

const {sin,cos}=Math
const bark=paint(0x554736,0,7)
const stem=paint(0x58552a,0,0,0,13)
const leaves=[0x4a6231,0x616935,0x424c28,0x707d38,0x81914b].map(v=>paint(v,0,17,0,13))

// A low split in the willow reaches past the rail and almost to the
// surface. Fine paired blades lie along the falling ends of the twigs.
function pendant(f,seed,origin,drop){
  const count=f.level===2?11:5,sweep=(seed()-.5)*.46
  const phase=seed()*6.28
  const [x,y,z]=origin
  let last=origin
  for(let i=1;i<=count;i++){
    const t=i/count
    const a=x+sweep*t+.063*sin(phase+t*6.23)
    const b=z+.204*t+.031*t*cos(phase+t*9.16)
    const p=[a,y-t*drop,b]
    f.quad(stem,last,p,[a+.01,p[1],b],[last[0]+.012,last[1],last[2]])
    const width=f.level===2?.023:.041
    for(const k of [-1,1]){
      const angle=phase+i*.353,reach=k*(.082+.13*seed())
      const u=cos(angle),v=sin(angle)
      const m=a+reach*u*.47,n=b+reach*v*.47,h=p[1]-.029
      const tip=[a+reach*u,p[1]-.122*seed()-.068,b+reach*v]
      const tint=leaves[Math.floor(seed()*leaves.length)]
      f.quad(tint,p,[m-v*width,h,n+u*width],tip,[m+v*width,h,n-u*width])
    }
    last=p
  }
}

export function overhang(f,[x,z]){
  const seed=random(612873)
  const arm=[[x,.37,z],[x+.143,1.9,z+.16],[x-.44,2.64,z+.18],
    [x-1.41,2.44,z+.94],[x-2.55,1.73,z+1.25],[x-3.67,1.34,z+2.06],
    [x-4.17,1.241,z+2.13],[x-5.1,1.397,z+2.51]]
  let r=.173
  for(let i=1;i<arm.length;i++){
    const a=arm[i-1],b=arm[i],end=r*.77
    log(f,a,b,r,bark,8,end)
    r=end
    if(i<4)continue
    for(const k of [-1,1]){
      const mid=[b[0]-.423,b[1]+seed()*.57,b[2]+k*.325]
      log(f,b,mid,.029,bark,5,.019)
      for(let j=0;j<4;j++){
        const tip=[mid[0]-.22-seed()*.67,mid[1]+seed()*.65-.37,mid[2]+k*seed()*.63]
        log(f,mid,tip,.015,bark,4,.007)
        pendant(f,seed,tip,.52+seed()*1.13)
        if(f.level===2)pendant(f,seed,tip,.71+seed()*.59)
      }
    }
  }
}
