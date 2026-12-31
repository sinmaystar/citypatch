import {platform,deck,signs} from './plan.js'
import {shelterHeight,bays,boards} from './railway.js'
import {textWidth} from './mesh.js'
import {SIGNAL,GLASS,SOFFIT,PANEL,LIGHT,GUIDE,BOARD,CLOCK,GRILLE,ROOF} from './finishes.js'

const {abs}=Math
const silver=0xc6c9c5,lead=0x747b7a,iron=0x414950,blue=0x14324a

export function shed(m,{a,b}){
  const s=m.site,rows=bays(s,(a+b)*.5)
  const n=s.id==='old'?1:m.close?3:2
  for(let j=0;j<n;j++){
    const l=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n
    const y=shelterHeight(s,l),h=shelterHeight(s,u)
    for(const {lo,mid,hi,rise} of rows){
      for(const side of signs){
        const v=side>0?hi:lo
        const outer=[l,y+rise,v],end=[u,h+rise,v]
        const p=[l,y,mid],q=[u,h,mid]
        const lower=([x,y,z])=>[x,y-.83,z]
        m.face(p,q,end,outer,ROOF,0xb8bcb9,1,1,side>0)
        if(m.level>=0){
          m.face(lower(p),lower(q),lower(end),lower(outer),SOFFIT,0xb7b9b4,1,1,side<0)
          const offset=side*2.92
          const t=offset*rise/(v-mid)
          m.face([l,y+t-.94,mid+offset],[u,h+t-.94,mid+offset],
            [u,h+t-.94,mid+offset+.19],[l,y+t-.94,mid+offset+.19],LIGHT,0xe3ede9)
        }
        if(abs(v)>s.span-2)m.face(outer,end,lower(end),lower(outer),PANEL,silver)
        if(l===s.start||l===-120)m.face(p,outer,lower(outer),lower(p),GRILLE,lead)
        if(u===s.end||u===120)m.face(q,end,lower(end),lower(q),GRILLE,lead)
      }
      m.face([l,y+.19,mid-.81],[u,h+.19,mid-.81],[u,h+.19,mid+.81],[l,y+.19,mid+.81],GLASS,0x6a8387)
      if(m.detail)m.beam([l,y-1.25,mid],[u,h-1.25,mid],.36,silver,PANEL,.84)
    }
  }
}

export function island(m,{a,b,z,width,number}){
  if(m.level<0)return
  const {slope,id}=m.site
  for(const side of signs){
    const v=z+side*(width*.5-.85)
    const left=v+a*slope,right=v+b*slope
    const path=(delta,d,rgb,kind)=>{
      const h=platform+.019
      m.face([a,h,left+delta],[b,h,right+delta],[b,h,right+delta-d],[a,h,left+delta-d],kind,rgb)
    }
    path(.17,.34,0xd7b45e,GUIDE)
    path(.64*side,.12,0xf0eee1,GUIDE)
    if(m.close){
      for(let x=a+8;x<b-7;x+=24){
        const u=v+x*slope-side*.74
        m.flat(x,u,4.16,.49,platform+.018,0x844932)
        m.flat(x,u,3.87,.35,platform+.02,0xb28f50,GUIDE)
      }
    }
  }
  if(!m.close||a<0&&b>0)return
  const dir=a<0?-1:1,u=dir*(id==='old'?106.4:131)
  if(u<a||u>b)return
  const v=z+u*slope
  indicator(m,u,v,width,number)
}

