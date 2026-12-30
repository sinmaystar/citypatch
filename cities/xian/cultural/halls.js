import {plaster,upperWing,gateEaves,doorLeaf} from './xiangzi.js'
import {upperRoom,academyWindow} from './academy.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {plaque,layers as L,columnText} from './prints.js'
import {roof,band,sides,dougong,baluster,lantern} from './timber.js'

const {PI,cos,sin,min,max,round}=Math
const veranda=paint(0xe3f1db,.487,L.veranda,.223,3)
const lattice=paint(0xf5d8aa,.59,L.window,.13)
const low=paint(0x654535,.31,L.grain,.113)
const silk=paint(0xf1e0be,.73,L.grain,.17)
const shade=[.87,.87,.49,.49]

function pad(g,s){
  const {w,d,gap}=s
  g.box(0,-.97,0,2*w,.97,2*d,M.dark)
  const modern=s.style==='modern'
  g.floor(-w,-d,w,d,.003,modern?M.courtyard:M.walk,[0,0,w*.75,d*.75],modern?[.32,.31,.19,.22]:[.9,.86,.58,.61])
  if(s.style==='cloister')return
  for(const a of s.steps)g.box(0,-.534,a*(d+.24),2*gap+1.12,.405,.48,M.stone)
}

function front(g,s,i,modern){
  const {w,front:z,h,style}=s
  const door=i===0||s.through
  const gap=door?s.gap:0
  const gate=style==='gate'
  const top=modern?4.67:min(2.88,h-.81)
  const faculty=style==='faculty'
  const col=faculty?M.slab:modern?M.stone:s.tao?M.cedar:M.beam
  const tint=faculty?M.stone:modern?M.glass:s.tao?plaster:M.wall
  const wainscot=gate?.51:.74
  for(const a of sides){
    const width=w-gap
    const x=a*(w+gap)*.5
    g.box(x,0,z,width,h,.201,tint)
    if(g.level<0)continue
    const left=x-width/2+.14,right=x+width/2-.14
    const bottom=modern?.17:wainscot
    g.box(x,0,z,width,bottom,.246,M.dark)
    if(gate){
      for(let j=0;j<2;j++)g.wall(left,.49,right,h-.12,z+(j?-.113:.113),tint,[0,0,width*.35,h*.5],shade)
    }else{
      const n=max(1,round(width/(modern?2.51:1.19)))
      if(!modern){
        g.wall(left,bottom,right,top,z+.119,faculty?academyWindow:s.rail?veranda:lattice,[0,0,n,1],shade)
        g.wall(right,bottom,left,top,z-.119,lattice,[0,0,n,1])
        g.box(x,bottom-.041,z,right-left,.113,.31,faculty?M.slab:M.beam)
        g.box(x,top,z,right-left,.135,.31,faculty?M.slab:M.beam)
      }
      if(g.level>0)for(let j=0;j<n;j++){
        const u=left+(right-left)*(j+.5)/n
        g.box(u,bottom,z,modern?.132:.066,top-bottom,.265,col)
      }
    }
    if(door){
      const u=gap+.09
      g.box(a*u,0,z,.21,top,.37,col)
      if(g.level>0&&(s.tao||s.sign==='immortal'))doorLeaf(g,s,a,top)
      else if(g.level>0&&!modern){
        g.box(a*(gap+.22),.023,z-.67,.13,top-.109,1.059,M.cedar)
        for(let j=0;j<4;j++)g.box(a*(gap+.17),.481+j*.602,z-.67,.07,.053,.904,M.bronze)
      }
    }
  }
  if(door)g.box(0,top,z,gap*2+.03,h-top,.24,col)
  if(g.level>=0&&!modern){
    g.box(0,top,z,2*w,.22,.39,M.deep)
    g.wall(-w,top+.06,w,top+.25,z+.21,faculty?M.slab:M.polychrome,[0,0,max(2,round(w*.69)),1])
  }
}

