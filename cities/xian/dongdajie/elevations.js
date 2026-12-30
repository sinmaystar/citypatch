import {paint} from '../heritage/finishes.js'
import {cap,frame,turn} from '../zhonglou/architecture.js'
import {art,placard,label,characters,print} from './print.js'
import {P} from './finish.js'

const {PI,round,max}=Math
const wall={
  fanghui:P.sand,seventh:P.navy,tim:P.iron,opera:P.ash,department:P.pink,hotel:P.slate,corner:P.slate,
  pink:P.pink,ivory:P.white,sand:P.sand,stone:P.ash,jindi:P.white,shops:P.clay,minsheng:P.limestone,
  display:P.iron,wanxing:P.limestone,zhonglou:P.sand,qunguang:P.slate
}
const water=paint(0x447582,.143,2,.64)
const shell=paint(0xe4ddcc,.967,1,.19,1)
const stripe=paint(0xfde9bf,1.64,0,0,1)
const curtain=paint(0x233f5a,.849,16,.68,1)
const bands=[6.63,10.28,12.14,15.48,17.34,20.65,22.5,25.43,26.88,30.04]
const blade=paint(0x274c6e,1.046,1,.21,1)
const nightInk=paint(0x273341,.213,1,.26)
const plaster=paint(0xfffce3,.873,1,.11,1)
const glowingPane=paint(0x56514b,1.038,3,.44,1)

function ribbon(m,l,r,y,light,wide=.29){
  const h=m.level<1?wide*1.57:wide
  if(m.level>0){
    m.beam(l,y-h*.7,r,y-h*.7,.154,h*1.4,.338,P.iron)
    if(m.level>1)m.beam(l,y+h*.43,r,y+h*.43,.333,.061,.106,P.tin)
  }
  m.wall(l,y-h*.5,r,y+h*.5,m.level>0?.339:.192,light)
}

// Two runs of backlit spandrels meet the dark upright at Anban Jie.
// The inset between the back and front wings follows the surveyed ring.
function hotel(m,{index:i,w}){
  if(i<17&&i>2){
    if(w>7.5)m.wall(.35,6,w-.35,26.2,.04,P.pane,[0,0,round(w/3.8),5])
    return
  }
  const cols=max(1,round(w/1.56))
  for(let j=0;j<bands.length;j++){
    const y=bands[j]
    const b=j?(bands[j-1]+y)*.5:4.2
    const t=j+1<bands.length?(bands[j+1]+y)*.5:y+.21
    m.wall(0,b,w,t,.044,curtain,[0,b-y,cols,t-y])
    if(m.level>0)ribbon(m,0,w,y,stripe,.283)
  }
  if(m.level>=1){
    m.box(w/2,29.12,.035,w,.36,.31,nightInk)
    if(w>6)for(let j=1,n=round(w/3.1);j<n;j++){
      const x=j*w/n
      m.wall(x-.053,4.25,x+.053,26.54,.066,P.iron)
      if(m.level===2)m.box(x,4.26,.082,.068,22.1,.101,P.tin)
    }
  }
  if(i===19||i===0){
    const x=i===19?w-8.47:8.47
    label(m,'inn',x,27.206,.369,8.64,1.65,0xfffef4,3.01)
  }
  if(i===2){
    for(const x of [22,43])m.box(x,4.26,.214,1.06,22.32,.54,P.navy)
    const ad=turn(m,30.5,.745,.028)
    ad.box(0,7.03,0,15.15,9.97,.39,P.iron)
    print(ad,0,0,7.24,.211,14.67,9.54,2.34)
    for(const y of [7.13,16.85])ad.wall(-7.47,y,7.47,y+.09,.216,P.cream)
  }
  if(i===19){
    const corner=turn(m,w-.364,-.084,-PI/4)
    corner.box(0,4.15,-.056,5.68,27.08,2.133,blade)
    for(const dir of [-1,1])corner.wall(dir*2.72,4.32,dir*2.776,29.82,1.022,P.tin)
    characters(corner,'hong',0,15.93,1.062,2.17,2.46,2.21,0xc5e8ff,2.98,true)
    corner.box(0,31.11,-.052,5.79,.273,2.31,stripe)
    if(m.level>=0){
      corner.box(0,4.12,.02,5.72,.41,2.31,P.iron)
      corner.wall(-2.76,4.17,2.76,4.26,1.196,P.ice)
    }
  }
}

