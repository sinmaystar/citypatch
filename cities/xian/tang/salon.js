import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {inscription,lantern,spill,turned} from './carpentry.js'

const {PI,sin,cos}=Math
const sides=[-1,1]
const paper=paint(0xe8d8b9,.76)
const landscape=paint(0xe7cfab,.65,0,.16,13)
const reed=paint(0xb09b72,.49,0,.27,12)
const lacquer=paint(0x66321b,.69,10,.67)
const celadon=paint(0x9bcbb3,.82,0,.63)
const clay=paint(0x9d502d,.63,0,.58)
const infusion=paint(0x8a4627,.82,0,.87)

function ware(g,x,y,z,tint){
  g.rod([x,y,z],[x,y+.078,z],.036,tint,8,.069,false)
  g.rod([x,y+.078,z],[x,y+.085,z],.07,P.ivory,8,.071)
  g.rod([x,y+.084,z],[x,y+.088,z],.061,infusion,8)
}

function pot(g,x,y,z,tint){
  turned(g,x,y,z,[[0,.081],[.031,.106],[.097,.137],[.174,.102],[.202,.069]],tint,10)
  g.rod([x,y+.196,z],[x,y+.222,z],.076,tint,10,.046)
  g.rod([x,y+.218,z],[x,y+.247,z],.017,tint,6,.024)
  g.rod([x+.1,y+.081,z],[x+.196,y+.127,z],.041,tint,8,.026,false)
  g.rod([x+.196,y+.127,z],[x+.228,y+.206,z],.026,tint,8,.017,false)
  for(let i=0;i<7;i++){
    const at=t=>[x-.096-.114*sin(PI*t/7),y+.118+.083*cos(PI*t/7),z]
    g.rod(at(i),at(i+1),.014,tint,5,.014,false)
  }
}

function chair(g,x,z,s){
  g.box(x,.41,z,.546,.079,.559,lacquer)
  g.box(x+s*.228,.67,z,.078,.294,.25,P.beam)
  for(const k of sides){
    g.box(x-s*.21,0,z+.214*k,.071,.42,.073,P.beam)
    g.box(x+s*.21,0,z+.214*k,.071,.941,.073,P.beam)
  }
  g.box(x+s*.222,.921,z,.129,.094,.616,P.copper)
}

function service(g,x,z){
  g.box(x,.738,z,1.82,.084,1.46,lacquer)
  for(const s of sides){
    g.box(x+s*.719,0,z,.125,.747,1.03,lacquer)
    if(g.level===2)chair(g,x+s*1.19,z,s)
  }
  if(g.level<2)return
  g.box(x,.703,z,1.844,.049,1.47,P.ochre)
  g.box(x,.821,z,1.18,.052,.728,P.jade)
  g.box(x,.868,z,1.14,.012,.689,P.copper)
  for(const s of sides)for(const k of sides)ware(g,x+s*.411,.882,z+k*.177,k>0?P.ivory:celadon)
  pot(g,x,.88,z,x>0?clay:celadon)
}

function sideboard(g,x){
  const z=5.97
  g.box(x,0,z,5.62,.82,.641,P.umber)
  g.box(x,1.61,z,5.62,.088,.614,lacquer)
  g.box(x,2.51,z,5.71,.123,.78,P.copper)
  for(let i=-2;i<=2;i++)g.box(x+1.373*i,.82,z,.093,1.71,.629,P.chestnut)
  if(g.level<2)return
  for(let i=0;i<8;i++){
    const u=x+i*.682-2.381
    const h=i%3===1?.421:.284
    const y=i%2?.821:1.697
    const tint=i%3===1?P.ivory:i%2?celadon:P.green
    turned(g,u,y,z,[[0,.115],[.083,.128],[h*.72,.177],[h,.105],[h+.076,.08]],tint,8)
    g.rod([u,y+h+.065,z],[u,y+h+.102,z],.088,P.ochre,7,.062)
    g.box(u,.09,z-.328,.636,.587,.045,P.chestnut)
    g.box(u,.516,z-.391,.091,.041,.073,P.ochre)
  }
}

