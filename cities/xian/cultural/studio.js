import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L,trade} from './prints.js'
import {sides,band,inset} from './timber.js'

export const worn=paint(0xfff2ec,.406,L.weathered,.124)
const aged=paint(0x976250,.51,L.lacquer,.18)
const frame=paint(0x595556,.41,L.mottle,.52)
const celadon=paint(0x668d83,.77,0,.315,1)
const porcelain=paint(0xe6d8bf,.711,0,.307,1)
const glaze=[celadon,paint(0x92784a,.416,0,.616),porcelain,
  paint(0xa4422d,.71,0,.34),paint(0x3d6756,.59,0,.264)]

function horse(g,x,y,z,p,k){
  const a=k%2?1:-1
  const leg=(u,v)=>[x+u*a,y+v,z]
  g.rod(leg(-.054,.104),leg(.032,.111),.034,p,7,.039)
  g.rod(leg(.038,.097),leg(.05,.173),.033,p,7,.018,false)
  g.rod(leg(.04,.169),leg(.093,.151),.024,p,6,.013)
  g.rod(leg(.048,.17),leg(.032,.204),.009,p,5,.003,false)
  g.rod(leg(-.063,.122),leg(-.089,.051),.014,M.brown,5,.006,false)
  for(const b of sides){
    for(const c of sides){
      g.rod([x+c*.04,y+.119,z+.015*b],[x+c*.05+.014*b,y+.017,z+.022*b],.011,p,5,.008,false)
    }
  }
  g.box(x,y,z,.181,.019,.074,M.bronze)
  g.box(x-.009,y+.132,z,.05,.014,.067,M.cedar)
}

function figure(g,x,y,z,p,i){
  band(g,x,z,y,[.061,.026,.069,.068,.031,.038,.052,.027,.021],p,8)
  g.rod([x,y+.156,z],[x,y+.208,z],.03,porcelain,7,.035)
  g.rod([x,y+.197,z],[x,y+.238,z],.041,i%2?M.bronze:M.ink,7,.013)
  for(const a of sides){
    g.rod([x+a*.042,y+.121,z],[x+a*.066,y+.072,z+.038],.017,p,6,.024,false)
    g.rod([x+a*.058,y+.074,z+.037],[x+a*.024,y+.103,z+.059],.023,p,5,.014)
    g.box(x+a*.014,y+.183,z+.033,.007,.009,.006,M.ink)
  }
  g.rod([x,y+.079,z+.048],[x,y+.121,z+.06],.019,M.latch,6,.024)
}

function ornament(g,x,y,z,k){
  const p=glaze[(k+Math.floor(k/5))%glaze.length]
  switch(k%5){
    case 0:return horse(g,x,y,z,p,k)
    case 1:return figure(g,x,y,z,p,k)
    case 2:
      band(g,x,z,y,[.043,.021,.063,.088,.056,.057,.021,.024,.032],p,9)
      g.rod([x,y+.187,z],[x,y+.209,z],.034,M.bronze,7,.029)
      break
    case 3:
      g.box(x,y,z,.126,.036,.126,M.deep)
      g.rod([x,y+.029,z],[x,y+.121,z],.042,M.latch,6,.027)
      g.rod([x,y+.139,z-.019],[x,y+.139,z+.019],.086,p,10)
      g.rod([x,y+.139,z+.018],[x,y+.139,z+.028],.056,M.bronze,9)
      break
    case 4:
      band(g,x,z,y,[.041,.031,.061,.046,.063,.033,.031,.023,.034],p,7)
      g.rod([x,y+.129,z],[x,y+.148,z],.037,M.latch,7,.021)
      g.rod([x,y+.148,z],[x,y+.172,z],.016,M.bronze,6,.009)
      g.rod([x-.031,y+.079,z],[x-.084,y+.112,z],.021,p,6,.012)
      g.rod([x+.048,y+.084,z],[x+.081,y+.114,z],.013,p,5,.009)
      g.rod([x+.081,y+.114,z],[x+.043,y+.05,z],.009,p,5,.012)
      break
  }
}

// The fronts remain open between the corner mouldings. The dark backing,
// shelves and polished edges reflect light behind the objects.
function cabinet(g,x,z,k){
  const metal=paint(0xbeb9ab,.48,L.mottle,.71)
  g.box(x,.016,z,.736,.257,.42,k?M.deep:M.pine)
  g.box(x,2.249,z,.738,.085,.416,frame)
  g.box(x,.239,z-.18,.727,2.02,.049,paint(0x142125,.16,0,.44,3))
  for(const a of sides){
    g.box(x+.356*a,.245,z+.197,.023,2.029,.021,metal)
    g.box(x+.356*a,.216,z-.196,.023,2.029,.021,frame)
    g.box(x+.352*a,.213,z,.019,.03,.429,frame)
  }
  for(let j=0;j<6;j++){
    const y=.268+j*.326
    g.box(x,y,z,.704,.018,.417,frame)
    g.wall(x-.35,y+.009,x+.35,y+.023,z+.213,metal)
    const n=(j+k*2)%4===1?4:3
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*.696/n
      const key=i*2+j*3+k*7
      ornament(g,u,y+.018,z+.044*Math.sin(2.13*key),key)
      if((j+i+k)%3===2)g.box(u+.036,y+.021,z+.157,.067,.037,.007,M.vellum)
    }
    if(j%2===k){
      g.rod([x-.326,y+.026,z+.181],[x+.238,y+.028,z+.184],.004,M.pale,4,.005,false)
    }
  }
  g.box(x,2.213,z+.139,.612,.018,.051,paint(0xbcddd6,1.617,0,.17,1))
  for(let j=0;j<6;j++){
    const u=x-.264+j*.102
    const y=.833+(j%3)*.034
    g.rod([u,.946,z+.251],[u,y,z+.251],.007,M.latch,4,.007,false)
    band(g,u,z+.251,y-.119,[.023,.067,.013,.014,.027,.037,.009],j%2?M.cedar:M.latch,5)
  }
}