function rooftopSign(m){
  const w=11.31
  for(const x of [-10.96,-3.5,3.5,10.96]){
    m.box(x,0,0,.084,6.24,.13,P.iron)
    if(m.level>=1)m.rod([x,.13,-.63],[x,5.98,-.08],.07,P.tin,4,.07,false)
  }
  for(const y of [3.9,5.87])m.box(0,y,.161,w*2,.083,.096,P.iron)
  characters(m,'comfort',0,3.953,.325,3.72,2.71,2.45,0xff6258,5.88)
  if(m.level>=1)characters(turn(m,0,-.21,PI),'comfort',0,3.953,.035,3.72,2.89,2.55,0x604442,.056)
}

function qunguang(m,{w,index:i},h){
  const show=i<15||i===31
  if(!show){
    if(w<12||m.level<0)return
    const bays=round(w/7.6)
    m.wall(.17,5.1,w-.17,h-1.81,.041,P.pane,[0,0,bays*2,4])
    for(let j=1;j<bays;j++)m.box(j*w/bays,4.29,.109,1.82,h-4.39,.547,P.ash)
    return
  }
  const fin=i===5||i===9
  const bays=max(1,round(w/5.08))
  const dark=paint(0x152735,.373,2,.67,1)
  const cyan=paint(0x54deff,3.022,0,.22,1)
  m.wall(0,4.19,w,h,.038,dark,[0,0,bays*3,4])
  ribbon(m,0,w,h-.46,cyan,.247)
  if(fin){
    m.box(w*.5,.21,.29,w,h-.93,.57,nightInk)
    print(m,i===5?5:4,w*.5,6.41,.589,w-.78,12.63,1.311)
    m.wall(0,19.871,w,20.574,.587,P.ice)
    for(const x of [.113,w-.113])m.wall(x-.038,.21,x+.038,h-.842,.587,P.tin)
    return
  }
  if(w<5)return
  if(i===7||i===31){
    for(let j=0;j<bays;j++){
      const x=(j+.5)*w/bays,half=.45*w/bays
      if(j%4===0){
        m.box(x,4.34,.181,half*2,18.56,.418,P.slate)
        if(j>0)print(m,(j%3)+3,x,6.02,.397,half*1.79,9.79,1.56)
      }else{
        m.wall(x-half,5.18,x+half,17.961,.129,P.pane,[0,0,2,3])
        for(let k=0;k<3;k++){
          const y=5.16+k*4.26
          m.wall(x-half,y,x+half,y+.431,.181,P.iron)
          m.wall(x-half,y+.082,x+half,y+.178,.192,P.gold)
        }
      }
      if(m.level>0){
        m.box(x-half,4.17,.169,.289,h-4.81,.342,P.tin)
        if(j%4===2)m.wall(x-half,5.11,x-half+.058,17.499,.36,P.ember)
      }
    }
    label(m,'qunguang',w*.498,18.77,.479,17.58,3.93,0xf3fdff,2.36)
  }
}

function chiconySign(m){
  for(const x of [-4.77,0,4.77])m.box(x,0,0,.119,4.68,.178,P.iron)
  for(const y of [2.63,4.19])m.box(0,y,.11,10.13,.086,.094,P.iron)
  characters(m,'qunguang',0,2.451,.204,2.47,2.39,2.581,0xff4229,6.19)
}