function nameBoard(g,s,i,modern){
  if(!s.sign||i&&!s.through)return
  const {h,d,style,sign}=s
  const gate=style==='gate'
  const width=modern?min(11,s.w*.71):min(s.w*1.04,sign==='eastDoor'||sign==='westDoor'?1.78:gate?3.37:3.16)
  const height=modern?1.23:min(.982,width*.33)
  const y=modern?h-2.16:h-(gate?1.32:1.46),z=d+.069
  g.box(0,y-.067,z,width+.13,height+.139,.19,modern?M.dark:M.bronze)
  plaque(g,s.sign,0,y,z+.108,width,height)
  if(!s.tao||g.level===0||i)return
  for(const a of sides){
    const x=a*(s.gap+.662)
    g.box(x,.39,d-.074,.368,2.66,.11,M.latch)
    columnText(g,a<0?3:2,x,.436,d-.008,.317,2.57)
  }
}

function ceiling(g,s){
  const {h,w,d}=s
  g.floor(-w,d,w,-d,h-.056,M.brown,[0,0,round(w*.67),round(d*.66)],[.61,.58,.64,.63])
  if(g.level<1)return
  const n=max(1,round(2*w/3.45))
  for(let j=0;j<n;j++){
    const x=(j/n*2-1)*w
    g.box(x,h-.43,0,.206,.391,2*d,M.wood)
    if(s.style!=='gate'&&s.style!=='cloister'){
      g.box(x+w/n,h-.187,0,min(1.84,1.54*w/n),.119,.167,M.led)
    }
  }
  for(const a of sides)g.box(0,h-.41,a*d*.49,2*w,.363,.143,M.wood)
}

function newWing(batch,s){
  const {w,d,h}=s
  const g=batch.facade(s)
  g.box(0,h-.6,0,2*w+3.61,.77,2*d+3.6,M.dark)
  g.floor(-w,d,w,-d,h-.609,M.brown,[0,0,w*.38,d*.29],[.43,.42,.34,.36])
  g.box(0,h+.17,0,2*w+.56,.52,2*d+.17,M.stone)
  g.box(0,h+.69,0,2*w-.341,.91,2*d-.52,M.cap)
  g.box(0,h+1.57,0,2*w-1.16,.24,2*d-1.33,M.stone)
  const top=h+1.85
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    const width=i%2?d:w,edge=i%2?w:d
    f.wall(-width,h-.47,width,h-.074,edge+1.817,M.bar,[0,0,round(width*.608),1])
    if(batch.level<1)continue
    const n=round(width/2.22)
    for(let j=0;j<n;j++){
      const x=((2*j+1)/n-1)*width
      f.box(x,h-.617,edge+1.19,.156,.104,1.3,M.cafe)
      if(i%2){
        f.box(x,0,edge+.161,1.31,h-.62,.357,M.dark)
        f.box(x,0,edge+.319,.16,h-.62,.107,M.bronze)
      }
    }
  }
  for(const x of [-w*.72,0,w*.72]){
    g.box(x,top,0,w*.48,.61,d*1.38,M.glass)
    g.box(x,top+.6,0,w*.51,.113,d*1.47,M.stone)
  }
}

function lecture(g,s){
  if(g.level>=2)for(const i of [1,3]){
    const f=g.batch.facade(s,i)
    for(let j=-1;j<=1;j++){
      const x=j*1.647,z=s.w-.363
      f.box(x,.817,z+.057,1.16,1.923,.046,M.deep)
      f.wall(x+.541,.871,x-.541,2.676,z+.026,M.vellum)
      f.wall(x+.411,.967,x-.411,2.571,z+.019,paint(0xf2e3c8,.684,L.ink+(i+j)%4,.089))
      for(const h of [.781,2.706])f.rod([x-.681,h,z],[x+.681,h,z],.043,M.wood,8)
    }
  }
  const z=-s.front+.29
  if(s.sign==='lecture'){
    g.box(0,.48,z,3.66,2.19,.22,M.deep)
    g.wall(-1.73,.57,1.73,2.58,z+.117,paint(0xffffff,1.01,L.verse+11))
  }
  for(const a of sides){
    const x=a*s.w*.63
    g.box(x,.04,z,2.84,2.48,.27,M.beam)
    g.wall(x-1.34,.13,x+1.34,2.44,z+.146,paint(0xffffff,.79,L.books))
  }
}

