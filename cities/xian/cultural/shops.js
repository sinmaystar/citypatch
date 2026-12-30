import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {blade} from './alley.js'
import {studio,ceramicsEntry} from './studio.js'
import {pantryWall,tables} from './tables.js'
import {tabletop} from './display.js'
import {layers as L,trade,board,plaque} from './prints.js'
import {sides,lantern,band,inset,scallop} from './timber.js'

const {PI,cos,sin,round,min,max}=Math
const black=paint(0x292827,.14,L.grain),brown=paint(0x8d4b2b,.31,L.grain)
const paintwork=[M.wood,M.beam,black,brown,M.deep]
const aged=paint(0x9e6455,.54,L.lacquer,.137)
const shadowWood=paint(0x48342e,.216,L.lacquer,.081)
const amber=paint(0xfbb068,1.842,L.mottle,.157,4)
const rail=paint(0xfed9c3,.54,L.rail,.109)
const tarp=[0x9c802e,0x79553a,0x7e3429,0x2e594c,0x31516b,0x836856]
const edge=[.79,.79,.38,.38]

function yongning(batch,s){
  const g=batch.facade(s),{w,d,h}=s
  g.box(0,-.942,0,2*w,h+.942,2*d,M.dark)
  g.box(0,h-.466,0,w*2+1.04,.492,2*d+1.049,M.cap)
  g.box(0,h,0,w*2-3.77,1.313,2*d-3.779,M.slab)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    const span=i%2?d:w,z=i%2?w:d
    const n=round(span/2.436),pitch=span*2/n
    f.wall(-span,-.69,span,h-.439,z+.018,M.brick,[0,0,span*1.05,h*.482])
    f.box(0,-.66,z+.077,2*span,.997,.324,M.limestone)
    for(let j=0;j<n;j++){
      const a=j*pitch-span,b=a+pitch
      const x=(a+b)/2
      const l=a+.234,r=b-.234
      f.box(a+.024,.21,z+.027,.451,h-.702,.533,M.dark)
      f.wall(a-.186,.22,a+.237,h-.461,z+.301,M.brick,[0,0,.214,h*.47])
      f.wall(l,.332,r,3.729,z+.145,M.glass)
      if(batch.level>=1){
        f.box(x,3.217,z+.126,pitch-.227,.636,.288,M.deep)
        f.wall(l,3.298,r,3.762,z+.28,M.fret,[0,0,3,1])
        if(j%4===1){
          f.wall(x-1.107,.327,x+1.107,3.046,z+.221,M.door,[0,0,3,1])
          lantern(f,a+.773,3.092,z+.58,.241)
        }else{
          f.wall(l+.088,.558,r-.088,2.874,z+.168,paint(0xf3d5a1,1.13,j%2?L.shelf:L.books,.14,1),[0,0,2,1])
        }
        for(const k of [-1,0,1])f.box(x+k*pitch*.246,.33,z+.182,.084,2.917,.121,M.deep)
      }
      for(const [k,base] of [4.35,7.635,10.937].entries()){
        const top=base+2.361
        f.wall(l,base+.141,r,top,z+.075,k===1?M.glass:paint(0xd4c7b6,.62,L.upper,.31,3),[0,0,2,1])
        f.box(x,base+.063,z+.172,pitch-.352,.213,.311,M.limestone)
        f.box(x,top,z+.165,pitch-.318,.241,.261,M.deep)
        if(batch.level>=1)for(const sign of sides){
          f.box(x+sign*pitch*.169,base+.128,z+.116,.091,2.279,.19,M.deep)
        }
        if(k===1&&batch.level>=1){
          f.wall(l,base+.151,r,base+.991,z+.495,M.fret,[0,0,2,1])
          f.box(x,base+.983,z+.491,pitch,.078,.124,M.wood)
        }
      }
    }
    const awning=(height,breadth)=>{
      f.box(0,height-.126,z+.104,2*span+.721,.329,breadth,M.deep)
      f.quad(M.roof,[-span-.613,height+.084,z+breadth],[span+.613,height+.084,z+breadth],
        [span,height+.714,z],[-span,height+.714,z],[0,0,span*1.4,.796])
      f.wall(-span-.613,height-.084,span+.613,height+.089,z+breadth,M.drip,[0,0,span*2.64,1])
    }
    awning(3.866,.977)
    awning(13.979,1.291)
    if(batch.level<1)continue
    const board=i===1?-d+10.747:0
    f.box(board,3.751,z+1.036,5.219,1.494,.263,M.bronze)
    plaque(f,'annex',board,3.817,z+1.183,5.09,1.358)
    for(const a of sides){
      const x=a*(span-.036)
      f.box(x,0,z+.313,.652,13.987,.364,M.limestone)
      f.wall(x-.292,.369,x+.292,13.69,z+.511,M.brick,[0,0,.229,5.718])
      f.box(x,.273,z+.341,.681,.421,.502,M.slab)
      for(const base of [4.749,7.868,11.053])f.wall(x-.247,base,x+.247,base+.504,z+.524,M.relief)
    }
  }
}

