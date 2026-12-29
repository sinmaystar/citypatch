import {paint} from '../heritage/finishes.js'
import {position,face} from '../heritage/layout.js'
import {paper,tablet} from './print.js'
import {goods} from './counter.js'
import text from './trades.json' with {type:'json'}

const frame=paint(0x493027,.17,0,.29),walnut=paint(0xa0603e,.43,0,.29)
const red=paint(0x922f1e,.51,0,.17),timber=paint(0xfff3d8,.41,paper.sill,.33)
const plaster=paint(0xbab29b,.48,paper.canvas,.12),screen=paint(0xffe5bb,.93,paper.carving,.23)
const bronze=paint(0xc1a25d,.563,0,.769),glass=paint(0x41535b,.284,0,.773)
const ceramic=paint(0xe4e8d8,.76,0,.591),blue=paint(0x32526a,.47,0,.423)
const paperLamp=paint(0xffd381,2.317,paper.canvas,.17),white=paint(0xfff3dc,2.46,0,.064,1)
const title=[.007,-.217,.993,-.008]
const order=paint(0xffffff,1.106,24,.21),brick=paint(0x9d978f,.29,paper.brick,.14)
const {sin,cos,PI}=Math
const flooring=paint(0xe2d6bf,.47,paper.plank,.32)

function tea(g,x,z,y){
  g.rod([x,y,z],[x,y+.021,z],.064,ceramic,11,.09)
  g.rod([x,y+.015,z],[x,y+.105,z],.029,ceramic,12,.061,false)
  g.rod([x,y+.083,z],[x,y+.096,z],.058,blue,12,.061,false)
  g.rod([x,y+.105,z],[x,y+.131,z],.069,ceramic,12,.015)
  g.rod([x,y+.127,z],[x,y+.154,z],.013,blue,8,.021)
}

function setting(g,{x,z,side},k){
  for(const dx of [-.748,.748]){
    for(const dz of [-.427,.427])g.box(x+dx,0,z+dz,.081,.709,.081,frame)
    g.box(x+dx,.144,z,.047,.07,.818,walnut)
  }
  g.box(x,.641,z,1.609,.043,.957,frame)
  g.box(x,.683,z,1.712,.069,1.034,walnut)
  g.floor(x-.847,z-.501,x+.847,z+.501,.754,flooring,[0,0,.52,.58])
  g.floor(x-.187,z-.501,x+.187,z+.501,.756,k%2?red:blue)
  for(const dir of [-1,1]){
    const v=z+dir*.914
    for(const dx of [-.562,.562])g.box(x+dx,0,v,.081,.421,.247,frame)
    g.box(x,.399,v,1.339,.059,.341,walnut)
    for(const dx of [-.439,.439])g.box(x+dx,.452,v,.429,.035,.279,k%2?red:frame)
    tea(g,x+dir*.321,v-dir*.582,.753)
  }
  const a=x-side*.368
  g.box(a,.753,z,.481,.034,.291,timber)
  g.rod([a,.789,z],[a,.821,z],.124,ceramic,12,.141)
  for(let j=0;j<6;j++){
    const u=a+.073*cos(j*PI/3),v=z+.074*sin(j*PI/3)
    g.rod([u,.816,v],[u,.866,v],.049,j%2?bronze:red,7,.027)
  }
  if(k%3===1){
    const u=x+.529*side
    g.rod([u,.753,z],[u,1.1,z],.072,red,8,.069)
    g.rod([u,1.086,z],[u,1.17,z],.083,ceramic,8,.052)
    g.box(u-.081,.848,z,.033,.219,.047,frame)
  }
}

function lantern(g,x,z){
  g.rod([x,2.75,z],[x,z>0?3.073:3.53,z],.014,frame,5,.014,false)
  g.rod([x,2.367,z],[x,2.792,z],.179,paperLamp,10,.173,false)
  for(const h of [2.33,2.79])g.rod([x,h,z],[x,h+.041,z],.181,frame,10)
  g.rod([x,2.26,z],[x,2.34,z],.047,red,6,.031,false)
}

