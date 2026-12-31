import {M,label} from './finishes.js'
import {paint} from '../heritage/finishes.js'

// The indoor display about relocation retains a fragment of a lane.
// A barred gate and a concrete balcony stand behind the brick extension.
const old=paint(0xbd8874,.52,2),bleached=paint(0xae9988,.4,2)
const grime=paint(0x5a5145,.18,1),pane=paint(0x414846,.22,0,.42)

function window(f,x,y,z,w,h,trim,bars=false){
  f.box(x,y,z,w,h,.065,pane)
  for(const k of [-1,1]){
    f.box(x+k*w*.5,y,z+.037,.046,h,.073,trim)
    f.box(x,y+(k+1)*h*.5-.022,z+.037,w+.072,.044,.078,trim)
  }
  f.box(x,y,z+.05,.037,h,.053,trim)
  f.box(x,y+h*.66,z+.05,w,.027,.047,trim)
  if(bars&&f.level>1)for(let i=-4;i<=4;i++)f.box(x+i*w*.1,y,z+.071,.014,h,.022,M.iron)
}

function tin(f,x,y,z,w,d){
  f.quad(M.ash,[x-w,y,z+d],[x+w,y,z+d],[x+w,y+.19,z-d],[x-w,y+.19,z-d])
  if(f.level>1)for(let u=-w;u<w;u+=.127)f.rod([x+u,y,z+d],[x+u,y+.19,z-d],.019,M.steel,4,.019,false)
}

export function street(f,s){
  f.box(0,0,-1.04,s.w*2,3.52,1.16,old)
  f.box(-1.47,0,-.23,2.86,2.47,.54,bleached)
  f.box(1.36,0,.36,2.46,1.94,1.64,bleached)
  tin(f,1.36,1.90,.38,1.31,.95)
  if(f.level<1)return
  for(const x of [-1.18,.58,2.42]){
    window(f,x,2.28,-.44,1.03,.94,x<0?M.iron:M.paper,x<0)
    f.box(x,2.21,-.426,1.27,.064,.146,M.ash)
  }
  f.box(-1.46,1.91,.147,3.07,.135,.66,M.ash)
  f.box(-1.46,2.55,.438,3.03,.082,.103,M.ash)
  for(let i=0;i<=17;i++){
    const x=-2.9+i*.17
    f.beam(x,2.04,x-.048,2.555,.438,.093,.086,M.truss)
  }
  f.box(-1.44,2.59,-.11,2.9,.68,.72,old)
  tin(f,-1.47,3.25,-.13,1.52,.54)
  f.box(-1.8,.006,.071,.85,1.78,.104,M.black)
  f.box(-1.8,.038,.127,.79,1.713,.05,M.iron)
  window(f,-1.8,.56,.17,.73,1.06,M.iron,true)
  window(f,-.87,.82,.078,.74,.71,M.wood,true)
  f.box(-1.64,.937,.207,.22,.098,.018,M.gold)
  f.box(1.04,.007,1.203,.746,1.704,.048,M.wood)
  window(f,1.04,.89,1.236,.45,.619,M.wood)
  window(f,1.841,.775,1.21,.697,.849,M.wood)
  f.box(1.3,.82,1.258,.061,.061,.073,M.iron)
  f.box(.342,1.23,1.211,.46,.31,.084,grime)
  f.box(.342,1.26,1.262,.41,.26,.022,M.paper)
  for(let i=0;i<6;i++)f.box(.34,1.29+.026*i,1.277,.29,.009,.008,M.ash)
  // Concrete pole with a tapered head, insulators and sagging feeds.
  f.rod([-.33,0,1.09],[-.24,3.46,1.09],.088,M.truss,7,.068)
  f.box(-.24,2.93,1.09,.56,.048,.077,M.iron)
  for(const k of [-1,1]){
    const x=-.24+k*.19
    f.rod([x,2.98,1.09],[x,3.06,1.09],.041,M.steel)
    const point=t=>[x+3.17*k*t,3.05-.39*t-.53*t*(1-t),1.09-1.47*t]
    for(let j=0;j<7;j++)f.rod(point(j/7),point((j+1)/7),.009,M.black,4,.009,false)
  }
  f.box(.43,0,1.43,.117,.86,.14,M.black)
  f.box(.43,.81,1.43,.81,.096,.39,M.iron)
  f.quad(label('conserve'),[.054,.809,1.61],[.806,.809,1.61],[.806,.942,1.251],[.054,.942,1.251])
}