export function annex(batch,s){
  if(s.h>14)return yongning(batch,s)
  const {w,d,h}=s
  const g=batch.facade(s)
  g.box(0,-1.12,0,w*2,h+1.12,d*2,M.dark)
  g.box(0,h-.26,0,w*2+.49,.37,d*2+.49,M.cap)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const width=i%2?d:w,z=i%2?w:d
    const f=batch.facade(s,i)
    f.wall(-width,-1,width,h-.24,z+.01,M.brick,[0,-.38,width*.91,h*.41])
    const floors=round(h/3.57),n=round(width*.61),step=width*2/n
    for(let j=0;j<floors;j++){
      const base=j*h/floors
      for(let k=0;k<n;k++){
        const x=-width+step*(k+.5),size=step*(j===0?.414:.354)
        f.wall(x-size,base+.48,x+size,base+2.76,z+.021,M.window,[0,0,2,1])
      }
      f.box(0,base+2.91,z+.1,width*2,.19,.43,M.deep)
    }
  }
}

function endWall(batch,s,pier){
  const {d,w,h,edge}=s
  const f=batch.facade(s,edge)
  f.wall(-d,-.35,d,h+.264,w+.01,pier,[0,0,d*.937,h*.438],[.67,.72,.92,.94])
  f.box(0,.014,w+.036,d*2,.43,.147,M.slab)
  f.box(0,3.294,w+.028,d*2,.131,.166,M.dark)
  f.box(0,h+.176,w+.038,d*2,.113,.186,M.dark)
  const span=Math.min(d*.65,2.841)
  if(batch.level===0)return
  const color=paint(0xe8d6bb,.64,L.mottle)
  f.box(0,.81,w+.04,2*span+.232,2.201,.136,M.deep)
  f.box(0,.897,w+.109,2*span+.087,2.028,.077,color)
  f.wall(-span,.946,span,2.86,w+.158,paint(0xe6ddbd,.78,L.ink+(s.name%3),.103,1))
  f.box(0,3.026,w+.196,2*span+.691,.121,.5,M.wood)
  f.beam(-span-.48,3.133,span+.48,3.133,w+.279,.25,.574,M.roof,[-span*.654,0,span*.654,.23])
  f.wall(-span-.483,3.061,span+.483,3.214,w+.571,M.drip,[0,0,span*1.86,1])
  for(const a of sides){
    const x=a*(span+.013)
    f.box(x,.879,w+.127,.105,2.114,.141,M.wood)
    f.box(x,2.498,w+.151,.155,.649,.201,M.deep)
    f.box(x,2.864,w+.256,.273,.147,.394,M.deep)
    f.rod([x,2.539,w+.241],[x,3.068,w+.523],.061,M.wood,6,.041,false)
    const u=a*d*.51
    f.box(u,4.121,w+.048,1.619,1.232,.154,M.dark)
    f.wall(u-.776,4.143,u+.776,5.301,w+.133,M.window,[0,0,2,1])
    f.box(u,4.064,w+.117,1.77,.076,.261,M.stone)
  }
  if(s.bar)lantern(f,0,2.66,w+.449,.211,M.lamp)
}

