import {turn} from '../zhonglou/architecture.js'
import {bikes} from '../xingqing/grounds.js'
import {paint} from '../heritage/finishes.js'
import {label} from './print.js'
import {cup} from './wares.js'
import {P} from './finish.js'

const {PI,ceil,cos,sin}=Math
const enamel=paint(0x15524a,.544,0,.39,1)
const blue=paint(0x13467c,.674,0,.27,1)
const white=paint(0xf6f2de,.707,0,.44,1)
const red=paint(0xb83429,.249,15,.064,1)

function signs(g,s){
  g.rod([0,-.169,0],[0,3.899,0],.087,P.tin,8,.066)
  g.rod([0,-.179,0],[0,.21,0],.12,P.iron,8,.101)
  g.rod([0,3.81,0],[0,3.918,0],.093,white,8,.081)
  const board=(h,r,name,cross)=>{
    const plate=turn(g,0,0,cross?PI*.5:0)
    plate.box(0,h,0,2*r,.631,.168,P.iron)
    for(const rotation of [0,PI]){
      const m=turn(plate,0,0,rotation)
      m.wall(-r+.012,h+.012,r-.012,h+.619,.092,white)
      m.wall(-r+.029,h+.029,r-.029,h+.602,.102,cross?blue:enamel)
      label(m,name,0,h+.054,.115,1.541,.52,0xfffef5,.938)
      if(g.level<2)continue
      const leftFirst=(cross?sin:cos)(m.frame.site.angle)>0
      const [l,r0]=cross?['north','south']:['west','east']
      for(const dir of [-1,1]){
        const x=dir*(r-.211)
        const left=(dir<0)===leftFirst
        label(m,left?l:r0,x,h+.224,.116,.207,.221,0xf4fbff,.829)
        m.wall(x-.11,h+.157,x+.111,h+.174,.117,white)
        m.beam(x+.079*dir,h+.201,x+.122*dir,h+.153,.119,.018,.008,white)
      }
    }
  }
  board(3.152,1.206,'avenue',false)
  if(s.cross)board(2.461,1.131,s.cross,true)
}

function court(m,s){
  const {w,d}=s
  const nx=ceil(w/4),nz=ceil(d/4)
  const corner=(i,j)=>{
    const x=w*(i/nx-.5),z=d*(j/nz-.5)
    return [x,s.height(s.x+x,s.z+z)-s.y,z]
  }
  const drop=([x,y,z])=>[x,y-.244,z]
  function side(a,b){
    m.quad(P.ash,a,b,drop(b),drop(a),undefined,[1,1,.679,.679])
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=corner(i,j+1),b=corner(i+1,j+1),c=corner(i+1,j),d=corner(i,j)
    m.quad(P.paving,a,b,c,d)
    if(j===nz-1)side(a,b)
    if(i===nx-1)side(b,c)
    if(!j)side(c,d)
    if(!i)side(d,a)
  }
}

function guides(m,s){
  const {w,x,z,height,angle}=s
  const length=ceil(w/2.63)
  const A=cos(angle),B=sin(angle)
  function edge(i,v){
    const u=(i/length-.5)*w
    const y=height(x+A*u-B*v,z+B*u+A*v)-s.y+.009
    return [u,y,v]
  }
  for(let i=0;i<length;i++){
    m.quad(P.tactile,edge(i,.16),edge(i+1,.16),edge(i+1,-.16),edge(i,-.16),
      [i*w/length/.32,0,(i+1)*w/length/.32,4])
  }
}

function seat(g,{w,d}){
  g.box(0,-.12,0,w,.59,d,P.ash)
  g.box(0,.47,-.22,w,.2,d-.46,P.limestone)
  g.floor(.135-.5*w,-.594,.5*w-.135,.139,.68,P.soil)
  for(let i=0;i<4;i++)g.box(0,.471,.32+.104*i,w,.066,.086,P.cedar)
  if(g.level===2){
    g.wall(.226-.5*w,.109,.5*w-.226,.148,.711,P.iron)
    g.wall(.237-.5*w,.114,.5*w-.237,.127,.712,P.gold)
    for(let j=0;j<5;j++){
      const x=(j-2)*w*.231
      g.box(x,.441,.49,.046,.1,.419,P.iron)
    }
  }
}

function terrace(m){
  const point=(j,y)=>[cos(j*PI/4)*1.311,y,sin(j*PI/4)*1.311]
  const tip=[0,2.82,0]
  m.rod([0,0,0],[0,2.841,0],.044,P.iron,7)
  m.rod([0,0,0],[0,.081,0],.268,P.iron,8,.189)
  m.rod([0,.719,0],[0,.775,0],.44,P.cedar,12)
  for(let i=0;i<8;i++){
    const cloth=i%2?P.limestone:red
    const a=point(i,2.33),b=point(i+1,2.33)
    m.quad(cloth,tip,a,b,tip)
    m.quad(cloth,a,b,point(i+1,2.181),point(i,2.181))
    if(m.level===2)m.rod([0,2.771,0],a,.012,P.bronze,4,.012,false)
  }
  for(const angle of [0,2*PI/3,-2*PI/3]){
    const g=turn(m,0,0,angle)
    g.box(0,.404,.836,.456,.063,.438,P.cedar)
    g.box(0,.652,1.043,.454,.212,.049,P.cedar)
    for(const x of [-.187,.187]){
      g.box(x,0,.665,.036,.438,.037,P.iron)
      g.box(x,0,1.021,.036,.878,.037,P.iron)
    }
  }
  if(m.level===2){
    cup(turn(m,.143,.11),.775,0)
    cup(turn(m,-.196,-.156),.775,1)
  }
}

export function pavement(batch,s){
  const g=batch.facade(s)
  if(s.kind==='paving')court(g,s)
  if(batch.level<1)return
  if(s.kind==='bench')seat(g,s)
  if(s.kind==='guide')guides(g,s)
  if(s.kind==='sign')signs(g,s)
  if(s.kind==='terrace')terrace(g)
  if(s.kind==='bikes')bikes(batch,s)
}
