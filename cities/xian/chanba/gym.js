import {M} from './finishes.js'
import {sign} from './signs.js'
import {front,back,wall,opening,corner} from './sports.js'

const {abs,round}=Math
const apron={...M.slate,lamp:1}
const ring=(t,r,y)=>corner(t,r,r,y)
const at=(p,y)=>[p[0],y,p[2]]

function facet(f,i){
  const hi=f.level>0,lit=f.level>=0
  const valley=ring(i,99,31.2),fold=ring(i,74,34),base=ring(i,90,6.2)
  for(const side of [-1,1]){
    // The ends of each fold project well beyond the curtain wall.
    const t=i+side*.5,high=ring(t,113,41.6),low=ring(t,90,6.2)
    const ridge=ring(t,74,37.5),glass=ring(i+side*.18,96,26)
    f.quad(M.membrane,[0,39,0],fold,ridge,[0,39,0],[0,0,0,5,1,5,0,0],[.91,.91,1,1])
    f.quad(M.membrane,fold,valley,high,ridge,[0,0,0,2,1,2,1,0],[.86,.94,1,.96])
    f.quad(M.silver,high,valley,glass,high,[11,1,0,.7,5,.64,11,1])
    f.quad(M.glass,valley,base,low,glass,[0,8,0,0,9,0,5,7])
    f.quad(M.silver,glass,low,high,glass,[0,.73,5,0,10,1,0,.73])
    f.quad(M.alu,base,ring(i,84,5.5),ring(t,84,5.5),low)
    f.quad(apron,at(base,.022),at(low,.022),ring(t,112,.022),ring(i,112,.022))
    f.quad(M.stone,at(base,.022),at(low,.022),ring(t,56,.022),ring(i,56,.022))
    const a=ring(i,56,.022),b=ring(t,56,.022)
    f.quad(M.maple,a,b,[0,.022,0],[0,.022,0],[a[0],a[2],b[0],b[2],0,0,0,0])
    if(!lit)continue
    f.rod(high,valley,.51,M.white,5,.29,false)
    f.rod(low,glass,.43,M.white,5,.17,false)
    f.rod(high,low,.91,M.white,5,.36,false)
    if(side===1){
      f.rod(low,at(low,-.05),1.02,M.alu,8,.8,false)
      f.rod(low,ring(t,95.8,0),.49,M.white,5,.24,false)
    }
    if(hi){
      f.rod(high,ridge,.18,M.white,5,.18,false)
      f.rod(glass,valley,.19,M.stainless,4,.19,false)
      f.rod(high,glass,.21,M.light,4,.093,false)
      f.rod(low,base,.34,M.edge,4,.34,false)
      for(let j=1;j<=4;j++){
        const p=ring(i+side*j*.1,88,.022)
        f.rod(at(p,5.97),at(p,6.24),.155,M.flood,6)
      }
    }
  }
}

function envelope(f){
  for(let i=0;i<16;i++)facet(f,i)
  for(let i=0;i<64;i++){
    const t=i*.25,u=t+.25,gate=opening(t+.125),y=gate?5.5:-.2
    const a=corner(t,...wall,y),b=corner(u,...wall,y)
    f.quad(gate?M.alu:M.door,a,b,at(b,6.24),at(a,6.24),[0,0,5,2])
    if(f.level<0)continue
    f.quad(M.charcoal,at(a,6.24),at(b,6.24),at(b,30.4),at(a,30.4))
    if(i%4===0||i%4===2){
      f.rod(a,at(a,5.89),.21,M.steel,4,.21,false)
    }
    f.quad(M.slate,at(a,5.5),at(b,5.5),corner(u,...back,5.5),corner(t,...back,5.5))
    const low=gate?4.6:0
    f.quad(M.door,corner(t,...back,low),corner(u,...back,low),
      corner(u,...back,5.7),corner(t,...back,5.7),[0,0,4,2])
  }
}

function tier(f,t,u,start,end,y,h,rows,p){
  const width=rows===19?35:48
  const aisle=abs(t-round(t))<.01
  const detail=f.level===2
  const pos=(i,r,v)=>{
    const a=r/rows
    return corner(i,start[0]*(1-a)+end[0]*a,start[1]*(1-a)+end[1]*a,v)
  }
  const n=detail?rows:1
  for(let j=0;j<n;j++){
    const y0=y+h*j/n,y1=y+h*(j+1)/n,k=detail?j:0
    const split=(p,r,s)=>{
      const a=pos(r,k,y0),b=pos(s,k,y0)
      const c=pos(s,k+rows/n,y1),d=pos(r,k+rows/n,y1)
      const uv=[r*width,k,s*width,k+rows/n]
      if(detail){
        f.quad(p,a,b,at(b,y1),at(a,y1),uv,[.61,.61,1,1])
        f.quad(p,at(a,y1),at(b,y1),c,d,uv,[.98,.98,.56,.56])
      }else f.quad(p,a,b,c,d,uv)
    }
    if(aisle){
      split(M.tread,t,t+.069)
      split(p,t+.069,u)
    }else split(p,t,u)
  }
}

