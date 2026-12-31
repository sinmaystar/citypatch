import {paint} from '../heritage/finishes.js'
import {paper} from './print.js'

const steel=paint(0x9dabae,.48,0,.82)
const rim=paint(0x3f4040,.28,0,.35)
const lamp=paint(0xebf8ff,3.46,0,.09,1)
const canvas=paint(0xeee6d5,.47,paper.canvas,.05)
const blue=paint(0x254792,.62,paper.canvas,.05)
const red=paint(0x942722,.49,paper.canvas,.05)
const blind=paint(0x999b9c,.24,paper.shutter,.17,2)
const tile=paint(0x514942,.19,paper.eave,.31)

const photo=[.77,-.476,.989,-.232]
const card=[.327,-.476,.989,-.232]
const panels=[
  [-1,-.81,photo],[-.81,-.42,[.327,-.476,.54,-.363]],
  [-.42,.42,[.327,-.348,.757,-.232]],[.42,.81,[.552,-.476,.757,-.363]],
  [.81,1,photo]
]

function parasol(g,x){
  const point=(a,r=1,h=0)=>[x+r*1.274*Math.cos(a),2.571+(1-r)*.441+h,1.166+r*1.05*Math.sin(a)]
  g.rod([x,.993,1.372],point(0,0),.028,steel,6)
  for(let i=0;i<10;i++){
    const a=(i-.5)*Math.PI/5,b=(i+.5)*Math.PI/5
    const p=i%2?blue:canvas
    g.quad(p,point(a),point(b),point(0,0),point(0,0),[0,0,1,0,.5,1,.5,1])
    g.quad(p,point(a,1,-.108),point(b,1,-.108),point(b),point(a))
    if(g.level===2)g.rod(point(a,1,-.013),point(0,0),.012,steel,4,.012,false)
  }
}

function awning(g,s,side){
  const {w,counter:{u,half,d}}=s
  const a=side>0?u+half-.477:w
  g.quad(tile,[-w,2.913,.69],[w,2.913,.69],[w,3.072,.061],[-w,3.072,.061],[0,0,w*.71,.587])
  g.box(0,2.839,.631,w*2,.074,.099,rim)
  const b=side>0?a-.967:a,p=side>0?canvas:red
  g.quad(p,[-w,2.662,d],[b,2.662,d],[b,2.853,.19],[-w,2.853,.19])
  g.wall(-w,2.546,b,2.673,d,p)
  if(side>0)parasol(g,a)
  if(g.level<2)return
  const n=Math.round((w+b)/.231)
  for(let i=0;i<n;i++){
    const x=i*(w+b)/n-w,y=x+(w+b)/n
    g.quad(p,[x,2.553,d],[x+.068,2.491,d+.008],[y-.068,2.491,d+.008],[y,2.553,d])
  }
}

export function arcade(g,s,near=g){
  const {counter:{u,half:w,d}}=s
  const sign=paint(0xe4f0ff,2.02,s.title+1,.114,1)
  const lower=paint(0xf4f8ff,1.42,s.title+1,.15,1)
  const a=u-w,b=u+w,side=s.portalEnd
  awning(g,s,side)
  g.wall(u-1.021,.137,u+1.021,.868,d+.011,lower,card)
  g.wall(a,.979,b,2.024,d+.039,blind)
  const point=(x,t,offset=0)=>[u+x*w,2.028+t*.534,d-.206+.174*t+offset]
  g.quad(rim,point(-1,0,-.091),point(1,0,-.091),point(1,1,-.091),point(-1,1,-.091))
  for(const [l,r,uv] of panels){
    g.quad(sign,point(l,0),point(r,0),point(r,1),point(l,1),uv)
    if(g.level===2)near.rod(point(l,0,.003),point(l,1,.003),.016,steel,4,.016,false)
  }
  for(const end of [-1,1]){
    g.quad(steel,point(end,0,-.091),point(end,0),point(end,1),point(end,1,-.091))
  }
  const x=u+side*w
  const z=side<0?.487:d-.211,v=side<0?d-.211:.487
  g.quad(sign,[x,2.028,z],[x,2.028,v],[x,2.562,v],[x,2.562,z],card)
  if(g.level<2)return
  for(const edge of [a,b]){
    near.box(edge,.991,d-.25,.048,1.586,.062,steel)
    near.box(edge,1.971,d-1.02,.045,.056,1.57,steel)
    near.box(edge,2.511,d-1.049,.045,.045,1.817,steel)
    near.box(edge,1.993,d-1.063,.042,.569,.046,steel)
    near.box(edge,1.993,.496,.042,.569,.046,steel)
    near.box(edge,1.956,d-.966,.046,.033,1.382,lamp)
  }
  for(let j=0;j<4;j++){
    const x=u+w*(j-1.5)*.49
    near.box(x,1.962,d-.257,w*.451,.033,.038,lamp)
  }
  near.box(u,2.001,d-.235,w*2+.042,.034,.127,steel)
  near.box(u,2.537,d-.091,w*2+.042,.029,.129,rim)
  for(const end of [-1,1]){
    near.box(u+end*1.032,.118,d+.014,.024,.731,.027,steel)
    for(let j=0;j<6;j++){
      near.box(u+end*(w+1.03)*.5,.271+.064*j,d+.017,w-1.313,.032,.036,rim)
    }
  }
}