// Measured in a passenger photograph of the 2/3 island. Fit the
// 730 × 95 fascia between running lines, including its clock and frame.
// Its height and distance to the stairs follow a perspective fit.
function indicator(m,u,v,width,number){
  const w=Math.min(11.48,width-.41),h=w*95/730,y=6.55
  const lo=y-h*.5,hi=y+h*.5
  m.slab(u,v,.435,w,lo,hi,0x8f9190,PANEL)
  m.slab(u,v,.49,w-.07,lo+.046,hi-.046,0x494f58,BOARD)
  const old=m.site.id==='old',roof=shelterHeight(m.site,u)-.48
  const beam=old?9.41:roof
  const {arrivals}=boards(m.site)
  const origin=arrivals[Math.floor((number[0]-1)*.5)%arrivals.length]
  if(old){
    m.slab(u,v,1.26,w+7.51,beam,beam+.84,0xe2daca,PANEL)
    for(const edge of signs){
      m.slab(u,v+edge*(w*.5+2.03),.46,.46,beam+.81,roof,0xb3b2ac)
      m.slab(u+edge*.645,v,.041,w+7.51,beam,beam+.05,0xbbbab2)
    }
  }
  for(const sign of signs){
    const x=u+sign*.26,dir=sign*2
    const point=(fraction)=>v-sign*fraction*w
    const type=(key,offset,span,rise,size,tint)=>{
      m.type(key,x+sign*.021,point(offset),w*span,y+h*rise,h*size,dir,tint)
    }
    const ivory=0xf8f9f4,gold=0xfbd67f,aqua=0xa6e7da
    for(let i=0;i<number.length;i++){
      const a=v+(i===0?1:-1)*w*.431
      m.facing(x,a,w*.119,lo+.056,hi-.056,dir,0x586275,BOARD)
      const n=number[i]
      m.type(n,x+sign*.02,a,w*(n>9?.107:.067),y,h*.704,dir,ivory)
    }
    m.facing(x,v,.114*w,lo+.054,hi-.054,dir,0x55648c,BOARD)
    const diameter=.762*h
    m.facing(x+sign*.017,v,diameter,y-diameter/2,y+diameter/2,dir,0xe8e8df,CLOCK)
    for(let key=1;key<=12;key++){
      const theta=key*Math.PI/6
      m.type(key,x+sign*.032,point(Math.sin(theta)*diameter*.34/w),diameter*(key>=10?.148:.091),
        y+diameter*Math.cos(theta)*.34,diameter*.129,dir,0x414449)
    }
    type('railArrival',-.218,.208,.347,.182,gold)
    type(origin,-.317,textWidth(origin,.186*h)/w,.116,.186,aqua)
    type('right',-.229,.051,.116,.187,ivory)
    type(m.site.id,-.133,textWidth(m.site.id,.194*h)/w,.116,.194,aqua)
    type('exit',-.301,.124,-.097,.166,gold)
    type('transfer',-.149,.155,-.097,.166,gold)
    type('safe',-.212,.274,-.318,.143,ivory)
    type(old?'welcome':'newName',.214,.221,.251,.18,gold)
    type('motto',.214,.279,-.021,.162,gold)
    type('journey',.214,.147,-.289,.163,gold)
    const z=v+sign*.283*w
    m.post(u,z,hi,beam,.086,0xeee2c9)
    m.post(u,z,hi,hi+.134,.16,0xc5beb1,PANEL,.085)
  }
}

export function bearing(m,{x,z,w,d,top,cap}){
  m.slab(x,z,w+cap,d+cap,top-.71,top-.24,0xa9a9a4,PANEL)
  m.slab(x,z,w+.08,d+.08,top-.24,top-.07,0x50565b)
  if(!m.detail)return
  m.slab(x,z,w+.14,d+.14,top-.264,top-.215,0x666b6d)
  m.slab(x,z,w+.14,d+.14,top-.09,top-.025,0x676864)
  m.slab(x,z,w+.04,d+.04,platform,platform+.53,0x797871,PANEL)
}

export function stairFrame(m,{x,z,offset,next,width}){
  const h=shelterHeight(m.site,x)-.88
  for(const [i,side] of signs.entries()){
    const v=z+side*offset
    m.post(x,v,platform,h,.284,silver,PANEL)
    m.post(x,v,platform,platform+1.04,.326,0x787871)
    m.post(x,v,h-1.84,h,.288,lead,PANEL,.59)
    if(!m.detail||next[i]>11)continue
    // Keep the hardware above rail clearance. The contact wires
    // follow the track bearing independently of the island roof.
    const to=z+side*next[i],reach=abs(v-to)
    const arm=(a,b,c,d,t)=>m.beam([x,a,b],[x,c,d],t,iron)
    arm(6.18,v,6.18,to,.072)
    arm(7.38,v,6.19,to+side*.12,.057)
    arm(6.07,to,6.45,to,.056)
    if(!m.close)continue
    const end=v+.21*reach*side
    for(let i=0;i<6;i++)m.slab(x,end+side*i*.091,.21,.046,6.09,6.27,0x544e45)
    m.post(x,v,6.06,6.33,.36,lead)
    m.post(x,v,7.27,7.47,.36,lead)
  }
  m.slab(x,z,1.48,offset*2+1.23,h-.78,h+.17,silver,PANEL)
  if(!m.detail)return
  m.slab(x,z,.14,offset*2-.67,h-.875,h-.771,0xf6eee2,LIGHT)
  const sign=Math.sign(x),w=Math.min(1.41,width*.5-offset-.12)
  const v=z+sign*(offset+w*.5)
  m.slab(x,v,.221,w,4.42,4.88,0x15524c,BOARD)
  m.slab(x,v,.242,w,4.87,4.94,lead)
  m.type('exit',x+.134*sign,v,w-.08,4.65,.31,sign*2)
  m.type('exit',x-.134*sign,v,w-.08,4.65,.31,-sign*2)
}

