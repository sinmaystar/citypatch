import {paint} from '../heritage/finishes.js'
import {P,mark} from './finish.js'

const {sin,cos,PI}=Math
const black=paint(0x1a2020,.24,3,.61)
const stove=paint(0x262b2c,.28,3,.68)
const rim=paint(0xe3dfd7,.36,3,.41)
const red=paint(0xc62519,.56,3,.39)

function wheel(g,x,z,r,driver,sign){
  const n=g.level>1?24:12
  const y=r+.176
  g.rod([x,y,z-.09],[x,y,z+.09],r,stove,n)
  const outside=z+.094*sign
  g.rod([x,y,outside],[x,y,outside+.025*sign],r,rim,n)
  const lip=outside+.031*sign
  g.rod([x,y,lip],[x,y,lip+.027*sign],r-.064,driver?red:black,n)
  if(g.level<2)return
  const face=lip+.03*sign
  const nSpokes=driver?12:8
  for(let i=0;i<nSpokes;i++){
    const a=i*2*PI/nSpokes,d=PI*.49/nSpokes
    if(driver&&(i===1||i===2))continue
    const point=(l,t)=>[x+l*cos(t),y+l*sin(t),face]
    g.quad(black,point(.174,a-d*.62),point(r-.112,a-d),point(r-.112,a+d),point(.174,a+d*.62))
  }
  g.rod([x,y,face],[x,y,face+.17*sign],.146,black,12)
  g.rod([x,y,face+.17*sign],[x,y,face+.194*sign],.083,P.steel,8)
}

function runningGear(g,sign){
  const z=.783*sign
  for(const x of [-7.11,-5.64,-4.16,-2.69])wheel(g,x,z,.685,true,sign)
  wheel(g,-9.34,z,.42,false,sign)
  wheel(g,.21,z,.5,false,sign)
  for(const x of [4.09,5.69,8.01,9.61])wheel(g,x,z,.439,false,sign)
  g.box(-4.91,.672,sign*1.023,4.73,.135,.129,P.steel)
  g.box(-6.35,.614,sign*1.111,4.51,.173,.116,P.steel)
  g.rod([-9.61,.788,sign*1.16],[-8.63,.788,sign*1.16],.42,black,12)
  g.rod([-9.48,1.273,sign*1.16],[-8.66,1.273,sign*1.16],.261,stove,10)
  g.rod([-8.64,.788,sign*1.159],[-7.11,.788,sign*1.113],.074,P.steel,8)
  if(g.level<2)return
  for(const x of [-7.11,-5.64,-4.16,-2.69]){
    g.rod([x-.188,.727,sign*.896],[x-.188,.727,sign*1.197],.128,stove,9)
    g.rod([x-.188,.727,sign*1.197],[x-.188,.727,sign*1.246],.069,P.zinc,8)
  }
  g.beam(-8.19,1.197,-4.34,.744,1.22*sign,.063,.07,P.steel)
  g.beam(-7.35,.793,-6.83,1.55,1.208*sign,.06,.106,black)
  for(const x of [.21,4.9,8.82]){
    g.box(x,.68,sign*1.026,2.17,.215,.117,black)
    for(let j=0;j<4;j++)g.box(x,.85+j*.047,1.089*sign,1.71-j*.17,.034,.136,stove)
    for(const side of [-1,1])g.box(x+side*.738,.655,sign*1.107,.173,.19,.125,red)
  }
}

function tender(g){
  g.box(6.82,1.121,0,7.02,.219,3.08,red)
  g.box(6.82,1.34,0,6.92,1.72,3.05,black)
  g.box(5.66,3.031,0,4.6,.86,2.76,stove)
  g.box(8.86,3.055,0,2.85,.24,1.6,black)
  g.box(10.24,.932,0,.21,.48,3.22,red)
  g.box(10.53,.98,0,.58,.21,.26,black)
  if(g.level<1)return
  for(const dir of [-1,1]){
    for(let j=0;j<7;j++)g.box(3.67+j*1.05,3.06,dir*1.436,.029,.74,.03,rim)
    g.box(6.82,3.79,dir*1.436,6.33,.032,.03,rim)
    if(g.level<2)continue
    for(let j=0;j<3;j++)g.box(5.42+j*.83,3.219,dir*1.41,.751,.6,.066,black)
    g.box(10.07,3.27,.37*dir,.074,.66,.076,stove)
    g.box(10.369,.39,dir*1.436,.277,.066,.37,stove)
    g.box(10.28,.42,dir*1.436,.065,.64,.115,black)
  }
  g.rod([10.08,3.96,0],[10.46,3.96,0],.22,black,12)
  g.rod([10.46,3.96,0],[10.48,3.96,0],.185,P.zinc,12)
}

