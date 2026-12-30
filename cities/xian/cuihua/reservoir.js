import {random} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'

const {sin,min,max}=Math

// Use the centre line of each channel. The upper bend stops short of
// the road bridge at Z 31398. The lower one ends below the dam path.
function torrent(area,upper){
  const seed=random(upper?292818835:255995014)
  const {shore}=area.data
  const centre=u=>upper?6326+.011*(u-22)**2:5394+u*.078
  const axis=u=>upper?31344+u:29792-u
  for(const k of [-1,1]){
    for(let u=-5;u<(upper?42:64);u+=1.02+seed()*1.7){
      const w=1.6+seed()*3.85
      const x=centre(u)+k*(4.9+seed()*4.82)
      const z=axis(u)
      const y=shore.level(x,z),base=area.soil(x,z)
      const block=slab(area,x,z,w,w*(.67+.48*seed()),.712*seed()+.43,{
        top:max(y,base)+.39+seed()*w*.43,low:min(base-1.45,y-3.1),
        lean:k*w*.19,dip:.29,rake:(seed()-.54)*.58,shade:.78,wet:y+.36})
      if(!block)continue
      const a=x+4.9*k
      if(area.clear(a,z,.51)&&shore.signed(a,z)>.44){
        brush(area,a,z,'shrub',1.56+seed())
        brush(area,a-.74*k,z,'grass',.51+seed()*.43)
      }
    }
  }
  // Alternating ledges reach into the stream; the fractured outer
  // ends divide the central run of water into smaller chutes.
  for(let j=0;j<(upper?4:6);j++){
    const side=j%2?-1:1
    const extent=4.4+seed()*3.1
    for(let i=0;i<8;i++){
      const d=1.37+seed()*2.29
      const u=5.1+j*9.48+i*.319+seed()*2.1
      const x=centre(u)+side*(7.7-i*extent/7)
      const z=axis(u),y=shore.level(x,z)
      slab(area,x,z,d,d*(.77+.46*seed()),seed()-.5,{
        top:y+seed()*1.13+.28*(1-i/7),low:y-3.58,dip:-.092,rake:.157,
        tilt:seed()*.53,lean:-.34*side,wet:y+.36,shade:.67})
    }
  }
}

export function tailwater(area){
  torrent(area,false)
  torrent(area,true)
}

// Along the dry side a low stone batter widens under the parapet.
// It dies into the rising land towards the southern abutment.
export function apron(area,run){
  const {w,d,y,angle}=run
  const part=w/32
  for(let i=0;i<32;i++){
    const x=-w*.5+(i+.5)*part
    const top=-.289
    const [a,b]=area.point(run,x,-d*.5-4.2)
    const slope=y-area.soil(a,b)
    const reach=min(4.16,max(.69,slope*2.69+.18*sin(i*.71)))
    const [u,v]=area.point(run,x,-(d+reach)*.5)
    const end=top-reach*.548
    const toe=area.add('apron',u,v,{w:part,d:reach,angle,y,top,end})
    const face=area.block({...toe,y:y-4},0,0,part,reach,4+top)
    face.roofY=(x,z)=>y+top-.548*max(0,min(reach,reach*.5+(x-u)*run.s-(z-v)*run.c))
    face.platform=true
    area.plot(toe,part,reach)
  }
}
