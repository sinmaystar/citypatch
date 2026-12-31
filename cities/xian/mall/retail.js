import {frame,turn} from '../zhonglou/architecture.js'
import {M,room,light} from './material.js'
import {brand,poster,posterStart,write} from './art.js'

const {sin,cos,round,PI,min}=Math
const fabric=[0x54678b,0xe7bc85,0xb1513d,0xfff3dc,0x40434a,0xca695f,0x50747a].map(c=>room(c,0,23))
const flasks=[0xd89868,0xf0bb9f,0x5a709d,0xe47d58,0xe4debd,0x8d4e48,0x87bdb2].map(c=>room(c,.29,22))
const aster=room(0xa5d3e4,.67),crystal=room(0xdbfcff,.61)
const velvet=room(0x473239),leather=room(0x693929),red=room(0xac3a24)
const milk=room(0xf8e2c4),dish=room(0xffffff,.16,posterStart+12),sand=room(0xe4c295,.14,8)
const glow=light(0xffac60,1.86)
const panel=[M.dark,M.ivory,M.teak,M.lacquer,M.board,red,M.column,room(0x314451),room(0x243934)]
const lacquer=[M.board,M.ivory,velvet,M.teak,sand,M.brass]
const stock=[room(0x843521,0,6),room(0x643c2f,0,7)]

function shade(m,x,v,w,d){
 const a=w*.59+.31,b=d*.6+.23
 m.floor(x-a,v-b,x+a,v+b,.012,M.contact)
}

function hanging(m,x,z,w,tint){
 const a=x-w*.5,b=x+w*.5
 m.box(x,0,z,w,.12,.74,M.edge)
 for(const u of [a,b])m.wall(u-.026,.115,u+.026,1.914,z,M.steel)
 m.wall(a-.029,1.857,b+.029,1.918,z,M.brass)
 m.wall(a,.533,b,1.861,z,tint,[0,0,round(w/.464),1])
 m.wall(a+.16,.489,b-.09,1.84,z-.224,fabric[2],[1,0,round(w/.37)+1,1])
}

function pedestal(m,x,z,w,d,h,trim){
 const a=x-w/2,b=x+w/2
 const e=z+d/2
 m.box(x,.012,z,w,h,d,trim)
 m.wall(a,.023,b,.115,e+.006,M.edge)
 m.wall(a,.138,b,.164,e+.008,M.cove)
 m.wall(a,h-.062,b,h,e+.008,M.brass)
 m.floor(a,z-d/2,b,e,h+.016,M.ivory)
}

function gem(m,x,y,z,r){
 for(let i=0;i<8;i++){
  const a=PI*i/4
  const point=(t,v,s)=>[x+s*r*cos(t),y+r*v,z+s*r*sin(t)]
  const u=point(a,.73,1),v=point(a+PI/4,.73,1)
  const p=point(a+.27,1.07,.54),q=point(a+.27+PI/4,1.07,.54)
  m.quad(i%2?aster:crystal,[x,y,z],u,v,[x,y,z])
  m.quad(i%2?M.cove:aster,u,v,q,p)
  m.quad(crystal,[x,y+r*1.07,z],p,q,[x,y+r*1.07,z])
 }
}

// The print array is stored upside down relative to a wall. Sample the
// centre of the chosen bowl and fit the rim to the eight sides of the dish.
function meal(m,x,y,z,r,item){
 m.rod([x,y,z],[x,y+.123,z],r*.58,milk,8,r,false)
 const top=y+.122
 const point=a=>[x+cos(a)*r,top,z-sin(a)*r]
 const uv=a=>[(82+56*cos(a))/384,(448-item*128+45*sin(a))/512]
 for(let j=1;j<7;j+=2){
  const a=j*PI/4,b=(j+1)*PI/4,c=(j+2)*PI/4
  m.quad(dish,point(0),point(a),point(b),point(c),[...uv(0),...uv(a),...uv(b),...uv(c)])
 }
 for(const d of [-.014,.014]){
  const stick=(u,v)=>[x+u,top+.013,z+u*.166+d+v]
  m.quad(M.teak,stick(-r,-.004),stick(r+.083,-.007),stick(r+.083,.007),stick(-r,.004))
 }
}