function service(batch,s){
  const g=batch.facade(s)
  g.box(0,0,-10.804,7.125,.948,1.034,timber)
  g.box(0,.942,-10.804,7.163,.049,1.056,frame)
  g.box(0,.848,-10.266,7.089,.046,.029,bronze)
  g.box(0,0,-14.192,10.286,1.31,.894,frame)
  g.box(0,1.307,-14.192,10.31,.054,.916,walnut)
  for(const side of [-1,1]){
    g.box(3.555*side,.01,-12.487,.118,.815,2.49,timber)
    g.box(3.555*side,.824,-12.487,.163,.095,2.49,frame)
  }
  for(const side of [-1,1]){
    const x=side*1.283
    const print=side<0?paper.brews:paper.pastry
    g.box(x,1.369,-14.391,2.448,1.834,.164,frame)
    g.wall(x-1.151,1.421,x+1.151,3.149,-14.298,paint(0xffffff,1.625,print,.22))
    g.box(x,3.181,-14.226,1.864,.049,.071,white)
    for(let i=0;i<6;i++){
      const a=side*(2.721+i*.423)
      const y=1.764+.046*(i%4)
      g.rod([a,1.365,-13.844],[a,y,-13.844],.141,[bronze,red,walnut][i%3],10,.142)
      g.rod([a,y,-13.844],[a,y+.041,-13.844],.156,bronze,10)
      g.box(a,1.43,-13.699,.126,.183,.014,ceramic)
    }
  }
  const rack=paint(0xffdfbe,1.042,paper.window,.236)
  for(const side of [-1,1]){
    const u=side*4.142
    g.wall(u-.712,1.351,u+.712,3.018,-14.224,rack)
    const label=side>0?text.collect:text.cash
    const a=side*2.397
    g.box(a,2.164,-10.815,1.209,.536,.114,walnut)
    g.wall(a-.568,2.207,a+.568,2.657,-10.749,tablet(label))
    for(const x of [a-.41,a+.41])g.rod([x,2.686,-10.815],[x,3.525,-10.815],.011,bronze,4,.011,false)
  }
  for(const [u,kind] of [[-.561,'cake'],[2.11,'steam']]){
    goods(batch,{...s,kind,counter:{u,d:-10.289,half:1.067},seed:411})
  }
  for(let i=0;i<4;i++)tea(g,-1.631-i*.232,-10.48,.992)
  g.box(-2.8,.995,-10.728,.536,.428,.12,frame)
  g.wall(-3.021,1.042,-2.597,1.368,-10.661,glass)
  g.box(0,3.167,-10.712,6.82,.247,.324,frame)
  g.box(0,3.097,-10.712,6.6,.082,.312,white)
  g.box(0,3.253,-10.712,6.682,.041,.336,bronze)
  for(let i=0;i<3;i++){
    const x=.531+i*.184
    for(let j=0;j<5;j++){
      const y=.994+.043*j
      g.rod([x,y,-10.963],[x,y+.102,-10.963],.057,ceramic,8,.063,false)
      g.rod([x,y+.081,-10.963],[x,y+.098,-10.963],.067,blue,8,.067,false)
    }
  }
}

