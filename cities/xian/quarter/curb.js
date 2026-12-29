import {paper} from './print.js'
import {rainHood,parcels} from './west/stalls.js'
import {paint} from '../heritage/finishes.js'

const dark=paint(0x282726,.11,0,.19)
const steel=paint(0xb5b5aa,.42,0,.87)
const housing=paint(0x575448,.23,0,.56)
const blue=paint(0x315775,.16,0,.47)
const red=paint(0x923626,.16,0,.47)
const pale=paint(0xc6afa1,.27)
const wood=paint(0x97642d,.31)
const brass=paint(0xad8f58,.28,0,.63)
const bulb=paint(0xffefce,4.37,0,.19)
const maroon=paint(0x73211b,.15,0,.59),enamel=paint(0x9d2928,.257,0,.53)
const blueglass=paint(0x51626b,.25,0,.71),shade=paint(0x34383b,.13,0,.62)
const tyre=paint(0x252328,.07,0,.22),yellow=paint(0xd69728,.65)
const {sin,cos,PI}=Math

export function pit(batch,s){
  const g=batch.facade(s)
  for(const side of [-1,1]){
    g.box(side*.79,-.087,0,.129,.16,1.684,housing)
    g.box(0,-.089,.78*side,1.49,.163,.147,housing)
  }
  g.floor(-.739,-.739,.739,.739,.021,dark)
  if(g.level<2)return
  if(s.seed%3===1){
    const v=.56
    g.box(.568,.015,v,.244,1.19,.263,housing)
    g.box(.568,1.206,v,.29,.684,.383,pale)
    g.box(.568,1.901,v,.315,.046,.398,dark)
    for(let i=0;i<5;i++)g.box(.572,1.31+i*.054,.756,.153,.019,.014,housing)
    for(const side of [-1,1]){
      const u=.568+side*.151
      g.box(u,1.232,v,.012,.612,.343,housing)
      g.box(u+side*.008,1.242,v,.012,.593,.332,pale)
      g.box(u+side*.017,1.567,v+.129,.044,.061,.018,dark)
      g.box(u+side*.021,1.374,v-.056,.014,.081,.109,yellow)
      g.box(u+side*.027,1.4,v-.054,.009,.026,.071,dark)
    }
    g.rod([.61,1.245,v+.091],[.61,.257,v+.116],.026,dark,5,.026,false)
    g.rod([.61,.257,v+.116],[.468,.11,v+.173],.026,dark,5,.026,false)
  }else if(s.seed%4===2){
    g.rod([0,.056,0],[0,1.258,0],s.h*.023,pale,8,s.h*.019,false)
  }
  for(const v of [-.62,-.5,.5,.62])g.box(0,.026,v,1.48,.023,.046,housing)
}

function wheel(g,x,z,r,h){
  const y=h+r
  g.rod([x,y,z-.041],[x,y,z+.041],r,dark,16)
  for(const side of [-1,1]){
    const v=z+side*.044
    g.rod([x,y,v],[x,y,v+.008*side],r*.739,steel,14)
    g.rod([x,y,v],[x,y,v+.017*side],r*.652,housing,12)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      g.rod([x,y,z+.068*side],[x+cos(a)*r*.71,y+sin(a)*r*.71,z+.069*side],.014,steel,4,.014,false)
    }
  }
}

function cab(g){
  // Sloping windscreen, sheet-metal drip rail and canvas side curtains.
  const screen=(u,y,z)=>[1.116-(y-1.01)*.223+u,y,z]
  g.box(.211,.785,0,.088,.971,.921,maroon)
  g.box(.644,1.721,0,1.076,.044,.992,maroon)
  g.box(.58,1.764,0,.934,.033,.948,enamel)
  g.box(1.054,.521,0,.115,.433,.814,enamel)
  g.box(1.057,.924,0,.113,.117,.847,maroon)
  g.quad(blueglass,screen(0,1.03,-.398),screen(0,1.03,.398),screen(0,1.74,.398),screen(0,1.74,-.398))
  g.quad(shade,screen(.004,1.516,-.398),screen(.004,1.721,-.398),screen(.004,1.721,.398),screen(.004,1.61,.398))
  g.rod(screen(.026,1.05,-.041),screen(.026,1.243,.278),.013,tyre,5)
  g.rod(screen(.026,1.203,.241),screen(.026,1.531,.284),.012,tyre,5)
  g.box(1.128,.787,0,.068,.151,.256,dark)
  g.box(1.164,.811,0,.04,.104,.198,steel)
  for(const side of [-1,1]){
    const z=side*.416
    g.box(.622,.443,z,.876,.526,.049,enamel)
    g.box(.62,.967,z,.878,.044,.046,maroon)
    g.box(.554,.423,z,.654,.058,.064,maroon)
    g.box(.58,.627,z,.419,.06,.067,maroon)
    g.box(.277,.931,z,.097,.797,.081,maroon)
    g.box(.621,1.564,z,.683,.16,.059,maroon)
    g.box(.615,1.542,z,.662,.038,.057,enamel)
    g.rod(screen(.019,.935,z),screen(.019,1.716,z),.051,maroon,6)
    g.box(1.112,.727,side*.337,.066,.071,.095,yellow)
    g.rod([1.083,1.132,z],[1.047,1.308,side*.549],.014,dark,6)
    g.box(1.046,1.275,side*.545,.045,.126,.081,tyre)
    g.box(1.021,1.289,side*.545,.018,.101,.074,steel)
    g.box(.427,.863,z+side*.033,.118,.025,.034,tyre)
  }
}

