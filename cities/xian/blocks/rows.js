import {key} from '../../../src/engine/survey/data.js'

const {abs,floor,min,max}=Math
const bin=(x,z)=>key(floor(x/104),floor(z/104))

// Compare parallel neighbours across the long eave. A second staircase
// along the same frontage is not a second row. Use only survey tags as
// evidence, so reordering buildings cannot amplify a guessed height.
function row(cells,{f,m}){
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
  const {group,r,area,wall,zone,outer}=m
  if(sibling&&similarity<115)return sibling
  if(area<335||width<9)return
  // In the Xi'an tagged sample pairs under 34 m apart are primarily
  // walk-ups, while the 45–70 m interval favours high-rise estates.
  const low=(area<440?4+floor(2.9*r):5+floor(2.94*group))*3.08+.79
  if(spacing<37||width<12||area<400)return low
  if(outer<.5&&width<17&&courtyard<16.5)return low
  if(wall> -370&&area<1070)return low
  if(spacing<45&&width<18)return low
  if(spacing<89&&spacing>=44&&area>544&&width>14&&width<39&&
      (zone===1||area>700)&&outer<1.04){
    const floors=spacing<51&&width<16?18:group<.3?24:group<.57?28:32
    return (floors+floor(1.98*r))*3.04+.75
  }
  if(!Number.isFinite(spacing)&&zone===0&&area<686)return low
}

// This short-lived spatial index holds only apartment candidates. Discard
// it before constructing the ground, plant and traffic indices.
export function housing(){
  const cells=new Map()
  return {
    include(f,m){
      if(f.type!==2||m.use||m.old||m.south||m.outer>1.15||
         m.zone!==0&&m.zone!==1&&m.zone!==10||
         m.area<230||m.width<8||m.length<14||m.length>121||m.width>58)return false
      const id=bin(f.x,f.z)
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push({f,m})
      return true
    },
    apply(set){
      for(const list of cells.values())for(const item of list){
        if(!(item.f.flags&4))set(item.f,item.m,row(cells,item))
      }
    }
  }
}
