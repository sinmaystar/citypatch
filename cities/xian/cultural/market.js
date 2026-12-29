import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {sides,band} from './timber.js'

const {PI,sin,cos}=Math
const enamel=paint(0x395550,.23,L.mottle,.43)
const rim=paint(0xb0b1ae,.43,L.mottle,.71)
const tyre=paint(0x211e1b,.18,L.mottle)
const blanket=paint(0x865844,.44,L.grain)
const tube=(g,p,a,b,r=.018)=>g.rod(a,b,r,p,5,r,false)

function wheel(g,x,z,r){
  const n=18
  const at=(i,v,d)=>[x+v*sin(i*2*PI/n),r+v*cos(i*2*PI/n),z+d]
  const hub=[x,r,z]
  for(let i=0;i<n;i++){
    const a=i,b=i+1
    g.quad(tyre,at(a,r,-.019),at(b,r,-.019),at(b,r,.019),at(a,r,.019))
    for(const side of sides){
      const d=side*.023
      g.quad(tyre,at(a,r,d),at(b,r,d),at(b,r-.048,d),at(a,r-.048,d))
      g.quad(rim,at(a,r-.035,d),at(b,r-.035,d),at(b,r-.056,d),at(a,r-.056,d))
    }
    const p=at(i,r-.04,0)
    const arm=at(i-.28,r-.04,0)
    g.quad(rim,hub,p,arm,hub)
  }
  g.rod([x,r,z-.042],[x,r,z+.042],.041,M.steel,8)
}

// Rear axle, chain and pedal are on one frame. Metre-scale spoked wheels
// support a low timber bed, with the third wheel ahead of the handlebar.
export function tricycle(batch,s){
  const g=batch.facade(s)
  const r=.342
  wheel(g,.921,0,r)
  for(const a of sides)wheel(g,-.753,a*.441,r)
  tube(g,M.steel,[-.753,r,-.49],[-.753,r,.49],.044)
  tube(g,enamel,[-.78,r,0],[.243,.331,0],.049)
  tube(g,enamel,[.23,.331,0],[.04,.914,0],.044)
  tube(g,enamel,[.227,.348,0],[.757,.901,0],.028)
  tube(g,enamel,[.051,.816,0],[.76,.893,0],.023)
  tube(g,enamel,[-.653,.361,0],[.065,.823,0],.027)
  tube(g,enamel,[.785,.824,0],[.692,1.097,0],.041)
  tube(g,rim,[.704,1.107,-.278],[.704,1.107,.277],.026)
  for(const a of sides){
    const z=a*.054
    tube(g,rim,[.921,r,z],[.773,.869,z],.019)
    tube(g,M.carbon,[.705,1.108,a*.272],[.572,1.092,a*.298],.029)
    tube(g,rim,[.227,.332,a*.107],[.237+a*.04,.324+a*.137,a*.117],.013)
    g.box(.237+a*.04,.311+a*.137,a*.131,.081,.029,.123,M.carbon)
  }
  g.rod([.22,.333,-.083],[.22,.333,.083],.079,M.steel,9)
  for(const a of sides)tube(g,tyre,[.223,.332+a*.074,.072],[-.744,r+a*.036,.067],.009)
  g.box(.093,.89,0,.27,.069,.204,M.carbon)
  g.box(-.731,.481,0,1.175,.121,.733,enamel)
  for(let j=0;j<6;j++)g.box(-.734,.605,(j-2.5)*.123,1.214,.031,.119,M.wood)
  for(const a of sides){
    const z=a*.365
    g.box(-.731,.623,z,1.19,.177,.051,enamel)
    g.box(-.731,.783,z,1.211,.042,.073,M.wood)
    g.box(-.731+a*.579,.619,0,.047,.189,.716,enamel)
    g.box(-1.339,.694,z*.754,.015,.073,.115,M.cedar)
  }
  for(let j=0;j<5;j++){
    const z=(j-2)*.119,y=.707+(j%2)*.057
    g.rod([-1.283,y,z],[-.318,y,z],.054,j%2?M.vellum:M.cloth,8)
    tube(g,M.cedar,[-.59,y,z],[-.542,y,z],.061)
  }
}

function easel(g,s){
  const w=s.w-.042
  for(const a of sides){
    const v=a*(w-.102)
    tube(g,M.pine,[v*.823,1.59,.042],[v,0,.283],.022)
    tube(g,M.beam,[v*.823,1.54,.043],[v,0,-.293],.023)
  }
  g.box(0,.284,.191,w*2+.049,.053,.203,M.wood)
  const panel=(a,b,r,z)=>[a*r,b,z]
  const board=(m,h,k,p,shift)=>{
    const a=panel(-1,h,m,.245-h*.143+shift)
    const b=panel(1,h,m,.245-h*.143+shift)
    const c=panel(1,k,m,.245-k*.143+shift)
    const d=panel(-1,k,m,.245-k*.143+shift)
    g.quad(p,a,b,c,d)
  }
  board(w,.331,1.431,M.deep,0)
  board(w-.023,.355,1.405,M.cloth,.006)
  board(w-.068,.421,1.337,paint(0xffffff,.67,L.ink+s.image,.17,1),.013)
}