export function cargo(batch,s,windows){
  const g=batch.facade(s)
  const p=s.cab?enamel:s.seed%4?red:blue
  g.box(-.464,.401,0,1.465,.128,1.008,p)
  g.box(.39,.272,0,.985,.09,.409,p)
  g.box(.297,.361,0,.396,.378,.371,p)
  g.box(.297,.733,0,.487,.112,.481,dark)
  g.box(.386,.406,0,1.016,.079,.631,housing)
  for(const x of [-1.16,.19])g.box(x,.504,0,.066,.496,.975,p)
  for(const z of [-.452,.452]){
    g.box(-.468,.495,z,1.44,.429,.051,p)
    if(g.level===2)for(const y of [.536,.887])g.box(-.464,y,z,1.53,.044,.093,p)
    wheel(g,-.537,z,.254,s.grade[z<0?0:1])
  }
  wheel(g,1.027,0,.291,s.grade[2])
  for(const z of [-.078,.078])g.rod([1.027,.291+s.grade[2],z],[.793,1.153,z],.041,p)
  g.rod([.791,1.134,-.37],[.791,1.134,.37],.028,dark)
  g.box(.923,1.001,0,.153,.092,.235,bulb)
  if(s.cab)cab(g)
  if(s.hood)rainHood(g,windows.facade(s))
  if(s.delivery&&s.cab){
    g.quad(blueglass,[.165,1.047,-.373],[.165,1.047,.373],[.165,1.595,.373],[.165,1.595,-.373])
    g.box(.141,1.019,0,.071,.056,.798,shade)
    g.box(.137,1.563,0,.068,.041,.793,shade)
  }
  if(g.level<2)return
  g.rod([-.537,.254+s.grade[0],-.469],[-.537,.254+s.grade[1],.469],.072,steel,6)
  g.box(-1.209,.497,0,.04,.148,.312,brass)
  for(const z of [-.336,.336]){
    g.box(-1.211,.515,z,.045,.073,.135,red)
    g.box(-1.238,.533,z,.026,.035,.093,yellow)
    const v=Math.sign(z)*.493
    for(const x of [-1.023,-.68,-.317,.028]){
      g.box(x,.632,v,.233,.147,.033,p)
      g.box(x,.632,v+.014*Math.sign(z),.18,.029,.026,maroon)
    }
    if(s.cab)continue
    g.rod([.79,1.13,z],[.875,1.348,z],.013,dark)
    g.box(.884,1.357,z,.026,.099,.121,housing)
    g.box(.872,1.357,z,.017,.079,.098,steel)
  }
  if(s.hood)parcels(g)
  else if(s.seed%2||s.cab){
    for(let j=0;j<2;j++){
      const x=-.81+j*.601
      const h=.33+(s.seed+j)%3*.121
      g.box(x,.536,0,.57,h,.688,j%2?wood:brass)
      g.box(x,.54+h,0,.052,.016,.694,pale)
      for(const side of [-1,1]){
        g.box(x,.536,side*.345,.053,h,.015,pale)
        g.box(x+.142,h+.407,.346*side,.141,.083,.012,pale)
      }
    }
  }
}

export function hardware(batch,s,lights){
  const g=batch.facade(s)
  g.rod([0,-.117,0],[0,5.241,0],.088,dark,7,.065,false)
  g.rod([0,-.057,0],[0,.459,0],.163,housing,7,.132)
  g.box(0,4.63,0,1.471,.088,.104,dark)
  g.rod([0,5.23,0],[0,5.537,0],.077,brass,6,.026)
  const glass=paint(0xffefcd,1.981,paper.canvas,.19)
  for(const side of [-1,1]){
    const x=.666*side
    g.rod([x,4.683,0],[x,5.107,0],.143,glass,6,.226)
    g.rod([x,5.087,0],[x,5.271,0],.275,dark,6,.042)
    if(g.level<2)continue
    g.rod([0,4.124,0],[x,4.651,0],.041,housing,5,.037,false)
    g.rod([x,4.688,0],[x,4.787,0],.175,dark,6,.173,false)
    for(const dir of [-1,1]){
      g.rod([x+.136*dir,4.731,.076],[x+.185*dir,5.095,.099],.014,dark,4,.014,false)
    }
  }
  if(s.plate>=0){
    const p=paint(0xffffff,.577,paper.street+s.plate,.28)
    g.box(0,2.823,.117,1.629,.556,.087,steel)
    g.wall(-.804,2.838,.804,3.362,.167,p)
  }
  lights.push({x:s.x,y:s.y,z:s.z,r:7.51,k:0,gain:.689})
}

export function drain(batch,s){
  const g=batch.facade(s)
  if(s.paved){
    // The north pavement has a flush, stone-filled inspection cover.
    // Only the rim and two recessed lifting slots break up the paving.
    g.rod([0,-.074,0],[0,.007,0],.359,housing,24)
    g.rod([0,-.012,0],[0,.01,0],.337,paint(0xb6b4b1,.143,0,.14),24)
    for(const x of [-.249,.249]){
      g.floor(x-.014,-.04,x+.014,.04,.012,housing)
      g.floor(x-.008,-.03,x+.008,.03,.014,dark)
    }
    return
  }
  const y=.011
  g.rod([0,-.026,0],[0,y,0],.365,dark,18)
  g.rod([0,y,0],[0,y+.005,0],.324,housing,18)
  for(let j=-3;j<=3;j++){
    const z=j*.073
    const width=2*Math.sqrt(.267**2-z*z)
    g.floor(-width*.5,z-.013,width*.5,z+.013,y+.009,dark)
  }
  for(const side of [-1,1])g.box(.214*side,y+.005,0,.042,.007,.274,housing)
}
