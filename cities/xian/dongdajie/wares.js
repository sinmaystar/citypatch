import {paint} from '../heritage/finishes.js'
import {turn} from '../zhonglou/architecture.js'
import {art,print} from './print.js'
import {P} from './finish.js'

const {PI,cos,sin,min}=Math
const fabric=[0x233858,0xefe1cf,0x34636a,0x91353e,0xcc9756,0x473936].map(c=>paint(c,.61,15,.125,2))
const steel=paint(0xbac1c3,.67,0,.91,2)
const tea=paint(0x8c3a17,.45,0,.39,2)
const green=paint(0x6e9044,.48,0,0,2)
const leather=paint(0xae6041,.57,0,.13,2)

function book(g,y,n){
  const h=.085+.032*(n%5),ink=fabric[n%fabric.length]
  g.box(0,y,0,.233,h,.306,P.silk)
  for(let i=0;i<3;i++)g.box(0,y+h*i/3,0,.24,.009,.315,ink)
  const {face,uv}=art(n%2?1:7,.56)
  g.floor(-.122,-.16,.122,.16,y+h+.001,face,uv)
  if(n%3===1){
    g.box(0,y+h,-.064,.217,.287,.032,ink)
    print(g,7,0,y+h+.005,-.046,.209,.278,.56)
  }
}

// A painted paper face curves around its wooden support. The lower edge
// tapers at the chin. Draw only the painted part of the workshop poster.
function mask(g,y,n){
  const {face,uv:[l,b,r,t]}=art(n%2?2:0,.8)
  const point=i=>{
    const a=i*PI/7,c=cos(a),s=sin(a)
    return [[.133*c*(1+.137*s),y+.231+.164*s,0],[l+(.5+.326*c)*(r-l),b+(.587+.342*s)*(t-b)]]
  }
  const center=[0,y+.227,.091],uv=[l+.5*(r-l),b+.587*(t-b)]
  for(let i=0;i<14;i++){
    const [a,s]=point(i),[b,t]=point(i+1)
    g.quad(face,center,a,b,center,[...uv,...s,...t,...uv])
  }
  g.box(0,y,-.013,.217,.024,.142,P.ebony)
  g.rod([0,y+.02,-.021],[0,y+.29,-.021],.013,P.brass,5,.013,false)
}

function vessel(g,y,n){
  const glaze=[P.porcelain,P.jade,P.silk][n%3]
  const base=[0,y,0],belly=[0,y+.143,0],neck=[0,y+.24,0]
  g.rod(base,belly,.071,glaze,10,.118,false)
  g.rod(belly,neck,.118,glaze,10,.042,false)
  g.rod(neck,[0,y+.325,0],.042,glaze,10,.054,false)
  g.rod([0,y+.321,0],[0,y+.335,0],.06,P.brass,10,.065,false)
  g.rod([0,y+.31,0],[0,y+.331,0],.052,P.shadow,10)
}

function box(g,y,n){
  const paper=[P.lacquer,P.jade,P.maple][n%3],h=n%2?.137:.191
  g.box(0,y,0,.308,h,.238,paper)
  g.box(0,y+h,0,.317,.034,.244,P.brass)
  g.wall(-.107,y,-.067,y+h,.12,P.silk)
  g.floor(-.107,-.122,-.067,.122,y+h+.035,P.silk)
  g.wall(-.041,y+.022,.112,y+h-.023,.12,P.silk)
  g.wall(-.032,y+.031,-.004,y+h-.032,.122,P.lacquer)
}

function coat(g,y,n){
  const p=fabric[n%6]
  g.beam(-.241,y+.711,0,y+.795,0,.022,.049,P.maple)
  g.beam(.241,y+.711,0,y+.795,0,.022,.049,P.maple)
  g.rod([0,y+.792,0],[0,y+.882,0],.009,steel,4,.009,false)
  for(const s of [-1,1]){
    const a=[s*.067,y+.754,.057],b=[s*.231,y+.705,.051]
    const c=[s*.252,y+.036,.089],d=[s*.006,y,.095]
    g.quad(p,a,b,c,d)
    g.quad(p,b,[s*.309,y+.573,.05],[s*.329,y+.13,.084],[s*.218,y+.134,.093])
    g.quad(p,b,c,[s*.207,y+.063,-.071],[s*.227,y+.681,-.071])
    g.quad(P.silk,a,[s*.111,y+.683,.065],[s*.076,y+.546,.092],[0,y+.628,.08])
  }
  g.wall(-.018,y,.018,y+.621,.107,p)
  g.wall(.107,y+.35,.122,y+.512,.111,P.silk)
  g.wall(.04,y+.261,.149,y+.376,.113,P.silk)
}

function fold(g,y,n){
  for(let i=0;i<4;i++){
    const p=fabric[(n+i)%6]
    g.box((i-1)*.004,y+i*.062,0,.335,.062,.281,p)
    g.wall(-.068,y+i*.062+.016,.072,y+i*.062+.047,.142,P.silk)
  }
}

