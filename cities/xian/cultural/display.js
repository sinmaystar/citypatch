import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {sides,band} from './timber.js'

const {sin,cos,PI}=Math
const white=paint(0xf8f3df,.89,L.mottle,.43)
const blue=paint(0x486f8d,.63,L.mottle,.41)
const enamel=paint(0x608378,.69,L.mottle,.58)
const steel=paint(0x979491,.26,L.mottle,.7)
const jade=paint(0x638c71,.77,L.mottle,.43)
const colours=[M.cedar,jade,M.wall,M.latch,M.brown,M.ink,M.pine,M.bronze]
const covers=[blue,enamel,M.cedar,M.wood,M.ink]

function cup(g,x,z,p,y=.93){
  band(g,x,z,y,[.036,.086,.049,.012,.045],p,8)
  g.rod([x,y+.096,z],[x,y+.1,z],.041,M.brown,8)
}

function fan(g,x,z,layer){
  const r=.314,y=.981
  const sheet=paint(0xffedce,.85,layer,.05,1)
  const rib=paint(0xc59b68,.69,L.grain)
  function at(i,k=1){
    const b=(i-9)*.163
    return [x+sin(b)*r*k,y+cos(b)*r*k,z+(i%2)*.027-k*.034]
  }
  function uv(i,k){
    const b=(i-9)*.163
    return [.5+.5*sin(b)*k,cos(b)*k]
  }
  g.box(x,.941,z,.237,.051,.131,M.brown)
  for(let i=0;i<18;i++){
    const j=i+1
    g.quad(sheet,at(i,.47),at(j,.47),at(j),at(i),[...uv(i,.47),...uv(j,.47),...uv(j,1),...uv(i,1)])
    if(!(i%2))g.rod([x,y,z],at(i),.006,rib,4,.003,false)
  }
  g.rod([x,y,z],at(18),.008,rib,4,.008,false)
  g.rod([x,y,z],[x,y,z+.027],.019,M.latch,7)
}

function books(g,x,z,seed){
  for(const a of sides){
    const u=x+a*.239
    const n=a<0?4:6
    for(let j=0;j<n;j++){
      const y=.932+j*.038
      const v=z+.07*cos(seed+j)
      g.box(u,y,v,.323,.034,.393,M.vellum)
      g.box(u,y+.031,v,.327,.007,.401,covers[(j+seed)%5])
      if(j===n-1){
        g.box(u-.08,y+.038,v-.052,.053,.003,.171,M.vellum)
        for(let k=0;k<4;k++)g.box(u+.122,y+.038,v-.15+k*.096,.05,.007,.009,M.cloth)
      }
    }
  }
}

export function latte(g,x,z,base=.969,leaf=false){
  const milk=paint(0xffebc7,.86)
  const foam=paint(0xc7874a,.64,L.mottle,.266)
  const y=base+.111
  band(g,x,z,base,[.034,.013,.034,.09,.046,.003,.049,.005,.047,-.004,.043],white,14)
  g.rod([x,y-.004,z],[x,y-.001,z],.045,foam,14)
  if(leaf){
    for(const a of sides)for(let j=-3;j<=3;j++){
      const w=a*(.03-.002*j*j),u=z+.008*j
      g.quad(milk,[x,y,u],[x+w*.684,y,u-.001],[x+w,y,u-.013],[x,y,u-.005])
    }
    g.rod([x,y,z-.03],[x,y,z+.033],.001,milk,4)
    return
  }
  for(const a of sides){
    // Twin curves in the crema.
    let p=[x,y,z+.029]
    for(let i=1;i<=13;i++){
      const t=PI*i/13
      const q=[x+a*.028*sin(t)**3,y,z+.023*cos(t)+.01*cos(t*2)]
      g.quad(milk,[x,y,p[2]],p,q,[x,y,q[2]])
      p=q
    }
  }
}

function drinks(g,x,z,pot){
  const u=x-.247
  g.box(x,.932,z,.86,.038,.461,M.wood)
  if(pot){
    band(g,u,z,.972,[.094,.04,.138,.112,.117,.04,.07,.019,.044],enamel,10)
    band(g,u,z,1.176,[.061,.017,.023,.035,.031],M.latch,8)
    g.rod([u+.096,1.052,z],[u+.194,1.177,z],.041,enamel,6,.021)
    g.rod([u-.129,1.063,z],[u-.187,1.157,z],.021,enamel,6)
    g.rod([u-.189,1.157,z],[u-.091,1.148,z],.021,enamel,6)
  }else{
    g.box(u,.976,z,.298,.354,.287,steel)
    g.box(u,1.057,z+.113,.241,.171,.079,M.ink)
    g.box(u,1.171,z+.163,.213,.047,.11,M.bronze)
    g.box(u,.974,z+.157,.281,.022,.153,steel)
    g.box(u,1.323,z,.327,.029,.289,M.carbon)
    for(const a of sides)g.box(u+a*.067,1.267,z+.153,.04,.025,.023,a>0?M.cafe:M.ink)
  }
  if(pot)for(let j=0;j<3;j++)cup(g,x+.057+.119*j,z+.041*cos(j*2),j===1?blue:white,.97)
  else for(const a of sides)latte(g,x+.174+a*.061,z+.079*a,.969,a<0)
}