function rooftop(m,{w,d,rise}){
  m.box(0,0,0,w,rise-.13,d,P.ash)
  m.box(0,rise-.13,0,w+.211,.13,d+.211,P.tin)
  if(m.level<0)return
  const bays=max(1,round(w/4.16))
  for(let i=0;i<4;i++){
    const side=turn(m,0,0,i*PI/2)
    const span=i%2?d:w,z=(i%2?w:d)*.5+.018
    const n=i%2?max(1,round(bays*.45)):bays
    for(let j=0;j<n;j++){
      const x=(j+.5)*span/n-span*.5
      const hw=.386*span/n
      side.wall(x-hw,.22,x+hw,rise-.24,z,P.grill,[0,0,1,rise*12])
      if(m.level>0)side.box(x,.22,z+.013,.048,rise-.461,.056,P.tin)
    }
  }
  if(m.level>0&&rise>1.5)for(let i=0;i<bays;i++){
    const x=((i+.5)/bays-.5)*w
    m.rod([x,rise,0],[x,rise+.121,0],1.023,P.iron,13)
    for(let j=0;j<5;j++){
      const arm=turn(m,x,0,j*2*PI/5)
      arm.floor(.164,-.131,.896,.143,rise+.124,P.tin)
    }
  }
}

function pavilion(m,{index:i,w},h){
  if(i!==0){
    const n=round(w/2.327)
    m.wall(.198,.083,w-.198,3.79,.043,P.store,[0,0,n,1])
    m.wall(.143,.043,w-.143,.583,.108,P.iron)
    if(m.level>0){
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n
        m.box(x-w*.5/n,.114,.149,.109,3.659,.21,P.iron)
        if(j%2===0)print(m,j%4===0?3:1,x,.954,.145,1.55,2.147,.996)
      }
      m.box(w-.071,.116,.149,.126,3.647,.21,P.iron)
    }
    m.wall(0,3.724,w,h,.129,P.lacquer)
    label(m,'tim',w*.5,3.883,.14,w*.67,.789,0xffede6,1.793)
  }
  m.box(w*.5,h-.132,.046,w,.199,.577,P.iron)
  m.wall(0,h-.108,w,h-.059,.339,P.cream)
}

function luoma(m,edge,h){
  if(edge.index===2){
    m.box(18,h-7.52,.355,25.17,5.61,.89,P.slate)
    label(m,'xing',18,h-7.023,.837,23.82,4.67,0xffdea6,1.943)
  }
  if(edge.index!==26)return
  const blade=turn(m,4.61,1.41,PI*.5)
  blade.box(0,5.74,0,2.981,17.36,.361,P.lacquer)
  for(const y of [5.56,23.1])blade.box(0,y,0,3.21,.244,.577,P.iron)
  for(const angle of [0,PI]){
    const side=turn(blade,0,0,angle)
    characters(side,'market',0,14.45,.191,2.069,1.851,1.964,0xffe7ba,2.169,true)
    for(const x of [-1.396,1.396])side.wall(x-.03,5.81,x+.03,23.06,.197,P.gold)
  }
}

// Carry a single display around the six short segments of the rounded
// shopping centre corner. Their lengths differ by almost a factor of two.
function rotunda(m,site,{index:i,w}){
  const h=site.h
  m.wall(0,.123,w,3.84,.057,P.store,[0,0,max(1,round(w/1.86)),1])
  m.wall(0,3.84,w,h,.024,P.slate)
  m.wall(0,.063,w,.374,.119,P.iron)
  m.wall(0,2.42,w,2.519,.119,P.bronze)
  for(const y of [3.89,4.32,21.4,h-.416]){
    m.wall(-.07,y,w+.07,y+.119,.157,P.cream)
    if(m.level>0)m.beam(-.1,y-.123,w+.1,y-.123,.082,.122,.267,P.bronze)
  }
  if(m.level>0)m.box(.018,.133,.076,.148,3.696,.194,P.bronze)
  if(i===0){
    m.wall(.106,4.552,w-.106,21.103,.046,P.pane,[0,0,4,4])
    print(m,7,.5*w,7.34,.083,w-.913,8.124,1.071)
    label(m,'minsheng',.5*w,22.641,.154,w-.27,1.863,0xffe0ba,2.112)
    return
  }
  let start=0,total=0
  for(const edge of site.edges.slice(27)){
    if(edge.index<i)start+=edge.w
    total+=edge.w
  }
  function wrap({face,uv:[l,b,r,t]},y,top){
    const u=x=>l+(r-l)*x/total
    m.wall(-.036,y,w+.036,top,.089,face,[u(start),b,u(start+w),t])
  }
  wrap(art(5,1.36),4.606,21.246)
  wrap(placard('minsheng',0xffedd9,2.216),22.031,h-.778)
}

