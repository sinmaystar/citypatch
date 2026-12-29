import {M,paint} from '../heritage/finishes.js'
import {paper} from './print.js'
import {roof} from '../heritage/roof.js'
import {column,window,beam,bracket,ochre,wood,sage,clay,aged} from './timber.js'

const linen=paint(0xd4caac,1.03,3,.07)
const carpet=paint(0xe4ece1,.56,paper.rug,.08),ceiling=paint(0xffe8c6,.69,paper.coffer,.16)
const pine=paint(0x29433e,.7,3,.3)
const {PI,sin,cos}=Math

function pedestal(batch,s){
  const g=batch.facade(s)
  for(const {x,z,w,d,y} of s.slabs){
    g.box(x,-.14,z,w*2,y+.14,d*2,aged)
    g.floor(x-w,z-d,x+w,z+d,y+.004,M.walk,[0,0,w,d])
  }
  if(g.level<0)return
  for(const {x,z,half,side} of s.rails){
    const f=side?batch.facade(s,1):g
    const u=side?z:x,v=side?-x:z,y=s.deck
    f.box(u,y,v,half*2,.18,.26,M.stone)
    f.box(u,y+.716,v,half*2,.148,.196,linen)
    f.wall(u-half,y+.18,u+half,y+.724,v,M.fret,[0,0,half*1.44,1])
    const n=Math.round(half)
    if(g.level<1)continue
    for(let i=0;i<=n;i++){
      const x=u-half+2*half*i/n
      f.box(x,y,v,.228,.981,.228,M.marble)
      if(g.level===2){
        f.box(x,y+.902,v,.291,.066,.283,M.stone)
        f.rod([x,y+.98,v],[x,y+1.162,v],.146,linen,6,.084)
      }
    }
  }
}

// The rear bay narrows into the western prayer niche. All inlay here
// is ornamental, avoiding imitation scripture on the carved panels.
function niche(g,s){
  const y=s.deck,z=-s.d-10.02
  g.wall(-6.39,y,6.39,7.3,z,clay)
  g.wall(-5.94,y+.184,5.94,6.44,z+.076,M.lattice,[0,0,6,4])
  g.box(0,y,z+.5,6.744,5.667,1.08,wood)
  g.wall(-2.98,y+.144,2.98,6.09,z+1.057,M.fret,[0,0,3,3])
  const t=z+1.084,x=1.548
  g.wall(-x,y,x,y+2.8,t,pine)
  for(const side of [-1,1]){
    const u=x*side
    g.box(u*1.36,y,t+.281,1.167,5.12,.687,sage)
    column(g,u,t+.628,y,3.83,.151,ochre)
    g.box(side*2.744,y,t+.376,.178,5.399,.272,clay)
    g.box(u*1.391,y+.22,t+.635,.669,4.734,.038,M.scroll)
  }
  for(let j=0;j<16;j++){
    const arc=(i,r,d=0)=>{
      const a=i*PI/16
      return [r*cos(a),y+2.8+r*1.34*sin(a),t+d]
    }
    const a=arc(j,x),b=arc(j+1,x)
    g.quad(pine,[0,y+2.8,t],a,b,[0,y+2.8,t])
    g.quad(sage,a,b,arc(j+1,x,.58),arc(j,x,.58))
    g.rod(arc(j,x,.583),arc(j+1,x,.583),.105,ochre,6,.105,false)
    g.rod(arc(j,1.773,.523),arc(j+1,1.773,.523),.038,M.bronze,5,.038,false)
  }
  for(let i=0;i<=10;i++){
    const a=i*PI/10
    const r=1.48
    g.rod([0,y+2.76,t+.044],[r*cos(a),y+2.76+r*1.33*sin(a),t+.044],.034,wood,4,.021,false)
  }
}