function framed(g,x,y,z,w,h,layer,uv){
  g.box(x,y,z,w,h,.064,M.brown)
  g.wall(x-w*.47,y+.024,x+w*.47,y+h-.024,z+.038,M.cloth)
  g.wall(x-w*.409,y+h*.12,x+w*.409,y+h*.889,z+.046,paint(0xe1d6c4,.722,layer,.083,1),uv)
}

const portrait=[[.007,.321,.493,.991],[.507,.321,.993,.991]]
const proof=paint(0xf1decd,.539,L.mounting,.056,1)
const tartan=paint(0xeadfd1,.523,L.mounting,.021)

function easel(g,x,z){
  const tilt=(i,y,offset=0)=>[x+i,.952+.748*y,z+.182-.27*y+offset]
  for(const a of sides){
    g.rod(tilt(.247*a,0),tilt(.209*a,1),.019,M.pine,5)
    g.rod(tilt(.116*a,.726),[x+.146*a,.958,z-.192],.017,M.wood,5)
  }
  const sheet=(w,b,t,p,offset,uv)=>{
    g.quad(p,tilt(-w,b,offset),tilt(w,b,offset),tilt(w,t,offset),tilt(-w,t,offset),uv)
  }
  sheet(.281,.058,.966,M.wood,.023)
  sheet(.266,.069,.948,M.vellum,.029)
  sheet(.18,.246,.898,proof,.035,portrait[1])
  g.rod(tilt(-.293,.061,.041),tilt(.293,.061,.041),.02,M.wood,6)
  for(const a of sides){
    const p=tilt(.134*a,.917,.032)
    g.box(p[0],p[1],p[2],.048,.049,.047,M.bronze)
  }
}

function drape(g,x,z){
  const point=(i,t)=>[x-.702+i*.052,.945-.377*t+.017*t*Math.sin(i*1.73),z+.526+t*.019+.016*Math.cos(i*1.717)]
  for(let i=0;i<12;i++){
    const a=.014+i*.081
    g.quad(tartan,point(i,1),point(i+1,1),point(i+1,0),point(i,0),[a,.018,a+.081,.301])
    const p=j=>[x-.702+j*.052,.95,z+.341]
    g.quad(tartan,point(i,0),point(i+1,0),p(i+1),p(i),[a,.011,a+.081,.156])
  }
}

export function studio(g,s){
  const {w,d,cases,counter,counterZ}=s
  g.box(.12,0,d-.121,.325,3.014,.298,aged)
  g.wall(-.042,.012,.282,3,d+.033,worn,[.14,.71,.14,.003,1.305,.003,1.305,.71])
  g.box(.12,1.409,d+.072,.365,1.267,.117,M.deep)
  trade(g,s,.12,1.439,d+.138,.317,1.197)
  for(const [k,x] of cases.entries())cabinet(g,x,d-.133,k)
  const u=.673-w
  g.box(u,.013,d-.212,.481,2.989,.241,aged)
  g.box(u,.011,d-.164,.516,.824,.266,M.beam)
  framed(g,u,.736,d-.059,.497,.57,L.ink+1)
  framed(g,u,1.316,d-.059,.497,.57,L.mounting,portrait[1])
  framed(g,u,1.896,d-.059,.497,.57,L.mounting,portrait[0])
  g.box(u+.539,0,d-.227,.55,2.376,.132,aged)
  framed(g,u+.539,.532,d-.122,.539,.894,L.ink)
  framed(g,u+.539,1.552,d-.111,.531,.762,L.ink+3)
  g.box(0,2.491,d-.096,w*2-.476,.521,.209,M.deep)
  g.wall(-w+.246,2.509,w-.246,2.881,d+.024,M.brown,[0,0,6,1],[.51,.5,.264,.278])
  const board=paint(0xd6cbbc,.316,L.stock,.084)
  g.wall(-2.195,2.548,-.716,2.826,d+.031,board,[0,.505,1,.996],[.74,.78,.61,.64])
  g.wall(.716,2.549,1.896,2.827,d+.031,board,[0,.006,1,.493],[.82,.81,.61,.61])
  g.box(0,2.862,d+.021,w*2-.453,.147,.193,aged)
  g.wall(-w+.229,3.016,w-.229,3.412,d+.273,worn,[0,0,2.136,1],[.683,.716,.969,.992])
  g.wall(-.056,4.081,.292,s.h-.321,d-.309,worn,[0,0,0,.486,1.013,.486,1.013,0],[.791,.711,.374,.369])
  // Narrow frames, binding tapes and an unfinished mounting on the table.
  const z=counterZ
  g.box(counter,.909,z,1.628,.044,.698,M.pine)
  g.floor(counter-.598,z-.188,counter+.462,z+.184,.959,M.vellum)
  g.floor(counter-.472,z-.171,counter+.346,z+.168,.964,paint(0xffffff,.88,L.ink+2,.08,1))
  g.box(counter+.556,.956,z,.06,.039,.473,M.bronze)
  for(const a of sides){
    const x=counter-.061+a*.523
    g.rod([x,.982,z-.231],[x,.982,z+.231],.022,M.wood,6)
    g.rod([counter-.718,.958,z+.137*a],[counter-.718,1.032,z+.137*a],.073,M.vellum,10)
    g.rod([counter-.718,1.033,z+.137*a],[counter-.718,1.04,z+.137*a],.049,M.brown,10)
  }
  easel(g,counter+.407,z)
  drape(g,counter,z)
  g.box(counter,.126,z+.432,1.483,.566,.092,M.brown)
  for(let j=0;j<5;j++){
    const y=.146+j*.105
    g.box(counter,y,z+.487,1.439,.089,.033,aged)
    for(const a of sides)g.box(counter+a*.446,y+.041,z+.519,.093,.021,.04,M.bronze)
  }
}