function trainer(g,y,n){
  const p=fabric[(n+2)%6]
  const shape=[[-.138,.011],[-.077,0],[.099,.008],[.165,.029],[.147,.061],
    [.072,.074],[-.016,.129],[-.048,.103],[-.131,.125],[-.15,.065]]
  const end=shape.map(([x,h])=>[x,y+h,.057])
  const other=shape.map(([x,h])=>[x,y+h,-.057])
  for(let i=0;i<shape.length;i++){
    const j=(i+1)%shape.length
    const color=i<3||i===9?P.silk:p
    g.quad(color,end[i],other[i],other[j],end[j])
    for(const side of [end,other]){
      const center=[0,y+.063,side[0][2]]
      g.quad(color,side[i],side[j],center,center)
    }
  }
  g.beam(-.079,y+.057,.053,y+.09,.058,.013,.004,P.silk)
  for(let i=0;i<3;i++)g.box(.012+.021*i,y+.106-i*.013,0,.009,.012,.119,P.silk)
}

function bust(g,y,n){
  const velvet=n%2?P.wool:P.lacquer
  g.rod([0,y,0],[0,y+.215,0],.079,velvet,9,.144,false)
  g.rod([0,y+.215,0],[0,y+.326,0],.144,velvet,9,.062)
  for(const s of [-1,1]){
    g.rod([0,y+.132,.127],[s*.104,y+.242,.094],.009,P.brass,4,.009,false)
    g.rod([s*.104,y+.242,.094],[s*.091,y+.281,-.012],.009,P.brass,4,.009,false)
  }
  g.rod([0,y+.141,.121],[0,y+.121,.137],.014,P.brass,7,.026)
}

function spectacles(g,y,n){
  const p=n%2?P.iron:P.bronze
  g.box(0,y,0,.24,.046,.187,P.wool)
  for(const s of [-1,1]){
    const u=s*.036
    g.rod([u,y+.091,.057],[u,y+.091,.066],.031,p,10)
    g.rod([u,y+.091,.066],[u,y+.091,.068],.027,n%3?steel:P.shadow,10)
    g.rod([s*.067,y+.091,.059],[s*.081,y+.062,-.079],.004,p,4,.004,false)
  }
  g.box(0,y+.092,.058,.038,.007,.007,p)
}

function dial(g,y){
  g.box(0,y,0,.217,.052,.169,P.wool)
  g.box(0,y+.039,0,.053,.163,.089,leather)
  g.rod([0,y+.127,.036],[0,y+.127,.073],.063,steel,10)
  g.wall(-.056,y+.071,.056,y+.183,.074,P.clock)
}

export function cup(g,y,n){
  g.rod([0,y,0],[0,y+.149,0],.037,P.silk,8,.053,false)
  g.rod([0,y+.039,0],[0,y+.12,0],.043,n%2?P.jade:P.lacquer,8,.053,false)
  g.rod([0,y+.142,0],[0,y+.154,0],.057,P.silk,8)
  g.rod([0,y+.154,0],[0,y+.157,0],.043,tea,7)
}

export function bowl(g,y,n){
  g.rod([0,y,0],[0,y+.095,0],.069,P.porcelain,9,.136,false)
  g.rod([0,y+.088,0],[0,y+.102,0],.136,P.silk,9,.14)
  g.rod([0,y+.102,0],[0,y+.104,0],.131,tea,9)
  for(let i=0;i<8;i++){
    const x=.081*cos(i*2.36),z=.081*sin(i*2.36)
    g.box(x,y+.104,z,.029,.014,.023,(n+i)%3?green:P.silk)
  }
  for(const s of [-1,1])g.rod([s*.01-.113,y+.112,.083],[s*.016+.159,y+.114,-.074],.005,P.cedar,4)
}

export function espresso(g,y){
  g.box(0,y,0,.724,.111,.409,steel)
  g.box(0,y+.113,-.115,.699,.323,.203,P.iron)
  g.box(0,y+.303,0,.748,.162,.46,steel)
  g.wall(-.371,y+.32,.371,y+.38,.231,P.shadow)
  for(const s of [-1,1]){
    const x=s*.141
    g.rod([x,y+.232,.093],[x,y+.304,.093],.064,P.iron)
    g.rod([x,y+.25,.093],[x+.067,y+.249,.295],.019,P.shadow)
    g.wall(x-.103,y+.33,x+.11,y+.362,.233,P.ice)
    g.rod([x,y+.466,0],[x,y+.68,0],.051,tea,8,.11)
    g.rod([x,y+.68,0],[x,y+.706,0],.122,P.iron,8)
  }
}

function item(s){
  if(s.label==='porcelain')return vessel
  if(s.label==='watch')return dial
  return {gift:box,book,mask,shoe:trainer,coat:fold,gold:bust,optics:spectacles,cafe:cup,meal:bowl}[s.trade]
}

export function arrange(g,s,y,width,seed){
  const show=item(s)
  const count=min(6,Math.floor((width-.072)/.359))
  for(let i=0;i<count;i++){
    const n=seed+i
    const x=width*((i+.5)/count-.5)
    const z=sin(n*4.43)*.017
    show(turn(g,x,z,cos(n*1.73)*.197),y,n)
  }
}

export function garments(g,width){
  for(let j=0;j<2;j++){
    const y=.27+j*.975
    g.box(0,y+.875,0,width,.025,.034,P.brass)
    for(let i=0;i<6;i++)coat(turn(g,(i-2.5)*width/6,0),y,i+j*3)
  }
}
