import {BAY} from './atlas.js'
import {LAMP,PAINT,WINDSCREEN} from './glass.js'
import {landing} from './landing.js'
import {point} from './mesh.js'
import {seed} from './layout.js'
import {openings} from './rooms.js'

const {floor,min,max}=Math
const laundry=[0xcdc7b9,0x668399,0xd3baa4,0xa14d42,0xbcc2c3,0x415372,0xb29287,0x717e80]
const shades=[0x557c81,0x6c859c,0x9f6156,0x587c6a,0x758ba1]
const pipe=[0xb2ada1,0xbcbdb4,0x9e8a71,0xd0cfc7,0xabaca4]
const pick=(a,r)=>a[floor(a.length*r)]

export function plaque(shell,e,u,y,d,w,i){
  const x=i%2*.5,v=1-floor(i*.5)*.25
  shell.panel(e,u-w*.5,u+w*.5,y,y+w*.5,d,BAY.estate,0xffffff,x+.492,v-.005,x+.008,v-.245)
}

function lobby(shell,e,item,u,i){
  const {levels,tower,pitch,compact,lane}=item
  const {base,first}=levels
  const w=min(pitch*.5-.075,tower?1.6:1.28)
  const h=min(first-.27,base+(tower?3.05:2.83))
  const jamb=tower?0x786856:lane?0x857563:0x858a87
  const left=u-w,right=u+w
  const frame=tower?.207:.104
  for(const x of [left+frame*.5,right-frame*.5]){
    shell.band(e,x-frame*.5,x+frame*.5,base-.25,h,0,.186,jamb,true,BAY.stone)
    if(tower)shell.panel(e,x-.026,x+.026,base+.3,h-.14,.197,LAMP,0xffcb84)
  }
  if(tower||!landing(shell,item.data,e,u,w+.126,base)){
    shell.band(e,left-.126,right+.126,base-.134,base+.081,0,.327,0x77746f,true)
  }
  shell.band(e,u-.391,u+.391,h-.136,h-.048,.08,.364,0x5d5954,true)
  shell.panel(e,u-.354,u+.354,h-.127,h-.06,.377,LAMP,0xffedce)
  plaque(shell,e,u,h-.498,.091,.64,i)
  const intercom=left+w*.35
  shell.band(e,intercom-.084,intercom+.084,base+1.086,base+1.416,0,.102,0x484b48,true)
  shell.panel(e,intercom-.06,intercom+.06,base+1.297,base+1.394,.113,LAMP,0x66baae)
  if(compact)return
  for(const dx of [-.18,.18]){
    shell.band(e,u+dx-.017,u+dx+.017,base+1.02,base+1.368,.038,.152,0xbcb29b,true)
  }
  const side=pitch*.5+.067
  if(u+side+.4<e.w)shell.band(e,u+side-.357,u+side+.357,base+1.038,base+1.826,0,.094,0xc9ccca,true,BAY.post)
  if(u-side-.43>0){
    shell.band(e,u-side-.387,u-side+.387,base+1.107,base+1.983,0,.082,0xf2f0e4,true,BAY.board)
    shell.band(e,u-side-.411,u-side+.411,base+1.983,base+2.035,0,.177,0x576361,true)
  }
}

function bracket(shell,e,x,y,d,iron,compact){
  // A pressed bracket touches both the wall and the condenser.
  // The top is hidden by the case apart from the rear service gap.
  const a=x-.025,b=x+.025
  const l=point(e,a,y-.298,d),r=point(e,b,y-.298,d)
  const p=point(e,a,y,d+.343),q=point(e,b,y,d+.343)
  const u=point(e,a,y,d),v=point(e,b,y,d)
  shell.face(l,r,q,p,PAINT,iron)
  shell.face(l,p,u,null,PAINT,iron)
  shell.face(r,v,q,null,PAINT,iron)
  if(compact)return
  shell.panel(e,a-.017,b+.017,y-.322,y+.074,d+.009,PAINT,iron)
  shell.face(u,point(e,a,y,d+.057),point(e,b,y,d+.057),v,PAINT,iron)
}

