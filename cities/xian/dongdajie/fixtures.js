import {turn} from '../zhonglou/architecture.js'
import {paint} from '../heritage/finishes.js'
import {P} from './finish.js'
import {label,print,theme} from './print.js'
import {arrange,bowl,cup,espresso,garments} from './wares.js'

const {min,max,floor,PI}=Math
const plaster=paint(0xe5dcc8,.591,1,.065,2)
const pale=paint(0xeee6d9,.672,0,.21,2)
const felt=paint(0x443532,.48,15,.17,2)
const panel=paint(0x44423d,.429,6,.18,2)
const counterFront=paint(0x9c5c39,.518,14,.15,2)
const lantern=paint(0xdd3018,1.461,15,.14,1)
const stone=paint(0x7c3527,.468,1,.082,2)
const poster={gift:1,mask:0,cafe:3,meal:2,book:7,coat:5,shoe:6,gold:4,optics:4}
const isFood=s=>s.trade==='cafe'||s.trade==='meal'
const menu={
  coffee:['espresso','americano','latte','mocha','brew','cappuccino'],
  tea:['teaMilk','teaFruit','teaJasmine','teaOolong','teaBlack','teaPlum'],
  noodles:['mian','noodleBowl','dryNoodle','beef','veggies','plum'],
  lamb:['flatBread','friedMutton','broth','beef','veggies','plum']
}

function specials(m,s,r,z){
  const cold=s.label==='tea'||s.label==='snow'
  const list=menu[s.label]??(cold?menu.tea:menu.coffee)
  m.wall(.171,1.19,r-.146,2.521,z,s.trade==='meal'?stone:P.slate)
  for(const dir of [-1,1]){
    const x=r*(.5+.237*dir)
    for(let j=0;j<3;j++){
      const y=2.089-j*.411
      const key=list[j+(dir===1?3:0)]
      m.wall(x-r*.208,y+.128,x-r*.194,y+.194,z+.01,P.brass)
      label(m,key,x,y,z+.026,r*.377,.321,0xfff2ce,1.053)
      if(j>0)m.wall(x-r*.21,y+.355,x+r*.21,y+.366,z+.019,P.bronze)
    }
  }
}

function hanging(m,y,z,x,top,paper=false){
  m.rod([x,y+.22,z],[x,top,z],.014,P.shadow,4,.014,false)
  if(paper){
    const low=[x,y-.157,z],mid=[x,y+.097,z],high=[x,y+.341,z]
    m.rod(low,mid,.135,lantern,10,.231,false)
    m.rod(mid,high,.231,lantern,10,.134,false)
    m.rod([x,y-.211,z],low,.143,P.brass,10)
    m.rod(high,[x,y+.397,z],.143,P.brass,10)
    m.rod([x,y-.348,z],low,.036,P.lacquer,5,.017)
    return
  }
  m.rod([x,y+.01,z],[x,y+.274,z],.185,P.bronze,9,.054,false)
  m.rod([x,y,z],[x,y+.024,z],.169,P.cream,9)
}

function light(m,s){
  const {w,d,ceiling:y}=s
  const r=w*.5
  const n=Math.ceil(w/3.5)
  for(const side of [-1,1]){
    const x=side*(r-1.36)
    m.floor(x-.084,.51-d,x+.084,-.41,y-.041,P.lamp)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n-r
    m.box(x,y-.154,-2.77,.117,.143,4.49,P.iron)
    m.floor(x-.038,-4.94,x+.038,-.609,y-.157,P.lamp)
    if(m.level>1)for(let j=0;j<3;j++){
      m.box(x,y-.247,-4.66+j*1.88,.19,.112,.22,P.iron)
      m.floor(x-.063,-4.735+j*1.88,x+.063,-4.585+j*1.88,y-.251,P.cream)
    }
  }
}

function books(m,l,r,a,b,z,tiers){
  m.wall(l,a,r,b,z,P.shelf,[0,0,r-l,tiers])
  if(m.level>0){
    for(let i=0;i<=tiers;i++)m.box(.5*(l+r),a+i*(b-a)/tiers,z-.039,r-l,.052,.168,P.ebony)
    for(let x=l;x<r;x+=1.155)m.box(x,a,z-.062,.049,b-a,.191,P.maple)
  }
  if(m.level===2){
    for(let x=l+.083,j=0;x<r-.916;x+=2.31,j++){
      const y=a+((j%3)+2)*(b-a)/tiers+.036
      m.box(x+.413,y+.231,z+.019,.826,.041,.067,P.bronze)
      for(let k=0;k<3;k++)print(m,[1,2,7,0][(j+k)%4],x+.15+.267*k,y,z+.074,.227,.267,.592)
    }
  }
}