function stallRoof(g,s){
  const {w,d}=s
  const roof=paint(0xae8d68,.41,L.grain,.139)
  const frame=paint(0x654534,.374,L.grain,.097)
  const peak=2.749,edge=2.259
  const z=d+.232
  g.box(0,peak-.073,0,.106,.107,2*z+.096,frame)
  for(const a of sides){
    const x=(w+.141)*a
    g.quad(roof,[x,edge,z],[x,edge,-z],[0,peak,-z],[0,peak,z],[0,0,1.9,1.2])
    g.box(x,edge-.059,0,.078,.101,2*z+.024,frame)
    for(let j=1;j<10;j++){
      const u=x*j*.1,y=peak-(peak-edge)*j*.1
      g.box(u,y-.004,0,.031,.032,z*2,frame)
    }
    for(const b of sides){
      g.beam(0,peak-.066,x,edge-.066,b*z,.112,.085,frame)
      g.box((w-.081)*a,.227,(d-.061)*b,.052,2.104,.062,frame)
    }
    g.box(0,2.136,a*(d-.074),w*2,.081,.083,frame)
    g.box(x*.81,.163,0,.328,.537,2*d-.162,frame)
  }
  g.box(0,.142,0,2*w-.162,.669,d*2-.121,frame)
  g.box(0,.652,0,w*2+.017,.141,d*2+.02,s.image%2?M.vermilion:M.cloth)
  for(let j=0;j<14;j++)g.box((j-6.5)*w*.129,.166,d-.048,.114,.48,.074,j%3?frame:M.wood)
  if(s.image%2===0)return
  const beads=[M.cedar,M.patina,M.vellum,M.latch]
  for(let j=0;j<9;j++){
    const x=(j-4)*w*.194,y=1.741+.16*sin(j*1.67)
    const [a,b,c]=[[x-.057,2.157,d-.07],[x+.057,2.157,d-.07],[x,y,d-.03]]
    const p=beads[j%4]
    tube(g,p,a,c,.009)
    tube(g,p,b,c,.009)
    band(g,x,d-.031,y-.125,[.009,.067,.037,.053,.01],p,7)
    tube(g,j%2?M.cedar:frame,c,[x,y-.194,d-.031],.006)
  }
}

function cart(g,s){
  stallRoof(g,s)
  const {w,d}=s
  for(const a of sides)for(const b of sides){
    const u=a*(w-.112)
    const z=b*(d-.066)
    g.box(u,.069,z,.048,.798,.043,M.wood)
    g.rod([u,.056,z-.032],[u,.056,z+.032],.058,tyre,7)
    if(b>0)g.box(u,.139,0,.038,.031,d*2-.083,M.beam)
  }
  g.box(0,.842,0,w*2,.071,2*d,M.pine)
  g.floor(-w,-d,w,d,.92,M.cloth)
  const pigment=[M.vellum,M.pale,M.ink,blanket]
  for(let i=0;i<6;i++){
    const x=(i-2.5)*w*.308
    const layers=2+i%3
    for(let j=0;j<layers;j++)g.box(x,.918+j*.043,.088,.247,.04,.299,pigment[(i+j)%4])
    g.floor(x-.105,-.061,x+.105,.238,.918+layers*.043,paint(0xffffff,.947,L.ink+(s.image+i)%8))
    const z=d-.754
    g.rod([x,.941,z],[x,.954,z+.311],.028,M.vellum)
    g.rod([x+.062,.953,z],[x+.062,.941,z+.349],.027,M.cloth)
  }
  for(const a of sides){
    const u=a*w*.91
    g.box(u,.867,-d+.017,.049,1.379,.052,M.beam)
    g.box(u,2.20,-d+.033,.119,.124,.091,M.wood)
  }
  g.box(0,2.171,-d+.017,2*w,.063,.048,M.beam)
  for(let j=0;j<3;j++){
    const x=(j-1)*w*.548
    g.box(x,1.224,-d+.032,.442,.911,.016,M.cloth)
    g.wall(x-.199,1.311,x+.199,2.061,-d+.054,paint(0xffffff,1.174,L.ink+(s.image+j)%8,.104,1))
  }
}

function tea(g,s){
  const {w}=s
  const frame=M.deep
  for(const a of sides){
    const x=a*(w-.213)
    const b=x+a*.191
    for(const z of [-.136,.136]){
      tube(g,frame,[x-.156,.025,z],[x+.156,.524,z])
      tube(g,frame,[x+.156,.025,z],[x-.156,.524,z])
      tube(g,frame,[b,.46,z],[b+.061*a,.911,z])
    }
    for(let j=0;j<4;j++)g.box(x,.472,(j-1.5)*.087,.351,.036,.08,M.wood)
    g.box(b+.041*a,.691,0,.031,.183,.36,M.wood)
  }
  band(g,0,0,0,[.285,.041,.294,.061,.053,.56,.053,.073,.301],M.steel,7)
  g.rod([0,.723,0],[0,.784,0],.379,M.wood,12)
  for(const a of sides)band(g,a*.184,.041,.786,[.048,.071,.073,.017,.064],M.vellum,8)
  band(g,.037,-.098,.796,[.073,.079,.122,.066,.089,.052,.071,.031,.028],M.patina,8)
}

export function display(batch,s){
  const g=batch.facade(s)
  if(s.kind==='cart')cart(g,s)
  if(s.kind==='easel')easel(g,s)
  if(s.kind==='tea')tea(g,s)
}