function front(g,s){
  const {w}=s
  g.box(0,2.972,0,w*2,1.132,.371,frame)
  g.box(0,3.092,1.194,5.293,1.162,.209,walnut)
  g.wall(-2.577,3.172,2.577,4.177,1.306,order,title)
  for(const x of [-2.292,2.292])g.box(x,3.801,.727,.152,.201,1.062,frame)
  g.box(0,4.107,.181,13.3,.083,.589,walnut)
  g.quad(paint(0x3d4944,.57,paper.eave,.43),[-w,3.086,1.538],[w,3.086,1.538],[w,3.361,.077],[-w,3.361,.077],[0,0,5,.57])
  g.box(0,2.979,1.515,13.268,.113,.098,frame)
  if(g.level<1)return
  g.wall(-.537,2.997,.537,3.47,.198,tablet(text.seats))
  for(const side of [-1,1]){
    const x=side*4.08
    g.box(x,-.134,-.043,5.081,.991,.371,timber)
    g.box(x,.862,-.043,5.124,.084,.421,walnut)
    g.wall(x-2.51,2.362,x+2.51,3.163,.038,screen,[0,0,4,.7])
    for(const u of [1.591,3.16,4.9,6.516])g.box(side*u,-.128,-.051,.154,3.308,.268,frame)
    for(const u of [1.591,4.9,6.516]){
      g.rod([side*u,2.525,.049],[side*u,3.026,1.518],.046,frame,5,.046,false)
    }
    const a=side*2.362
    g.box(a,1.074,0,1.059,1.253,.117,frame)
    const list=side<0?paper.brews:paper.pastry
    g.wall(a-.488,1.118,a+.488,2.28,.064,paint(0xffffff,1.052,list,.196))
    lantern(g,side*4.819,.883)
    g.box(side*4.819,3.021,.645,.066,.084,.981,frame)
  }
}

export function dining(batch,s,lights,detail){
  const {w,d}=s
  const g=batch.facade(s)
  g.box(0,3.524,-d/2,2*w,6.507,d,brick)
  g.box(0,-.341,-d/2,w*2,.341,d,frame)
  g.box(0,0,-d+.114,w*2,3.592,.228,plaster)
  for(const side of [-1,1])g.box(side*(w-.099),-.172,-d/2,.198,3.782,d,brick)
  front(g,s)
  g.wall(-w,3.629,w,10.052,.026,brick,[0,0,5,2])
  g.box(0,10.042,-d/2,w*2+.464,.178,d+.84,frame)
  for(const y of [4.592,7.51]){
    for(const x of [-4.58,-1.54,1.54,4.58]){
      g.box(x,y,.081,2.541,1.84,.107,frame)
      g.wall(x-1.171,y+.094,x+1.171,y+1.748,.144,glass)
      g.wall(x-1.126,y+.204,x+1.126,y+1.617,.168,screen,[0,0,2,1])
      if(g.level>0)for(const u of [0,.73,-.73])g.box(x+u,y,.166,.065,1.841,.041,walnut)
    }
    g.box(0,y+1.85,.176,w*2,.123,.437,frame)
  }
  if(g.level<1)return
  g.floor(-w,0,w,-d,.016,flooring,[0,0,5,7])
  g.floor(-w,-d,w,0,3.492,plaster,[0,0,3,4])
  for(let i=1;i<=3;i+=2){
    const f=batch.facade(s,i)
    const x=i===1?-d*.5:d*.5
    f.wall(x-d/2,.737,x+d/2,3.495,-w+.21,plaster,[0,0,3,1])
    f.wall(x-d/2,0,x+d/2,.768,-w+.22,timber,[0,0,5,1])
    for(let j=-2;j<=2;j++){
      const u=x+2.917*j
      f.wall(u-.981,1.05,u+.981,2.79,-w+.241,screen)
      f.box(u-1.396,0,-w+.289,.171,3.524,.175,frame)
    }
  }
  for(const z of [-2.566,-5.817,-9.068]){
    g.box(0,3.308,z,w*2,.219,.291,frame)
    for(const side of [-1,1])lantern(g,3.675*side,z)
    const [x,v]=position(face(s,0),0,z)
    lights.push({x,y:s.y,z:v,r:6.13,k:2,gain:.95})
  }
  if(!detail)return
  const room=detail.facade(s)
  for(const [i,p] of s.tables.entries())setting(room,p,i)
  service(detail,s)
}
