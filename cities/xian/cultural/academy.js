import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L,plaque,columnText} from './prints.js'
import {sides,lantern,band} from './timber.js'
import {lion,scholar} from './guardians.js'

const {PI,cos,sin,abs,round}=Math
const slate=paint(0x7c766e,.43,L.granite,.096)
const pale=paint(0xc9c6c2,.478,L.granite,.072)
const rail=paint(0xc5c5ab,.329,L.balcony,.142)
const brass=paint(0xddb144,.743,L.mottle,.409)
const dry=paint(0x44362a,.197,L.grain,.086)
const lanternRed=paint(0xcb1f18,3.26,L.mottle,.179,4)
export const academyWindow=paint(0xdbf5ea,.489,L.academy,.26,3)

function rafters(f,w,d,h){
  const n=round((w+.738)/.149)
  for(let j=0;j<n;j++){
    const u=(j+.5)*2/n-1
    const x=u*(w+.739),z=d+.806
    const y=h-.218+.88*u**8
    f.quad(dry,[x-.063,y,z],[x+.063,y,z],[x+.063,h-.299,d-.03],[x-.063,h-.299,d-.03])
    f.wall(x-.062,y,x+.062,y+.161,z,dry)
    f.wall(x-.042,y+.029,x+.042,y+.122,z+.003,brass)
    f.wall(x-.019,y+.049,x+.019,y+.102,z+.006,dry)
  }
}

function cornerWindow(f,s){
  const {d,w,h}=s
  const z=w+.031,bay=s.front-.167
  f.wall(-bay,.456,bay,3.064,z,academyWindow,[0,0,3,1],[.674,.677,.394,.442])
  f.wall(-bay,3.468,bay,h-.485,z,academyWindow,[0,0,4,1],[.826,.862,.47,.43])
  f.box(0,2.787,z+.092,bay*2,.513,.216,dry)
  f.wall(-bay+.067,2.838,bay-.064,3.241,z+.208,M.fret,[0,0,4,1])
  f.box(0,3.292,z+.137,bay*2+.345,.151,.322,slate)
  f.wall(-bay,3.471,bay,4.341,z+.241,rail,[0,0,5,1])
  f.box(0,4.296,z+.246,bay*2+.064,.078,.108,dry)
  for(const a of sides){
    const u=a*(bay-.019)
    f.rod([u,.21,z+.031],[u,h-.481,z+.031],.151,slate,12,.141)
    f.box(u,.001,z+.027,.334,.372,.332,pale)
    f.box(u*.41,.417,z+.021,.091,2.452,.136,slate)
  }
  f.rod([0,5.943,z+.341],[0,h-.201,z+.341],.013,steelCord,5)
  lantern(f,0,5.838,z+.341,.273,lanternRed)
  if(s.returnFace===3){
    f.box(0,2.326,z+.063,2.513,.435,.216,M.carbon)
    f.wall(-1.14,2.379,1.14,2.716,z+.177,paint(0xff975d,1.811,L.stock,.131,1),[0,.501,1,.996])
  }else{
    f.rod([0,2.49,z+.136],[0,2.49,z+.246],.304,pale,18)
    f.rod([0,2.49,z+.238],[0,2.49,z+.271],.266,M.wall,18)
    columnText(f,26,0,2.243,z+.277,.269,.472,.487)
  }
  rafters(f,d,w,h)
}

const steelCord=paint(0x242220,.114,0,.286)

function crossingWire(g){
  const point=i=>[(i/4-1)*7.596,6.8+.062*(i-4)**2,11.74]
  for(let i=0;i<8;i++)g.rod(point(i),point(i+1),.012,steelCord,4,.012,false)
}

