import {paint} from '../heritage/finishes.js'

const {hypot,max,min}=Math
const tones=[0x90847a,0x78716a,0x968d84,0x756d67,0x837f7b,0xa39888,0x878078]
  .map((tone,i)=>paint(tone,0,6,.036,i))
const quartz=[0xe7dfce,0xa6a59b,0xd5cabb].map((tone,i)=>paint(tone,0,6,.038,7+i))

export function granite(f,rock){
  const {polygons,shade,height,w,d,wet}=rock
  const size=max(height,w,d)
  if(f.level< -1&&size<16||f.level<0&&size<4||f.level<1&&size<1.8)return
  const dye=quartz[rock.quartz]??tones[rock.granite]
  const ao=p=>min(1,shade*(rock.quartz==null?.44+.675*p[1]/height:.09+.97*(p[1]/height)**3))
  const line=p=>wet==null?2:p[1]+rock.y-wet
  for(const polygon of polygons){
    const n=polygon.length
    if(f.level<2||size<2.47){
      const p=polygon[0]
      for(let j=1;j<n-1;j+=2){
        const q=polygon[j],r=polygon[j+1],s=polygon[j+2]??p
        f.quad(dye,p,q,r,s,[1,line(p),1,line(q),1,line(r),1,line(s)],[ao(p),ao(q),ao(r),ao(s)])
      }
      continue
    }
    const mid=[0,0,0]
    for(const p of polygon)for(let j=0;j<3;j++)mid[j]+=p[j]/n
    for(let i=0;i<n;i++){
      const p=polygon[i],q=polygon[(i+1)%n]
      const radial=hypot(mid[0]-p[0],mid[1]-p[1],mid[2]-p[2])
      f.quad(dye,mid,p,q,mid,[radial,line(mid),0,line(p),0,line(q),radial,line(mid)],
        [ao(mid),ao(p),ao(q),ao(mid)])
    }
  }
}