function food(m,x,z,w,item){
 const r=w*.417
 m.box(x,0,z,w*.62,.753,.48,M.board)
 m.box(x,.732,z,w*.77,.08,1.07,M.teak)
 for(const s of [-1,1]){
  m.box(x+r*s,0,z,w*.157,.54,1.15,leather)
  m.box(x+w*.482*s,.519,z,.107,.414,1.15,leather)
 }
 meal(m,x+.19,.812,z,.169,item)
 m.floor(x-.56,z-.233,x-.09,z+.26,.818,milk)
}

export function display(m,x,z,w,d,h,shop,rear,seed){
 const i=shop.f.i
 const {dining}=shop
 shade(m,x,z,w,d)
 if(i>=3&&i<=5){
  hanging(m,x,z,w-.143,fabric[seed%fabric.length])
  return
 }
 const item=(seed+(x<0?1:0))%3
 if(dining&&rear){
  food(m,x,z,w,item)
  return
 }
 const stone=lacquer[(seed+i)%lacquer.length]
 const v=z+d*.32,t=h+.02
 pedestal(m,x,z,w,d,h,dining?M.teak:stone)
 if(i===1){
  m.floor(x-w*.412,z-d*.36,x+w*.412,z+d*.37,t+.004,velvet)
  gem(m,x,t+.007,z,.21)
  for(const s of [-1,1]){
   const a=x+s*w*.29
   m.quad(milk,[a-.234,t+.014,v],[a+.234,t+.014,v],
     [a+.234,t+.312,z-.083],[a-.234,t+.312,z-.083])
   m.wall(a-.047,t+.042,a+.047,t+.245,v+.015,M.brass)
  }
 }else if(i===6){
  for(let j=0;j<5;j++){
   const a=x+(j-2)*w*.184
   m.quad(M.edge,[a-.089,t,v],[a+.089,t,v],[a+.089,t+.28,v-.13],[a-.089,t+.28,v-.13])
   m.quad(j%2?M.cool:glow,[a-.078,t+.023,v],[a+.078,t+.023,v],[a+.078,t+.26,v-.11],[a-.078,t+.26,v-.11])
  }
 }else if(dining){
  meal(m,x,t,z,.24,item)
  for(const s of [-1,1]){
   const c=x+s*w*.276
   m.wall(c-.2,t,c+.2,t+.55,z,poster(5))
  }
 }else{
  const front=flasks[seed%flasks.length]
  const back=flasks[(seed+3)%flasks.length]
  m.wall(x-w*.44,t,x+w*.44,t+.327,v,front,[0,0,round(w/.113),1])
  m.wall(x-w*.44,t,x+w*.44,t+.437,z,back,[0,0,round(w/.141),1])
  m.wall(x-w*.44,t,x+w*.44,t+.53,z-d*.287,front,[0,0,round(w/.261),1])
  if(!rear){
   const u=x-w*.146
   m.box(u,t,z+.18,.157,.293,.138,seed%2?velvet:M.ivory)
   m.box(u,t+.28,z+.18,.092,.123,.089,M.brass)
   m.wall(u-.061,t+.094,u+.062,t+.213,z+.251,sand)
  }
 }
}