function food(g,x,z){
  for(const a of sides){
    const u=x+.18*a
    band(g,u,z,.932,[.083,.09,.139,.019,.138],white,10)
    g.rod([u,1.035,z],[u,1.04,z],.125,M.brown,10)
    for(let j=0;j<7;j++){
      const p=[u+.077*cos(j),1.041,z+.064*sin(j)]
      g.rod(p,[p[0]+.029,p[1]+.014,p[2]+.017],.026,j%3?M.cloth:M.grass,5)
    }
    for(const i of sides)g.rod([u-.165,1.061,z+.089+i*.009],[u+.167,1.061,z+.027+i*.009],.007,M.pine,4,.004,false)
  }
}

function records(g,x,z){
  g.box(x,.933,z,.519,.083,.405,M.deep)
  for(const [i,p] of [M.ink,M.steel,M.ink,M.vermilion,M.vellum].entries()){
    const r=[.182,.165,.156,.063,.012][i]
    g.rod([x,1.017+i*.003,z],[x,1.02+i*.003,z],r,p,21)
  }
  g.rod([x+.209,1.028,z-.117],[x+.159,1.057,z+.11],.012,steel,6)
  g.box(x+.142,1.043,z+.106,.047,.009,.027,M.pale)
  g.box(x-.339,.931,z-.149,.336,.351,.065,M.brown)
  g.wall(x-.498,.939,x-.177,1.271,z-.107,paint(0xffffff,.81,L.ink+1,.27,2))
}

function bouquet(g,x,z){
  band(g,x,z,.93,[.117,.173,.152,.03,.157],M.bronze,9)
  for(let i=0;i<17;i++){
    const a=2.399*i,r=.23*(i%7)/7
    const flower=[x+r*cos(a),1.438+.093*cos(i*.793),z+r*sin(a)]
    g.rod([x,1.069,z],flower,.008,M.grass,3,.006,false)
    g.rod(flower,[flower[0]+.033,flower[1]+.062,flower[2]],.037,i%4===0?white:i%3?M.cedar:M.latch,5,.043)
  }
}

function easel(g,x,z,i){
  const a=x-.261,b=x+.261
  g.box(x,.934,z-.054,.594,.071,.276,M.wood)
  g.box(x,1.002,z,.549,.394,.061,M.deep)
  g.wall(a,1.017,b,1.381,z+.035,M.vellum)
  g.wall(a+.021,1.042,b-.021,1.356,z+.044,paint(0xffffff,.82,L.ink+i%8,.116,1))
  for(const k of sides)g.rod([x+k*.17,.935,z-.206],[x+k*.14,1.321,z],.026,M.wood,4,.024,false)
  band(g,x+.371,z,.94,[.059,.168,.057,.012,.063],blue,7)
  for(let j=0;j<5;j++)g.rod([x+.37,1.04,z],[x+.37+.087*sin(j),1.224+j*.021,z+.063*cos(j)],.009,M.pine,5)
}

function ink(g,x,z){
  for(const k of sides){
    const u=x+k*.223
    g.box(u,.934,z,.374,.076,.362,M.deep)
    g.rod([u,1.002,z],[u,1.038,z],.16,k<0?M.ink:M.slab,11)
    g.rod([u,1.035,z],[u,1.043,z],.124,M.carbon,11)
    g.box(u-.024,1.043,z,.046,.126,.024,M.ink)
    g.box(u-.024,1.064,z+.012,.032,.089,.004,M.latch)
    if(k===1){
      g.rod([u-.246,.949,z+.274],[u+.181,.949,z+.274],.014,M.pine,6)
      g.rod([u+.181,.949,z+.274],[u+.263,.949,z+.274],.017,M.ink,6,.003)
    }
  }
}

