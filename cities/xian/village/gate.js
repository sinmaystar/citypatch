import {p,cladding,sheeting} from './palette.js'
import {words,poster} from './lettering.js'
import {compressor} from './domestic.js'
import {eaves,shopHeight} from './plan.js'

function leaf(g,half,h,tone,dir){
  const x=(half-.036)*dir,w=half*.872
  g.box(x,.078,half*.49,.059,h-.107,w,tone)
  g.box(x-.033*dir,.196,half*.49,.024,h*.362,w-.104,p.steel)
  g.box(x-.037*dir,h*.546,half*.49,.043,h*.379,w-.124,p.shade)
  for(let i=0;i<5;i++)g.box(x-.064*dir,h*.537,half*(.2+i*.137),.016,h*.407,.018,p.lead)
  g.box(x-.074*dir,.936,half*.786,.098,.047,.139,p.chrome)
}

export function gate(batch,s){
  const g=batch.facade(s)
  const {l,r,half,h,name}=s
  const home=name==='studio',wash=name==='washing'
  const wall=home?p.tile:wash?p.brick:p.plaster,tone=home?p.lead:wash?p.jade:p.plum
  for(const [lo,hi] of [[l,-half],[half,r]]){
    const x=(lo+hi)*.5,w=hi-lo
    g.box(x,-.267,0,w,h+.418,.261,wall)
    g.box(x,h+.147,0,w,.082,.346,p.cement)
    g.box(x,-.276,0,w,.621,.294,p.stone)
    g.box(Math.sign(lo)*(half+.051),-.136,0,.136,h+.179,.303,tone)
  }
  g.box(0,h,0,2*half+.19,.269,.308,tone)
  g.box(0,h+.257,0,2*half+.393,.175,.636,wash?p.stone:p.iron)
  if(g.level<1)return
  const rear=batch.facade(s,2)
  for(const f of [g,rear]){
    g.box(0,h+.364,(f===g?.31:-.31),2*half+.47,.078,.077,p.lead)
    words(f,name,0,h+.014,.164,1.284,.226)
  }
  g.box(0,h-.043,0,.673,.064,.091,p.strip)
  if(home||wash){
    const x=-l-.537
    poster(rear,wash?1:3,x,1.334,.142,.437)
    if(home)poster(rear,0,x-.489,1.187,.144,.382)
  }
  if(home||wash){
    poster(g,wash?5:3,l+.529,1.199,.142,.435)
    g.box(l+.504,2.01,.099,.984,.087,.294,tone)
  }
  for(const dir of [-1,1])leaf(g,half,h,tone,dir)
}

export function annex(batch,s){
  const g=batch.facade(s),a=s.w*.5,b=s.d*.5
  g.floor(-a,-b,a,b,s.h,sheeting(10,s.n))
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    const x=f.frame.w*.5,z=f.frame.d*.5
    const wall=g.level<0?p.plaster:cladding(4+i,7)
    f.wall(-x,-.225,x,shopHeight,z,i===s.face?p.brick:p.tile)
    const bays=Math.max(1,Math.round(2*x/3.63))
    f.wall(-x,shopHeight,x,eaves(s.n),z,wall,[76,1,76+bays,s.n])
    f.wall(-x,eaves(s.n),x,s.h,z,p.stone)
    if(g.level<1||i!==s.face)continue
    f.box(0,-.137,z+.022,x*2,.477,.066,p.cement)
    for(let j=0;j<bays;j++){
      const u=x*((2*j+1)/bays-1)
      f.wall(u-.571,1.329,u+.571,2.411,z+.012,p.shade,[0,0,2,2])
      f.wall(u-.571,1.329,u+.571,2.411,z+.026,p.grille,[0,0,9,3])
      f.box(u,1.264,z+.046,1.316,.091,.113,p.tile)
      if(g.level>1)compressor(f,u+.12,eaves(2+j%2)+.071,z)
    }
  }
}
