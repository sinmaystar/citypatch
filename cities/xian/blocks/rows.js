import {key} from '../../../src/engine/survey/data.js'

const {abs,floor,min,max,round}=Math
const bin=(x,z)=>key(floor(x/104),floor(z/104))

// Compare parallel neighbours across the long eave. A second staircase
// along the same frontage is not a second row. Use only survey tags as
// evidence, so reordering buildings cannot amplify a guessed height.
function row(cells,{f,m},sample){
  const {width,length,c,s}=m
  const cell=bin(f.x,f.z)
  let spacing=Infinity,similarity=Infinity,sibling=0,courtyard=Infinity
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const list=cells.get(cell+key(i,j))
    if(!list)continue
    for(const b of list){
      if(b.f===f||abs(c*b.m.s-s*b.m.c)>.178)continue
      const dx=b.f.x-f.x,dz=b.f.z-f.z
      const across=abs(c*dz-s*dx),along=abs(c*dx+s*dz)
      if(across>96||along>92)continue
      const depth=min(width,b.m.width)/max(width,b.m.width)
      const span=min(length,b.m.length)/max(length,b.m.length)
      // A narrow slab beside a much deeper one can share a very small
      // inner court. Measure the clear gap as well as the centre spacing.
      const gap=across-(width+b.m.width)*.5
      if(depth>.42&&span>.55&&along<.32*(length+b.m.length)&&gap>1.5)
        courtyard=min(courtyard,gap)
      if(depth<.64||span<.51)continue
      if(across>.67*(width+b.m.width)&&along<.39*(length+b.m.length))
        spacing=min(spacing,across)
      if(!(b.f.flags&4)||b.f.h<9||b.f.h>120||depth<.89||span<.84)continue
      const score=across+along+300*(2-depth-span)
      if(score<similarity||score===similarity&&b.f.h<sibling){similarity=score;sibling=b.f.h}
    }
  }
  if(sibling&&similarity<115)return sibling
  // Joint estimate from the two Greenland rooftop views. Only these two
  // slabs constrain both the near roof and the distant curtain walls.
  if(f.name==='绿地世纪城新里仕嘉公寓A区-39号楼'||
     f.name==='绿地世纪城新里仕嘉公寓A区-40号楼')return 49.4
  const mean=sample?.(f.x,f.z)||0
  return rowHeight(f,m,spacing,courtyard,mean)
}

function rowHeight(f,m,spacing,gap,mean){
  const {area,width,length,group,r,wall,zone,outer,home,numbered}=m
  const estate=numbered&&(home||mean>=21&&zone<=1)
  if(!estate&&(area<285||width<8.5))return
  const low=(area<440?4+floor(2.9*r):5+floor(2.94*group))*3.08+.79
  const floors=n=>round(n)*3.08+.55
  const packed=spacing<32||gap<14&&spacing<42
  if(wall> -270&&area<1080&&!numbered||packed)return low
  const remote=(f.profile&2047)/10
  const related=Number.isFinite(spacing)
  const seed=.75*group+.25*r
  // Numbered estates include slender 25–26 storey buildings on large
  // plots. Many postdate the grid. Use the gap between frontages here.
  if(estate&&length>=19&&length<110){
    if(spacing<37||gap<24&&spacing<44)return floors(13+seed*6)
    if(gap<14&&!related)return floors(10+seed*5)
    if(width>16&&area>710&&spacing>=49||width>24&&mean>25)return floors(27+6*seed)
    return floors(22+5.2*seed)
  }
  if(area<375||width<11||length>=112)return low
  if(remote>36&&width>13&&area>=480)return floors(min(36,remote/3.08))
  if(gap<18&&(!related||spacing<45)||spacing<38)return mean>24?floors(8+seed*4):low
  const deep=area>=480&&width>=14.2&&width<40&&length<100
  const open=spacing>=44&&(gap>=23||related&&width>=16&&spacing>=53)
  if(!deep&&!home)return mean>=28&&width>13?floors(11+seed*5):low
  if(!open&&width<17)return low
  const articulated=f.pts.length>=34&&width>=16&&area>=530&&zone<2

  // A net mean describes a mixture of towers and lower buildings.
  // Only apply the taller cohort on a plausible apartment footprint.
  if(mean){
    if(mean<17.5&&!home&&!articulated){
      if(!related||!open||mean<10.5||remote&&remote<13)return low
      return floors(8+4.6*seed)
    }
    const score=mean+(home?4:0)+(articulated?4:0)+(related&&open?2:0)
    if(score<22||remote&&remote<16&&score<27)return floors(8+5.6*seed)
    if(!open||score<25)return floors(13+seed*6)
    if(score<31)return floors(17+(score-25)*1.2+seed*7)
    return floors(min(33,21+(score-31)*.42+seed*8))
  }
  if(outer>1.04||!open||!related)return low
  if(home)return floors(19+12*seed)
  if(zone===1||area>700)return floors(15+11*seed)
  return low
}

// This short-lived spatial index holds only apartment candidates. Discard
// it before constructing the ground, plant and traffic indices.
export function housing(sample){
  const cells=new Map()
  return {
    include(f,m){
      if(f.type!==2||m.use||m.old||m.south||m.outer>1.15||
         m.zone!==0&&m.zone!==1&&m.zone!==10||
         m.area<(m.numbered?165:230)||m.width<(m.numbered?6.4:8)||
         m.length<14||m.length>121||m.width>58)return false
      const id=bin(f.x,f.z)
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push({f,m})
      return true
    },
    apply(set){
      for(const list of cells.values())for(const item of list){
        if(!(item.f.flags&4))set(item.f,item.m,row(cells,item,sample))
      }
    }
  }
}
