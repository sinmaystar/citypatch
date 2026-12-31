import {P,paint} from './material.js'
import {tablet} from './architecture.js'

const {min,max,round}=Math
const aluminium=paint(0xaba79d,.156,0,.51)
const sash=paint(0x61574a,.11,0,.43)
const shell=paint(0xbdb8a6,.185,1,.081)
const cement=paint(0x9d8f7e,.128,1,.031)
const frame=paint(0x4a433d,.081,0,.397)
const casing=paint(0xdddcd1,.22)
const grille=paint(0x535655,.124)
const pane=paint(0x584f46,.216,3,.69,6)
const drawn=paint(0x786a52,.324,3,.531,6)
const enamel=paint(0x36595b,.139,0,.418)
const drip=paint(0x675945,.128,0,.19)

export function casement(m,x,y,w,h,u,j,glass=pane){
  const a=x-w*.5,b=x+w*.5,head=y+h
  const lamp=glass===pane&&(u+j*3)%7===2?drawn:glass
  m.wall(a-.056,y-.059,b+.056,head+.052,.044,P.shadow)
  m.wall(a,y,b,head,.063,lamp,[u,j,u+1,j+1],[.94,.94,.59,.59])
  if(m.level<1)return
  const steel=(u+13)%5===3?aluminium:sash
  const v=.164
  for(const k of [a,b]){
    m.quad(cement,[k,y-.02,.052],[k,y-.02,.234],[k,head,.234],[k,head,.052])
    m.wall(k-.04,y-.024,k+.04,head+.033,v,steel)
  }
  m.wall(a-.071,y-.088,b+.071,y-.018,.233,cement)
  m.floor(a-.071,.044,b+.071,.239,y-.017,shell)
  const k=a+w*(w>1.94?.337:.409)
  m.wall(k-.034,y,k+.034,head,v,steel)
  if(w>1.94)m.wall(b+a-k-.034,y,b+a-k+.034,head,v,steel)
  m.wall(a,head-.407,b,head-.352,v+.006,steel)
  if(m.level<2)return
  m.wall(a,y-.038,b,y+.027,.145,sash)
  m.wall(a,head-.042,b,head+.026,.145,frame)
  m.floor(a,.051,b,.229,head+.034,frame)
  if((u+j*11)%9===2){
    m.quad(aluminium,[a+.02,head-.4,.244],[k,head-.4,.244],[k,head-.371,v],[a+.02,head-.371,v])
    m.quad(P.mirrored,[a+.04,head-.353,.235],[k-.03,head-.353,.235],
      [k-.03,head-.051,v],[a+.04,head-.051,v])
  }
}

export function airUnit(m,x,y,side=1,detail=m.level){
  if(detail<1)return
  m.box(x,y,.254,.858,.562,.447,casing)
  const u=x-.064*side,z=.486
  m.wall(x+.321*side,y+.108,x+.402*side,y+.211,z,enamel)
  if(detail===1){
    m.wall(u-.243,y+.064,u+.243,y+.51,z,grille)
    return
  }
  m.rod([u,y+.286,z],[u,y+.286,z+.022],.219,grille,12)
  m.rod([u,y+.286,z+.021],[u,y+.286,z+.035],.062,aluminium,8)
  for(let i=-4;i<=4;i++){
    const v=.045*i,r=Math.sqrt(.217**2-v*v)
    m.wall(u-r,y+.28+v,u+r,y+.294+v,z+.041,aluminium)
  }
  for(const dir of [-1,1]){
    m.box(x+dir*.292,y-.06,.236,.049,.064,.474,frame)
    m.rod([x+dir*.292,y-.227,.024],[x+dir*.292,y-.063,.41],.019,grille,4)
  }
  const elbow=x+.447*side
  m.rod([elbow-side*.06,y+.148,.175],[elbow+side*.093,y+.148,.175],.034,shell,5)
  m.rod([elbow+side*.093,y+.148,.175],[elbow+side*.162,y+.424,0],.033,aluminium,5)
}

export function leader(m,x,base,top){
  if(m.level<0)return
  m.rod([x,base,.171],[x,top,.171],.063,cement,m.level>1?7:4)
  if(m.level<1)return
  for(let y=base+.54;y<top-.35;y+=2.914)m.box(x,y,.134,.156,.058,.251,drip)
  m.rod([x,base,.171],[x,base-.118,.281],.073,drip,5)
}