function timepiece(batch,clock){
  const g=batch.facade(clock)
  const dark=paint(0x32465c,.772,12,.34,1)
  g.box(0,0,0,10.31,9.04,10.31,P.ash)
  g.box(0,8.64,0,11.73,.63,11.73,P.iron)
  g.box(0,9.27,0,12.11,.1,12.11,P.tin)
  for(let i=0;i<4;i++){
    const m=batch.facade(clock,i)
    m.wall(-3.96,.42,3.96,8.45,5.171,P.slate)
    m.wall(-3.295,1.03,3.295,7.62,5.291,dark)
    if(m.level<0)continue
    for(const x of [-4.2,4.2])m.box(x,0,5.25,.29,8.74,.32,P.limestone)
    if(m.level===2){
      const n=44
      for(let j=0;j<n;j++){
        const a=j*2*PI/n,b=(j+1)*2*PI/n
        const arc=u=>[3.31*Math.cos(u),4.325+3.31*Math.sin(u),5.335]
        m.rod(arc(a),arc(b),.089,P.bronze,5,.089,false)
      }
    }
  }
}

function fanghui(m,{index:i,w},h){
  if(i===8){
    m.box(w/2,4.32,.071,w,h-4.47,.22,shell)
    m.wall(.21,5.42,w-.2,h-.94,.194,plaster)
    for(const u of [.254,w-.254])m.box(u,4.27,.18,.164,h-4.9,.22,P.brass)
    if(m.level>=1){
      if(m.level===2)label(m,'fanghui',w/2,13.56,.24,w-.55,1.24,0x8b301e,.38)
      m.box(w/2,5.284,.22,w-.34,.112,.155,P.iron)
    }
    return
  }
  if(i===9){
    for(let j=0;j<3;j++){
      const left=j*w/3
      const x=left+w/6
      m.wall(left+.33,4.26,left+w/3-.33,14.89,.056,P.pink)
      for(const u of [-2.7,-.9,.9,2.7]){
        m.wall(x+u-.601,5.17,x+u+.601,13.56,.085,P.pane,[0,0,1,3])
        if(m.level>0){
          m.box(x+u+.81,4.3,.107,.44,9.85,.24,P.sand)
          if(m.level===2)m.box(x+u,5.17,.105,.064,8.39,.066,P.bronze)
        }
      }
      for(const y of [7.71,10.97])m.wall(x-3.44,y,x+3.44,y+.41,.121,P.bronze)
    }
  }else if(w>=5.7){
    const bays=max(1,round(w/4.49)),step=w/bays
    for(let j=0;j<bays;j++){
      const x=(j+.5)*step
      m.wall(x-step*.379,5.14,x+step*.379,13.49,.035,P.pane,[j,0,j+1,3])
      if(m.level>=1){
        m.box(x-step*.419,4.28,.067,.432,10.36,.26,P.sand)
        for(const side of [-1,1]){
          const u=x+side*step*.136
          m.wall(u-.041,5.14,u+.041,13.49,.059,P.iron)
        }
        for(const y of [7.065,10.089,12.836])m.wall(x-step*.379,y,x+step*.379,y+.082,.064,P.iron)
        if(m.level===2&&j%3===1){
          m.box(x,7.601,.35,1.327,.618,.584,P.white)
          m.wall(x-.597,7.67,x+.591,8.172,.645,P.grill,[0,0,1,13])
          for(const u of [x-.49,x+.49])m.box(u,7.521,.33,.065,.089,.701,P.iron)
        }
      }
    }
    for(const y of [7.5,10.47])m.wall(0,y,w,y+.64,.073,P.sand)
    if(i===5)label(m,'fanghui',.5*w,13.86,.336,14.8,1.8,0xb92b14,1.19)
  }
  if(i===7||i===9||i===10){
    for(const x of [.24,w-.24])m.box(x,4.24,.19,.52,h-4,.67,P.white)
    m.wall(.82,14.231,w-.82,15.72,.103,P.flute,[0,0,w*3,1])
  }
}