function railing(g,s){
  const {rail,col}=s
  const green=paint(0x498062,.524,L.grain,.123)
  for(let i=1;i<rail.length;i++){
    const a=rail[i-1],b=rail[i],x=(a+b)/2
    if(g.level===2){
      const z=s.front+.159
      g.box(x,.571,z,b-a,2.694,.079,M.carbon)
      for(let j=0;j<3;j++){
        const y=.651+j*.849,n=(j+i)%2+2
        for(let k=0;k<n;k++){
          const u=a+k*(b-a)/n
          const p=paint(0xe1efee,.427,L.ink+(k+2*j+i)%4,.28,3)
          g.wall(u+.046,y,u+(b-a)/n-.046,y+.782,z+.046,p,[0,0,1,1],[.691,.682,.885,.867])
        }
      }
    }
    for(const y of [.054,.316,.583])g.box(x,y,col,b-a,.061,.073,green)
    g.box(x,.624,col,b-a,.042,.104,green)
    for(let j=1;j<6;j++)g.box(a+(b-a)*j/6,.063,col,.061,.534,.074,green)
  }
}

export function hall(batch,s){
  const {w,d,h,row,col,style,sign}=s
  const level=batch.level
  const chamber=style==='gallery',gate=style==='gate'
  const open=style==='cloister',modern=style==='modern'
  const g=batch.facade(s)
  if(level>=0)pad(g,s)
  if(s.rail&&level>0)railing(g,s)
  if(!open){
    for(const a of sides){
      g.box(a*(w-.11),0,0,.219,h,2*s.front,modern?M.stone:s.tao?plaster:M.brick)
      const f=batch.facade(s,a>0?3:1)
      if(level>=0){
        const p=modern?M.courtyard:s.tao?plaster:M.brick
        f.wall(-s.front,0,s.front,h,w+.011,p,[0,0,d*.88,h*.42],shade)
        f.wall(s.front,0,-s.front,h,w-.227,modern?M.pale:M.wall,[0,0,3,2],shade)
        f.box(0,0,w-.11,2*s.front,.39,.268,M.dark)
      }
    }
  }
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    if(!open)front(f,s,i,modern)
    f.box(0,h-.61,d-.141,2*w+.18,.599,.36,modern?M.dark:M.deep)
    if(level>=0){
      for(const x of row){
        if(modern)f.box(x,0,col,.391,h,.431,M.stone)
        else baluster(f,x,col,h-.39,.158,style==='faculty'?M.limestone:gate||s.tao?M.cedar:open?M.beam:M.vermilion)
      }
      if(!modern){
        f.wall(-w,h-.564,w,h-.271,d+.06,style==='faculty'?M.slab:gate||chamber?M.polychrome:M.wood,[0,0,max(2,round(w*.64)),1])
        if(level===2&&sign)for(const x of row)dougong(f,x,h-.55,col+.085,.815,gate||chamber)
        if(level>0&&gate)for(const a of sides)lantern(f,a*min(3.05,w-.69),2.918,col+.5,.273)
      }
      if(level>0&&s.tao)gateEaves(f,s)
      nameBoard(f,s,i,modern)
    }
  }
  if(level>=0){
    ceiling(g,s)
    if(style==='study'&&level>0)lecture(g,s)
    if(style==='faculty'&&level>0)upperRoom(batch,s)
    if(level>0&&(s.temple||style==='templeWing'))upperWing(batch,s)
  }
  if(modern)newWing(batch,s)
  else roof(batch,s,w+.764,d+.811,h+.16,min(3.51,d*.485+.47),gate?.51:style==='faculty'?.88:.23)
}