function air(shell,e,u,y,r,compact,d=0){
  const w=.397+r*.08,h=.548+r*.073
  const cover=r>.6?0xece9df:r<.23?0xb9b5a4:0xd6d1bf
  shell.box(e,u-w,u+w,y,y+h,d+.057,d+.382,cover,BAY.fan)
  const iron=r<.29?0x775c49:r>.67?0x878988:0x5c5f60
  bracket(shell,e,u-w+.106,y,d,iron,compact)
  bracket(shell,e,u+w-.106,y,d,iron,compact)
  if(compact)return
  const [x,,z]=point(e,u-w-.009,0,0)
  shell.panel({x,z,c:-e.s,s:e.c},d+.095,d+.339,y+.062,y+h-.059,0,BAY.vent,0xabaea7)
  const a=u+w+.081
  const hose=r<.35?0xa79d89:0xd7d3c8
  shell.band(e,a-.021,a+.021,y+.175,y+h-.018,d,d+.088,hose)
  shell.panel(e,u+w,a-.021,y+.175,y+.219,d+.086,PAINT,hose)
}

// A shallow sill falls outwards about 13 mm to shed rain. Its cement bedding
// tapers into the wall. The front edge and both ends remain closed.
function stoneSill(shell,e,l,r,y){
  const tone=0xada79e
  const a=point(e,l,y+.011,-.116),b=point(e,r,y+.011,-.116)
  const c=point(e,l,y-.075,.154),d=point(e,r,y-.075,.154)
  const g=point(e,l,y-.012,.154),h=point(e,r,y-.012,.154)
  shell.face(c,d,h,g,PAINT,tone)
  shell.face(a,b,d,c,PAINT,tone)
  shell.face(g,h,b,a,PAINT,tone)
  shell.face(a,c,g,null,PAINT,tone)
  shell.face(d,b,h,null,PAINT,tone)
}

// A folded angle catches light on both sides without a narrow, almost
// edge-on face. Its foot sits inside the first projecting sill.
function upright(shell,e,x,b,h,d){
  const rail=0xa9a598
  const section=y=>[point(e,x-.045,y,d),point(e,x,y,d+.036),point(e,x+.045,y,d)]
  const foot=section(b),cap=section(h)
  for(let i=0;i<2;i++)shell.face(foot[i],foot[i+1],cap[i+1],cap[i],PAINT,rail)
  shell.face(...cap,null,PAINT,rail)
}

// Outward-opening timber leaf on an upper floor. The wall opening and
// its hinge share the window painter’s transom and reflected handedness.
function casement(shell,e,u,y,pitch,step,k,r){
  const {w,h,y:head}=openings.barred
  const side=k%2?-1:1
  const hinge=u+side*(w*.5-2)*pitch/256
  const width=(w*.5-4)*pitch/256
  const sill=y+step*(1-(head+h-2)/256)
  const top=y+step*(1-(head+h*openings.barred.transom+4)/256)
  const angle=.68+r*.72
  const along=-side*Math.cos(angle),out=Math.sin(angle)
  const [x,,z]=point(e,hinge,0,0)
  const c=e.c*along-e.s*out,s=e.s*along+e.c*out
  const face={x,z,c,s}
  const timber=r<.55?0x704c35:0x594737
  shell.box(face,0,width,sill,top,-.019,.019,timber)
  const pane=r<.3?0x293432:0x343738
  for(const sign of [1,-1]){
    const edge=sign>0?face:{x,z,c:-c,s:-s}
    const a=sign>0?.041:.041-width,b=sign>0?width-.041:-.041
    shell.panel(edge,a,b,sill+.048,top-.047,.027,WINDSCREEN,pane)
    const bar=sill+(top-sill)*.47
    shell.panel(edge,a,b,bar,bar+.034,.034,PAINT,timber)
  }
}

