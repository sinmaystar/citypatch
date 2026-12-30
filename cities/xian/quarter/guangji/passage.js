import {paint} from '../../heritage/finishes.js'
import {position} from '../../heritage/layout.js'
import {guangji,west,paper} from '../print.js'

const cement=paint(0xd9d5c8,.16,west.stucco,.096)
const granite=paint(0x86878a,.14,west.stucco,.18)
const trim=paint(0xc1b4a9,.24,0,.34)
const zinc=paint(0x737979,.18,0,.61)
const iron=paint(0x39393a,.105,0,.34)
const bronze=paint(0x493633,.16,0,.48)
const claret=paint(0x773e34,.172,0,.19)
const copper=paint(0xca9d62,.39,0,.65)
const ashlar=paint(0x878584,.16,paper.brick,.12)
const door=paint(0x5c6668,.16,paper.shutter,.31)
const pipe=paint(0x8e3932,.184,0,.38)
const strip=paint(0xffe3ba,2.6)
const road=paint(0xfffcf8,.79,guangji.road,.23)
const lettering=paint(0xfffdf6,1.6,guangji.road,.23)
const chevron=[.004,-.496,.996,-.386]

export function gateway(batch,opening,kind,h){
  const g=batch.facade(opening),{w}=opening
  const front=kind==='avenue'
  const t=h+(front?1.22:.63)
  for(const side of [-1,1]){
    const x=side*(w+.213)
    g.box(x,-.5,.109,.452,h+.59,.343,granite)
    if(batch.level<1)continue
    g.box(x,h-.394,.183,.589,.315,.49,trim)
    g.box(x,-.44,.139,.539,1.33,.421,zinc)
    for(const y of [.742,1.39])g.wall(x-.273,y,x+.273,y+.123,.36,road,chevron)
    g.box(x,1.635,.288,.083,h-2.18,.088,iron)
    g.wall(x-.022,1.703,x+.022,h-.58,.342,strip)
  }
  g.box(0,h,.176,w*2+1.03,t-h,.508,front?claret:granite)
  g.box(0,t,.232,w*2+1.31,.163,.654,front?bronze:trim)
  if(batch.level<0)return
  if(front){
    const w=2.199
    g.box(0,h+.062,.489,2*w+.167,1.101,.267,bronze)
    g.wall(-w,h+.107,w,h+1.122,.632,lettering,[.009,-.366,.991,-.005])
    for(const y of [h+.037,t-.045])g.wall(-w-.065,y,w+.065,y+.032,.642,copper)
  }
  const x=front?w-.848:0
  const l=front?.365:.286
  g.wall(x-l,h+.029,x+l,h+.029+2*l,.465,road,[.008,-.994,.49,-.509])
  if(batch.level<1)return
  for(const side of [-1,1]){
    const a=side*(w-.67)
    if(!front||side<0)g.wall(a-.829,h+.046,a+.829,h+.232,.447,road,chevron)
    if(front){
      for(let i=0;i<4;i++){
        const x=side*(2.542+.17*i)
        g.box(x,h+.147,.469,.093,.966,.111,bronze)
      }
    }
  }
}

// The underside itself stays at the surveyed clearance. Keep the
// services over the kerbs, with no crossbar over either traffic lane.
export function tunnel(batch,wall,top,lights,detail,index){
  const {w,x,z,y}=wall
  const g=batch.facade(wall)
  g.wall(-w,-.48,w,top,0,ashlar,[0,-3.75,w/.711,0],[.64,.64,.87,.87])
  if(batch.level<0)return
  g.wall(-w,-.48,w,.692,.019,granite,[0,-.4,w/1.27,0])
  g.box(0,top-.361,.085,2*w,.35,.196,cement)
  g.wall(-w,.622,w,.714,.04,zinc)
  g.wall(-w,.732,w,.797,.033,trim)
  if(batch.level<1)return
  const n=Math.round(w/2.84),bay=2*w/n
  const near=detail?.(x,z).facade(wall)
  for(let i=0;i<n;i++){
    const u=(i+.5)*bay-w
    if(i){
      const a=i*bay-w
      g.box(a,-.45,.043,.383,top+.38,.174,granite)
      g.box(a,top-.561,.092,.52,.226,.173,trim)
      g.box(a,.203,.132,.447,.547,.056,zinc)
    }
    g.box(u,top-.71,.131,1.433,.226,.232,iron)
    g.wall(u-.64,top-.669,u+.64,top-.524,.257,strip)
    if(!near)continue
    const [x,z]=position(g.frame,u,1.17)
    lights.push({x,y,z,r:4.71,k:1,gain:.69})
    near.floor(u-.642,.116,u+.642,.243,top-.714,strip)
    for(const a of [u-.493,u+.493])near.box(a,top-.496,.07,.045,.203,.054,zinc)
    if(i===index%n){
      const a=u-.61,b=u+.61
      near.wall(a-.069,-.214,b+.068,2.46,.053,iron)
      near.wall(a,-.163,b,2.382,.071,door)
      near.wall(a+.359,1.73,b-.359,1.984,.083,road,[.51,-.742,.99,-.508])
      near.box(a+.107,.974,.092,.048,.419,.053,trim)
      near.wall(a+.18,.341,b-.18,.543,.079,iron)
      for(let j=0;j<4;j++)near.wall(a+.193,.35+j*.05,b-.193,.375+j*.05,.086,zinc)
    }else if(i===(index+1)%n){
      near.box(u,.979,.082,.7,.992,.144,zinc)
      near.wall(u-.318,1.008,u+.318,1.926,.16,pipe)
      near.wall(u-.238,1.298,u+.238,1.578,.167,road,[.508,-.992,.99,-.758])
      near.box(u+.268,1.381,.18,.035,.167,.042,trim)
      near.rod([u,1.951,.096],[u,3.47,.096],.049,pipe,6,.049,false)
    }
    for(const a of [u-.973,u+.966]){
      near.box(a,3.22,.07,.061,.987,.097,zinc)
      near.box(a,3.24,.19,.056,.047,.38,zinc)
      near.box(a,3.346,.332,.037,.168,.044,zinc)
    }
  }
  if(!near)return
  near.rod([-w,3.47,.199],[w,3.47,.199],.073,pipe,6,.073,false)
  for(let j=0;j<3;j++){
    const v=.173+.065*j
    near.rod([-w,3.29,v],[w,3.29,v],.024,iron,4,.024,false)
  }
}
