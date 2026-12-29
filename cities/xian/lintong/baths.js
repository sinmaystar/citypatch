import {random} from '../../../src/engine/sampling.js'
import {C} from './pigments.js'
import {sign} from './inscriptions.js'

const {cos,sin,PI,abs,max,min,ceil}=Math
const signs=[-1,1]

// Irregular blocks of pale stone step into the dry baths. The broad skirt
// connects to the surveyed floor opening along all four edges. No water
// is placed in excavated remains.
function basin(g,p){
  const {w,d,name}=p
  const lotus=name==='lotus',star=name==='stars',haitang=name==='haitang'
  const rng=random(lotus?971:star?563:814)
  // Haitang is two courses of eighteen groups of shaped stone.
  // Its 3.6 by 2.9 metre opening is smaller than the conservation rail.
  const n=haitang?72:g.level>1?64:32
  const rx=haitang?1.8/1.134:w*(lotus?.339:.326)
  const rz=haitang?1.45/1.134:d*(star?.394:.351)
  const sections=haitang?[
    [0,-1.93],[.638,-1.93],[.663,-1.28],[.951,-1.27],
    [1,-.69],[1.119,-.679],[1.194,-.718],[1.303,-.554],[1.54,-.436]
  ]:[
    [0,-2.2],[.48,-2.2],[.491,-1.864],[.609,-1.86],[.622,-1.35],
    [.738,-1.344],[.75,-1.021],[.868,-1.013],[.881,-.693],[1,-.676],
    [1.024,-.497],[1.103,-.477],[1.196,-.51],[1.31,-.422],[1.54,-.38]
  ]
  let prev,start
  for(let i=0;i<=n;i++){
    const a=PI*2*i/n
    const u=cos(a),v=sin(a)
    const shape=lotus?1+.069*cos(a*8):star?1+.076*cos(3*a)+.064*sin(5*a):1+.134*cos(a*4)+.067*sin(a*2)
    const shapeX=shape*rx*u,shapeZ=shape*rz*v
    const row=i===n?start:sections.map(([r,y])=>{
      const t=min(1,max(0,(r-1.06)*2.08334))
      const k=max(abs(u),abs(v))
      const x=shapeX*r*(1-t)+t*u/k*w*.5
      const z=shapeZ*r*(1-t)+t*v/k*d*.5
      const wear=(rng()-.5)*(star?.154:r>1.11?.16:.044)
      return [x,r?y+wear:y,z]
    })
    if(!i)start=row
    else{
      for(let j=1;j<sections.length;j++){
        const tone=j>sections.length-3?C.sand:star?C.slab:j===1||j%2?C.ruin:C.block
        const edge=j===1?.66:j%2?.91:.761
        const shade=edge*(.934+.066*rng())
        g.quad(tone,prev[j-1],row[j-1],row[j],prev[j],undefined,[shade*.813,shade*.804,shade,shade])
        if(i%4===0&&g.level>0&&j<sections.length-2)g.rod(row[j-1],row[j],.011,C.grey,4,.011,false)
      }
      const b=prev.at(-1),c=row.at(-1)
      g.quad(C.sand,b,c,[c[0],0,c[2]],[b[0],0,b[2]])
    }
    prev=row
  }
  if(haitang){
    g.rod([0,-1.939,0],[0,-1.836,0],.183,C.limestone,12,.145)
    g.rod([0,-1.834,0],[0,-1.825,0],.05,C.dark,12)
    g.box(.002,-1.95,.692,.861,.356,.337,C.ruin)
    g.box(.006,-1.601,.696,.902,.079,.377,C.limestone)
    return
  }
  for(let i=0;i<5;i++){
    const x=(.251+.063*i)*w,y=-1.841+.239*i
    g.box(x,-2.23,.027,w*.072,2.23+y,1.09,C.ruin)
    g.box(x,y-.031,.027,w*.075,.038,1.123,C.slab)
  }
  g.rod([0,-2.193,0],[0,-2.03,0],.193,C.slab,9,.143)
  g.rod([0,-2.027,0],[0,-2.013,0],.081,C.dark,9,.076)
}

function kitchen(g,p){
  const {w,d}=p
  const x=w/2,z=d/2
  g.box(0,-3,0,w,.81,d,C.sand)
  for(const i of signs){
    g.box(0,-2.21,i*(z-.41),w,2.15,.82,C.sand)
    g.box(i*(x-.42),-2.19,0,.84,2.124,d-1.64,C.sand)
    g.box(0,-2.19,i*1.26,4.76,.522,.48,C.block)
    g.box(0,-1.675,i*1.642,4.76,.761,.749,C.ruin)
    g.box(0,-.918,i*1.74,4.81,.111,.513,C.slab)
    g.box(i*2.38,-2.19,0,.443,1.18,3.29,C.slab)
    for(let j=0;j<4;j++){
      const x=i*(1.44+j*.261)
      g.box(x,-2.19,0,.257,.312*(j+1),.911,C.ruin)
      for(const k of signs)g.box(x,-2.19,.594*k,.264,.341*(j+1),.26,C.slab)
    }
    for(let j=-3;j<=3;j++){
      const h=j===2?.35:.57
      g.box(j*.65,-.79,i*1.906,.645,h,.041,C.limestone)
      g.box(j*.65,-1.649,i*1.253,.644,.651,.032,C.block)
    }
  }
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    g.box(i*.614,-2.211,j*.399,.607,.074,.393,i===1&&j===1?C.slab:C.limestone)
  }
  g.box(0,-2.14,-.935,.512,.397,.266,C.slab)
  g.box(.019,-1.931,-.798,.263,.137,.032,C.grey)
}

function guard(g,front){
  const {w,d}=g.frame
  const v=d/2+.214,n=ceil(w/1.237),k=w/n
  g.box(0,.69,v,w+.42,.126,.057,C.iron)
  g.box(0,.853,v,w+.42,.059,.093,C.umber)
  g.box(0,.099,v,w+.42,.056,.073,C.iron)
  for(let i=0;i<=n;i++){
    const x=i*k-w/2
    g.box(x,0,v,.059,.856,.062,C.iron)
    if(i<n&&g.level>=2){
      g.box(x+.5*k,.421,v,k-.113,.038,.046,C.iron)
      g.box(x+.5*k,.239,v,.032,.412,.046,C.iron)
    }
  }
  if(!front)return
  g.box(w*.279,.849,v,.146,.181,.082,C.umber)
  const at=(x,t,lift=0)=>[x+w*.279,.973+t*.184+lift,v+.194-t*.336]
  g.quad(C.plaque,at(-.704,0),at(.704,0),at(.704,1),at(-.704,1))
  g.quad(sign(g.frame.site.name,C.gold),at(-.389,.14,.019),at(.389,.14,.019),
    at(.389,.89,.019),at(-.389,.89,.019))
}

export function spring(batch,p){
  const g=batch.facade(p)
  if(p.name==='kitchen')kitchen(g,p)
  else basin(g,p)
  for(let i=0;i<4;i++){
    const side=batch.facade(p,i)
    const {w,d}=side.frame
    side.box(0,-.21,d/2+.01,w,.238,.104,C.rail)
    guard(side,i%2===0||p.name==='lotus')
  }
}