const rosewood=paint(0xa14b2b,.437,L.grain,.173)
const joint=paint(0x7e361d,.416,L.grain,.181)
const glass=paint(0x426068,.246,L.upper,.41,3)

function glazedLeaf(g,x,z,width,handle){
  const half=width*.5
  g.box(x,.036,z,width-.006,.721,.077,rosewood)
  g.wall(x-half+.032,.084,x+half-.032,.674,z+.043,joint,[0,0,0,1,1,1,1,0])
  g.wall(x-half+.064,.096,x+half-.064,.658,z+.049,rosewood,[0,0,0,1,1,1,1,0])
  g.box(x,.719,z,width-.005,1.629,.039,glass)
  for(const a of sides)g.box(x+(half-.035)*a,.035,z,.061,2.326,.112,joint)
  for(const h of [.696,2.271])g.box(x,h,z,width,.098,.115,rosewood)
  if(handle){
    const u=x+handle*(half-.09)
    g.box(u,1.094,z+.058,.062,.197,.044,M.bronze)
    g.rod([u,1.105,z+.089],[u,1.272,z+.089],.013,M.latch,6)
    g.box(x,1.528,z+.027,.107,.126,.015,M.pale)
    g.wall(x-.041,1.541,x+.041,1.636,z+.039,M.grate,[0,0,.731,.589])
  }
}

export function ceramicsEntry(g,s){
  const {d,w}=s,z=d-.178
  const potZ=d+.186
  band(g,-1.398,potZ,-.058,[.085,.186,.123,.022,.135,.023,.126,.006,.086],M.wood,10)
  g.rod([-1.398,.152,potZ],[-1.398,.169,potZ],.109,M.earth,10)
  for(let j=0;j<24;j++){
    const a=j*1.716
    const r=.117+.079*Math.cos(j*4.297)
    const height=.443+.138*Math.sin(j*.791)
    const leaf=(t,w,h)=>[-1.398+t*r*Math.cos(a)+w*Math.sin(a),h,potZ+t*r*Math.sin(a)-w*Math.cos(a)]
    g.quad(j%3?M.grass:M.jade,leaf(0,0,.162),leaf(.53,.023,height-.052),
      leaf(1,0,height),leaf(.54,-.023,height-.071))
  }
  g.box(0,2.391,z,2*w-.388,.611,.236,M.deep)
  g.wall(.243-w,2.519,w-.243,2.939,z+.124,M.blind,[0,0,1.96,.37],[.676,.703,.332,.328])
  g.box(0,2.328,z+.023,2*w-.47,.063,.244,rosewood)
  for(const a of sides){
    const u=a*(w-.284)
    g.box(u,-.011,z,.117,2.46,.359,joint)
    for(let j=0;j<2;j++)glazedLeaf(g,a*(.582+(j+.5)*.485),z,.486,0)
    const leaf=g.batch.facade(inset(s,a*.59,z-.333,a*Math.PI/2))
    glazedLeaf(leaf,a*.014,0,.651,-a)
    for(const h of [.261,2.147])g.box(a*.608,h,z+.046,.064,.125,.041,M.latch)
    g.box(a*1.071,.619,z+.103,.918,.041,.201,M.deep)
    for(let i=0;i<3;i++){
      const x=a*(.759+i*.286)
      band(g,x,z+.122,.661,[.041,.029,.063,.136,.054,.035,.023,.022,.027],glaze[i+1],7)
    }
  }
}