// The floor cuts the circle above its lowest point, retaining a low
// sill-free view from a seated tea table or a standing player's camera.
function moonDoor(g){
  const z=14.05,m=4.81
  const point=(t,r,v)=>[r*cos(t),1.71+r*sin(t),z+v]
  const n=g.level<1?12:32
  const cut=Math.asin(1.71/2.13)
  for(let i=0;i<n;i++){
    const a=i/n*(PI+2*cut)-cut,b=(i+1)/n*(PI+2*cut)-cut
    const p=point(a,2.13,0),q=point(b,2.13,0)
    const sign=p[0]+q[0]<0?-1:1
    const border=u=>[sign*6.46,u[1],z]
    g.quad(paper,p,q,border(q),border(p))
    if(g.level<1){
      g.quad(P.beam,point(a,2.12,-.03),point(a,2.24,-.03),point(b,2.24,-.03),point(b,2.12,-.03))
      continue
    }
    g.quad(P.beam,point(a,2.119,-.173),point(a,2.119,.173),
      point(b,2.119,.173),point(b,2.119,-.173))
    for(const s of sides){
      const v=.173*s
      g.quad(lacquer,point(a,2.119,v),point(a,2.287,v),point(b,2.287,v),point(b,2.119,v))
      g.quad(P.ochre,point(a,2.137,v*1.03),point(a,2.161,v*1.03),point(b,2.161,v*1.03),point(b,2.137,v*1.03))
    }
  }
  g.wall(-6.46,3.84,6.46,m,z,paper)
  if(g.level<1)return
  for(const s of sides){
    const x=s*3.913
    for(const v of [-1,1]){
      const u=z+v*.086
      g.wall(x-.728,1.067,x+.728,3.87,u,landscape,[0,0,s,1])
      g.rod([x-.84,1.062,u],[x+.84,1.062,u],.041,P.beam,6)
      g.rod([x-.84,3.873,u],[x+.84,3.873,u],.044,P.ochre,6)
      if(g.level<2)continue
      for(const hand of sides){
        g.rod([x+.66*hand,3.88,u],[x,4.171,u],.012,P.beam,3)
      }
    }
  }
}

function paperWall(g){
  for(const s of sides){
    const x=8.39*s,z=6.44
    g.box(x,0,z,11.31,.893,.235,lacquer)
    g.box(x,3.79,z,11.31,.991,.236,lacquer)
    g.wall(x-5.66,.883,x+5.66,3.79,z,P.screen,[0,0,7,1])
    if(g.level<1)continue
    g.box(x,3.7,z,11.54,.118,.352,P.copper)
    g.box(x,.876,z,11.54,.109,.352,P.copper)
    for(let i=-4;i<=4;i++)g.box(x+i*1.399,.933,z,.111,2.827,.271,P.chestnut)
  }
  g.box(0,3.13,6.44,5.65,1.67,.268,P.umber)
  if(g.level>=0)g.wall(-2.69,3.89,2.69,4.63,6.599,P.bloom,[0,0,7,1])
}

export function salon(batch,p){
  const g=batch.facade(p)
  for(const i of [0,2])paperWall(batch.facade(p,i))
  for(const i of [1,3])moonDoor(batch.facade(p,i))
  g.floor(-14.05,-6.44,14.05,6.44,.023,reed,[0,0,14,6])
  if(batch.level===0)for(const [x,z] of p.tables)g.box(x,0,z,1.82,.814,1.46,lacquer)
  if(batch.level<1)return
  for(const v of [-6.31,-1.86,1.86,6.31]){
    g.box(0,4.36,v,28.34,.462,.216,P.chestnut)
    g.box(0,4.35,v,28.24,.059,.23,P.copper)
  }
  for(const s of sides)for(const x of [3.17,8.04,13.82]){
    g.box(x*s,4.47,0,.267,.356,13.07,P.beam)
    if(batch.level===2)for(const v of [-6.31,-1.86,1.86,6.31]){
      g.box(s*x,4.13,v,.193,.242,.236,P.ochre)
      g.box(s*x,4.29,v,.677,.155,.52,P.copper)
    }
  }
  for(const s of sides)sideboard(g,s*9.17)
  for(const [x,z] of p.tables){
    service(g,x,z)
    const high=x>0?2.693:2.842
    g.rod([x,high+.26,z],[x,4.79,z],.023,P.beam,4,.023,false)
    lantern(g,x,high,z,.47,true)
    g.box(x,high-.45,z,.39,.06,.31,P.gold)
    spill(g,x,z,5.71,.73)
  }
  const front=batch.facade(p,2)
  inscription(front,'treeOfTea',0,3.39,-6.21,5.08,.65)
  inscription(g,'tome',0,3.46,-6.21,1.58,.721)
}
