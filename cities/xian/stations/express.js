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
      // A suspended grille covers the steel lattice from below. The
      // slats continue across the glazed lenses and meet the capitals.
      const trim=3.85
      m.face(at(l,mid,trim),at(r,mid,trim),at(r,v,trim),at(l,u,trim),SKY,glaze,1,1,side<0)
      m.face(at(l,u,trim),at(r,v,trim),at(r,z,trim),at(l,z,trim),SOFFIT,white,1,1,side<0)
      m.beam(at(l,u,trim),at(r,v,trim),.245,steel,PANEL,.29)
      if(side>0||a===-s.span)m.beam(at(l,z,trim),at(r,z,trim),.36,steel,PANEL,.4)
      if(m.detail&&i%2===0){
        m.beam(at(l,mid,trim),at(l,u,trim),.067,shadow)
        m.beam(at(l,u,trim),at(l,z,trim),.067,shadow)
      }
    }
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
