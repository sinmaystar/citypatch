import {contact} from './contact.js'
import {p} from './palette.js'
import {rack} from './domestic.js'
import {parked} from './parked.js'

function basin(g){
  g.box(0,-.061,0,1.32,.628,.601,p.brick)
  g.box(0,.562,0,1.361,.066,.669,p.cement)
  g.box(0,.617,-.274,1.348,.831,.116,p.tile)
  g.box(0,.617,.273,1.348,.246,.112,p.tea)
  for(const side of [-1,1])g.box(side*.603,.623,0,.131,.239,.454,p.tile)
  g.floor(-.552,-.227,.552,.227,.739,p.tube)
  for(const side of [-1,1]){
    const x=side*.311
    g.rod([x,-.124,-.342],[x,1.157,-.342],.024,p.steel,6)
    g.rod([x,1.149,-.347],[x,1.149,.017],.023,p.chrome,6)
    g.rod([x,1.152,.012],[x,1.071,.012],.026,p.chrome,6)
    g.box(x,1.156,-.091,.043,.062,.039,p.chrome)
    g.box(x,1.208,-.091,.123,.025,.047,side>0?p.red:p.blue)
  }
  g.rod([-.237,.624,.013],[-.237,.91,.013],.168,p.plum,9,.184)
  g.rod([-.237,.908,.013],[-.237,.914,.013],.166,p.water,9)
}

function wash(g){
  g.box(0,-.061,0,.728,.811,.593,p.plaster)
  g.box(0,.728,0,.739,.071,.607,p.white)
  g.box(0,.793,.023,.674,.025,.481,p.teal)
  g.box(0,.783,-.241,.712,.092,.115,p.frame)
  g.box(0,.81,.159,.218,.027,.051,p.lead)
  g.rod([.287,.586,-.252],[.421,.171,-.272],.034,p.frame,6)
  g.rod([.421,.179,-.272],[.499,.016,-.063],.034,p.frame,6)
  g.box(-.234,.794,-.234,.099,.111,.114,p.jade)
}

function shoe(g,x,y,z,tone){
  if(g.level<2){
    g.box(x,y,z,.11,.115,.268,tone)
    return
  }
  let prev
  for(const [v,width,h] of [[-.136,.034,.108],[-.073,.047,.136],[.027,.058,.094],[.118,.049,.068],[.143,.024,.041]]){
    const q=z+v
    const ring=[[x-width,y,q],[x+width,y,q],[x+width*.831,y+h,q],[x-width*.831,y+h,q]]
    if(prev){
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        g.quad(tone,prev[i],prev[j],ring[j],ring[i])
      }
    }else g.quad(tone,...ring)
    prev=ring
  }
  g.quad(tone,...prev)
  g.box(x,y+.114,z-.074,.065,.021,.078,p.black)
  g.box(x,y-.014,z,.092,.021,.252,p.lead)
}

function cobbler(g,s){
  for(const dir of [-1,1])g.box(dir*.731,-.056,0,.117,.893,.524,p.walnut)
  g.box(0,.117,0,1.49,.065,.446,p.wood)
  g.box(0,.823,0,s.w,.097,s.d,p.wood)
  for(let i=-2;i<2;i++){
    const tone=[p.plum,p.black,p.walnut,p.ink][i+2]
    for(const dir of [-1,1]){
      shoe(g,.318*(i+.5)+dir*.064,.194,.032,tone)
    }
  }
  g.rod([-.571,.92,-.091],[-.571,1.014,-.091],.149,p.cast,9)
  g.rod([-.571,1.011,-.091],[-.571,1.071,-.091],.12,p.chrome,9)
  g.box(-.146,.918,.064,.314,.038,.182,p.walnut)
  shoe(g,-.117,.967,.039,p.iron)
  for(const x of [.227,.428,.61]){
    g.rod([x,.92,-.141],[x,1.063,-.141],.074,p.steel,8)
    g.rod([x,1.063,-.141],[x,1.089,-.141],.074,p.rust,8)
  }
  g.rod([.306,.947,.127],[.658,.937,.039],.024,p.bamboo,6)
  g.rod([.292,.944,.049],[.324,.944,.209],.041,p.cast,6)
}

function flowerpot(g,{w,type,seed}){
  const tall=type==='palm',r=w*.418,h=tall?.496:.359
  const clay=seed%2?p.rust:p.plum
  g.rod([0,-.061,0],[0,h,0],r*.726,clay,11,r)
  g.rod([0,h-.071,0],[0,h,0],r*1.046,clay,11)
  g.rod([0,h,0],[0,h+.003,0],r*.897,p.walnut,11)
  const stem=tall?.714:.037
  g.rod([0,h,0],[0,h+stem,0],.036,p.walnut,7,.024)
  for(let i=0;i<17;i++){
    const a=i*2.391+seed
    const dx=Math.cos(a),dz=Math.sin(a)
    const l=(tall?.427:.275)*(1-.04*(i%9))
    const peak=stem*(1-.084*(i%8))
    const point=(u,v,y)=>[u*dx-v*dz,h+peak+y,u*dz+v*dx]
    const p0=point(0,0,0),p1=point(l,0,l*(.236+Math.sin(a*.417)))
    const a1=point(l*.56,-.033,l*.752),b1=point(l*.56,.036,l*.671)
    const tone=[p.leaf,p.sage,p.jade,p.bud,p.leaf][(seed+i)%5]
    g.quad(tone,p0,a1,p1,b1)
  }
}

function seat(g,s){
  const w=s.w,d=s.d
  g.box(0,.389,0,w,.067,d,s.type==='bench'?p.wood:p.teal)
  for(const dir of [-1,1])g.box(dir*(w*.5-.104),-.054,0,.096,.462,d-.078,p.walnut)
  if(s.type==='bench'){
    g.box(0,.173,0,w-.104,.092,.104,p.wood)
    for(const dir of [-1,1])g.box(dir*.688,.292,-.186,.087,.544,.091,p.walnut)
    g.box(0,.601,-.163,w,.194,.054,p.wood)
  }
}

export function yard(batch,s){
  const g=batch.facade(s)
  if(g.level<1)return
  contact(g,p.asphalt,0,0,s.w*.781,s.d*.77,.002,.173)
  switch(s.type){
    case 'tap': return basin(g)
    case 'tub': return wash(g)
    case 'bike':
    case 'bicycle': return parked(g,s)
    case 'line': return rack(g,0,0,0,s.w-.211,s.seed,p.asphalt)
    case 'palm':
    case 'pot': return flowerpot(g,s)
    case 'bench':
    case 'stool': return seat(g,s)
    case 'shelf': return cobbler(g,s)
    case 'basket':
      g.box(0,-.081,0,.647,.496,.437,p.bamboo)
      g.box(0,.387,0,.686,.071,.478,p.walnut)
      g.box(.022,.433,.026,.591,.062,.377,p.denim)
      g.box(-.049,.492,-.022,.472,.06,.349,p.sheet)
      break
    case 'bucket':
      g.rod([0,-.042,0],[0,.447,0],.13,p.red,9,.198)
      g.rod([0,.446,0],[0,.456,0],.185,p.water,9)
      for(const dir of [-1,1])g.rod([dir*.181,.421,0],[0,.608,0],.014,p.chrome,5)
  }
}