export function upperRoom(batch,s){
  const {w,d,h,row}=s
  const g=batch.facade(s)
  if(s.returnFace)cornerWindow(batch.facade(s,s.returnFace),s)
  g.box(0,3.061,0,w*2,.376,d*2+.162,M.slab)
  const n=round(w*1.6)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    f.wall(-w+.156,3.395,w-.156,h-.426,d-.822,academyWindow,[0,0,n,1],[.71,.69,.43,.44])
    f.box(0,3.291,d-.073,w*2,.194,.528,M.slab)
    f.wall(-w+.121,3.466,w-.124,4.353,d-.032,rail,[0,0,n,1])
    f.box(0,4.296,d-.031,w*2,.086,.124,dry)
    f.box(0,3.519,d-.037,w*2,.069,.123,dry)
    for(let j=1;j<row.length;j++){
      const x=(row[j]+row[j-1])/2
      const top=h-.537
      f.rod([x,5.941,d-.119],[x,top,d-.119],.012,M.bronze,5,.012,false)
      lantern(f,x,5.906,d-.119,.249,lanternRed)
      if(i===0)f.box(x,3.465,d-.041,.124,.906,.137,dry)
    }
    if(batch.level>=2)rafters(f,w,d,h)
  }
  g.box(0,1.582,-d+1.251,3.039,1.234,.107,M.wood)
  g.wall(-1.482,1.614,1.482,2.792,-d+1.314,paint(0xfceacc,.714,L.ink+1,.104))
  for(const a of sides){
    const x=(w-1.351)*a
    g.box(x,.026,-d+1.321,2.166,2.631,.464,M.brown)
    g.wall(x-1.028,.082,x+1.028,2.607,-d+1.562,paint(0xffffff,.81,L.books,.184))
  }
}

function foldingGate(g,a){
  for(let j=0;j<=4;j++){
    const x=(1.619+.155*j)*a
    for(const z of [-.826,-.476]){
      g.box(x,.137,z,.039,1.03,.038,M.steel)
      if(j<4)for(const h of [.261,.689]){
        g.beam(x,h,x+.155*a,h+.346,z+.027,.049,.027,M.stone)
        g.beam(x,h+.346,x+.155*a,h,z-.027,.049,.027,M.stone)
      }
    }
    g.box(x,1.161,-.651,.072,.069,.443,M.steel)
    g.box(x,.106,-.651,.084,.072,.424,M.steel)
    if(j%2===0)g.rod([x,.078,-.811],[x,.078,-.485],.078,M.carbon,8)
  }
}

function pier(g,x){
  const center=abs(x)<4,h=center?7.917:6.553
  g.box(x,-.127,0,.477,h+.126,.447,slate)
  g.box(x,-.069,0,.574,.611,.811,M.stone)
  g.box(x,h-.136,0,.527,.171,.487,pale)
  if(g.level<0)return
  band(g,x,0,h,[.213,.117,.169,.113,.204,.182,.127,.146,.032],slate,8)
  for(const a of sides){
    g.rod([x,.326,a*.549],[x,1.247,a*.155],.143,pale,6,.068,false)
    g.box(x,1.342,a*.227,.334,h-1.582,.079,pale)
    g.box(x,1.364,a*.263,.274,h-1.649,.031,slate)
  }
}

export function academyGate(batch,s){
  const g=batch.facade(s)
  for(const x of s.posts)pier(g,x)
  if(batch.level>0){
    crossingWire(g)
    for(const a of sides)foldingGate(g,a)
  }
  for(const x of [-3.951,0,3.951]){
    const y=x?4.037:4.674,w=x?1.453:2.487
    const height=x?.834:1.247
    g.box(x,y,0,w*2-.208,height,.346,M.slab)
    g.box(x,y-.057,0,w*2+.548,.157,.652,M.stone)
    g.box(x,y+height-.087,0,w*2+.664,.192,.662,M.stone)
    if(batch.level<0)continue
    for(const i of [0,2]){
      const f=batch.facade(s,i)
      const span=w+.297,z=.383
      const v=y+height+.151
      f.wall(x-span,v-.204,x+span,v,z,M.drip,[0,0,span*2,1])
      f.quad(M.roof,[x-span,v,z],[x+span,v,z],[x+span,v+.325,0],[x-span,v+.325,0],[0,0,w*1.062,.272])
      if(!x){
        plaque(f,'academy',0,y+.139,.211,4.442,.927,.986)
        for(const a of sides){
          columnText(f,a>0?6:7,a*w,1.439,.291,.294,2.916,.819)
          if(!i&&batch.level>=1)lantern(f,a*1.109,y-.626,0,.389,lanternRed)
        }
      }else{
        const u=x*(i?-1:1)
        f.wall(u-w+.231,y+.141,u+w-.231,y+.734,.185,M.relief,[0,0,3,1])
      }
    }
    if(batch.level>0){
      const top=y+height+.489
      for(let j=-2;j<=2;j++)g.rod([x+w*.296*j,top-.099,0],[x+w*.296*j,top+.138,0],.092,slate,7,.041,false)
      g.box(x,top-.046,0,w*2,.141,.197,M.cap)
      if(!x)for(const a of sides)g.beam(1.823*a,y,a*w,y-.572,0,.141,.184,M.stone)
    }
  }
}

