import {soilClass} from '../terrain/habitat.js'

const {abs,min,max}=Math

// Small, open earth squares on hard paving, oriented like the street.
// Raised planters and trees in grass have their own grade and edge.
export function treeWells(stone,iron,data,stand,level){
  for(const p of stand){
    if(p.alongX==null||abs(p.dx)+abs(p.dz)>.084)continue
    const {x,z,alongX:c,alongZ:s,seed}=p
    if(data.cover(x,z)!==2||soilClass(data,x,z,2,data.zone(x,z)))continue
    const lift=(data.parking?.surface(x,z)??0)+.021
    const at=(a,b,h=0)=>{
      const u=a*c-b*s,v=a*s+b*c
      return [x+u,p.y+lift+u*p.dx+v*p.dz+h,z+v]
    }
    const half=min(.672,max(.458,p.radius+.321))
    const soil=half-.079
    const corners=(a,h)=>[at(-a,-a,h),at(-a,a,h),at(a,a,h),at(a,-a,h)]
    const earth=seed%2?0x514338:0x493d2e
    if(level<2)iron.face(earth,...corners(soil,0))
    const high=corners(half,.028),inside=corners(soil,.028)
    const bottom=corners(half,-.089),joint=corners(soil,0)
    const rim=seed%7===1?0x968e7c:0x978f85
    for(let i=0;i<4;i++){
      const k=(i+1)%4
      stone.face(rim,high[i],high[k],inside[k],inside[i],.889+.038*((i+seed)%4))
      if(level<2)continue
      iron.face(0x4e4437,inside[i],inside[k],joint[k],joint[i])
      stone.face(0x746a5c,bottom[k],bottom[i],high[i],high[k])
    }
    if(level<2)continue
    // A darker inner ring grounds the trunk on pale, sunlit footways.
    const a=corners(soil*.928,.004),b=corners(min(p.radius*1.19,soil*.69),.008)
    for(let i=0;i<4;i++){
      const k=(i+1)%4
      iron.face(earth,joint[i],joint[k],a[k],a[i])
      iron.face(0x3c322a,a[i],a[k],b[k],b[i],.863+.042*((seed+i)%5))
    }
    iron.face(0x2c271f,...b)
    for(let i=0;i<7;i++){
      const r=seed>>>i*3,x=((r&31)/16-1)*soil*.89,z=((r>>7&31)/16-1)*soil*.89
      if(x*x+z*z<p.radius*p.radius)continue
      iron.face(r&32?0x78613a:0x594a35,at(x-.029,z,.012),at(x,z+.026,.017),at(x+.047,z-.022,.013))
    }
  }
}