function smokebox(batch,s,g){
  const f=batch.facade(s,1),x=9.326
  const n=g.level>1?48:14
  f.rod([0,2.689,x-.161],[0,2.689,x],1.006,stove,n)
  f.rod([0,2.689,x],[0,2.689,x+.157],.761,black,n,.674)
  f.box(0,2.62,x+.323,.84,.33,.365,P.paper)
  f.box(0,2.653,x+.501,.788,.26,.023,red)
  mark(f,'nameplate',0,2.656,x+.517,.763,.254)
  f.rod([0,3.088,x+.113],[0,3.088,x+.596],.218,stove,n)
  f.rod([0,3.088,x+.59],[0,3.088,x+.64],.198,rim,n)
  f.rod([0,3.088,x+.64],[0,3.088,x+.655],.157,P.zinc,n)
  f.box(0,.781,10.033,3.09,.427,.294,red)
  f.box(0,.816,10.328,.516,.311,.47,black)
  f.box(0,.869,10.657,.335,.319,.32,stove)
  f.box(0,.161,10.539,2.43,.096,.117,red)
  for(const dir of [-1,1]){
    g.beam(-10.099,1.137,-9.397,1.794,dir*1.29,.163,.078,P.paper)
    g.box(-10.044,.28,dir*1.369,.26,.073,.419,stove)
    g.box(-10.025,.31,dir*1.369,.121,.549,.133,black)
    if(g.level<2)continue
    g.box(-10.116,1.159,dir*1.217,.039,1.797,.038,rim)
    g.rod([-10.116,2.956,dir*1.217],[-8.512,3.252,dir*.941],.022,rim,5)
    g.box(-9.346,2.62,dir*.448,.143,.18,.346,stove)
  }
  if(g.level<2)return
  for(let i=-5;i<=5;i++)g.beam(-10.58,.18,-10.081,.802,.214*i,.078,.067,red)
  for(let i=0;i<20;i++){
    const angle=PI*i/10,a=.93*cos(angle),b=2.689+.93*sin(angle)
    f.rod([a,b,x],[a,b,x+.036],.03,black,5)
  }
}

function boiler(g){
  const n=g.level>1?48:14
  g.rod([-9.17,2.689,0],[-.23,2.689,0],.987,black,n,1.021)
  g.rod([-8.359,3.58,0],[-8.359,4.375,0],.288,stove,14,.328)
  g.rod([-8.359,4.375,0],[-8.359,4.446,0],.359,black,14)
  for(const [x,r] of [[-6.242,.347],[-4.709,.443]]){
    g.rod([x,3.561,0],[x,4.089,0],r,stove,14)
    g.rod([x,4.089,0],[x,4.218,0],r,black,14,r*.7)
  }
  if(g.level<2)return
  for(let j=0;j<5;j++){
    const x=-7.53+j*1.45
    g.rod([x,2.689,0],[x+.03,2.689,0],1.015+j*.004,stove,n,1.015+j*.004,false)
  }
  for(const sign of [-1,1]){
    g.box(-4.9,3.244,sign*.941,7.58,.033,.032,rim)
    g.box(-4.06,2.49,sign*1.034,7.22,.041,.048,black)
    g.box(-3.18,1.572,sign*1.039,9.33,.044,.059,red)
    for(let j=0;j<7;j++)g.box(-8.52+j*1.187,3.213,sign*.887,.071,.065,.197,stove)
    for(let j=0;j<3;j++)g.rod([-6.57+j*.92,3.298,.891*sign],[-5.9+j*.92,1.79,1.164*sign],.029,stove,5)
    g.rod([-6.42,1.974,1.066*sign],[-4.32,1.974,1.066*sign],.213,black,8)
    g.rod([-5.07,3.927,.463*sign],[-.432,3.927,.463*sign],.042,stove,6)
    g.box(-1.79,3.643,sign*.462,.066,.306,.069,stove)
    g.box(-8.697,2.947,.994*sign,.522,.244,.051,red)
    for(let j=0;j<4;j++){
      const x=-2.816+j*.64
      g.rod([x,3.303,.793*sign],[x,3.303,1.044*sign],.104,stove,7,.069)
      g.rod([x,3.303,1.045*sign],[x,3.303,1.076*sign],.082,P.steel,7)
      g.rod([x,3.238,.977*sign],[x,1.793,1.121*sign],.024,black,5,.024,false)
    }
    g.box(-4.117,1.015,sign*.935,7.73,.248,.146,black)
    g.box(-1.245,.73,sign*.832,1.06,.55,.185,stove)
    g.rod([-4.37,2.613,.984*sign],[-1.32,2.371,1.09*sign],.034,P.iron,6)
  }
}

