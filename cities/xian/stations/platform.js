import {platform,deck,signs} from './plan.js'
import {shelterHeight,bays} from './railway.js'
import {GLASS,SOFFIT,PANEL,LIGHT,GUIDE,BOARD,CLOCK,GRILLE,ROOF} from './finishes.js'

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
  const dir=a<0?-1:1,u=dir*(id==='old'?121:131)
  if(u<a||u>b)return
  const v=z+u*slope
  const panel=Math.min(width,11.5)
  m.slab(u,v,.67,panel-.47,5.1,6.81,iron,BOARD)
  for(const sign of signs){
    const x=u+sign*.345
    for(let j=0;j<number.length;j++){
      const side=j===0?1:-1
      const zz=v+side*(panel*.5-1.21)
      m.facing(x,zz,1.75,5.15,6.76,sign*2,0x515870,BOARD)
      m.type(number[j],x+sign*.01,zz,1.09,5.96,1.36,sign*2)
    }
    m.facing(x,v,1.55,5.18,6.74,sign*2,0xe1e0da,CLOCK)
    m.type('transfer',x,v-1.89*sign,2.05,6.23,.404,sign*2,0xffdb78)
    m.type('exit',x,v+1.92*sign,2.09,6.23,.437,sign*2,0x78e9c8)
    m.type(id,x,v-1.85*sign,1.59,5.59,.47,sign*2)
    m.type('prepare',x,v+1.85*sign,1.32,5.59,.46,sign*2,0xf5c35b)
    m.facing(x,v,5.59,4.62,5.1,sign*2,0x484e4e,BOARD)
    m.type('safe',x+sign*.012,v,4.49,4.86,.41,sign*2,0xf9ce79)
    m.slab(u,v+sign*(panel*.5-1.5),.13,.13,6.78,shelterHeight(m.site,u)-.54,silver)
  }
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
  m.slab(u,z,.52,6.11,y,y+1.34,blue,BOARD)
  for(const side of signs){
    m.slab(x,z+side*2.66,.46,.45,deck,deck+4.77,silver)
    if(m.detail){
      m.slab(u,z+side*2.66,.29,.55,deck+1.95,deck+2.11,0x6df8be,LIGHT)
      m.slab(u,z+side*2.66,.29,.55,deck+.16,deck+.98,lead)
    }
  }
  for(const dir of signs){
    for(let i=0;i<number.length;i++){
      const v=z+(i===0?1:-1)*2.09
      m.type(number[i],u+dir*.28,v,1.14,y+.72,1.11,dir*2,0xffd268)
    }
    m.type('gate',u+dir*.28,z,1.79,y+.91,.62,dir*2)
    m.type('gateEn',u+dir*.28,z,1.78,y+.36,.36,dir*2)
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