function awning(shell,e,u,y,w,r){
  const ink=pick(shades,r)
  const a=point(e,u-w,y,.58),b=point(e,u+w,y,.58)
  const c=point(e,u+w,y+.221,0),d=point(e,u-w,y+.221,0)
  shell.face(a,b,c,d,BAY.sunshade,ink,2.2,.36)
  shell.face(a,d,c,b,PAINT,0x666764)
  shell.panel(e,u-w,u+w,y-.091,y,.58,PAINT,ink)
  for(const x of [u-w+.11,u+w-.11]){
    const p=point(e,x,y-.378,0),q=point(e,x,y-.045,.53)
    const s=point(e,x,y,.53),t=point(e,x,y-.33,0)
    shell.face(p,q,s,t,PAINT,0x626064)
    shell.face(t,s,q,p,PAINT,0x626064)
  }
}

function grate(shell,e,u,b,h,w){
  const iron=seed(e.x+u,e.z)<.27?0x70594b:0x7c807e
  for(const x of [u-w,u+w])shell.band(e,x-.018,x+.018,b,h,0,.183,iron,true)
  for(const y of [b,b+(h-b)*.38,h-.041])shell.panel(e,u-w,u+w,y,y+.041,.18,PAINT,iron)
  const n=Math.round(2*w/.166)
  for(let i=1;i<n;i++){
    const x=u-w+2*w*i/n
    shell.panel(e,x-.017,x+.017,b,h,.167,PAINT,iron)
  }
}

function airing(shell,e,u,y,d,r){
  const l=u-.928,a=u+.928
  shell.band(e,l,a,y,y+.032,d+.369,d+.408,0x848681)
  for(const x of [l,a])shell.band(e,x-.02,x+.02,y,y+.037,d,d+.408,0x68635d,true)
  for(let i=0;i<(r>.51?2:3);i++){
    const v=(r*27.4+i*.477)%1,w=.284+v*.183
    const a=l+.074+i*.576,b=a+w,h=y-.376-v*.34
    const ink=pick(laundry,(r+i*.576)%1)
    const p=point(e,a-.045,h,d+.462),q=point(e,b-.053,h+.03,d+.451)
    const s=point(e,a,y+.043,d+.417),t=point(e,b,y+.043,d+.417)
    shell.face(p,q,t,s,PAINT,ink)
    shell.face(s,t,q,p,PAINT,ink)
    if(v<.52){
      shell.panel(e,a-.073,b+.063,y-.139,y+.016,d+.424,PAINT,ink)
      shell.panel(e,a+.09,b-.09,y-.063,y+.017,d+.436,PAINT,0x615c59)
    }else{
      shell.panel(e,a,b,h+.05,h+.077,d+.47,PAINT,0xa09990)
    }
    shell.panel(e,a+.072,a+.096,y-.055,y+.071,d+.441,PAINT,0x958676)
  }
}

function serviceWire(shell,e,n,pitch,y){
  const at=(u,h)=>point(e,u,h,u===0||u>=e.w-.001?.009:.098)
  function cable(start,end,y0,y1){
    shell.face(at(start,y0),at(end,y1),at(end,y1+.043),at(start,y0+.043),PAINT,0x383736)
  }
  for(let i=0;i<n;i+=3){
    const a=i*pitch,b=min(i+3,n)*pitch,m=(a+b)*.5
    const sag=.097+.132*seed(e.x+a,e.z)
    cable(a,m,y,y-sag)
    cable(m,b,y-sag,y)
    if(i)shell.panel(e,a-.06,a+.06,y-.114,y+.104,.109,PAINT,0x797871)
  }
}

function shaft(shell,e,levels,col,u){
  const {top,base,first}=levels
  const a=u-.062,b=u+.062
  shell.band(e,a,b,base+.193,top,0,.153,col,true)
  for(let y=first-.33;y<top;y+=3.11){
    shell.panel(e,a-.024,b+.024,y,y+.059,.158,PAINT,0x73736e)
  }
  shell.band(e,a-.018,b+.018,base+.167,base+.31,0,.184,0x555651,true)
}