function reading(m,z,r){
  function notice(l,w,cover,title,description){
    const x=l+(w+1.04)*.5
    m.wall(l,1.177,l+w,2.434,z,P.silk)
    m.wall(l+.046,1.219,l+1.011,2.386,z+.014,P.ebony)
    print(m,cover,l+.529,1.249,z+.025,.903,1.104,.718)
    m.wall(l+1.176,1.782,l+w-.137,1.806,z+.017,P.lacquer)
    label(m,title,x,1.839,z+.023,w-1.36,.511,0x9f181c,.873)
    label(m,description,x,1.349,z+.028,w-1.36,.327,0x382827,.412)
  }
  notice(.216,3.726,1,'newBooks','localHistory')
  if(r>10){
    notice(r-4.017,3.849,2,'readers','sharedReading')
    label(m,'xinhua',r*.5,1.73,z+.024,3.42,.576,0xfff4cc,1.425)
  }else if(r>5.63)print(m,7,r-.949,1.177,z+.026,1.297,1.249,.721)
}

function rear(m,s){
  const {w,d,trade}=s
  const food=isFood(s),r=w*.5-.783
  const z=.04-d,y=2.72
  const timber=trade==='cafe'||trade==='book'?P.maple:P.ebony
  m.wall(-r,0,r,y,z,timber)
  if(trade==='book'){
    books(m,-r,-.038,0,y,z+.056,7)
    const key=s.label==='dictionary'?'literature':'travel'
    label(m,key,-r*.5,y+.121,z,min(r*.76,4.22),.54,0x792a21,.47)
  }else{
    const n=max(2,floor(r/1.83))
    m.wall(-r+.16,.57,-.11,2.59,z+.029,food?panel:felt)
    for(let i=0;i<n;i++){
      const x=-r+(i+.5)*r/n
      if(m.level>0)m.box(x,.743,z+.052,1.39,1.709,.077,P.bronze)
      const image=trade==='mask'?2*(i%2):i%2?1:poster[trade]
      print(m,image,x,.78,z+.096,1.31,1.635,.794)
    }
  }
  const {board,ink,bright}=theme(s.label)
  const color=paint(board,.797,0,.11,2)
  const c=r*.5
  m.wall(.057,.36,r,y-.09,z+.038,color)
  m.wall(.124,.398,r-.07,.439,z+.044,P.brass)
  m.wall(.124,y-.181,r-.07,y-.14,z+.044,P.brass)
  if(food)specials(m,s,r,z+.057)
  else if(trade==='book')reading(m,z+.057,r)
  else label(m,s.label,c,1.849,z+.079,min(5.03,r-.436),.616,ink,bright?.439:1.73)
  m.box(0,y+.007,z+.008,2*r,.099,.235,P.bronze)
  m.wall(-r,y+.017,r,y+.058,z+.143,P.cream)
  if(m.level===2){
    const width=min(food?4.91:3.1,r*.814)
    m.box(c,y+.24,z+.048,width,.541,.109,panel)
    label(m,food?s.label:'cash',c,y+.282,z+.119,width-.19,.458,0xffedd8,1.55)
  }
}