function kitchen(m,shop,board,end){
 const {d,w,seed,booths}=shop,l=w/2
 const base=seed%2?M.teak:M.lacquer
 const height=shop.f.ceiling-shop.f.y
 const plate=poster(12,1.95)
 m.wall(-l,.09,l,3.731,end+.017,base)
 m.wall(-l+.16,1.023,l-.16,2.363,end+.042,M.edge)
 m.wall(-l+.31,1.16,l-.31,2.245,end+.051,stock[1],[0,0,round(w*4),3])
 m.wall(-l+.33,2.315,l-.33,2.35,end+.091,M.cove)
 m.wall(-l+.11,2.43,l-.11,3.525,end+.089,M.board)
 for(let i=0;i<4;i++){
  const x=w*(i-1.5)*.235
  const a=(i+seed)%4
  m.wall(x-w*.115,2.484,x+w*.115,3.448,end+.119,plate,[0,a*.25,1,a*.25+.25])
 }
 m.wall(-1.93,1.82,1.93,2.286,end+.113,board)
 write(m,'counter',0,1.909,end+.13,2.768,.318)
 m.floor(-l,end,l,end+.249,1.074,M.ivory)
 m.wall(-l,.089,l,1.067,end+.164,base)
 m.wall(-l,.813,l,1.068,end+.182,M.steel)
 m.wall(-l,.113,l,.19,end+.182,glow)
 for(const s of [-1,1]){
  const u=s*(l-.128)
  const n=Math.max(1,round((d-2.59)*.212))
  for(let i=0;i<n;i++){
   const v=-2.04-i*(d-3.22)/n,a=v-(d-3.22)/n
   m.quad(base,[u,.132,a],[u,.132,v],[u,3.455,v],[u,3.455,a])
   m.quad(poster(13,.89),[u-s*.024,1.08,a+.141],[u-s*.024,1.08,v-.141],
    [u-s*.024,3.03,v-.141],[u-s*.024,3.03,a+.141],[i/n,.183,(i+1)/n,.877])
   m.quad(glow,[u-s*.043,3.114,a+.098],[u-s*.043,3.114,v-.098],
    [u-s*.043,3.154,v-.098],[u-s*.043,3.154,a+.098])
  }
  if(booths)for(const t of [.32,.78]){
   const x=s*w*.387,v=-d*t
   shade(m,x,v,2.18,2.13)
   const back=seed%2?leather:velvet
   for(const q of [-1,1]){
    m.box(x,0,v+q*.761,2.166,.48,.588,back)
    m.box(x,.43,v+q*.958,2.166,.754,.19,back)
    m.wall(x-1.084,1.118,x+1.084,1.158,v+q*.958+.098,M.brass)
   }
   m.box(x,.012,v,.36,.708,.596,M.edge)
   m.box(x,.699,v,1.958,.086,.931,M.teak)
   m.wall(x-.886,.789,x+.886,.917,v-.143,flasks[0],[0,0,8,1])
   m.floor(x-.673,v-.27,x-.293,v+.26,.791,M.ivory)
   m.floor(x+.293,v-.27,x+.673,v+.26,.791,M.ivory)
  }
 }
 for(const z of [-2.31,-d*.51,-d+1.31]){
  m.box(0,height-.316,z,w,.316,.298,base)
  m.floor(-l+.136,z-.037,l-.136,z+.036,height-.322,M.cove)
 }
}

function salon(m,shop,board,end,name,signWidth){
 const {f,w,d,grocery,seed}=shop,l=w/2
 const i=f.i
 const print=[8,10,8,9,9,9,11,8,8][i]
 const color=poster(print,i===1?1.912:1.446)
 const shelves=grocery?stock[1]:color
 function scale(length){return round(length/(grocery?.184:2.23))}
 const rows=grocery?5:1
 m.wall(-l+.25,.26,l-.25,2.5,end+.05,shelves,[0,0,scale(w),rows])
 m.wall(-l+.25,2.5,l-.25,2.55,end+.079,M.cove)
 m.wall(-l+.27,2.62,l-.27,3.35,end+.041,board)
 write(m,name,0,2.83,end+.065,signWidth*.74,.337)
 for(const s of [-1,1]){
  const r=s*(l-.181)
  m.quad(shelves,[r,.47,end+.34],[r,.47,-1.49],[r,2.48,-1.49],[r,2.48,end+.34],
   [0,0,scale(d-2.2),rows])
  const x=s*w*.31
  m.floor(x-.037,end+.211,x+.037,-1.56,f.ceiling-f.y-.041,M.cove)
  m.wall(x-.056,0,x+.056,2.628,end+.072,M.champagne)
  if(d>7){
   const a=seed%2?M.teak:M.board
   m.wall(x-.952,2.586,x+.952,2.765,end+.026,a)
   m.quad(M.cove,[r,.31,end+.34],[r,.31,-1.53],[r,.347,-1.53],[r,.347,end+.34])
  }
 }
}