function cab(batch,s,g){
  g.box(1.144,1.567,0,3.069,2.543,3.024,black)
  g.box(1.144,4.103,0,3.413,.126,3.3,stove)
  for(const side of [0,2]){
    const f=batch.facade(s,side),sign=side===0?1:-1
    f.box(1.112*sign,1.709,1.516,2.508,.067,.036,rim)
    f.box(.886*sign,2.941,1.524,2.23,.961,.04,stove)
    for(let j=0;j<2;j++){
      const x=(.366+j*1.058)*sign
      f.wall(x-.469,3.055,x+.469,3.789,1.552,P.glass)
    }
    f.box(.925*sign,3.814,1.583,2.23,.102,.231,stove)
    f.box(2.32*sign,1.63,1.519,.567,2.377,.057,stove)
    f.box(.798*sign,2.333,1.527,1.033,.353,.043,red)
    mark(f,'nameplate',.798*sign,2.354,1.553,.916,.293)
    if(g.level<2)continue
    mark(f,'tender',.72*sign,2.072,1.519,.98,.139)
    for(const x of [2.015,2.627])f.box(x*sign,1.633,1.562,.032,2.12,.039,P.steel)
    for(let i=0;i<5;i++)f.box(2.32*sign,.363+i*.27,1.467,.69,.062,.31,black)
  }
}

export function shangyou(batch,s){
  const track=batch.facade(s)
  track.box(0,-.62,0,29.42,1.01,3.64,P.base)
  track.box(0,.39,0,29.43,.111,3.79,P.ballast)
  if(track.level>0)for(let i=-23;i<=23;i++)track.box(i*.616,.501,0,.25,.082,2.58,P.oak)
  for(const dir of [-1,1])track.box(0,.58,dir*.749,29.29,.159,.089,P.iron)
  const engine={...s,y:s.y+.562},g=batch.facade(engine)
  g.box(-3.237,1.231,0,11.988,.414,2.39,black)
  g.box(-3.617,1.673,0,11.62,.128,2.76,stove)
  g.box(-3.816,1.755,0,11.25,.056,2.82,rim)
  if(g.level>0)for(const dir of [-1,1])runningGear(g,dir)
  else{
    g.box(-3.915,.624,0,11.21,.694,1.57,black)
    g.box(6.8,.441,0,6.17,.877,1.57,black)
    // Keep red drivers and white tyres legible from the street.
    for(const sign of [-1,1]){
      const z=.876*sign
      for(const x of [-7.11,-5.64,-4.16,-2.69]){
        const p=(t,r)=>[x+r*cos(t),.861+r*sin(t),z]
        for(let j=0;j<10;j++){
          const a=j*PI/5,b=(j+1)*PI/5
          g.quad(rim,p(a,.621),p(a,.685),p(b,.685),p(b,.621))
          g.quad(red,p(a,0),p(a,.621),p(b,.621),p(a,0))
        }
      }
      g.box(-4.91,.673,sign*1.023,4.73,.135,.129,P.steel)
    }
  }
  boiler(g)
  smokebox(batch,engine,g)
  cab(batch,engine,g)
  tender(g)
}