function shelving(m,s,f){
  const {d:w,w:d,h}=f
  const r=.5*w,z=.5*d
  const {trade}=s
  m.box(0,0,0,w,.229,d,P.ebony)
  m.box(0,h-.077,0,w,.077,d,P.maple)
  if(trade==='book'){
    books(m,-r,r,.225,h-.071,z-.107,6)
    return
  }
  m.wall(-r,.191,r,h,-z+.029,trade==='cafe'?P.maple:felt)
  if(m.level<1)return
  for(const x of [-r+.037,r-.037])m.box(x,0,0,.072,h,d,P.maple)
  const count=trade==='coat'?2:3
  const spacing=(h-.294)/count
  for(let j=0;j<count;j++){
    const y=.214+j*spacing
    m.box(0,y,0,w,.051,d,P.maple)
    m.wall(-r,y+spacing-.031,r,y+spacing-.019,z-.011,P.lamp)
  }
  for(let j=1;j<3;j++)m.box((j-1.5)*w/3,0,0,.054,h,d,P.maple)
  if(m.level<2)return
  if(trade==='coat')return garments(m,w)
  if(isFood(s)){
    for(let j=0;j<3;j++){
      const x=(j-1)*w/3
      print(m,poster[trade],x,1.663,-z+.044,.403,.517,.826)
      for(let i=0;i<4;i++){
        const u=x+(i-1.5)*.37
        const body=i%2?P.jade:P.porcelain
        m.rod([u,.27,0],[u,.659,0],.103,body,7,.122)
        m.rod([u,.659,0],[u,.705,0],.135,P.brass,7)
        m.box(u,.945,0,.261,.288,.255,P.silk)
        m.wall(u-.129,1.017,u+.129,1.143,.129,i%2?P.jade:P.lacquer)
      }
    }
  }else{
    for(let j=0;j<count;j++)for(let i=0;i<3;i++){
      const x=(i-1)*w/3
      arrange(turn(m,x,.113),s,.268+spacing*j,.936,i+j)
    }
  }
}

function register(g){
  g.box(0,1.021,0,.342,.067,.286,P.iron)
  g.box(0,1.078,0,.074,.221,.096,P.tin)
  g.box(0,1.183,0,.396,.248,.071,P.iron)
  g.wall(-.173,1.204,.173,1.404,.039,P.slate)
  for(let i=0;i<3;i++)g.wall(-.143,1.359-i*.054,.076-i*.053,1.371-i*.054,.043,P.ice)
  g.box(.101,1.222,.067,.068,.102,.047,P.shadow)
}

function counter(m,s,f){
  const {w,d,h}=f
  const food=isFood(s),r=w*.5,z=d*.5
  m.box(0,0,0,w-.157,h-.061,d-.13,P.ebony)
  m.box(0,h-.061,0,w,.061,d,pale)
  const front=s.trade==='meal'?stone:food?counterFront:P.maple
  m.wall(.09-r,.129,r-.09,h-.095,z-.063,front,[0,0,w*17,1])
  m.wall(.09-r,.113,r-.09,.146,z-.062,P.cream)
  const title=food?'pick':s.trade==='book'?'desk':s.label
  label(m,title,0,.314,z-.049,min(w*.58,3.19),.441,s.trade==='meal'?0xffcd89:0x302622,.556)
  if(m.level<2)return
  register(turn(m,food?.69:-.596,.041,-.173))
  if(food){
    for(const x of [-.428,-.166,.071,.43])hanging(m,2.62,0,x*w,s.ceiling,s.trade==='meal')
  }else{
    const qty=max(2,floor(w/1.97))
    for(let i=0;i<qty;i++)hanging(m,2.62,0,(i+.5)*w/qty-r,s.ceiling)
  }
  if(s.trade==='cafe'){
    espresso(turn(m,-1.71,-.039),h)
    m.box(-.619,h,.19,1.033,.026,.305,P.ebony)
    for(let i=0;i<4;i++)cup(turn(m,-.727+.166*i,.18),h+.028,i)
    m.box(-.961,h+.026,.187,.247,.151,.046,P.jade)
    label(m,'pickup',-.961,h+.039,.214,.209,.116,0xffebba,.818)
    for(let i=0;i<3;i++)cup(turn(m,1.361+.152*i,.084),h,i)
  }else if(s.trade==='meal'){
    for(let i=0;i<3;i++)bowl(turn(m,-1.257+.416*i,.106),h,i)
    for(let i=0;i<2;i++){
      const x=-r+.463+i*.681
      m.rod([x,h,0],[x,h+.39,0],.288,P.tin,12)
      m.rod([x,h+.39,0],[x,h+.444,0],.306,P.iron,12,.039)
      m.box(x,h+.432,0,.104,.058,.055,P.shadow)
    }
    for(const x of [r-.53,r-1.19]){
      m.rod([x,h,0],[x,h+.26,0],.267,P.maple,12)
      m.rod([x,h+.259,0],[x,h+.327,0],.279,P.cedar,12)
    }
  }else{
    arrange(turn(m,r*.64,0),s,h,min(1.2,r*.5),1)
    m.box(0,h,0,.278,.56,.051,P.ebony)
    print(m,poster[s.trade],0,h+.046,.028,.26,.436,.646)
  }
}

