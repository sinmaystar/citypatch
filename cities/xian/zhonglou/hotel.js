import {P,paint} from './material.js'

const {abs}=Math
const oilBronze=paint(0x594531,.24,0,.62)
const frame=paint(0x342e29,.12,0,.25)
const clear=paint(0x71614d,.35,3,.76,6)
const shaded=paint(0x51453c,.29,3,.49,6)
const corona=paint(0xecd6a5,.77,1,.16)
const wash=paint(0xddc4a5,.34,1,.1,5)
const lower=paint(0x93846f,.16,1,.12)
const ivory=paint(0xdccfb9,.26,1,.09)
const sill=paint(0xb9aa94,.18,1,.11)
const cap=paint(0xd7cdb9,.29,1)
const trim=paint(0xffd399,3.53)
const cove=paint(0xffdb96,4.61)

export function pilasters(m,w,columns){
  if(m.level<0)return
  for(const [x,width] of columns){
    m.box(x,-.48,.365,width,5.93,.81,wash)
    if(m.level<1)continue
    m.box(x,-.58,.439,width+.13,1.17,.834,lower)
    m.box(x,.58,.455,width+.16,.071,.85,oilBronze)
    m.box(x,4.99,.474,width+.13,.31,.836,cap)
    m.box(x,5.29,.45,width+.29,.073,.996,lower)
    m.box(x,5.366,.486,width+.4,.19,1.05,corona)
    for(const s of [-1,1]){
      const c=x+s*(width/2-.12)
      m.wall(c-.019,.65,c+.019,4.98,.779,lower)
    }
  }
  m.box(0,5.423,.44,w+.19,.224,1.23,ivory)
  m.box(0,5.447,1.064,w+.117,.047,.065,trim)
}

// The four long runs are grouped into rooms. A continuous spandrel
// laps the pier and the curtain wall, with a recessed transom below.
export function suites(m,w,bottom,edge,centre){
  const count=centre?6:edge===20||edge===24?12:8
  const pitch=(w-.89)/count
  const offset=(count-1)*.5
  const lane=40*edge
  const width=w*.5
  const story=2.914
  const jambs=centre?[0,3,count]:count===12?[0,2,5,8,10,count]:[0,2,5,count]
  for(let i=0;i<count;i++){
    const bay=i-(count-1)/2
    for(let j=0;j<6;j++){
      const y=bottom+j*story
      const x=bay*pitch
      const left=x-pitch*.5+(jambs.includes(i)?.44:.04)
      const right=x+pitch*.5-(jambs.includes(i+1)?.44:.04)
      const top=y+2.495
      const v=abs(bay)<offset-.5?.176:.085
      const u=lane+i
      const pane=(i+2*j+edge)%7===1?shaded:clear
      m.wall(left-.05,y+.629,right+.05,top+.061,v-.021,P.shadow)
      m.wall(left,y+.674,right,top,v,pane,[u,j,u+1,j+1],[.96,.96,.89,.89])
      if(m.level<1)continue
      const panes=right-left>2.8?4:3
      for(let k=1;k<panes;k++){
        const post=left+(right-left)*k/panes
        m.wall(post-.035,y+.649,post+.035,top,v+.059,frame)
      }
      m.wall(left,y+1.12,right,y+1.175,v+.048,oilBronze)
      for(const a of [left,right]){
        m.quad(sill,[a,y+.623,v],[a,y+.623,.375],[a,top,.375],[a,top,v])
      }
      if(m.level<2)continue
      m.floor(left,v,right,.346,top,P.shadow)
      m.wall(left,top-.054,right,top,.213,frame)
      m.wall(left,y+.612,right,y+.678,.242,frame)
    }
  }
  for(const j of jambs){
    const u=pitch*(j-count*.5)
    const outer=j===0||j===count
    m.box(u,bottom-.062,.238,outer?.88:.845,17.67,.488,outer?ivory:wash)
    if(m.level>0)m.wall(u-.387,bottom+.07,u-.35,bottom+17.11,.486,lower)
  }
  for(let j=0;j<=6;j++){
    const y=bottom+story*j
    const top=j===6?.148:.628
    const glow=j===0||j===6?cove:trim
    m.wall(-width,y-.357,width,y+top,.245,ivory)
    if(m.level<0)continue
    m.box(0,y-.371,.246,w+.034,.123,.558,lower)
    m.box(0,y+top-.123,.253,w+.08,.12,.564,sill)
    m.wall(-width,y-.181,width,y-.137,.273,glow)
    if(m.level<1)continue
    m.box(0,y+top,.266,w+.119,.044,.61,cap)
    if(j>0)m.floor(-width,.043,width,.44,y-.379,frame)
    if(j===6)continue
    for(let i=1;i<count;i++){
      if(jambs.includes(i))continue
      const x=pitch*(i-count*.5)
      m.wall(x-.046,y+.614,x+.046,y+2.536,.222,oilBronze)
    }
  }
}
