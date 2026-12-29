import {paint} from '../../heritage/finishes.js'
import {west} from '../print.js'

const steel=paint(0xc2bfac,.289,0,.713)
const zinc=paint(0x4d4c47,.171,0,.55)
const board=paint(0xffffff,1.14,west.counter,.22,1)
const milk=paint(0xf0eee6,.86,0,.264,3)
const rubber=paint(0x332729,.183,0,.097,3)
const caps=paint(0xeeeae5,.714,0,.382,3)
const colors=[0xa21c31,0xe59c22,0xabc838,0xca7920,0x734039].map(rgb=>paint(rgb,.89,0,.29,3))

// The stocked drinks are stowed with the trays when the shops close.
function drinks(g,x,z){
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*.106
    for(let row=0;row<2;row++){
      const y=.99+row*.163
      const p=colors[j+row]
      g.rod([u,y,z],[u,y+.146,z],.037,p,8,.049,false)
      g.rod([u,y+.146,z],[u,y+.162,z],.051,caps,8)
      g.wall(u-.018,y+.043,u+.018,y+.11,z+.045,milk)
      g.wall(u-.011,y+.063,u+.011,y+.08,z+.047,rubber)
    }
  }
}

function basin(g,x,z){
  g.box(x,.99,z,.266,.046,.319,rubber)
  g.box(x,1.033,z,.298,.059,.324,colors[0])
  g.rod([x,1.092,z],[x,1.191,z],.113,steel,10,.148)
  g.rod([x,1.189,z],[x,1.207,z],.151,caps,10)
  g.rod([x,1.208,z],[x,1.219,z],.142,colors[0],9,.082)
}

// Keep the lower edge over the counter. A small return at each end
// keeps the strip legible on the approach from either side.
export function stallHeader(g,s){
  const {u,d,half}=s.counter
  const z=d-.147,t=s.lintel-.459
  const base=t-.694
  g.box(u,base,z,2*half,.691,.104,zinc)
  const uv=s.juice?[.009,-.324,.991,-.009]:[.009,-.675,.991,-.344]
  g.wall(u-half+.014,base+.019,u+half-.014,t-.024,z+.056,board,uv)
  for(const x of [u-half+.011,u+half-.011]){
    g.quad(board,[x,base+.018,z-.34],[x,base+.018,z+.05],
      [x,t-.019,z+.05],[x,t-.019,z-.34],s.juice?[.876,-.321,.995,-.012]:[.826,-.675,.99,-.35])
    g.box(x,t-.002,z-.13,.042,.036,.392,steel)
  }
  g.box(u,base-.029,z,1.84*half,.032,.095,paint(0xd4ecff,2.761,0,.27,1))
  if(!s.juice)return
  drinks(g,u-.347,d-.064)
  drinks(g,u+.136,d-.064)
  basin(g,u-.883,d-.369)
  g.wall(u-half+.11,base-.268,u-half+.37,base-.017,z+.022,milk)
  for(let j=0;j<3;j++){
    g.wall(u-half+.139,base-.08-j*.06,u-half+.339-j*.016,base-.057-j*.06,z+.027,zinc)
  }
}