export function mast(m,{x,z,i,number}){
  if(m.level<0&&i%3)return
  const h=shelterHeight(m.site,x)-1.2
  m.post(x,z,m.level<0?0:platform,h,.59,silver,PANEL)
  if(!m.detail)return
  for(const sign of signs){
    m.beam([x,h-3.9,z],[x+sign*5.36,h-.3,z],.32,0xb1b7b6)
    m.beam([x,h-3.73,z],[x,h-.12,z+sign*4.3],.38,0x8b918f)
    if(!m.close)continue
    m.slab(x,z+sign*.579,.85,.14,3.1,4.24,blue,BOARD)
    m.type(number[sign>0?0:number.length-1],x,z+sign*.662,.62,3.67,.739,sign)
  }
  if(!m.close)return
  m.post(x,z,platform,platform+.94,.645,0x686f6f)
  if(i%3===1)return
  const u=x+2.64
  m.slab(u,z,4.31,.22,4.21,5.52,blue,BOARD)
  for(const sign of signs){
    m.type(m.site.id,u,z+sign*.13,2.76,5.01,.65,sign)
    m.type(m.site.id==='old'?'oldName':'newName',u,z+sign*.13,3.17,4.47,.253,sign)
    m.slab(u+sign*1.71,z,.046,.046,5.52,h,iron)
  }
}

export function gate(m,{x,z,number,sign}){
  const y=deck+3.22,u=x-sign*.27
  if(m.site.id==='old'){
    const w=2.71
    const v=u+.62*sign
    m.slab(v,z,.19,w,deck+2.32,deck+4.77,lead)
    m.facing(v+.107*sign,z,w-.18,deck+2.43,deck+4.66,sign*2,0x253342,BOARD)
    m.type('transferCn',v+.147*sign,z,2.01,deck+3.48,.58,sign*2)
    m.type('transferEn',v+.147*sign,z,1.96,deck+2.87,.55,sign*2)
    m.type('ahead',v+.147*sign,z,.66,deck+4.16,.59,sign*2)
  }
  m.slab(u,z,.52,6.11,y,y+1.34,blue,BOARD)
  for(const side of signs){
    m.slab(x,z+side*2.66,.46,.45,deck,deck+4.77,silver)
    if(m.detail){
      const active=number.includes(m.site.activePlatform)
      m.slab(u,z+side*2.66,.29,.55,deck+1.95,deck+2.11,active?0x6df8be:0xd99a49,active?SIGNAL:LIGHT)
      m.slab(u,z+side*2.66,.29,.55,deck+.16,deck+.98,lead)
    }
  }
  for(const dir of signs){
    for(let i=0;i<number.length;i++){
      const v=z+(i===0?1:-1)*2.09
      const n=number[i],face=u+dir*.28
      if(m.site.id==='north'&&dir!==sign){
        // Platform edges keep plain numerals. The paired check-in
        // desks use A to the east and B to the west.
        const width=n<10?.51:.97
        m.type(n,face,v+dir*.268,width,y+.72,.941,dir*2,0xffd268)
        m.type(sign>0?'A':'B',face,v-dir*width*.5,.493,y+.72,.941,dir*2,0xffd268)
      }else m.type(n,face,v,1.14,y+.72,1.11,dir*2,0xffd268)
    }
    if(dir===sign&&m.site.id==='old')continue
    m.type(dir===sign?'transferCn':'gate',u+dir*.28,z,2.06,y+.91,.62,dir*2)
    m.type(dir===sign?'transferEn':'gateEn',u+dir*.28,z,1.78,y+.36,.36,dir*2)
  }
}

export function wire(m,{z}){
  if(!m.detail)return
  const {slope,start,end,id}=m.site
  const spans=id==='old'?[[start,end]]:[[start,-108],[-96,86],[115,end]]
  for(const [a,b] of spans){
    const point=(x,h)=>[x,h,z+slope*x]
    const h=5.81
    m.wires.span(point(a,h),point(b,h),.032)
    if(!m.close)continue
    const count=Math.ceil((b-a)/55)
    const high=id==='old'?6.54:7.03
    for(let i=0;i<count;i++){
      const x=a+(b-a)*i/count,u=a+(b-a)*(i+1)/count
      const mid=(x+u)/2
      const p=point(mid,high-.39)
      m.wires.span(point(x,high),p,.033)
      m.wires.span(p,point(u,high),.033)
      m.wires.span(point(x,h),point(x,high),.034)
    }
  }
}
