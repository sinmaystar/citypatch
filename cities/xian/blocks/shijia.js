import {point} from './mesh.js'
import {BAY} from './atlas.js'
import {PAINT,WINDSCREEN} from './glass.js'
import {solid} from './cladding.js'

const tile=solid({finish:7})
const umber=0x764638,brick=0x936e58,mortar=0xe0ddd4,steel=0x585853

function parapet(shell,{pts:p,h,kind},y,level){
  const post=kind==='post',b=y+h
  const a=level<0||post?y:b-.304
  const at=(i,v)=>[p[i],v,p[i+1]]
  for(let i=0;i<8;i+=2){
    const j=(i+2)%8
    const face=(lo,hi,color,coat)=>shell.face(at(i,lo),at(j,lo),at(j,hi),at(i,hi),coat,color)
    if(i%4===0&&a>y)face(y,a,brick,tile)
    if(i%4===0||post)face(a,b,mortar,PAINT)
  }
  shell.face(at(0,b),at(2,b),at(4,b),at(6,b),PAINT,0xaca99f)
}

function head(shell,{front:e,stair},u,y,level){
  const {span,glass,knee,rise,face,fold,rear,hood,cap}=stair
  const a=u-span,b=u+span,l=u-glass,r=u+glass
  const at=(x,h,d)=>point(e,x,y+h,d)
  const depth=h=>h<knee?face:face+(fold-face)*(h-knee)/(rise-knee)
  function panel(x,z,lo,hi,kind,color,offset=0){
    const d=depth(lo)+offset,v=depth(hi)+offset
    shell.face(at(x,lo,d),at(z,lo,d),at(z,hi,v),at(x,hi,v),kind,color)
  }
  function sides(x,flip){
    const q=at(x,knee,face),v=at(x,knee,rear)
    shell.face(at(x,0,face),at(x,0,rear),v,q,tile,umber,1,1,flip)
    shell.face(q,v,at(x,rise,rear),at(x,rise,fold),tile,umber,1,1,flip)
  }
  sides(a,true)
  sides(b,false)
  for(const [lo,hi] of [[0,knee],[knee,rise]]){
    panel(a,l,lo,hi,tile,umber)
    panel(r,b,lo,hi,tile,umber)
    panel(l,r,lo,hi,WINDSCREEN,0x252c2d)
  }
  shell.face(at(a,rise,fold),at(b,rise,fold),at(b,rise,rear),at(a,rise,rear),PAINT,0xb4aba0)
  // The lift overrun steps above the stair, in pale render behind the tiles.
  shell.box(e,a,b,y,y+cap,hood,rear,mortar,BAY.plaster)
  if(level<0)return
  panel(a,b,rise-.091,rise,PAINT,mortar,.018)
  panel(l,r,knee-.045,knee,PAINT,steel,.012)
  if(level<1)return
  for(let i=0;i<=4;i++){
    const x=l+(r-l)*i/4
    panel(x-.042,x+.042,0,knee,PAINT,steel,.012)
    panel(x-.042,x+.042,knee,rise,PAINT,steel,.012)
  }
  for(let j=1;j<3;j++){
    const h=knee+j*(rise-knee)/3
    panel(l,r,h-.047,h+.047,PAINT,steel,.024)
  }
  const back={x:e.x,z:e.z,c:-e.c,s:-e.s}
  shell.panel(back,-u-.46,-u+.81,y,y+2.27,-hood+.013,BAY.steelDoor,0x777775)
  shell.panel(back,-b+.48,-a-.69,y+cap-1.26,y+cap-.44,-hood+.013,BAY.vent,0x84817c,3)
  shell.band(back,-u-.63,-u+.98,y+2.27,y+2.394,-hood,-hood+.42,0x736f69,true)
}

export function shijiaRoof(shell,plan,y,level){
  for(const rim of plan.rims)parapet(shell,rim,y,level)
  for(const u of plan.cores)head(shell,plan,u,y,level)
}
