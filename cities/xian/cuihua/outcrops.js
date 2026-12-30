import {random,spotSeed} from '../../../src/engine/sampling.js'
import {slab} from './stone.js'
import {brush} from './woods.js'
import {debris} from './collapse.js'

const {atan2,hypot,cos,sin,min,max}=Math

// The eastern face drops onto the path below it. Align the long edges
// of the exposed ledges with the contour and bury their heels in the
// mountain. Positions of individual outcrops are estimates.
function ledge(area,x,z,count){
  const seed=random(spotSeed(x,z))
  const bed=(x,z)=>area.data.grade(x,z)
  const dx=(bed(x+12,z)-bed(x-12,z))/24
  const dz=(bed(x,z+12)-bed(x,z-12))/24
  const slope=hypot(dx,dz)
  if(slope<.64)return
  const axis=atan2(dx,-dz),c=cos(axis),s=sin(axis)
  for(let i=0;i<count;i++){
    const k=i/count-.5
    const along=(seed()-.5)*24.3+k*count*1.43,across=k*count*4.71+(seed()-.5)*22
    const u=x+along*c-across*s,v=z+along*s+across*c
    if(area.data.shore.signed(u,v)<16||area.data.road(u,v,13))continue
    const h=2.1+seed()*13.32*slope
    const w=3.42+seed()*14.34,d=5.28+seed()*9.17
    const ground=area.soil(u,v)
    const lower=min(ground,area.soil(u-s*d*.76,v+c*d*.76))
    const rock=slab(area,u,v,w,d,axis+(seed()-.5)*.41,{
      low:lower-2.81,top:ground+h,tilt:-h*(.24+.31*seed()),
      lean:(seed()-.5)*w*.58,dip:seed()*.64-.32,rake:-seed()*.4,shade:.29+seed()*.41})
    if(!rock)continue
    const a=u+s*.71,b=v-c*.71,y=rock.roof(a,b)
    if(seed()<.37&&y>ground+1.16){
      area.trees.push({x:a,z:b,y:y-.61,kind:seed()<.6?'pine':'scholar',
        h:max(3.6,h*.49),width:.91})
    }
  }
}

export function outcrops(area){
  // Split blades of rock and the pronounced cantilever above the lake
  // are seen along the path turning north below the southern crest.
  area.plot({x:5471,z:31007,angle:-.34},67,39)
  for(let i=0;i<4;i++){
    const top=1378.51-.224*i
    const joints=[[1,.237,.057,.57],[-1,.288,.076,.48],[-.063,.41,1,.54]]
    slab(area,5452.22+i*.246,31010.46-i*.031,.92+.081*i,.269,-1.206,{
      low:top-5.16,top,lean:-1.06+.032*i,tilt:.989+.01*i,rake:-.119,dip:.14,
      pad:-.084,shade:i%2?.81:1.18,joints,quartz:i===0?0:i===1?1:2})
  }
  slab(area,5453.52,31011.83,2.43,1.96,-.83,{low:1369.1,top:1377.16,lean:-.21,
    tilt:.118,joints:[[.051,.563,1,.634],[-1,.13,.14,.512],[.48,.645,.04,.764]]})
  slab(area,5452.96,31010.51,2.33,1.54,-.73,{low:1368.3,top:1375.6,lean:-.24})
  slab(area,5459.8,30978.9,17.4,24.8,-.41,{low:1351,top:1401,lean:-4.84})
  const shelf=slab(area,5469.3,30981.5,13.8,14.9,.34,{low:1348,top:1386.3,lean:3.48,rake:-.07,dip:.01})
  if(shelf)for(const [u,v,h,kind] of [
    [-.16,5.51,9.81,'scholar'],[1.28,5.79,8.74,'scholar'],[2.27,5.92,4.63,'shrub'],
    [-.59,6.07,3.61,'shrub'],[.74,6.32,2.63,'shrub'],[3.06,5.78,2.14,'shrub']
  ]){
    const [x,z]=area.point(shelf,u,v)
    area.trees.push({x,z,h,y:shelf.roof(x,z)-.13,kind,width:1.18,tint:[1.08,1.04,.87]})
  }
  slab(area,5474.8,30984.4,11.3,10.1,.18,{low:1376,top:1388.1,lean:.81,rake:-.14,dip:.021,shade:1.17})
  slab(area,5466.1,30977.2,13.5,10.7,.81,{low:1355,top:1401,lean:11.63,tilt:-1.11,rake:-.39,dip:-.63})
  slab(area,5476.55,30984.37,7.93,3.82,.52,{
    low:1386.73,top:1389.26,lean:.18,tilt:-.78,dip:.062,rake:.074,shade:1.18,
    joints:[[.52,-.46,.23,.23],[.14,.52,.039,.533]]})
  slab(area,5479.55,30985.88,2.37,3.48,.58,{
    low:1374.17,top:1388.64,lean:-.57,tilt:-1.06,dip:-.016,rake:.074})
  debris(area,5460.3,30986.6,38,20,.51,13.21,26)
  const seed=random(3995724828)
  for(let i=0;i<67;i++){
    const x=5444.3+seed()*41,z=30980.4+seed()*25.5
    if(!area.clear(x,z,1.91))continue
    brush(area,x,z,seed()<.79?'scholar':'pine',7.9+7.07*seed())
  }
  for(const [x,z,n] of [[6384,30596,12],[6387,30628,6],[6512,30660,8],[6516,30692,5],
    [6636,30724,17],[6640,30756,16],[6640,30788,8],[6640,30820,11],[6644,30852,8],
    [6640,30884,5],[6516,30916,9],[6516,30948,8],[6672,30980,5],[6708,31012,9]]){
    ledge(area,x,z,n)
  }
}
