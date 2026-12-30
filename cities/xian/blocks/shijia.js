import {point} from './mesh.js'
import {BAY} from './atlas.js'
import {PAINT,PAINTWORK} from './glass.js'
import {solid} from './cladding.js'

const tile=solid({finish:7})
const umber=0x764638,brick=0x936e58,mortar=0xe9d8c3,steel=0x655d50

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
    // The broad dark panes catch a weaker reflection than a windscreen.
    panel(l,r,lo,hi,PAINTWORK,lo?0x756d60:0x46443d)
  }
  shell.face(at(a,rise,fold),at(b,rise,fold),at(b,rise,rear),at(a,rise,rear),PAINT,0xb4aba0)
  // The lift overrun steps above the stair, in pale render behind the tiles.
  shell.box(e,a,b,y,y+cap,hood,rear,mortar,BAY.plaster)
  if(level<0)return
  panel(a,b,rise-.091,rise,PAINT,mortar,.018)
  panel(l,r,knee-.045,knee,PAINT,steel,.072)
  if(level<1)return
  for(let i=0;i<=4;i++){
    const x=l+(r-l)*i/4
    panel(x-.042,x+.042,0,knee,PAINT,steel,.072)
    panel(x-.042,x+.042,knee,rise,PAINT,steel,.072)
  }
  for(let j=1;j<3;j++){
    const h=knee+j*(rise-knee)/3
    panel(l,r,h-.047,h+.047,PAINT,steel,.082)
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

// The two glazed landings continue up into the folded windows. Either
// side of each landing is an enclosed corner and a slender service shaft.
export function shijiaWall(shell,plan,levels,detail,start,podium,phase,stack){
  const {front:e,cores,stair:{span,glass,wing}}=plan
  const {top,count}=levels
  const step=(top-start)/(count-podium),eave=.14/step
  const id=u=>phase+Math.round(u/3.5)
  const wall=(a,b,col=brick)=>shell.panel(e,a,b,start,top,0,tile,col,1,count-podium)
  function infill(a,b,centre){
    const n=Math.max(1,Math.round((b-a)/3.44))
    const pitch=(b-a)/n,d=.62
    for(let i=0;i<n;i++){
      const u=a+pitch*i
      if(centre&&(i===0||i===n-1)){
        stack(shell,e,u,u+pitch,start,top-.14,d,BAY.utility,brick,id(a)+i,podium,count-eave,0x805f4c)
      }else if(centre&&Math.abs(i+.5-n/2)<.9)wall(u,u+pitch)
      else shell.panel(e,u,u+pitch,start,top,0,BAY.utility,brick,id(a)+i+1,count,id(a)+i,podium)
    }
    // A separate strip just above the wall can flicker at distance.
    // Project a full course and wrap the service bay returns into it.
    if(detail.level>0)for(let i=1;i<count-podium;i++){
      const y=start+i*step,lo=y-.064,hi=y+.064,tone=0xad9683
      const lip=.112
      function course(l,r,h){
        if(detail.close)shell.band(e,l,r,lo,hi,h,h+lip,tone)
        else shell.panel(e,l,r,lo,hi,h+lip,PAINT,tone)
      }
      if(centre){
        const l=a+pitch+lip,r=b-pitch-lip
        course(a,l,d)
        course(r,b,d)
        course(l,r,0)
        for(const u of [l,r]){
          const at=(h,z)=>point(e,u,h,z+lip)
          shell.face(at(lo,d),at(lo,0),at(hi,0),at(hi,d),PAINT,tone,1,1,u===r)
        }
      }else course(a,b,0)
    }
    shell.band(e,a,b,top-.254,top,0,centre?.88:.47,mortar,true)
  }
  function landing(u){
    wall(u-span,u-glass,umber)
    wall(u+glass,u+span,umber)
    // Negative column numbers identify the two halves of a glazed
    // landing. Keep each within half-float range for the cropped lights.
    for(const side of [-1,1]){
      const a=side<0?u-glass:u,slot=-id(u)+(side<0?-2:-1)
      shell.panel(e,a,a+glass,start,top,0,BAY.stairs,0x66594e,slot+.789,count,slot+.209,podium)
    }
    if(detail.level>0)for(let j=-2;j<=2;j++){
      const a=u+glass*j/2
      shell.band(e,a-.041,a+.041,start,top,0,.088,steel)
    }
    if(detail.level>0)for(let j=count-5;j>podium;j-=4){
      const y=top-(count-j)*step
      shell.band(e,u-glass-.105,u+glass+.105,y-.071,y+.071,0,.184,mortar,true)
    }
  }
  function louvre(l,r){
    // The shutters and jambs meet at their edges. Nothing lies behind
    // the grille at the same depth, even when its crossbars drop out.
    const a=l+.091,b=r-.091,d=.29,h=top-.14
    shell.band(e,l,a,start,h,0,d,mortar,true)
    shell.band(e,b,r,start,h,0,d,mortar,true)
    const at=(u,z)=>point(e,u,start,z)
    shell.face(at(a,0),at(b,0),at(b,d),at(a,d),PAINT,mortar)
    const grille=0x8a7a6d
    if(detail.level<=0)return shell.panel(e,a,b,start,h,d,BAY.vent,grille,1,count-podium)
    for(let i=0;i<count-podium;i++){
      const y=start+step*i
      shell.panel(e,a,b,y,y+.115,d,PAINT,mortar)
      shell.panel(e,a,b,y+.115,Math.min(h,y+step),d,BAY.vent,grille)
    }
  }
  function enclosed(u,side){
    const x=u+side*5.54,a=x-1.37,b=x+1.37
    const v=u+side*(wing-.5),l=v-.5,r=v+.5
    const d=.76
    wall(side>0?u+span:r,a,side>0?umber:brick)
    wall(b,side>0?l:u-span,side>0?brick:umber)
    // Stop the glass within the eaves and seat the bottom of the
    // projecting stack inside the first white slab.
    stack(shell,e,a,b,start,top-.14,d,BAY.loggia,0xb9a693,id(x),podium,count-eave,mortar)
    louvre(l,r)
    shell.band(e,side>0?u+span:l,side>0?r:u-span,top-.31,top,0,1.08,mortar,true)
    if(detail.level>0)for(let k=0;k<count-podium;k++){
      const y=start+step*k
      if(detail.close||!k)shell.band(e,a-.097,b+.097,y-.092,y+.106,0,d+.14,mortar,true)
      else shell.panel(e,a-.097,b+.097,y-.092,y+.106,d+.14,PAINT,mortar)
    }
  }
  infill(0,cores[0]-wing)
  infill(cores[0]+wing,cores[1]-wing,true)
  infill(cores[1]+wing,e.w)
  for(const u of cores){
    landing(u)
    enclosed(u,-1)
    enclosed(u,1)
  }
}