function stoneScreen(g){
  g.box(0,-.016,0,2.446,.406,.539,M.stone)
  g.box(0,.219,0,2.397,1.991,.381,M.limestone)
  for(const a of sides){
    g.box(a*1.118,.313,0,.206,1.996,.559,slate)
    g.box(a*.549,.371,.186,1.014,1.569,.094,M.slab)
    g.wall(a*.549-.467,.449,a*.549+.467,1.878,.239,paint(0xb0b2aa,.302,L.verse+(a>0?11:13),.056))
    g.quad(M.roof,[-1.303,2.298,a*.467],[1.303,2.298,a*.467],[1.303,2.659,0],[-1.303,2.659,0],[0,0,1.84,.251])
  }
  g.box(0,2.051,0,2.579,.257,.692,M.stone)
  g.box(0,2.634,0,2.532,.087,.161,M.cap)
  g.wall(-1.296,2.181,1.296,2.302,.472,M.drip,[0,0,2.053,1])
}

function parkingBoard(g){
  const yellow=paint(0xeabc1c,.714,L.mottle,.16)
  for(const a of sides){
    const far=a*.181,near=a*.032
    const p=paint(0xffffff,.72,L.parking,.069)
    g.quad(p,[-.197,.048,far],[.197,.048,far],[.148,.624,near],[-.148,.624,near])
    g.box(0,.032,far,.427,.052,.048,yellow)
    for(const b of sides){
      g.rod([.197*b,.007,far],[.14*b,.681,near],.014,yellow,5)
      g.box(.183*b,.118,0,.021,.029,.328,M.bronze)
    }
  }
  g.box(0,.679,0,.289,.037,.097,yellow)
}

function accessCover(g){
  g.rod([0,-.021,0],[0,.009,0],.407,M.slab,28)
  g.rod([0,.008,0],[0,.012,0],.367,M.stone,28)
  g.rod([0,.011,0],[0,.014,0],.314,M.slab,28)
  for(let i=0;i<12;i++){
    const a=i*PI/6,x=cos(a),z=sin(a)
    g.rod([x*.293,.016,z*.293],[x*.312,.016,z*.312],.011,M.steel,5)
  }
}

export function academyArt(batch,s){
  const g=batch.facade(s)
  switch(s.kind){
    case 'lion':return lion(batch,s)
    case 'founder':return scholar(g)
    case 'bollard':
      band(g,0,0,-.007,[.093,.069,.079,.07,.064,.524,.063,.059,.021],M.pale,9)
      for(const y of [.094,.377,.609])band(g,0,0,y,[.067,.114,.067],M.cedar,9)
      break
    case 'marker':return stoneScreen(g)
    case 'noParking':return parkingBoard(g)
    case 'manhole':return accessCover(g)
    case 'pot':
      band(g,0,0,-.013,[.156,.089,.177,.181,.246,.064,.254,.036,.276,.039,.255],M.bronze,13)
      g.rod([0,.327,0],[0,.369,0],.249,M.earth,13)
      break
  }
}