function cables(g,s){
  const {w,d,h}=s
  const p=paint(0x2b2a2a,.093,0,.19)
  const x=w-.174
  const strands=s.studio?3:2
  for(let k=0;k<strands;k++){
    let previous
    for(let j=0;j<=9;j++){
      const u=j/9
      const at=[(u*2-1)*w,h-.594+.077*k-.437*u*(1-u),d+.198+.038*k]
      if(previous)g.rod(previous,at,.011,p,3,.011,false)
      previous=at
    }
  }
  if(!s.studio&&s.seed%3)return
  for(let j=0;j<15;j++){
    const point=i=>[x+.119*cos(i*.63),h-.792+.244*sin(i*.63)-i*.027,d+.241+i*.008]
    g.rod(point(j),point(j+1),.017,p,4,.017,false)
  }
  if(s.studio){
    for(let j=0;j<28;j++){
      const point=i=>[x+.104*cos(i*.76),3.196+.183*sin(i*.76)-i*.014,d+.214+i*.004]
      g.rod(point(j),point(j+1),.012,p,4,.011,false)
    }
    g.rod([x+.071,3.132,d+.231],[x-.069,h-.83,d+.32],.018,p,5,.012,false)
  }
  g.box(x,3.216,d+.212,.193,.323,.152,M.pale)
  g.box(x,3.309,d+.294,.149,.081,.013,M.steel)
}

function tiledRoof(g,s,pier){
  const {w,d,h}=s
  const front=d+.573,peak=h+.82
  g.quad(M.roof,[-w,h,front],[w,h,front],[w,peak,d-1.83],[-w,peak,d-1.83],[-w*.61,0,w*.61,1.27])
  g.quad(M.roof,[-w,peak,d-1.83],[w,peak,d-1.83],[w,h,-d],[-w,h,-d],[-w*.61,0,w*.61,(2*d-1.83)*.54])
  if(g.level<0)return
  g.box(0,peak-.02,d-1.83,2*w,.207,.36,M.cap)
  g.wall(-w,h-.187,w,h,front,M.drip,[0,0,w*2.14,1])
  for(const a of sides){
    const x=a*(w-.114)
    g.box(x,-.32,.06,.23,h+.7,d*2+.12,pier)
    g.wall(x-.119,-.25,x+.119,h+.362,d+.131,pier,[0,0,.144,h*.44],[.7,.7,.95,.95])
    g.box(x,.003,d+.116,.26,.42,.094,M.stone)
    g.box(x,h+.24,d+.046,.276,.167,.412,M.dark)
    g.quad(pier,[x,h,-d],[x,h,d],[x,peak+.23,d-1.83],[x,h,-d],[0,0,1,0,1,.5,0,0])
    g.rod([x,h+.37,d+.06],[x,peak+.33,d-1.83],.131,M.cap,4,.131,false)
    g.rod([x,h+.21,-d],[x,peak+.33,d-1.83],.124,M.cap,4,.124,false)
  }
  g.floor(-w,front,w,d-1.9,h-.191,s.studio?M.carbon:M.brown)
  if(s.studio||s.redDoor){
    const top=h+(s.studio?1.227:.658)
    const z=d-.727
    g.box(0,h+.118,z,2*w-.548,top-h-.117,.372,pier)
    g.wall(-w+.27,h+.116,w-.27,top,z+.195,pier,[0,0,w*.971,.481],[.74,.73,.936,.932])
    g.box(0,top-.111,z+.047,2*w-.376,.138,.524,M.dark)
    g.box(0,top+.015,z+.057,2*w-.423,.059,.594,M.cap)
    if(g.level>0)for(const a of sides){
      const x=a*(w-.237)
      g.box(x,h-.039,d+.079,.367,.809,.367,pier)
      g.box(x,h+.739,d+.113,.413,.091,.459,M.cap)
      for(let j=0;j<5;j++){
        const u=a*(w-.634-j*.085),v=d+.158
        const y=h+.171+.028*j
        g.quad(M.grass,[u,y,v],[u+.031,y,v],[u+.12,y+.28,v+.057],[u+.057,y+.136,v+.079])
      }
    }
  }
}