// End faces also address the cross-aisles and the bridge landing.
function endWindow(m,shop,side,name,print){
 const {w,d,seed,dining}=shop
 const face=turn(m,side*w*.5,-d/2,-side*PI/2)
 const l=d/2-.21,t=seed%2?M.teak:M.column
 face.wall(-l,.125,l,3.139,.012,t)
 face.wall(-l,.188,l,.274,.041,M.steel)
 face.wall(-l,3.047,l,3.119,.045,M.white)
 if(d<7){
  const half=min(l-.28,dining?1.713:.941)
  face.wall(-half-.07,.336,half+.07,2.953,.04,M.edge)
  face.wall(-half,.41,half,2.88,.048,poster(dining?13:print))
  return
 }
 for(const s of [-1,1]){
  const x=s*d*.308
  face.wall(x-.994,.319,x+.994,2.923,.036,M.edge)
  face.wall(x-.937,.382,x+.937,2.849,.046,poster(s>0?print:dining?12:13))
 }
 const panel=d*.157
 face.wall(-panel,.4,panel,2.79,.034,M.board)
 face.wall(-panel,.739,panel,.772,.053,M.amber)
 face.wall(-panel,2.459,panel,2.49,.053,M.amber)
 const h=min(.744,.39*panel)
 write(face,name,0,1.61-h*.5,.053,min(panel*1.643,h*name.length*1.171),h)
}

function stall(batch,clear,shop){
 const {x,z,w,d,f,angle,seed}=shop
 const m=frame(batch,x,f.y,z,angle),g=frame(clear,x,f.y,z,angle)
 const h=f.ceiling-f.y,i=f.i,l=w/2
 const {dining}=shop
 const tone=panel[(seed*5+i)%panel.length]
 const dark=tone===M.ivory||tone===M.column
 const trim=seed%2?M.brass:M.steel
 const board=dark?M.board:tone
 const name=brand(i,seed)
 const print=[seed%2?5:4,2,1,3,3,4,6,5,seed%2?4:5][i]
 const signWidth=min(w*.429,name.length*.538+.68)
 const printWidth=min(w*.171,1.884)
 const {entrance}=shop
 const end=-d+.57
 // The back and sides enclose the entire bay, including the corner
 // behind the freestanding displays.
 m.wall(-l,0,l,h,end,tone)
 for(const side of shop.ends)endWindow(m,shop,side,name,print)
 if(dining)kitchen(m,shop,board,end)
 else salon(m,shop,board,end,name,signWidth)
 for(const s of [-1,1]){
  const u=s*(l-.07)
  m.quad(tone,[u,0,end-.57],[u,0,.006],[u,h,.006],[u,h,end-.57])
  m.wall(u-.134,0,u+.134,h,.045,trim)
  const a=s*w*.19,b=s*(l-.15)
  g.wall(a,.058,b,entrance,.014,M.glass)
  m.wall(a,0,b,.113,.023,M.edge)
  m.wall(a,1.129,b,1.166,.033,trim)
  m.wall(a-.046,.114,a+.046,entrance,.025,trim)
  const pic=s*w*.386
  if(s===1||seed%3===0){
   m.wall(pic-printWidth*.543,.22,pic+printWidth*.543,2.689,.038,M.edge)
   m.wall(pic-printWidth*.5,.29,pic+printWidth*.5,2.612,.046,poster(s>0?print:dining?12:0))
  }
  display(m,s*w*.32,-1.19,w*.28,1.37,1.01,shop,false,seed)
  display(m,s*w*.24,-d*.59,w*.205,1.27,dining?.96:1.32,shop,true,seed+1)
  if(!dining)continue
  const lamp=s*w*.24,v=-d*.59
  m.wall(lamp-.023,2.36,lamp+.023,h,v,M.edge)
  m.rod([lamp,2.239,v],[lamp,2.62,v],.327,seed%2?M.lacquer:M.teak,6,.091,false)
  m.floor(lamp-.211,v-.211,lamp+.211,v+.211,2.242,M.cove)
 }
 m.wall(-l,entrance,l,h,0,tone)
 const y=entrance+.143
 m.wall(-l+.069,entrance,l-.069,y,.045,trim)
 m.wall(-l+.236,entrance,l-.236,entrance+.052,.061,M.cove)
 m.wall(-l+.217,y,l-.217,y+.951,.079,board)
 write(m,name,0,y+.219,.092,signWidth,.503,seed%3===0?0xffdf94:0xfffbf0,2.34)
 for(const s of [-1,1]){
  const a=s*(l-.397),b=s*(signWidth/2+.58)
  m.wall(a,y+.424,b,y+.48,.099,trim)
 }
 m.floor(-l,-1.986,l,0,entrance-.024,board)
 for(let j=0;j<2;j++){
  const v=-.39-j*1.213
  m.floor(-l+.2,v-.059,l-.2,v+.028,entrance-.033,M.white)
 }
}

