import {paint} from '../../heritage/finishes.js'
import {west,paper} from '../print.js'
import signs from './signs.json' with {type:'json'}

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

// The driver's blue rain hood is tensioned over two hoops. The sides
// stay open, leaving the seat and handlebars visible under the fabric.
export function rainHood(g,clear){
  const {cos,sin}=Math
  const fabric=paint(0x4077ab,.36,paper.canvas,.134)
  const seams=paint(0x202434,.11,0,.15)
  const screen=paint(0x5f7089,.279,0,.847)
  const film=paint(0xbcd2d9,.366,0,.627)
  const arch=(x,j)=>{
    const a=Math.PI*(j/10-.5)
    return [x,1.55+.325*cos(a),.462*sin(a)]
  }
  for(let j=0;j<10;j++){
    const a=arch(.028,j),b=arch(1.16,j),c=arch(1.16,j+1),d=arch(.028,j+1)
    g.quad(fabric,a,b,c,d,[0,j*.1,1,(j+1)*.1])
    for(const x of [.028,1.16])g.rod(arch(x,j),arch(x,j+1),.015,seams,4,.015,false)
    const window=j>2&&j<7
    const panel=window?clear:g
    panel.quad(window?screen:fabric,a,[a[0],1.519,a[2]],[d[0],1.519,d[2]],d)
  }
  for(const side of [-1,1]){
    const z=side*.458
    g.rod([.105,.781,z],[.028,1.55,z],.024,seams,5,.024,false)
    g.rod([1.128,.794,z],[1.16,1.55,z],.023,seams,5,.023,false)
    g.rod([.028,1.55,z],[1.16,1.55,z],.019,seams,5,.019,false)
    g.quad(fabric,[.104,.883,z],[.441,.884,z],[.338,1.052,z],[.078,1.062,z])
    g.rod([.078,1.062,z],[.338,1.052,z],.014,seams,4,.014,false)
  }
  g.quad(fabric,[.085,.89,-.456],[.085,.89,.456],[.068,1.066,.456],[.068,1.066,-.456])
  clear.quad(screen,[.069,1.066,-.456],[.069,1.066,.456],[.028,1.523,.456],[.028,1.523,-.456])
  for(const side of [-1,1]){
    const z=.458*side
    clear.quad(screen,[1.129,.871,z],[1.124,.871,0],[1.219,1.523,0],[1.162,1.552,z])
    g.rod([1.137,.982,.32*side],[1.183,1.427,.331*side],.008,film,4,.008,false)
  }
  g.rod([.069,1.058,-.459],[.069,1.058,.459],.012,seams,4,.012,false)
  g.rod([.029,1.519,-.461],[.029,1.519,.461],.014,seams,4,.014,false)
}

// The rain hood shades the front of the load. Tie down four cartons
// below the driver's sight line, with folded lids and packing labels.
export function parcels(g){
  const kraft=paint(0xcba581,.248,west.stucco,.103)
  const tape=paint(0xe7bf8c,.265,0,.474)
  const board=west.boards.get(signs.delivery)
  const sticker=paint(0xfff9ea,.237,board.layer,.106)
  for(let i=0;i<2;i++){
    const x=i?-.246:-.836
    let y=.536
    for(let j=0;j<2;j++){
      const h=.231+(i+j)*.067,t=y+h
      g.box(x,y,0,.563,h,.708,kraft)
      g.floor(x-.275,-.34,x+.275,.34,t+.002,tape)
      g.floor(x-.279,-.003,x+.276,.004,t+.004,zinc)
      for(const dir of [-1,1]){
        const z=.356*dir
        g.wall(x-.027,y,x+.027,t,.357*dir,tape)
        g.wall(x+.147*dir,y+.062,x+.252*dir,y+.124,z,tape)
        g.wall(x-.245*dir,t-.131,x-.058*dir,t-.066,z,sticker,board.uv)
        for(let k=0;k<5;k++){
          const u=x+(.154+k*.014)*dir
          g.wall(u,y+.076,u+.006*dir,y+.111,.358*dir,zinc)
        }
      }
      g.floor(x-.027,-.356,x+.027,.356,t+.007,tape)
      y=t+.007
    }
  }
  for(const side of [-1,1]){
    const z=side*.45
    g.box(-.53,1.036,z,1.32,.036,.037,zinc)
    for(const x of [-1.165,-.626,-.074])g.box(x,.911,z,.032,.146,.034,zinc)
  }
}