function canopy(g,{w,d,seed,bar,table}){
  const colors=bar?tarp:[0xd2bf99,0x987963,0xdcc9a1,0xb79468,0x846451,0xbeab88]
  const shade=paint(colors[(seed>>7&7)%colors.length],.39,L.mottle)
  const edge=table?d+1.12:d+1.505+(seed%4)*.117
  const span=w-.132
  g.quad(shade,[-span,2.57,edge],[span,2.57,edge],[span,3.04,d],[-span,3.04,d],[0,0,2,1])
  g.rod([-span,2.552,edge],[span,2.552,edge],.036,M.steel,6,.036,false)
  scallop(g,span,2.296,edge+.033,shade)
  if(bar){
    const n=round(w*3)
    for(let i=1;i<n;i++){
      const x=(i/n*2-1)*(w-.16)
      g.quad(M.cloth,[x-.032,2.579,edge],[x+.032,2.579,edge],[x+.032,3.047,d],[x-.032,3.047,d])
    }
  }
  for(const side of sides){
    const x=(w-.185)*side
    g.rod([x,2.96,d],[x,2.54,edge],.027,M.steel,5,.027,false)
    g.rod([x,2.49,d],[x,2.72,d+.78],.017,M.steel,4,.017,false)
    g.rod([x,2.991,d],[x,2.009,d],.028,M.steel,5,.028,false)
    g.rod([x,2.253,d],[x,2.541,edge],.018,M.pale,4,.018,false)
  }
}

function balcony(g,s,wood){
  const {w,d,h,seed,bar,studio}=s
  const n=round((2*w-.44)/(studio?1.031:.913)),width=(2*w-.44)/n
  const balcony=d+.229,z=d-.74
  const sash=bar?wood:shadowWood
  const light=paint(bar?0xffe9c8:0x9fb8c8,bar?1.47:.279,bar&&seed%3?L.window:L.upper,.215,3)
  g.wall(-w+.2,3.39,w-.2,h-.1,z,light,[0,0,n,1],edge)
  g.box(0,h-.43,z+.13,2*w-.43,.201,.211,sash)
  g.box(0,h-.912,z+.029,2*w-.43,.081,.071,sash)
  g.box(0,3.24,z+.376,2*w-.34,.249,1.25,wood)
  const panels=round((w*2-.42)/.69)
  g.wall(-w+.214,3.46,w-.214,4.27,balcony,bar?M.fret:rail,[0,0,bar?n/2:panels,1])
  g.box(0,4.24,balcony,2*w-.31,.091,.115,wood)
  g.box(0,3.423,balcony,2*w-.32,.101,.111,wood)
  if(!bar){
    g.wall(-w+.226,3.013,w-.226,3.409,d+.202,wood,[0,0,w*.594,.83])
    if(g.level>0){
      g.box(0,4.318,z+.082,w*2-.41,.077,.116,sash)
      for(let j=1;j<n;j++){
        const x=.22-w+j*width
        g.box(x,3.673,z+.051,.061,h-3.992,.064,sash)
      }
    }
  }
  for(let i=0;i<n;i+=2){
    const x=-w+.22+i*width
    g.box(x,3.46,balcony,.071,.898,.106,wood)
    g.box(x,3.62,z+.11,.093,h-3.72,.165,sash)
  }
  if(studio){
    const x=width*1.5
    g.box(.116,3.51,z+.264,.356,h-3.81,.316,shadowWood)
    g.wall(x-width*.447,4.329,x+width*.447,h-.926,z+.028,M.carbon)
    g.wall(.245,4.372,width-.063,h-.986,z+.026,M.wall,[0,0,.2,.6],[.281,.264,.16,.12])
    g.box(x+.069,5.271,z+.042,.153,.028,.067,paint(0x83aba9,.453,0,.382))
    g.box(x,4.274,z+.078,width,.129,.17,sash)
  }
  if(bar&&(!s.defu||seed%4===1)){
    g.box(0,h-.814,balcony,2*w-.3,.27,.18,wood)
    for(let i=0;i<n;i++){
      const x=(i+.5)*width-w+.22
      g.rod([x,h-.63,balcony],[x,h-1.12,balcony],.018,M.steel,4,.018,false)
      g.box(x,h-1.195,balcony,.114,.135,.12,M.cafe)
    }
  }
  if(seed%6===2||w<2){
    const x=w<2?1.006-w:w-1.02
    const z=d+.253
    g.box(x,4.328,z-.228,.892,.541,.373,M.pale)
    g.wall(x-.396,4.352,x+.07,4.823,z-.035,paint(0xffffff,.41,L.fan,.37))
    g.wall(x+.104,4.376,x+.391,4.58,z-.034,M.grate,[0,0,.61,.45])
    g.rod([x+.371,4.409,d],[x+.551,3.52,d-.077],.024,M.pale,5,.024,false)
  }
}

