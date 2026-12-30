import {paint,P} from './material.js'
import {turn,tablet} from './architecture.js'
import {flowerBed} from './viewing-deck.js'

const {PI,sin,cos}=Math
const oak=paint(0x754436,.37,0,.194,4)
const bronze=paint(0xa37d44,.53,0,.72,3)
const silk=paint(0xa65934,.48,0,.127,3)
const fabric=paint(0x476260,.47,0,.047,3)
const clay=paint(0xc69c6f,.514,1,.176,3)
const porcelain=paint(0xe0e1dd,.55,0,.37,3)
const leaf=[0x496637,0x778548,0x285e37,0x436832,0x254132].map(c=>paint(c,.36,0,.134,3))
const luggage=[paint(0x802f24,.277,0,.38),paint(0x284445,.22,0,.244),paint(0x887a6c,.31,0,.46)]

function plant(m,y,h,w){
  const b=y+h*.36
  const n=m.level>1?12:8
  m.rod([0,y-.027,0],[0,b,0],w*.305,clay,n,w*.47)
  m.rod([0,b-.053,0],[0,b+.02,0],w*.494,bronze,n)
  m.rod([0,b+.02,0],[0,b+.03,0],w*.457,P.dark,n)
  if(m.level<1)return
  for(let i=0;i<10;i++){
    const a=i*2.4,dx=cos(a)*w,dz=sin(a)*w
    const mid=b+h*(.42-i*.021)
    const root=[dx*.04,b,dz*.04],tip=[dx*.39,mid,dz*.39]
    m.rod(root,tip,.013,leaf[0],4,.007,false)
    for(let k=0;k<(m.level>1?7:3);k++){
      const t=k/7,tilt=a+k*2.26
      const u=cos(tilt)*w*.37,v=sin(tilt)*w*.37
      const end=[tip[0]+u,mid+(.165-.34*t)*h,tip[2]+v]
      const inner=[dx*.39,mid-h*t*.21,dz*.39]
      const x=dx*.39+u*.47,z=dz*.39+v*.47
      const centre=[x,(end[1]+inner[1])*.5+.067,z]
      const mat=leaf[(k+2*i)%leaf.length]
      for(const dir of [-1,1])m.quad(mat,inner,centre,end,
        [x+dir*v*.226,centre[1]-.047,z-dir*u*.226])
    }
  }
}

function seat(m,y,h,w,d,soft){
  const cloth=soft?fabric:oak
  m.box(0,y+.154,0,w,.214,d,oak)
  for(const dir of [-1,1]){
    const x=dir*(w*.5-.144)
    m.box(x,y,-.031,.095,.188,d-.124,bronze)
    m.box(x,y+.319,0,.172,h*.403,d-.014,cloth)
  }
  m.box(0,y+.36,-d*.396,w-.271,h-.366,d*.199,cloth)
  if(m.level<1)return
  const n=soft?3:4,pitch=(w-.479)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*pitch
    m.box(x,y+.368,d*.101,pitch-.016,.117,d*.805,cloth)
    m.box(x,y+.46,-d*.246,pitch-.011,h-.499,.129,cloth)
    if(!soft||i===1)continue
    const pillow=turn(m,x+(i?.097:-.142),-.063,i?-.24:.255)
    pillow.box(0,y+.477,0,.487,.382,.164,silk)
    pillow.box(0,y+.668,0,.491,.029,.17,P.cream)
  }
}

function table(m,y,h,w,d){
  m.box(0,y+.084,0,w-.46,.391,d-.242,P.walnut)
  m.box(0,y+h-.063,0,w,.064,d,P.marble)
  if(m.level<1)return
  m.box(0,y+.027,0,w-.283,.082,d-.156,bronze)
  const tea=turn(m,.329,.061,.104)
  tea.box(0,y+h+.003,0,.634,.038,.383,oak)
  for(const x of [-.163,.182]){
    const t=h+y+.043
    tea.rod([x,t,0],[x,t+.018,0],.112,porcelain,10,.119)
    tea.rod([x,t+.019,0],[x,t+.103,0],.054,porcelain,12,.072)
    tea.rod([x,t+.103,0],[x,t+.106,0],.062,silk,12)
  }
  const book=turn(m,-.625,.027,-.15)
  book.box(0,y+h+.003,0,.365,.029,.243,silk)
  book.box(.013,y+h+.011,0,.359,.014,.246,P.cream)
  book.box(0,y+h+.037,0,.242,.033,.317,P.enamel)
}