function table(m,s,{w,h}){
  const r=.5*w-.22,top=w-.847
  m.box(0,h-.057,0,top,.057,.817,P.maple)
  for(const dir of [-1,1]){
    if(s.trade==='meal'){
      for(const side of [-1,1]){
        m.box(dir*(top*.5-.11),0,side*.327,.09,h-.05,.09,P.ebony)
        m.box(dir*r,0,side*.142,.276,.423,.06,P.cedar)
      }
      m.box(dir*r,.419,0,.346,.048,.37,P.maple)
    }else{
      m.rod([dir*r,0,0],[dir*r,.415,0],.096,P.ebony,5,.052)
      m.rod([dir*r,.415,0],[dir*r,.481,0],.202,P.maple,7)
    }
  }
  if(s.trade!=='meal'){
    m.box(0,0,0,.093,h-.053,.096,P.iron)
    m.box(0,0,0,.439,.053,.426,P.iron)
  }
  if(m.level===2){
    hanging(m,2.388,0,0,s.ceiling,s.trade==='meal')
    for(const dir of [-1,1]){
      const m0=turn(m,dir*top*.279,.059,.3*dir)
      if(s.trade==='meal')bowl(m0,h,dir+1)
      else cup(m0,h,dir+1)
    }
    m.box(0,h,-.249,.214,.107,.13,pale)
    m.wall(-.087,h+.079,.098,h+.172,-.243,P.silk)
  }
}

function display(m,s,f){
  const {w,h,d}=f
  const deck=s.trade==='book'?P.maple:felt
  m.box(0,0,0,w-.111,h-.084,d-.118,P.ebony)
  m.box(0,h-.084,0,w,.084,d,deck)
  m.wall(.082-w*.5,.216,w*.5-.082,h-.17,d*.5-.056,P.maple)
  if(m.level<2)return
  const steps=turn(m,0,-.22)
  steps.box(0,h,0,w-.131,.16,.437,deck)
  for(let i=0;i<2;i++)arrange(turn(m,0,.271-i*.477),s,h+i*.16,w-.136,i*5)
}

function flooring(m,s){
  const {w,d,furniture}=s
  const r=.5*w
  if(m.level<2)return m.floor(-r,-d,r,.12,0,P.floor)
  const nx=Math.ceil(w/.59),nz=14
  const x=i=>w*(i/nx-.5)
  const z=i=>(d+.12)*i/nz-d
  const shade=(u,v)=>{
    let total=.13*Math.exp(-3*(v+d))
    for(const f of furniture){
      const dx=max(0,Math.abs(u-f.u)-f.w*.5)
      const dz=max(0,Math.abs(v-f.v)-f.d*.5)
      total+=(f.kind==='table'?.32:.53)*Math.exp(-3.7*Math.hypot(dx,dz))
    }
    return max(.32,1-total)
  }
  let back
  for(let j=0;j<=nz;j++){
    const front=Array.from({length:nx+1},(_,i)=>shade(x(i),z(j)))
    if(back)for(let i=0;i<nx;i++){
      m.floor(x(i),z(j-1),x(i+1),z(j),0,P.floor,[i/nx,1-j/nz,(i+1)/nx,1-(j-1)/nz],
        [front[i],front[i+1],back[i+1],back[i]])
    }
    back=front
  }
}

export function furnish(m,s){
  const r=.5*s.w
  flooring(m,s)
  m.floor(-r,.012,r,-s.d,s.ceiling,pale)
  m.wall(-r,0,r,s.ceiling,-s.d,plaster)
  for(const x of [-r,r])m.quad(plaster,[x,0,-s.d],[x,0,0],[x,s.ceiling,0],[x,s.ceiling,-s.d])
  if(m.level>0)light(m,s)
  rear(m,s)
  for(const f of s.furniture){
    const g=turn(m,f.u,f.v,f.kind==='case'?Math.sign(f.u)*PI*.5:0)
    if(f.kind==='counter')counter(g,s,f)
    else if(f.kind==='case')shelving(g,s,f)
    else if(f.kind==='table')table(g,s,f)
    else display(g,s,f)
  }
}