const old=new Set(['opera','shops','zhonglou','sand'])
const reflective=new Set(['hotel','corner','wanxing','department'])
function elevation(m,site,edge){
  const {id,h,levels}=site,{w,index}=edge
  if(id==='seventh')return hotel(m,edge)
  if(id==='fanghui')return fanghui(m,edge,h)
  if(id==='qunguang')return qunguang(m,edge,h)
  if(id==='tim')return pavilion(m,edge,h)
  if(id==='minsheng'&&(index===0||index>=27))return rotunda(m,site,edge)
  if(w<3.25)return
  const timber=old.has(id),modern=reflective.has(id),active=edge.shops.length>0
  const westWing=modern&&index===0&&site.z<0
  const facade=active||id==='jindi'&&index===13||id==='display'||westWing
  const far=m.level<0
  if(!facade){
    if(!far&&w>=9.4)m.wall(.81,5.26,w-.81,h-1.16,.035,P.pane,[0,0,round(w/4.6),levels])
    return
  }
  const n=max(1,round(w/(timber?3.58:4.38))),step=w/n
  const crown=h-(timber?1.04:1.28),rise=(crown-4.23)/levels
  if(far||westWing){
    m.wall(.22,4.41,w-.22,crown,.025,modern?water:P.pane,[0,0,n,levels])
  }else{
    for(let j=0;j<n;j++){
      const l=j*step,r=l+step,x=(l+r)*.5
      const hw=.5*step*(modern?.946:timber?.74:.719)
      let pane=modern?water:P.pane
      if(id==='display')pane=glowingPane
      m.wall(x-hw,4.41,x+hw,crown,.048,pane,[j,0,j+1,levels])
      if(m.level>=1){
        const column=modern?.16:timber?.255:.624
        const width=j===0?column*.5:column
        const start=j===0?l+width*.5:l
        m.box(start,4.31,.102,width,crown-4.31,.335,timber?P.cedar:modern?P.tin:wall[id])
        if(m.level===2){
          const metal=timber?P.cedar:modern?P.tin:P.iron
          for(const x0 of [x-hw,x,x+hw])m.box(x0,4.38,.086,.069,crown-4.38,.076,metal)
          if(!modern)m.wall(l+.115,4.31,l+.166,crown,.285,P.bronze)
        }
      }
    }
    for(let j=0;j<levels;j++){
      const y=4.23+j*rise
      const apron=modern?.44:timber?.744:.875
      m.wall(0,y,w,y+apron,.091,modern?P.iron:timber?P.flute:wall[id],[0,0,w*6,1])
      if(m.level>0)m.beam(0,y+apron-.105,w,y+apron-.105,.165,.143,.29,timber?P.cedar:P.ash)
      if(m.level===2){
        m.wall(0,y+rise-.59,w,y+rise-.51,.122,P.iron)
        if(timber)for(let i=0;i<n;i++)m.box((i+.5)*step,y+apron,.18,step*.873,.077,.27,P.cedar)
      }
    }
  }
  if(timber){
    const slope=1.34
    m.quad(P.tile,[0,crown,slope],[w,crown,slope],[w,h,.11],[0,h,.11],[0,0,w*4.7,3])
    m.beam(0,crown-.12,w,crown-.12,.622,.206,1.69,P.cedar)
    m.wall(0,crown-.061,w,crown+.044,1.476,P.gold)
    if(m.level===2){
      for(let i=0;i<=n;i++){
        const x=i*step
        for(let j=0;j<3;j++)m.box(x,crown-.77+j*.217,.436+j*.24,.31+j*.235,.145,.84+j*.27,P.lacquer)
      }
    }
  }else if(id==='jindi'||id==='minsheng'||id==='pink'){
    m.beam(0,h-.522,w,h-.522,.343,.317,.894,P.iron)
    m.wall(0,h-.201,w,h-.041,.54,P.ash)
  }else{
    const dawn=id==='corner'&&site.x>480&&site.z<0
    ribbon(m,0,w,dawn?h-.22:crown,dawn?P.ice:P.cream,dawn?.319:.149)
    if(modern||id==='display'){
      for(let i=1;i<levels;i++)ribbon(m,0,w,4.23+i*rise,dawn?P.gold:P.cream,.101)
    }
    if(westWing&&w>8)for(let j=0;j<n;j++){
      const x=(j+.5)*step
      if(j%3===1)m.box(x,4.23,.078,.729,crown-4.23,.309,P.iron)
      else if(m.level>=0)m.wall(x-.85,7.11,x+.85,crown-.628,.188,P.pane,[j,0,j+1,levels-1])
    }
  }
  if(id==='jindi'&&index===12)label(m,'jindi',w/2,h-2.26,.426,11,1.66,0xed3022,1.86)
  if(id==='opera'&&index===0){
    m.box(.5*w,8.51,.36,26.2,2.8,.76,P.cedar)
    m.wall(.5*w-12.9,8.62,.5*w+12.9,11.14,.762,P.jade)
    label(m,'yisu',w/2,8.754,.79,w*.35,2.32,0xffda87,2.35)
  }
  if(id==='display'||id==='minsheng'||id==='wanxing'||id==='department'){
    const display=id==='display'
    const pitch=display?4.5:9.83
    const amount=Math.floor(w/pitch)
    for(let j=0;j<amount;j++){
      const x=(j+.5)*w/amount
      if(!display&&j%3===0)continue
      const len=display?3.46:7.7,top=display?7.866:15.74
      m.box(x,4.74,.53,len,top-4.74,.18,P.iron)
      print(m,(j+index)%8,x,4.93,.644,len-.35,top-5.12,display?1.43:1.01)
    }
    if(index===21&&id==='minsheng'){
      m.box(.5*w,h-5.44,.322,w,4.92,.823,P.slate)
      label(m,'minsheng',w/2,h-5.08,.76,25.6,4.32,0xffbeb1,3.41)
    }
    if(id==='minsheng')luoma(m,edge,h)
  }
  if(id==='corner'&&site.z<0&&index===3){
    m.box(w*.61,5.46,.73,w*.49,13.77,.29,P.slate)
    print(m,5,.61*w,5.72,.894,w*.47,13.24,1.97)
  }
}

export function exterior(batch,site){
  const {edges,id,y,h}=site
  const material=wall[id]
  const global=frame(batch,0,y,0)
  cap(global,edges.map(e=>[e.x,e.z]),h,P.roof)
  for(const edge of edges){
    const {w}=edge
    const m=batch.facade(edge)
    const low=batch.level<0||!edge.shops.length
    const wrap=id==='seventh'&&(edge.index>=17||edge.index<=2)
    if(low)m.wall(0,-2,w,wrap?4.2:h,0,material,undefined,[.61,.61,.98,.98])
    else if(!wrap)m.wall(0,4.21,w,h,0,material)
    if(w<.19)continue
    elevation(m,site,edge)
    if(batch.level>=0&&w>3&&id!=='seventh'){
      m.beam(0,h-.096,w,h-.096,.042,.168,.348,P.ash)
      if(batch.level>=1)m.box(w*.5,h,.022,w,.447,.172,material)
    }
  }
  if(site.clock)timepiece(batch,site.clock)
  if(site.billboard)rooftopSign(batch.facade(site.billboard))
  if(site.letters)chiconySign(batch.facade(site.letters))
  for(const room of site.plant)rooftop(batch.facade(room),room)
}
