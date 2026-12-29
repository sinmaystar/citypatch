import {C} from './pigments.js'
import {bracket,lathe,pillar,windows,lamp} from './woodwork.js'

const sides=[-1,1]

export function westGallery(g,p){
  const z=-p.d/2,w=p.w/2
  g.box(0,-2.56,z-1.46,p.w,2.49,2.92,C.bank)
  g.box(0,-.207,z-1.46,p.w+.032,.207,2.92,C.stone)
  g.box(0,-.414,z-2.91,p.w+.117,.169,.149,C.rail)
  if(g.level<0)return
  for(const side of sides){
    const u=(w-.25)*side
    pillar(g,u,0,z-1.19,p.eave-.61,.184)
    const b=g.batch.facade(p,2)
    bracket(b,-u,p.eave-1.31,-z+1.19,true,g.level>1)
    lamp(b,-3.16*side,p.eave-1.31,-z+.893,.263)
    g.box(3.21*side,0,2.08,1.42,.729,2.65,C.walnut)
    g.box(3.21*side,.717,2.08,1.516,.102,2.74,C.teak)
    lathe(g,3.21*side,.819,2.51,[[0,.123],[.072,.16],[.324,.25],[.44,.103],[.61,.082],[.68,.113]],C.sea,8)
  }
  g.box(0,p.eave-.779,z-1.24,p.w+.22,.27,.264,C.teak)
  g.box(0,p.eave-.512,z-1.24,p.w+.44,.178,.329,C.blue)
  screen(g)
  relief(g,w,z-2.36)
}

function screen(g){
  g.box(0,.0,2.364,4.67,.235,.79,C.umber)
  g.box(0,.191,2.364,4.72,.085,.84,C.teak)
  for(const i of [-2,-1,1,2]){
    const x=1.04*i
    g.box(x,.23,2.35,.117,2.708,.164,C.railRed)
  }
  const b=g.batch.facade(g.frame.site,2)
  for(const x of [-1.56,0,1.56]){
    const r=x===0?.971:.45
    g.box(x,.34,2.35,2*r,2.494,.083,C.silk)
    windows(b,x-r,x+r,.59,2.69,-2.28)
  }
  g.box(0,2.893,2.36,4.685,.154,.298,C.walnut)
  g.box(0,3.041,2.36,4.572,.061,.276,C.gold)
}

// Pale carved stone on the tip of the terrace. The deck and seating
// are conjectural. The head turning back over the stacked waves is visible
// in the lake photograph, unlike the adjoining building's floor plan.
function relief(g,x,z){
  const curl=[[1.68,.342,.27],[1.37,.53,.348],[.91,.477,.298],[.626,.83,.21],[.93,1.17,.304],[1.52,1.274,.183]]
  const at=(r,h,s=0)=>[x-r,h,z+s]
  g.box(x-.946,0,z,1.796,.411,.61,C.marble)
  for(let i=1;i<curl.length;i++){
    const [a,h,r]=curl[i-1],[b,k,u]=curl[i]
    g.rod(at(a,h),at(b,k),r,C.white,9,u,false)
  }
  for(const side of sides){
    g.rod(at(.847,1.238,.134*side),at(.29,1.626,.41*side),.094,C.white,7,.016)
    g.rod(at(1.061,1.278,.23*side),at(1.061,1.278,.292*side),.069,C.grey,6,.037)
  }
  g.rod(at(1.,1.067),at(1.51,1.026),.133,C.rail,7,.065)
  for(let j=0;j<4;j++){
    const offset=j*.487
    g.rod(at(offset,.182,-.26),at(.272+offset,.46,-.334),.148,C.white,7,.084)
    g.rod(at(.272+offset,.46,-.334),at(.16+offset,.57,-.272),.086,C.white,7,.018)
  }
}