// Projecting shutters give the glass displays depth and the open doorway a return.
function door(g,s,wood){
  const {w,d,shut,panel,seed,bar}=s
  const height=bar?2.627:2.411
  const panes=max(3,round((w-.2)*2.39))
  const lip=d-.12
  g.box(0,height-.041,lip,2*w-.419,.123,.202,wood)
  g.wall(.221-w,height+.029,w-.221,3.041,lip-.051,shut?M.blind:M.window,[0,0,panes*.5,.273],edge)
  for(const a of sides){
    const x=a*(w-.264)
    g.box(x,0,d-.502,.147,2.915,.981,wood)
    g.wall(x-.076,.042,x+.076,2.86,d-.003,wood,[0,0,0,.21,1.61,.21,1.61,0])
    g.box(x,.007,d-.11,.164,.13,.232,M.slab)
  }
  if(shut){
    const n=round((w-.285)*2.46)
    const step=(w*2-.57)/n
    for(let j=0;j<n;j++){
      const x=.285-w+(j+.5)*step
      g.box(x,.013,d-.164,step-.009,height-.05,.094,wood)
      g.wall(x-step*.436,.098,x+step*.436,height-.122,d-.109,M.door)
      if(j===Math.floor(n/2))g.box(x-step*.301,.979,d-.072,.046,.265,.057,M.bronze)
    }
    return
  }
  if(!panel)return
  const sign=Math.sign(panel.x),{x,span}=panel
  const left=x-span*.5,right=x+span*.5
  const stile=x-sign*(span-.077)*.5
  const kick=bar?.614:.779
  const count=max(1,round(span/(bar?.89:.691)))
  const step=span/count
  g.box(x,.018,lip-.011,span,kick,.134,wood)
  g.wall(left+.051,.095,right-.051,kick-.064,lip+.071,s.stock==='bar'?M.bar:M.fret,[0,0,count,1])
  g.box(x,kick-.023,lip,span,.069,.228,wood)
  if(s.table){
    g.box(x,kick,lip,span,.156,.168,wood)
    g.box(x,kick+.148,lip+.043,span+.071,.052,.271,M.pine)
    g.wall(left,2.043,right,height,lip-.041,M.window,[0,0,count,1],edge)
    g.box(x,2.007,lip,span,.059,.151,wood)
  }else g.wall(left,kick,right,height,lip-.041,seed%2?M.glass:M.window,[0,0,count,1],edge)
  for(let i=0;i<=count;i++)g.box(left+i*step,.037,lip,.071,height-.069,.153,wood)
  // A pair of folded leaf doors sit against the inner jamb.
  const back=lip-.399
  g.box(stile,.038,back,.094,height-.102,.649,wood)
  g.box(stile-sign*.061,1.061,back-.267,.041,.243,.06,M.bronze)
  const leaf=g.batch.facade(inset(s,stile,back,sign*PI/2))
  leaf.wall(-.294,.085,.294,height-.117,.059,M.door)
  g.box(stile-sign*.043,1.042,lip+.097,.038,.267,.057,M.bronze)
  for(const y of [.238,2.094])g.box(stile,y,lip+.079,.068,.102,.027,M.latch)
}