function stairEnd(f,t){
  const a=corner(t,...front,.022),b=corner(t,...back,.022)
  const first=corner(t,32.45,41.45,4.6)
  f.quad(M.steel,a,b,at(b,4.6),at(a,4.6),[0,0,17,3])
  f.quad(M.slate,first,corner(t,39,48,7.4),corner(t,42,51,10.7),at(b,4.6))
  f.rod(at(a,3.94),at(b,3.94),.053,M.light,4,.053,false)
}

function seats(f){
  for(let i=0;i<64;i++){
    const t=i*.25,u=t+.25,gate=opening(t+.125)
    const wall=(p,[w,d],a,b,uv)=>f.quad(p,
      corner(t,w,d,a),corner(u,w,d,a),corner(u,w,d,b),corner(t,w,d,b),uv)
    if(!gate){
      wall(i%4===2?M.panel:M.ribbon,front,.022,1,[.025,0,.975,1])
      tier(f,t,u,front,[39,48],1,6.4,19,M.azure)
      f.quad(M.steel,corner(t,39,48,7.4),corner(u,39,48,7.4),corner(u,42,51,7.4),corner(t,42,51,7.4))
    }else{
      f.quad(M.slate,corner(t,...front,4.6),corner(u,...front,4.6),
        corner(u,...back,4.6),corner(t,...back,4.6))
      // Stepped entry reveals flank the floor access cut, with the same
      // sight line as the spectator portals above the lower tier.
      wall(M.alu,front,4.6,5.1)
      f.quad(M.steel,corner(t,...front,5.1),corner(u,...front,5.1),
        corner(u,42,51,7.4),corner(t,42,51,7.4))
      stairEnd(f,i%2===0?u:t)
    }
    wall(M.glass,[42,51],7.4,10.78,[0,0,4,1])
    wall(M.ribbon,[41.87,50.87],9.56,10.66,[t,0,u,1])
    tier(f,t,u,[42,51],back,10.78,12.85,25,M.blue)
    wall(M.charcoal,back,23.63,31.8)
    wall(M.ribbon,[62.92,71.92],23.66,24.58,[t,0,u,1])
    f.quad(M.charcoal,corner(t,...back,31.8),corner(u,...back,31.8),
      [0,35,0],[0,35,0])
    const x=ring(t,10,31),z=corner(t,...back,28)
    f.rod(x,z,.19,M.steel,5,.19,false)
    if(f.level>0){
      const high=corner(t,...back,31.46)
      f.rod(high,z,.147,M.steel,4,.147,false)
      f.rod(high,ring(u,49,29.15),.084,M.alu,4,.084,false)
      f.rod(ring(t,49,29.15),corner(u,...back,28),.094,M.alu,4,.094,false)
    }
    for(const r of [10,32,49]){
      const y=31.6-r*.053,a=ring(t,r,y),b=ring(u,r,y)
      f.rod(a,b,.14,M.steel,4,.14,false)
      if(r>10)f.rod(at(a,y-.36),a,.36,M.flood,5)
      if(f.level===2){
        const top=at(a,y+2.14)
        f.rod(top,a,.094,M.alu,4,.094,false)
        f.rod(top,b,.086,M.alu,4,.086,false)
      }
    }
  }
}

function screens(f){
  f.box(0,14.9,0,15.7,8,15.7,M.charcoal)
  for(let i=0;i<4;i++){
    const side=f.batch.facade(f.frame.site,i)
    side.wall(-7.6,15.45,7.6,22.54,7.87,M.panel)
    side.wall(-7.6,15.01,7.6,15.22,7.88,M.ribbon)
    side.quad(M.panel,[-5.02,14.88,6.67],[5.02,14.88,6.67],
      [5.02,14.83,3.61],[-5.02,14.83,3.61])
    side.rod([5.9,22.68,5.9],[5.9,34,5.9],.13,M.steel,5,.13,false)
    if(i%2)continue
    side.wall(7.84,24.81,-7.84,31.9,69,M.panel)
  }
}

export function gymnasium(f){
  envelope(f)
  for(let i=0;i<4;i++){
    const side=f.batch.facade(f.frame.site,i)
    side.box(0,5.96,89.1,20.3,.42,8.9,M.alu)
    side.box(0,6.32,93.34,13.8,3.64,.52,M.charcoal)
    side.wall(-6.8,6.37,6.8,9.93,93.62,sign('arena'))
  }
  if(f.level<0)return
  seats(f)
  screens(f)
  for(const sign of [-1,1]){
    const side=f.batch.facade(f.frame.site,sign)
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.73
      if(Math.abs(x)<1.74)continue
      for(const row of [-1,1]){
        const u=x+row*7.1
        side.box(u,0,14.1,.36,.42,.41,M.steel)
        side.box(u,.42,14.1,.59,.082,.52,M.blue)
        side.box(u,.48,14.35,.59,.42,.08,M.blue)
      }
    }
    for(const x of [-7.2,7.2]){
      side.box(x,.022,12.34,6.7,.75,.87,M.charcoal)
      side.wall(x+3.31,.19,x-3.31,.75,11.893,M.ribbon)
      for(let i=-1;i<2;i++)side.box(x+1.54*i,.8,12.14,.61,.3,.084,M.alu)
    }
  }
}