function hall(g,s,t){
  const {w,d,deck:y}=s
  t.floor(-w,-d,w,d-1.39,y+.016,carpet,[0,0,32,22])
  t.floor(-6.37,-d-10.14,6.37,-d,y+.016,carpet,[0,0,11,7])
  for(let k=1;k<22;k++){
    const z=d-1.39-k*(2*d-1.39)/22
    g.floor(-w,z-.053,w,z+.053,y+.021,pine)
    g.floor(-w,z-.021,w,z+.021,y+.026,M.border,[0,0,25,1])
  }
  t.floor(-w,d,w,-d,6.756,ceiling,[0,0,27,21])
  t.floor(-6.45,-d,6.45,-d-10.37,6.756,ceiling,[0,0,9,7])
  for(let j=1;j<7;j++){
    const x=(j-3.5)*s.bay
    g.box(x,6.271,0,.301,.621,2*d,wood)
    g.box(x,6.451,0,.428,.076,2*d,sage)
  }
  for(const z of s.rows){
    beam(g,w,6.519,z)
    g.box(0,6.421,z,2*w,.461,.654,wood)
  }
  for(let i=0;i<=30;i++){
    const x=(i/30-.5)*w*2
    if(Math.abs(x)>5.8)g.wall(x-.52,1.15,x+.52,5.82,-d+.276,M.lattice,[0,0,1,4])
  }
  niche(g,s)
}

export function prayer(batch,broad,s){
  const {w,d,bay,deck:y}=s
  const g=batch.facade(s)
  pedestal(batch,s)
  const front=d-1.36
  for(const side of [-1,1]){
    g.box(side*w,y,-.68,.46,7.218,2*d-1.36,M.brick)
    g.box(side*(w+2.22)*.5,y,front,w-2.22,5.834,.316,clay)
    g.box(side*(w+5.55)*.5,y,-d,w-5.55,6.93,.522,wood)
    g.box(side*6.38,y,-d-5.07,.468,6.83,10.55,wood)
  }
  g.box(0,y,-d-10.3,13.215,6.83,.486,M.brick)
  for(const [offset,w0,d0,h] of [[d/2,w+1.53,d/2+1.27,12.49],[-d/2,w+1.53,d/2+1.31,12.93],[-d-5.43,7.394,5.746,10.862]]){
    const {s:sn,c}=g.frame
    roof(batch,{...s,x:s.x-sn*offset,z:s.z+c*offset},
      {w:w0,d:d0,eave:7.496,rise:1.76,run:2.88,kick:.745,peak:h,glazed:true})
  }
  if(g.level<0)return
  for(const [x,z] of s.columns){
    column(g,x,z,y,6.54,.291)
    bracket(g,x,6.574,z)
  }
  for(const i of [1,3]){
    const f=batch.facade(s,i)
    f.wall(-d+.94,y,d-.99,7.36,w+.244,M.brick,[0,0,11,2.58])
    f.wall(-d,y,d,6.99,-w+.24,wood,[0,0,12,4])
    f.wall(-d,y+.144,d,1.208,-w+.263,clay)
    for(let j=-4;j<=4;j++){
      const x=j*3.125
      f.wall(x-1.33,1.31,x+1.33,5.227,-w+.248,M.lattice,[0,0,3,4])
      f.box(x-1.478,y,-w+.272,.155,5.077,.143,wood)
      f.box(x,5.289,-w+.268,2.97,.151,.127,sage)
    }
  }
  for(const sign of [-1,1]){
    const x=sign*2.28
    g.box(x,y,d-.727,.152,4.88,1.378,clay)
    g.box(x,1.956,d-.031,.122,.442,.087,M.bronze)
    g.box(x,3.118,d-.031,.107,.302,.097,M.bronze)
  }
  beam(g,w,6.781,d-.079)
  g.box(0,6.774,0,w*2+.74,.891,d*2+.748,wood)
  g.wall(-w,5.62,w,6.092,d-.26,M.scroll,[0,0,14,1])
  for(let j=-3;j<=3;j++){
    if(j)window(g,j*bay,y+.073,front+.19,bay*.492,4.749)
    g.wall(j*bay-bay*.5,5.621,j*bay+bay*.5,6.189,front+.156,M.brocade)
    if(g.level>0)for(const t of [-.277,0,.277])bracket(g,(j+t)*bay,6.588,d-.13)
  }
  if(g.level>0)hall(g,s,broad.facade(s))
}