function light(g,s){
  const {d,bay,seed,bar,w}=s
  if(bar){
    const n=2+seed%2
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*w*1.37/n,z=d-1.4
      const h=2.37+(seed+j)%3*.055
      g.rod([x,h+.13,z],[x,3.01,z],.012,M.steel,3,.012,false)
      g.rod([x,h,z],[x,h+.164,z],.173,M.deep,9,.057,false)
      g.rod([x,h-.034,z],[x,h+.02,z],.093,M.cafe,8)
    }
  }else{
    const along=seed%3
    const n=s.studio?1:2
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*w*.86,z=d-bay*.51
      const width=along?.122:1.41,depth=along?1.41:.122
      g.box(x,2.924,z,width,.086,depth,M.steel)
      g.box(x,2.9,z,width-.052,.032,depth-.052,M.led)
    }
  }
}

function rack(g,s){
  const {w,d,bay,bar,name,stock,seed}=s
  const rear=d-bay,tiles=max(2,round(w/1.14))
  const paintings=stock==='art'||s.studio
  g.wall(.244-w,.019,w-.244,3.081,rear+.012,M.brick,[0,0,w*.962,1.317],edge)
  if(paintings){
    const n=round(w*2/.97),step=(2*w-.896)/n
    g.box(0,.12,rear+.23,w*2-.51,.706,.43,M.wood)
    g.wall(-w+.316,.158,w-.316,.78,rear+.462,M.fret,[0,0,4,1])
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*step
      scroll(g,x,.937,rear+.143,step*.778,1.649,L.ink+(i+seed)%8)
    }
    g.box(0,2.741,rear+.113,2*w-.57,.095,.133,M.beam)
  }else if(bar&&['tea','cafe','food','dessert'].includes(stock)){
    pantryWall(g,s)
  }else{
    const layer=stock==='bar'?L.shelfBar:
      stock==='books'||stock==='records'?L.books:
      stock==='vase'||stock==='tea'?L.ceramics:L.shelf
    const art=paint(0xfff5e2,bar?1.09:.89,layer,.149,bar?2:1)
    const n=2+seed%2
    const step=(w*2-.6)/n
    g.box(0,.019,rear+.23,w*2-.51,2.232,.43,M.brown)
    g.wall(.312-w,.259,w-.312,2.177,rear+.462,art,[0,0,tiles,1],edge)
    for(let j=1;j<n;j++){
      const x=.3-w+j*step
      g.box(x,.034,rear+.47,.094,2.217,.092,M.beam)
    }
    g.box(0,.066,rear+.478,2*w-.481,.211,.085,M.wood)
    g.box(0,2.164,rear+.467,2*w-.481,.119,.091,M.wood)
    if(!bar&&seed%2===1){
      g.box(0,2.241,rear+.278,2*w-.501,.061,.491,M.deep)
      for(let i=0;i<tiles;i++)g.box((i-(tiles-1)*.5)*1.18,2.304,rear+.208,.763,.351,.368,i%2?M.pine:M.cloth)
    }
  }
  for(const side of sides){
    const f=g.batch.facade(inset(s,side*(w-.247),d-bay*.5,side*PI/2))
    f.wall(-bay*.5,0,bay*.5,3.06,.016,M.brick,[0,0,bay*.512,1.318],[.56,.59,.23,.21])
    const isBar=stock==='bar'
    const p=paint(0xe2daca,.74,isBar?L.bar:L.ink+(name+(side>0?1:0))%8,.061,bar?2:1)
    const shape=side<0&&seed%2?1.35:.74
    f.box(0,.71,.071,shape,1.43,.09,M.wood)
    f.wall(-shape*.463,.74,shape*.463,2.11,.123,p)
    if(!bar&&bay>4.22&&shape<1){
      for(const a of sides)f.wall(.821*a-.316,.74,.821*a+.316,2.11,.041,paint(0xf2e4c7,.63,L.ink+(name+a+8)%8,.072,1))
    }
  }
  light(g,s)
}

function counter(g,s){
  const {w,counterZ:z,bar,counter:x,name,stock}=s
  const hw=w*.265
  g.box(x,0,z,hw*2,.89,.804,M.beam)
  if(s.studio)return
  g.box(x,.805,z,hw*2+.09,.104,.868,bar?M.pine:M.wood)
  g.wall(x-hw+.05,.119,x+hw-.05,.781,z+.409,stock==='bar'?M.bar:M.fret)
  g.box(x,.912,z+.004,hw*1.86,.023,.73,bar?M.grass:name%3?M.vellum:M.vermilion)
}

