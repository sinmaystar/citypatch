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
  for(let i=0;i<n;i++){
    const a=i,b=i+1
    g.quad(tyre,at(a,r,-.019),at(b,r,-.019),at(b,r,.019),at(a,r,.019))
    for(const side of sides){
      const d=side*.023
      g.quad(tyre,at(a,r,d),at(b,r,d),at(b,r-.048,d),at(a,r-.048,d))
      g.quad(rim,at(a,r-.035,d),at(b,r-.035,d),at(b,r-.056,d),at(a,r-.056,d))
    }
    for(const side of sides){
      const j=i+(side>0?.5:0),z=side*.023
      g.quad(M.steel,at(j+side*4,.029,z),at(j+side*4.24,.029,z),at(j+.04,r-.04,0),at(j,r-.04,0))
    }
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
  tube(g,M.carbon,[.568,1.079,.294],[.772,.826,.124],.007)
  tube(g,M.carbon,[.772,.826,.124],[.812,.672,.071],.007)
  for(const sign of sides){
    const z=sign*.33
    tube(g,rim,[-.123,.722,z],[.123,.974,z],.016)
    tube(g,rim,[.123,.974,z],[.193,1.087,z],.016)
    tube(g,rim,[-1.319,.659,z],[-1.355,.44,z],.017)
  }
  tube(g,rim,[.193,1.087,-.336],[.193,1.087,.336],.018)
  for(const x of [-1.239,-.289])for(const side of sides){
    const z=side*.398
    g.box(x,.594,z,.052,.198,.015,M.steel)
    tube(g,rim,[x,.694,z],[x,.694,z+.016*side],.014)
  }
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

function chair(g){
  const frame=paint(0x635849,.31,L.mottle,.47)
  const cloth=paint(0x5b4134,.39,L.mottle,.042)
  const stripe=paint(0x957452,.45,L.grain,.034)
  const coat=paint(0x9d2619,.53,L.mottle,.071)
  for(const a of sides){
    const z=a*.301
    tube(g,frame,[-.398,.018,z],[.391,.538,z],.016)
    tube(g,frame,[.433,.018,z],[-.366,.553,z],.016)
    tube(g,frame,[-.416,.43,z],[.173,.35,z],.019)
    tube(g,frame,[.173,.35,z],[.624,.993,z],.019)
    tube(g,M.wood,[-.392,.55,z],[.367,.535,z],.025)
    for(const x of [-.398,.433])tube(g,frame,[x,.021,z],[x,.021,0])
    g.rod([.004,.287,z],[.004,.287,z+.024*a],.03,rim,7)
  }
  tube(g,frame,[.621,.993,-.301],[.621,.993,.301])
  const shape=[[-.636,.389],[-.416,.436],[-.16,.387],[.136,.351],[.359,.573],[.607,.963]]
  for(let j=1;j<shape.length;j++){
    const [x,y]=shape[j-1],[a,b]=shape[j]
    for(const [p,l,r] of [[cloth,-.284,.284],[stripe,.216,.246],[stripe,-.246,-.216]]){
      const h=p===stripe?.003:0
      g.quad(p,[x-h,y+h,l],[x-h,y+h,r],[a-h,b+h,r],[a-h,b+h,l])
    }
  }
  // Folded quilt on the empty seat, with a book resting on it.
  for(let i=0;i<5;i++){
    const x=-.141+i*.086
    g.rod([x,.439,-.248+i*.011],[x,.437,.21],.062,coat,7,.077)
  }
  for(const a of sides){
    const z=a*.184
    g.quad(M.vellum,[-.095,.528,0],[.177,.539,0],[.188,.628,z],[-.089,.591,z])
    for(let j=0;j<7;j++){
      const x=-.066+j*.031,y=.534+.038*(x+.095)
      g.quad(M.steel,[x,y+.02,.043*a],[x+.012,y+.02,.043*a],
        [x+.014,y+.071+x*.08,.147*a],[x,y+.071+x*.08,.147*a])
    }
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
  if(s.beads||s.image%2===0)return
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

const bracelets=paint(0xf7f4ec,.614,L.beads,.28,1)
const necklace=paint(0xffffff,.61,L.necklace,.37,1)
const counterCloth=paint(0xf4f5f4,.59,L.counterCloth,.042,1)
const velvet=paint(0x922226,.43,L.mottle,.067)

function lowTray(g,x){
  g.box(x,.145,.427,.384,.428,1.195,M.beam)
  g.box(x,.538,.427,.395,.114,1.213,velvet)
  g.floor(x-.177,-.132,x+.177,.991,.655,bracelets,[0,0,1,3])
  for(const a of sides)for(const b of sides){
    const u=x+a*.147,z=.427+b*.514
    g.rod([u-.024,.07,z],[u+.024,.07,z],.069,tyre,7)
    g.box(u,.063,z,.029,.121,.03,rim)
  }
}

function jewellery(g,s){
  const {w,d,beads,tray}=s
  const cloth=[M.pale,velvet,paint(0xc89b28,.31,L.mottle,.076)][beads-1]
  g.box(0,.656,0,w*2+.018,.266,d*2+.018,cloth)
  if(beads===1)g.wall(-w+.036,.174,w-.036,.869,d+.032,counterCloth)
  for(let i=-1;i<=1;i++){
    const x=i*w*.623
    g.box(x,.914,.069,.594,.027,.603,M.bronze)
    g.floor(x-.278,-.209,x+.278,.343,.944,bracelets)
    for(let j=0;j<3;j++){
      const u=x+.166*(j-1)
      g.box(u,.948,.373,.072,.028,.062,M.vellum)
      band(g,u,-.296,.896,[.064,.027,.066,.087,.041,.063,.031,.027,.046],j===i?M.patina:M.latch,7)
    }
  }
  const z=d-.083
  for(let i=0;i<13;i++){
    const x=(i-6)*.142,h=.69+.273*sin(1.67*i+beads),y=2.141-h
    const u=(i+beads)%6
    g.wall(x-.077,y,x+.077,2.141,z,necklace,[u/6+.004,0,(u+1)/6-.004,1])
    if(i%2===0){
      g.rod([x,y+.154,z-.013],[x,y+.154,z+.024],.046,i%3?M.patina:M.latch,9)
      g.rod([x,y+.154,z+.021],[x,y+.154,z+.027],.017,M.bronze,7)
    }
  }
  for(const a of sides)for(let j=0;j<4;j++){
    const u=a>0?j+1:4-j
    const x=(w-.076)*a,z=-.329+j*.183
    const y=1.486+.198*cos(j+beads)
    g.quad(necklace,[x,y,z+.08],[x,y,z-.08],[x,2.239,z-.08],[x,2.239,z+.08],[u/6,0,(u+1)/6,1])
  }
  if(tray)lowTray(g,tray)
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
  if(s.beads)return jewellery(g,s)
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
  if(s.kind==='chair')chair(g)
  if(s.kind==='cart')cart(g,s)
  if(s.kind==='easel')easel(g,s)
  if(s.kind==='tea')tea(g,s)
}