export function fitHomes(shell,item){
  const {edge:e,levels,tower,n,pitch,doors,podium,trim,front,phase,wall,stacks,compact,sunny,blank}=item
  const {base,first,top,count}=levels
  const step=(top-first)/max(1,count-1)
  const start=first+(podium-1)*step
  const storey=doors.length?first-base:(start-base)/podium
  if(count>2&&!item.lane&&!item.shijia&&e.w>6){
    const {rim}=item
    shell.band(e,0,e.w,rim-.096,rim,.044,tower?.158:.254,tower?0xc0bbb1:0xa29a88,true)
  }
  if(podium>1&&e.w>4.4)shell.panel(e,0,e.w,start-.18,start+.088,.059,PAINT,trim)
  if(!front)for(let j=0;j<doors.length;j++)lobby(shell,e,item,(doors[j]+.5)*pitch,j)
  if(!tower&&count>1&&e.w>7.4&&!blank&&(wall===BAY.barred||seed(e.x,e.z)>.42)){
    serviceWire(shell,e,n,pitch,first+.37)
  }
  if(!front&&!tower&&count>1&&e.w>5.6&&!stacks[0]){
    shaft(shell,e,levels,pick(pipe,seed(e.x,e.z)),.194)
  }
  for(let i=0;i<n;i++){
    const u=pitch*(i+.5)
    const r=seed(e.x+u,e.z+21)
    const stack=stacks[i]
    if(!front&&!blank&&!doors.includes(i)){
      const frame=tower||wall===BAY.utility?openings.utility:wall===BAY.barred?openings.barred:openings.lane
      const y=base+storey*(1-(frame.y+frame.h+1)/256)
      const h=base+storey*(1-(frame.y-4)/256),w=pitch*(frame.w+8)/512
      stoneSill(shell,e,u-w-.043,u+w+.043,y)
      if(!compact&&r<(tower?.13:.42))grate(shell,e,u,y,h,w)
      if(!tower&&r>.76&&first-h>.24&&h>base+2.34)awning(shell,e,u,h,w+.147,seed(e.x-u,e.z))
    }
    if(item.shijia)continue
    if(!stack||stack.kind===BAY.utility){
      const kind=stack?.kind??item.upper
      if(kind!==BAY.barred&&kind!==BAY.lane&&kind!==BAY.utility&&kind!==BAY.apartment)continue
      const chance=tower?kind===BAY.utility?.125:.054:wall===BAY.barred?.29:.37
      const shift=(r>.5?1:-1)*min(pitch*(tower?.28:.22),pitch*.5-.61)
      const limit=min(count,compact?4:tower?10:8)
      for(let j=podium;j<limit;j++){
        // Keep the compact floors and spread six more samples up a tower.
        const k=tower&&j>=4?4+floor((j-4+r)*(count-4)/(limit-4)):j
        const q=seed(e.x+u,e.z+k*19)
        const y=first+(k-1)*step
        const {stagger,spacing}=openings.barred
        if(kind===BAY.barred&&(phase+i+k*stagger)%spacing===0){
          casement(shell,e,u,y,pitch,step,k,q)
        }
        if(q<chance&&step>(tower?2.94:2.57))air(shell,e,u+shift,y+.102,q/chance,compact||k>=5,stack?.d)
        else if(!tower&&!compact&&q>.89)awning(shell,e,u,y+step*.88,pitch*(wall===BAY.barred?.32:.395),q*9%1)
      }
      continue
    }
    const {d,kind}=stack
    if(kind===BAY.stairs)continue
    if(!compact)for(const x of [u-pitch*.5+.048,u+pitch*.5-.048]){
      upright(shell,e,x,start+.074,top,d)
    }
    for(let k=podium;k<min(count,compact?6:14);k++){
      const y=first+(k-1)*step
      const q=seed(e.x-u,e.z+k*1.37)
      // Join the soffit at its edge. Closing the ends avoids an open
      // slot along the side without drawing over the first soffit.
      shell.band(e,u-pitch*.5,u+pitch*.5,y,y+.121,d,d+.119,0xb5b1a6,true)
      if(sunny&&q<(tower?.063:.213))airing(shell,e,u,y+step*.643,d,q*4.23)
    }
  }
}
