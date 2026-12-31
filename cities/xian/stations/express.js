import {deck,signs,vault,foyerTop} from './plan.js'
import {GLASS,SOFFIT,GRILLE,LIGHT,PANEL,ROOF,SKY} from './finishes.js'

const steel=0xb9bec1,white=0xdddeda,shadow=0x858f94,glaze=0xa8c3ca
const {abs}=Math

// The CSADI scheme has seven folded steel units. The longitudinal
// spacing and transverse lens curvature follow this hall's clear span.
export function folded(m,{a,b}){
  const s=m.site,w=s.half,mid=(a+b)/2
  const n=m.detail?16:10
  const at=(x,z,drop=0)=>[x,vault(s,x,z)-drop,z]
  const reach=x=>.38+5.93*(1-(x/w)**2)

  for(let i=0;i<n;i++){
    const l=w*(2*i/n-1),r=w*(2*(i+1)/n-1)
    for(const side of signs){
      const z=side<0?a:b
      const u=mid+side*reach(l),v=mid+side*reach(r)
      const l0=at(l,mid),r0=at(r,mid),l1=at(l,u),r1=at(r,v),l2=at(l,z),r2=at(r,z)
      m.face(l0,r0,r1,l1,GLASS,0x829fa9,1,1,side>0)
      m.face(l1,r1,r2,l2,ROOF,0xbec4c6,1,1,side>0)
      if(abs(z)===s.span){
        const sill=foyerTop(s,side)
        m.face(l2,r2,[r,sill,z],[l,sill,z],GLASS,glaze)
        m.beam(at(l,z,1.22),at(r,z,1.22),.77,shadow,GRILLE,1.1)
        if(m.level>=0)m.slab(l,z,.22,.32,sill,l2[1]-1.51,shadow)
      }
      if(m.level<0)continue
      m.face(at(l,mid,.94),at(r,mid,.94),at(r,v,.94),at(l,u,.94),SKY,glaze,1,1,side<0)
      m.face(at(l,u,1.23),at(r,v,1.23),at(r,z,1.23),at(l,z,1.23),SOFFIT,white,1,1,side<0)
      m.beam(at(l,u,.62),at(r,v,.62),.52,steel,PANEL,1.32)
      if(i%2===0||m.detail){
        m.beam(at(l,mid,.61),at(l,u,.61),.27,steel,PANEL,1.36)
        m.beam(at(l,u,1.62),at(l,z,1.62),.44,0xcaced1,PANEL,.91)
      }
      if(m.detail){
        const midX=(l+r)*.5,midZ=(u+v)*.5
        m.beam(at(l,mid,1.14),at(midX,midZ,1.12),.131,shadow)
        m.beam(at(midX,midZ,1.12),at(r,mid,1.14),.131,shadow)
        m.beam(at(l,u,1.36),at(r,v,1.36),.31,0xf0efde,LIGHT,.13)
      }
      const rows=m.detail?3:1
      for(let j=side<0&&a> -s.span?1:0;j<rows;j++){
        const y=z+(u-z)*j/rows,t=z+(v-z)*j/rows
        const depth=j===0?.56:.26
        const left=at(l,y,3.53),right=at(r,t,3.53)
        m.beam(left,right,depth,white,PANEL,depth)
        if(!m.detail)continue
        const apex=at((l+r)/2,(y+t)/2,1.29)
        m.beam(left,apex,.174,steel)
        m.beam(apex,right,.174,steel)
        if(m.close){
          const back=at((l+r)/2,(y+t)/2+side*.75,1.29)
          m.beam(left,back,.117,shadow)
          m.beam(right,back,.117,shadow)
        }
        if(j===1&&i%3!==0)m.beam(at(l,y,3.71),at(r,t,3.71),.148,0xf6ebd1,LIGHT,.091)
      }
    }
    if(m.level>=0)m.beam(at(l,mid,.48),at(r,mid,.48),.34,steel,PANEL,1.11)
  }
  for(const side of signs){
    const x=w*side,sill=deck+4.8
    const n=m.detail?8:2
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
      m.face([x,sill,l],[x,sill,r],at(x,r,1.26),at(x,l,1.26),GLASS,0x879ea2)
      m.beam(at(x,l,.61),at(x,r,.61),.64,white,PANEL,1.32)
      if(m.level>=0)m.slab(x,l,.37,.32,sill-.24,vault(s,x,l)-.83,steel)
    }
    if(m.level<0)continue
    m.slab(x,mid,.58,b-a,sill-.49,sill+.14,shadow)
    m.slab(x,mid,.61,b-a,sill-.48,sill-.36,0xffedc5,LIGHT)
  }
}

// Four angled struts spread to the chords of adjacent roof fields.
export function treeColumn(m,x,z){
  const s=m.site,y=vault(s,x,z)-11.91
  m.post(x,z,deck,y+1.02,.628,steel,PANEL)
  m.post(x,z,deck,deck+.95,.732,shadow,PANEL)
  m.post(x,z,deck+.95,deck+1.05,.735,0xffe7bc,LIGHT)
  m.post(x,z,y-.77,y+1.13,.639,white,PANEL,1.14)
  for(const dx of signs)for(const dz of signs){
    const u=x+dx*5.99,v=z+dz*6.61,top=vault(s,u,v)-3.39
    m.beam([x,y,z],[u,top,v],.717,white,PANEL,.784)
    m.slab(u,v,1.16,1.16,top-.41,top+2.41,steel,PANEL)
    if(m.detail){
      m.beam([x+dx*.48,y+.84,z],[u,top,v-dz*.93],.178,shadow)
      if(dx>0)m.beam([u,top,v],[u-2*dx*5.99,vault(s,u-2*dx*5.99,v)-3.39,v],.263,steel,PANEL)
    }
  }
}