export function serviceDoor(m,x,y,w,pass){
  const a=x-w*.5,b=x+w*.5
  const h=y+2.65
  m.wall(a-.086,-.72,b+.086,h+.17,.092,frame)
  m.wall(a,y-.151,b,h,.116,pass?enamel:aluminium)
  m.wall(a,y-.152,b,y+.23,.131,grille)
  if(!pass){
    if(m.level>1)for(let k=1;k<22;k++){
      const v=y+.136+k*.11
      m.wall(a,v,b,v+.008,.142,sash)
    }
    return
  }
  for(const sign of [-1,1]){
    const u=x+sign*w*.241
    m.wall(u-w*.167,y+1.17,u+w*.167,h-.458,.143,P.glass)
    m.rod([x+.088*sign,y+.9,.212],[x+.088*sign,y+1.41,.212],.025,aluminium,5)
  }
  m.wall(x-.024,y-.133,x+.024,h,.159,frame)
  m.box(x,h+.006,.129,w+.22,.36,.24,sash)
  tablet(m,'staff',x,h+.047,.26,w-.232,.251,0xf1ede0,.835)
}

export function serviceWing(m,site,edge){
  const w=m.span,n=max(1,round((w-.5)/3.54)),pitch=(w-.48)/n
  const first=5.6
  // Three central edges abut the annex. Its roof is above the third row.
  const blocked=edge===9||edge===10||edge===11
  const ground=edge===17||edge===16?1.08:edge===12?.768:.33
  const plant=edge===12||edge===16
  const jamb=edge===17?1:round(n*.42)
  if(!blocked&&m.level>=0){
    m.wall(-w*.5,-.98,w*.5,ground+.662,.031,cement)
    m.box(0,first-.454,.142,w+.04,.329,.347,shell)
    leader(m,w*.5-.413,ground+.26,site.h-.46)
    if(n>=7)leader(m,-w*.5+.413,ground+.26,site.h-.46)
  }
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*pitch,u=edge*29+k
    const stair=n>3&&(edge===17?k===n-1:k===0&&plant)
    if(!blocked&&m.level>=0){
      if(k===jamb||k===jamb+1&&plant)serviceDoor(m,x,ground,min(2.293,pitch*.741),k===jamb)
      else if(stair||k%4===3){
        m.wall(x-pitch*.32,ground+1.,x+pitch*.32,first-1,.076,grille)
        if(m.level>0)for(let y=ground+1.1;y<first-1;y+=.143){
          m.wall(x-pitch*.319,y,x+pitch*.319,y+.052,.124,aluminium)
        }
      }else casement(m,x,ground+1.29,pitch*.658,1.54,u,0)
    }
    for(let j=blocked?4:0;j<6;j++){
      const y=first+j*2.914+.756
      const wide=stair?pitch*.361:min(2.309,pitch*.643)
      casement(m,x,stair?y-.527:y,wide,stair?2.23:1.721,u,j+1,stair?P.window:pane)
      if(plant&&!stair&&((u*13+j*7+u*j*3)%17<4||k===2&&j!==2)){
        const side=k%2===0?1:-1
        airUnit(m,x+side*(wide*.5-.424),y-.773,side)
      }
    }
    if(m.level>0&&!blocked&&k<n-1&&(k%3===2||stair)){
      m.box(x+pitch*.5,first-.17,.084,.169,17.75,.214,shell)
    }
  }
  if(m.level<0)return
  m.box(0,23.34,.121,w+.13,.234,.44,cement)
  m.wall(-w/2,23.72,w/2,24.52,.032,shell)
  if(blocked||m.level<1)return
  const run=min(w-.54,pitch*(plant?2.063:1.25))
  const x=(jamb+(plant?1:.5)-n/2)*pitch
  const z=edge===17?.546:1.12,y=ground+3.117
  m.box(x,y,.5*z,run,.156,z,aluminium)
  m.box(x,y-.031,z,run,.231,.099,frame)
  m.box(x,y-.047,.5*z,run*.71,.034,.097,P.white)
  if(m.level>1)for(const dir of [-1,1]){
    const v=x+dir*run*.441
    m.rod([v,y+.146,z-.112],[v,y+.91,.032],.026,frame,5)
  }
}