function camera(g,x,z){
  g.box(x,.934,z,.284,.162,.112,M.ink)
  g.box(x,1.095,z,.285,.03,.119,steel)
  g.box(x-.021,1.123,z,.11,.036,.103,M.carbon)
  g.box(x-.108,1.122,z,.049,.018,.042,M.bronze)
  g.rod([x,1.021,z+.049],[x,1.021,z+.171],.068,M.carbon,12,.079)
  g.rod([x,1.021,z+.168],[x,1.021,z+.19],.08,steel,12,.079)
  g.rod([x,1.021,z+.189],[x,1.021,z+.194],.071,M.glass,12)
  for(let j=0;j<3;j++){
    g.box(x+.28,.932+j*.017,z+.03*j,.204,.016,.321,M.vellum)
  }
  g.floor(x+.193,z-.077,x+.362,z+.194,.989,paint(0xffffff,.88,L.ink+3,.28,2))
}

function brushes(g,s,x,z){
  const stand=M.brown
  for(const a of sides){
    g.box(x+a*.31,.927,z,.038,.529,.041,stand)
    g.box(x+a*.31,.925,z,.085,.027,.26,stand)
  }
  g.box(x,1.425,z,.764,.054,.053,stand)
  for(let i=0;i<11;i++){
    const u=x-.268+i*.054,h=1.115+(i*7%5)*.013
    g.rod([u,h,z],[u,1.433,z],.013,i%3?M.pine:M.ink,5,.011,false)
    g.rod([u,h,z],[u,h-.045,z],.019,M.ink,5,.019,false)
    g.rod([u,h-.043,z],[u,h-.136,z],.018,i%3?white:M.brown,6,.002,false)
  }
  const side=Math.sign(s.counter)
  for(let j=0;j<3;j++){
    const u=x-side*(j*.206-.143)
    g.box(u,.947,z+.263,.184,.018,.142,M.ink)
    g.rod([u,.963,z+.256],[u,.97,z+.256],.062,M.ink,9,.061)
  }
}

export function sealTray(g,x,z,rand){
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const u=x-.376+i*.117,v=z-.17+j*.162,h=.081+rand()*.073
    g.box(u,.931,v,.085,h,.083,colours[(i*5+j*3)%8])
    g.box(u,.931+h,v,.074,.012,.074,j%2?M.latch:jade)
    if(i%2)g.rod([u,.941+h,v],[u+.011,.976+h,v],.029,M.pale,5,.018,false)
  }
  g.rod([x+.45,.943,z+.21],[x+.45,.972,z+.21],.073,M.pale,8,.074)
  g.rod([x+.45,.975,z+.21],[x+.45,.98,z+.21],.061,M.vermilion,8,.061)
}

function vessels(g,x,z,bar,rand){
  for(let i=0;i<5;i++){
    const u=x-.442+i*.212,v=z+(i%2?.161:-.134),h=rand()*.126+.04
    const p=bar?i%2?M.pine:M.grass:i%3===0?jade:i%3===1?white:M.bronze
    if(bar)band(g,u,v,.931,[.048,.11+h,.046,.04,.026,.077,.022],p,7)
    else band(g,u,v,.931,[.056,.13,.106,h,.048,.071,.046,.018,.061],p,8)
    band(g,u,v,1.041+h,[.042,.019,.049],M.latch,8)
  }
}

function paper(g,x,z){
  for(let i=0;i<8;i++){
    const d=z-.214+i%3*.103
    const u=x-.139+((i%3)-1)*.062,y=.97+Math.floor(i/3)*.088
    g.rod([u-.369,y,d],[u+.321,y,d],.049,i%2?M.vellum:M.cloth,6,.049)
    g.rod([u+.027,y,d],[u+.081,y,d],.053,M.vermilion,6,.053,false)
  }
  for(let j=0;j<4;j++)g.box(x+.31,.934+j*.033,z+.16,.358,.029,.32,j%2?M.vellum:M.pale)
  g.floor(x+.16,z+.021,x+.45,z+.293,1.065,paint(0xffffff,.7,L.ink))
}

export function tabletop(g,s,rand){
  const x=s.counter,z=s.counterZ+.017
  switch(s.stock){
    case 'bar':case 'vase':return vessels(g,x,z,s.stock==='bar',rand)
    case 'seal':return sealTray(g,x,z,rand)
    case 'brush':return brushes(g,s,x,z)
    case 'paper':return paper(g,x,z)
    case 'fan':return fan(g,x,z,L.ink+3)
    case 'books':return books(g,x,z,s.seed)
    case 'dessert':case 'tea':return drinks(g,x,z,true)
    case 'cafe':return drinks(g,x,z,false)
    case 'food':return food(g,x,z)
    case 'records':return records(g,x,z)
    case 'flower':return bouquet(g,x,z)
    case 'art':return easel(g,x,z,s.name)
    case 'ink':return ink(g,x,z)
    case 'photo':return camera(g,x,z)
  }
}
