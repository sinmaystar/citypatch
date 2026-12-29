import {dragon} from './lakefront.js'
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
  lathe(g,0,p.ridge+.196,0,[[0,.241],[.189,.192],[.29,.294],[.37,.269],[.62,.123],
    [.684,.201],[.827,.161],[1.324,.104],[1.397,.151],[1.78,.018]],C.gold,8)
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


// The pale curled animal in the lake view projects past the water line.
// Keep its stone footing between the stage and the west garden.
export function stoneDragon(g){
  const {u,v,w,d}=dragon
  g.box(u,-1.123,v,w,1.218,d,C.rail)
  g.box(u,.071,v,w+.023,.207,d+.026,C.marble)
  if(g.level<0)return
  const at=(x,y,z=0)=>[u+x,y,v+z]
  const curls=[[2.17,.537,.039],[1.79,.745,.214],[1.06,.619,.324],[.294,.826,.36],
    [-.21,.573,.41],[-.96,.686,.403],[-1.364,1.139,.328],[-1.123,1.499,.341],[-.543,1.549,.2]]
  for(let i=1;i<curls.length;i++){
    const [x,y,r]=curls[i-1],[a,b,t]=curls[i]
    g.rod(at(x,y),at(a,b),r,C.marble,9,t)
  }
  if(g.level<1)return
  g.rod(at(-1.118,1.309),at(-.515,1.201),.161,C.white,8,.105)
  g.rod(at(-.746,1.56),at(-.519,1.61),.228,C.marble,8,.153)
  for(const j of sides){
    g.rod(at(-1.091,1.613,.16*j),at(-1.612,1.892,.341*j),.137,C.white,7,.084)
    g.rod(at(-1.612,1.892,.341*j),at(-2.091,2.097,.389*j),.084,C.marble,6,.018)
    g.rod(at(-1.633,1.899,.341*j),at(-1.696,2.173,.478*j),.071,C.marble,6,.021)
    g.rod(at(-.96,1.597,.18*j),at(-.96,1.597,.359*j),.082,C.grey,7,.038)
    g.rod(at(-.851,1.618,.23*j),at(-1.232,1.758,.342*j),.051,C.white,7,.082)
    for(let i=-3;i<=3;i++){
      const x=i*.583,h=.61+.183*Math.sin(i*2.24)
      g.rod(at(x,.281,.283*j),at(x+.217,h,.424*j),.271,C.marble,7,.144)
      g.rod(at(x+.217,h,.424*j),at(x-.062,h+.173,.39*j),.142,C.white,7,.018)
    }
  }
}