function diamond(m,g){
 for(const s of [-1,1]){
  m.box(0,0,s*2.05,5.8,1.054,.63,M.board)
  m.box(s*2.58,0,0,.643,1.054,3.53,M.board)
  m.box(0,1.033,s*2.054,5.8,.076,.64,M.brass)
  m.box(s*2.58,1.033,0,.64,.076,3.56,M.brass)
  for(const t of [-1,1]){
   m.box(s*2.75,1.109,t*2.15,.083,1.954,.083,M.champagne)
  }
  g.wall(-2.85,1.091,2.85,1.548,s*2.32,M.glass)
  g.floor(-2.85,s*1.76,2.85,s*2.321,1.558,M.glass)
  m.wall(-2.876,1.54,2.876,1.583,s*2.352,M.steel)
  for(let j=-3;j<=3;j++)gem(m,j*.713,1.115,s*2.035,.116)
  m.wall(-2.698,.37,2.698,.775,2.374*s,M.lacquer)
  write(m,brand(1,4),0,.42,2.38*s,2.36*s,.303)
 }
 m.box(0,2.978,0,5.81,.28,4.733,M.brass)
 m.box(0,2.953,0,5.69,.059,4.56,M.cove)
 m.box(0,0,0,1.863,1.133,1.87,velvet)
 gem(m,0,1.128,0,1.337)
}

function islands(batch,clear,site,f){
 for(const {x,z,y,w,d,i,kind} of site.islands){
  if(i!==f.i)continue
  const m=frame(batch,x,y,z)
  shade(m,0,0,w,d)
  if(kind==='bench'){
   m.box(0,0,0,w*.89,.29,d*.78,M.edge)
   m.box(0,.15,0,w*.91,.071,d*.81,M.cove)
   for(let j=-1;j<=1;j++){
    m.box(j*w/3,.28,0,w/3-.023,.21,d,j===0?sand:leather)
    m.box(j*w/3,.48,0,w/3-.033,.442,.3,leather)
    m.box(j*w/3,.883,0,w/3-.054,.052,.276,M.teak)
   }
  }else if(kind==='diamond'){
   diamond(m,frame(clear,x,y,z))
  }else{
   const seed=round(x+z+i)
   const tone=lacquer[seed%lacquer.length]
   pedestal(m,0,0,w,d,.916,tone)
   pedestal(m,0,0,w*.82,d*.41,1.068,tone)
   for(const s of [-1,1]){
    m.wall(-w*.44,.943,w*.44,1.23,s*.716,flasks[seed%flasks.length],[1,0,23,1])
    m.wall(-w*.375,1.103,w*.375,1.351,s*.259,flasks[(seed+2)%flasks.length],[0,0,13,1])
    m.wall(-w*.437,.212,w*.437,.775,s*1.016,M.board)
    write(m,brand(i,seed),0,.35,s*1.022,s*2.07,.306)
   }
  }
 }
}

export function retail(batch,clear,site,f){
 islands(batch,clear,site,f)
 for(const shop of site.shops)if(shop.f===f)stall(batch,clear,shop)
}
