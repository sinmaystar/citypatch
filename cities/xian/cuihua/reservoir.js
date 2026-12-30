import {random} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'

const {sin,min,max}=Math

// At the north end the track stops above the Taiyi. The raster spans
// both banks, so use the centre line of the stream, falling 14.59 m in
// its first 48 m. Keep the middle well clear of the detached blocks.
export function tailwater(area){
  const seed=random(255995014)
  const {shore}=area.data
  for(const k of [-1,1]){
    for(let u=-5;u<64;u+=1.02+seed()*1.7){
      const w=1.6+seed()*3.85
      const x=5394+u*.078+k*(4.9+seed()*4.82)
      const z=29792-u
      const y=shore.level(x,z),base=area.soil(x,z)
      const block=slab(area,x,z,w,w*(.67+.48*seed()),.712*seed()+.43,{
        top:max(y,base)+.39+seed()*w*.43,low:min(base-1.45,y-3.1),
        lean:k*w*.19,dip:.29,rake:(seed()-.54)*.58,shade:.78})
      if(!block)continue
      const a=x+4.9*k
      if(area.clear(a,z,.51)&&shore.signed(a,z)>.44){
        brush(area,a,z,'shrub',1.56+seed())
        brush(area,a-.74*k,z,'grass',.51+seed()*.43)
      }
    }
  }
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