export function cases(m,y,h,w,d){
  const n=w>1?3:2
  const dx=w/n
  for(let i=0;i<n;i++){
    const x=dx*(i+.5)-w/2,k=i===1?h-.263:h-.407
    const p=turn(m,x,.02*sin(i*4),i===0?.028:-.083)
    const q=dx-.029
    p.box(0,y+.088,0,q,k,d-.216,luggage[(i+n)%3])
    if(m.level<1)continue
    const top=y+k+.088
    p.box(0,y+.09,.044,q+.017,k,.035,P.steel)
    for(const dir of [-1,1]){
      p.box(dir*.066,top,-.168,.014,h-k-.143,.024,P.aluminum)
      p.box(dir*.091,y+.128,d*.5-.112,.021,k-.094,.027,P.steel)
      for(const a of [-.108,.108])p.box(dir*.14,y,a,.059,.093,.064,P.steel)
    }
    p.box(0,y+h-.052,-.168,.198,.036,.05,P.steel)
  }
}

function doors(m,g,y,h,w){
  for(const x of [-w*.5+.026,w*.5-.026])m.box(x,y,0,.052,h,.112,bronze)
  for(const [base,rise] of [[y,.214],[y+.821,.105],[y+h-.143,.143]])m.box(0,base,0,w,rise,.112,bronze)
  if(g)g.wall(-w*.5+.045,y+.151,w*.5-.045,y+h-.1,0,P.fixture)
  for(const dir of [-1,1]){
    const x=dir*(w*.5-.166)
    m.box(x,y+.842,.103,.042,.819,.055,P.gold)
    for(const top of [.92,1.57])m.box(x,y+top,.064,.046,.044,.123,bronze)
  }
}

export function furnish(m,g,q){
  const {u,v,w,d,top:h,base:y,angle,kind}=q
  const s=turn(m,u,v,angle)
  if(kind==='door')doors(s,g&&turn(g,u,v,angle),y,h,w)
  if(kind==='column'){
    s.box(0,y,0,w,h,d,P.marble)
    s.box(0,y,0,w+.049,.277,d+.049,P.dark)
    s.box(0,y+h-.258,0,w+.128,.257,d+.128,bronze)
    s.box(0,y+h-.279,0,w+.083,.029,d+.083,P.strip)
    if(m.level>0)for(let i=0;i<4;i++){
      const p=turn(s,0,0,i*PI/2)
      for(const x of [-.281,.281])p.box(x,y+.27,.369,.02,h-.481,.027,bronze)
      p.box(0,y+1.77,.386,.163,.637,.054,bronze)
      p.box(0,y+1.841,.447,.117,.502,.114,P.lamp)
    }
  }
  if(kind==='seat'||kind==='sofa')seat(s,y,h,w,d,kind==='sofa')
  if(kind==='pot')plant(s,y,h,w)
  if(kind==='table')table(s,y,h,w,d)
  if(kind==='case')cases(s,y,h,w,d)
  if(kind==='planter')flowerBed(m,{u,d:-v,w,base:y})
  if(kind==='route'){
    const p=turn(s,0,0,PI)
    p.box(0,y+.04,0,w,.094,d,bronze)
    p.box(0,y+.131,0,w-.148,h-.131,.166,P.walnut)
    tablet(p,'hotelGuide',0,y+h-.296,.098,w-.283,.154)
    for(const [i,id] of ['hotelUp','hotelDesk','hotelCafe','hotelBreakfast'].entries()){
      const y0=y+h-.413-i*.276
      p.wall(.111-w/2,y0,w/2-.111,y0+.008,.086,bronze)
      tablet(p,id,0,y0-.189,.099,w-.291,.094,0xfff4d7,1.57)
    }
  }
}