// The mounting shop opens to the street on one side. Bake the daylight
// falloff into the existing pigment alpha, leaving the case lamps powered.
function shadeStudio(g,start){
  const {site,c,s}=g.frame
  const {attrs,finish,used}=g.batch
  for(let i=start;i<used;i++){
    const x=attrs[5*i]-site.x,z=attrs[5*i+2]-site.z
    const depth=site.d+x*s-z*c
    if(depth<=0)continue
    const spread=depth/2.293
    const factor=1/(1+spread*spread)
    const k=8*i
    finish[k+3]=round(finish[k+3]*factor)
    finish[k+5]=min(255,round(finish[k+5]/factor))
  }
}

export function shop(batch,s){
  const {w,d,bay,h,seed,bar,name,shut}=s
  const g=batch.facade(s)
  const rear=d-bay
  const timber=s.studio?aged:paintwork[(seed>>>5)%paintwork.length]
  const pier=seed%4?M.brick:M.dark
  const level=batch.level
  g.box(0,-.43,-bay/2,2*w,h+.43,2*d-bay,pier)
  tiledRoof(g,s,pier)
  if(level<0){
    g.box(0,-.29,d-bay/2,2*w,h+.29,bay,timber)
    return
  }
  if(s.edge)endWall(batch,s,pier)
  g.wall(w,-.43,-w,h,-d-.007,pier,[0,0,w*.86,h*.44])
  g.wall(w-.25,3.77,.25-w,h-.6,-d-.015,M.window,[0,0,w*1.8,1])
  const rearLight=s.studio?.164:.459
  g.floor(-w+.02,rear,w-.02,d,0,bar?M.wood:M.walk,[0,0,2,1.7],[.96,.96,rearLight,rearLight])
  g.wall(-w,-.3,w,0,d,M.stone)
  g.box(0,3.012,d-bay*.5,w*2,.39,bay+.394,timber)
  g.floor(-w,d,w,rear,3.002,M.brown,[0,0,2,3],[.54,.55,.29,.32])
  g.wall(-w,3.31,w,h,d-.77,M.brown)
  balcony(g,s,timber)
  const signWidth=s.studio?2.455:min(w*1.32,(bar?3.03:2.74)+(name%4)*.157)
  g.box(0,3.49,d+.381,signWidth+.128,.938,.15,M.bronze)
  board(g,s,0,3.528,d+.467,signWidth,.857)
  if(level===0){
    g.wall(-w+.18,.046,w-.18,3.06,d-.219,shut?M.door:M.glass,[0,0,round(w*2.16),1])
    if(shut)g.wall(-w+.16,2.39,w-.16,2.97,d+.039,M.blind,[0,0,2,.51])
    return
  }
  if(s.redDoor)ceramicsEntry(g,s)
  else if(!s.studio)door(g,s,timber)
  const interior=batch.used
  if(!shut){
    rack(g,s)
    counter(g,s)
    if(s.table)tables(g,s)
  }
  const side=seed%2?1:-1
  const x=side*(w-.25)
  if(s.studio){
    studio(g,s)
    shadeStudio(g,interior)
  }else{
    g.box(x,.965,d+.17,.386,1.43,.117,M.deep)
    trade(g,s,x,.998,d+.233,.339,1.361)
  }
  if(s.awning)canopy(g,s)
  if(s.blade)blade(g,s)
  if(bar&&!s.defu||seed%6===4&&!s.blade)lantern(g,-side*(w-.64),2.515,d+.51,bar?.236:.25,bar?amber:M.lantern)
  if(!bar&&!s.studio&&!s.redDoor&&seed%4!==1&&!shut){
    const turn=inset(s,-side*(w-.082),d+.575,PI/2)
    const panel=batch.facade(turn)
    panel.box(0,2.03,0,.587,.926,.06,timber)
    for(const i of [0,2])trade(batch.facade(turn,i),s,0,2.059,.035,.509,.846)
    panel.box(0,2.97,0,.823,.058,.07,M.steel)
  }
}