function tent(batch,s){
  const g=batch.facade(s),n=8
  for(let i=0;i<n;i++){
    const a=(i+.5)*PI/4,b=(i+1.5)*PI/4
    const point=(r,t,y)=>[r*cos(t),y,r*sin(t)]
    const [x,z]=s.posts[i]
    if(batch.level>=1)dougong(g,x,3.91,z,.82,true)
    const p=point(s.w*.821,a,3.88),q=point(s.w*.821,b,3.88)
    const high=(u,h)=>[u[0],u[1]+h,u[2]]
    g.quad(M.polychrome,p,q,high(q,.43),high(p,.43))
    const apex=[0,7.86,0]
    const xy=(u,v,dy=0)=>{
      const t=a+(b-a)*u
      const r=(1-v)*s.w*cos(PI/8)/cos(t-a-PI/8)
      return point(r,t,4.56+3.3*v*(.4+.6*v)+.49*(2*u-1)**6*(1-v)**2+dy)
    }
    const rows=batch.level===2?4:2,m=batch.level>=1?4:2
    for(let k=0;k<m;k++){
      const x0=k/m,x1=(k+1)/m
      for(let j=0;j<rows;j++){
        const y=j/rows,v=(j+1)/rows
        g.quad(M.roof,xy(x0,y),xy(x1,y),xy(x1,v),xy(x0,v),[x0*2,y*2.15,x1*2,v*2.15])
        if(!j)g.quad(M.deep,xy(x0,y,-.19),xy(x1,y,-.19),xy(x1,v,-.19),xy(x0,v,-.19))
      }
      g.quad(M.drip,xy(x0,0,-.19),xy(x1,0,-.19),xy(x1,0),xy(x0,0),[x0*4,0,x1*4,1])
    }
    if(batch.level>=0)for(let j=0;j<rows;j++){
      g.rod(xy(0,j/rows,.1),j===rows-1?apex:xy(0,(j+1)/rows,.1),.117,M.cap,5,.117,false)
    }
  }
  band(g,0,0,7.8,[.45,.14,.31,.21,.34,.46,.054],M.bronze,8)
}

export function pavilion(batch,s){
  const g=batch.facade(s),r=s.w
  const h=s.filial?5.36:4.294
  if(batch.level>=0){
    g.box(0,-.49,0,2*r-.41,.49,2*r-.41,M.stone)
    g.floor(.2-r,.2-r,r-.2,r-.2,.005,M.walk,[0,0,2.34,2.34])
    for(const [x,z] of s.posts)baluster(g,x,z,h,.181,M.cedar)
  }
  if(!s.filial){
    tent(batch,s)
    return
  }
  roof(batch,s,4.812,4.812,h,1.58,.698,2.374)
  g.box(0,h+.79,0,5.274,1.838,5.274,M.deep)
  roof(batch,s,3.389,3.389,h+2.536,2.629,1.038)
  band(g,0,0,h+5.03,[.281,.227,.298,.236,.119,.258,.19,.261,.047],M.bronze)
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    f.box(0,h-.936,3,6.33,.911,.41,M.deep)
    if(batch.level<0)continue
    f.wall(-3.18,h-.904,3.18,h-.287,3.218,M.polychrome,[0,0,3,1])
    f.wall(-2.63,h+1.068,2.63,h+2.486,2.645,M.polychrome,[0,0,4,1])
    for(const u of [-2.25,-1.381,1.381,2.25])f.box(u,h+1.08,2.652,.144,1.69,.142,M.cedar)
    f.box(0,h+.97,2.77,2.475,1.371,.251,M.deep)
    plaque(f,'filial',0,h+1.023,2.91,2.366,1.261,1.37)
    if(batch.level>0){
      for(let j=-2;j<=2;j++)dougong(f,j*1.416,h-.557,3.11,.968,true)
      for(const a of sides){
        const start=i%2?0:1.666,span=2.971-start
        f.box(a*(start+span*.5),.721,2.979,span,.067,.087,M.jade)
        f.box(a*(start+span*.5),.159,2.979,span,.067,.081,M.jade)
        const n=i%2?11:5
        for(let j=0;j<n;j++)f.box(a*(start+(j+.5)*span/n),.172,2.979,.044,.582,.041,M.jade)
      }
    }
  }
}
