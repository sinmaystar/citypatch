import {board,words,poster} from './lettering.js'
import {eaves} from './plan.js'
import {p} from './palette.js'

const shops=['market','wash','tailor','barber','buns','produce','beds','repair',
  'phone','waterShop','tea','tools','clothing','rice','bikes','locks','flatbread',
  'cold','meat','inn','grain','printing','parcel','noodles','fruit','food',
  'pharmacy','shoes','lace','milk','salon','drugs','grocery','bakery','chairs']

function sign(g,s){
  const key=shops[s.seed%shops.length]
  const w=s.w-.209,y=2.718+.042*(s.seed%5),h=.741+(s.seed%3)*.089
  const d=Math.min(.22+.041*(s.seed%4),s.reach-.022)
  const tone=board(key)
  g.box(0,y,d*.5-.003,w,h,d+.006,tone)
  const width=Math.min(w-.22,2.371+.498*(s.seed%4))
  words(g,key,0,y+.069,d+.009,width,h-.136)
  if(g.level<2)return
  g.wall(-w*.5,y-.063,w*.5,y,d-.014,p.lead)
  if(s.seed%4!==1)g.floor(-.971,.038,.971,d-.019,y-.007,p.strip)
  if(s.reach>.739&&s.seed%7<3){
    const a=w*.497,reach=s.reach-.019
    const wall=y-.043,h=wall-.23
    const shade=s.seed%2?p.shadeCloth:p.plumCloth
    g.quad(shade,[-a,h,reach],[a,h,reach],[a,wall,0],[-a,wall,0])
    g.wall(-a,h-.164,a,h,reach,shade)
    g.wall(-a,h-.139,a,h-.115,reach+.006,p.sheet)
    for(const x of [-a+.134,a-.134]){
      g.quad(p.lead,[x,h-.337,0],[x,h-.298,0],[x,h,reach],[x,h-.042,reach])
    }
  }
}

function utility(g,s,a){
  const x=-a+.141
  const h=eaves(s.storeys)
  const tone=s.seed%3===1?p.rust:p.stone
  g.rod([x,-.431,.061],[x,h+.307,.061],.043,tone,5,.045,false)
  for(const y of [1.096,h+.226]){
    g.box(x,y,.046,.103,.064,.127,p.lead)
  }
  if(s.retail)return
  if(s.seed%3===2){
    poster(g,s.seed%8,x+.298,1.151,.008,.396)
  }else{
    g.box(x+.207,1.334,.035,.271,.36,.087,p.lead)
    g.wall(x+.118,1.442,x+.298,1.667,.085,p.fan)
  }
}

function cage(g,x,y,a,reach,seed){
  const d=Math.min(reach-.057,.341)
  const h=1.86
  g.floor(x-a,0,x+a,d,y,p.cement)
  g.wall(x-a,y,x+a,y+h,d,p.grille,[0,0,Math.round(a*14),5])
  for(const u of [x-a,x+a])g.quad(p.grille,[u,y,0],[u,y,d],[u,y+h,d],[u,y+h,0],[0,0,3,5])
  const tone=seed%7<2?p.rust:seed%2?p.lead:p.blue
  g.quad(tone,[x-a-.09,y+h,d+.049],[x+a+.09,y+h,d+.049],
    [x+a+.09,y+h+.169,0],[x-a-.09,y+h+.169,0])
  g.wall(x-a-.09,y+h-.057,x+a+.09,y+h,d+.049,tone)
}

export function street(batch,s){
  const g=batch.facade(s)
  if(s.retail)sign(g,s)
  if(g.level<2)return
  const a=s.w*.5,pitch=s.w/s.n
  if(s.seed%5===1)utility(g,s,a)
  if(!s.retail&&s.seed%7===0){
    const x=s.n===1?0:s.w*.25
    const key=s.seed%3?'vacant':'beds'
    g.box(x,2.737,.021,1.556,.382,.054,board(key))
    words(g,key,x,2.783,.057,1.364,.294)
  }
  if(s.reach<.279)return
  for(let i=0;i<s.n;i++){
    const x=(i+.5)*pitch-a
    const k=(s.seed>>6)+i*127
    const floor=1+(k>>>4)%(s.storeys-1)
    const y=eaves(floor)
    if(k%4===0&&s.reach>.452){
      g.box(x+.32,y+.049,.187,.827,.543,.392,p.plaster)
      g.wall(x-.072,y+.067,x+.42,y+.567,.392,p.fan)
      g.wall(x+.491,y+.374,x+.702,y+.487,.392,p.blue)
      g.floor(x-.136,0,x+.784,.421,y+.045,p.rust)
    }else if(k%7<3){
      cage(g,x,y+.596,pitch*.367,s.reach,k)
    }
  }
}