function scroll(g,x,y,z,w,h,layer){
  const silk=paint(0xd6b995,.94,L.grain)
  g.wall(x-w*.56,y,x+w*.56,y+h,z,silk)
  g.wall(x-w*.478,y+h*.121,x+w*.478,y+h*.891,z+.009,paint(0xffffff,1.02,layer,.046,1))
  for(const a of [0,h])g.rod([x-w*.64,y+a,z],[x+w*.64,y+a,z],.024,M.beam,5,.024,false)
  for(const a of sides)g.rod([x+w*.38*a,y+h,z],[x,y+h+.194,z],.006,M.brown,3,.006,false)
}

function grass(g,x,y,z,rand){
  g.box(x,y,z,.421,.174,.264,M.brown)
  for(let j=0;j<22;j++){
    const a=2*PI*rand(),c=cos(a),d=sin(a),h=.23+rand()*.32
    const u=x+c*.181,v=z+d*.124
    const p=paint(j%4?j%2?0x556322:0x6f822f:0xaaa043,.271,L.mottle)
    const next=[u+.131*c,y+h-.194,v+.116*d]
    g.quad(p,[x,y+.12,z],[u,y+h,v],next,[x+.038,y+.12,z])
    const leaf=(w,drop)=>g.quad(p,[u,y+h,v],[u+.063,y+h-.05,v+.034],
      [u+w,y+h-drop,v+.115],[u-.022,y+h-.093,v+.041])
    leaf(.032,.213)
    if(j%3===1)leaf(-.012,.452)
  }
}

export function shopDetail(batch,s){
  const g=batch.facade(s)
  const {w,d,seed,name,h,counter:x,bar}=s
  const rand=random(seed)
  const n=round(w/.153)
  for(let j=0;j<n;j++){
    const a=(j*2/n-1)*(w-.15)
    g.box(a,h-.253,d+.439,.091,.083,.39,M.beam)
  }
  for(const a of sides)if(rand()>.49||s.studio){
    grass(g,a*(w-.785),3.691,d+.244,rand)
    if(s.studio){
      const u=a*(w-1.128)
      grass(g,u,3.715,d+.219,rand)
      for(let j=0;j<9;j++){
        const b=u+(rand()-.5)*.441,c=d+.39+rand()*.082
        const ivy=paint(j%2?0x466038:0x8b8d36,.25)
        for(let k=0;k<7;k++){
          const x=b+.074*sin(k*.785),y=3.997-.094*k+.089*cos(j)
          g.quad(ivy,[x,y,c],[x+.043,y-.063,c+.048],
            [x+.032,y-.124,c+.081],[x-.041,y-.06,c+.05])
        }
      }
    }
  }
  cables(g,s)
  const x0=w-.177
  g.rod([x0,h-.51,d+.13],[x0,2.74,d+.13],.022,M.steel,5,.022,false)
  g.box(x0,3.48,d+.153,.135,.305,.097,M.stone)
  if(s.shut||s.studio)return
  tabletop(g,s,rand)
  if(s.redDoor)return
  const hanging=x+Math.sign(x)*.14
  if(!bar){
    scroll(g,hanging,1.27,d-1.875,.69,1.47,L.ink+name%8)
    g.box(hanging,2.908,d-1.875,.064,.116,.064,M.steel)
  }
  if(!bar&&!s.panel&&seed%3!==2){
    const u=-Math.sign(x)*(w-.654)
    scroll(g,u,.447,d-.19,.46,1.846,L.ink+(name+3)%8)
    g.rod([u,2.481,d-.19],[u,2.99,d-.19],.007,M.brown,3,.007,false)
  }
  if(!bar&&name%2===1&&w>2.15){
    const side=Math.sign(x),u=side*(w-.317)
    for(let j=0;j<5;j++){
      const v=d-.47+j*.066
      g.rod([u,.02,v],[u+(j-2)*.061,.96+rand()*.43,v],.033,j%2?M.vellum:M.cloth,5,.032,false)
    }
    band(g,u,d-.32,.04,[.19,.417,.19,.061,.21],M.bronze,7)
  }
}
