import {doors,lengths} from '../rolling/formation.js'
import {slidingPanels} from './screens.js'
import {legend} from './signs.js'
import {CAST,FLOOR,LIGHT,DOORS,EDGE,METAL} from './finish.js'

const {floor,min,max}=Math

export function screenDoors(q){
  const sizes=lengths(q.line),offsets=doors(q.line),openings=[]
  let x=q.halt+sizes.reduce((a,b)=>a+b,0)*.5
  for(let i=0;i<sizes.length;i++){
    for(const h of offsets[i])openings.push(x-sizes[i]*.5+h)
    x-=sizes[i]
  }
  return openings.sort((a,b)=>a-b)
}

function fence(m,q,p,s,accent){
  const {u,w,d,v}=p
  const y=q.platform,z=v+s*(d*.5-.088)
  const h=q.line?1.54:2.13
  const slide=q.line===0&&m.close
  if(slide)slidingPanels(m,p,screenDoors(q),s,z,y,h,accent)
  else if(q.line===0){
    m.pane(u,z,w,y+.182,y+h,s)
    m.slab(u,z,w,.115,y,y+.195,0x78868a)
  }else m.slab(u,z,w,.115,y,y+h,0x657982,DOORS)
  m.slab(u,z,w,.19,y+h,y+h+.112,0xc6c8c3)
  if(!m.detail)return
  if(!slide){
    m.slab(u,z,w,.154,y+.15,y+.27,0xcac8bf)
    const band=q.line===0?1.538:.897
    m.slab(u,z,w,.152,y+band,y+band+.05,accent,EDGE)
  }
  m.flat(u,z-s*.66,w-.39,.238,y+.014,0xc3983e,FLOOR)
  m.flat(u,z-s*.38,w-.39,.078,y+.015,0xecc32b,EDGE)
  m.slab(u,z-s*.89,w-.48,.39,q.eave-1.47,q.eave-1.18,0x878a80)
  m.slab(u,z-s*.89,w-.78,.195,q.eave-1.5,q.eave-1.462,0xf4e9ca,LIGHT)
  const stops=screenDoors(q),n=stops.length
  const jamb=q.line?.84:.93
  for(let i=0;i<=n;i++){
    const x=i===0?u-w*.5+.105:i===n?u+w*.5-.105:.5*(stops[i-1]+stops[i])
    m.slab(x,z,.147,.216,y+.012,y+h+.115,0xc0bfaf)
    if(m.close&&i<n){
      const mid=stops[i]
      for(const delta of [-jamb,jamb])m.slab(mid+delta,z,.047,.18,y+.17,y+h,0xa3a6a2)
      if(!slide)m.facing(mid,z+s*.083,.066,y+.28,y+h,s,0x444c4d)
      m.facing(mid,z+s*.114,.38,y+h+.01,y+h+.077,s,
        (n+i)%4?0x76d090:0xeaa049,LIGHT)
      if(!slide&&i%3===1){
        legend(m,'safe',mid,z-s*.09,y+.64,.176,-s,0xeddfbf)
      }
    }
  }
}

function furniture(m,q,p){
  const {u,w,v,d}=p,y=q.platform
  const n=max(1,floor(w/19.4))
  const side=p.left&&!p.right?1:p.right&&!p.left?-1:0
  const z=v+side*(d*.5-1.386)
  for(let j=0;j<n;j++){
    const x=u+w*((j+.5)/n-.5)
    if(d>4.15){
      const h=q.eave-1.04
      m.slab(x,z,.529,.45,y,h,0xbcbbac)
      for(const s of [-1,1]){
        m.slab(x+s*.989,z,1.388,.09,y+2.169,y+2.684,0x24353a)
        legend(m,q.name,x+s*.989,z+.062,y+2.424,.249,1,0xf6edd4,min(1.243,q.name.length*.187))
        legend(m,q.name,x+s*.989,z-.062,y+2.424,.249,-1,0xf6edd4,min(1.243,q.name.length*.187))
      }
    }
    if(!m.close||d<3.8)continue
    for(const sign of [-1,1]){
      const block=x+sign*2.24
      for(const base of [-.775,.775])m.slab(block+base,z,.08,.42,y,y+.444,0x505e5f)
      m.slab(block,z,2.41,.5,y+.392,y+.476,0xbcbdb8)
      m.slab(block,z+(side||1)*.21,2.39,.052,y+.59,y+.906,0xa6aca8)
      for(const f of [-1.18,-.59,0,.59,1.18]){
        m.post(block+f,z,y+.46,y+.645,.022,0x50585b)
        m.beam([block+f,y+.645,z-.214],[block+f,y+.645,z+.214],.043,0x686f6c)
      }
    }
  }
}

export function platforms(m,q,accent){
  const y=q.platform
  for(const p of q.platforms){
    const {u,w,v,d}=p
    m.slab(u,v,w,d,q.track-.12,y-.07,0x918f83,CAST)
    m.slab(u,v,w,d,y-.07,y,0xc1beac,FLOOR)
    if(m.level<0)continue
    for(const s of [-1,1]){
      if(s>0?p.right:p.left)fence(m,q,p,s,accent)
      else if(m.detail){
        const z=v+s*(d*.5-.123)
        m.slab(u,z,w,.178,y,y+.94,0x898e89)
        m.slab(u,z,w,.184,y+.94,y+1.04,0xc8cacc)
      }
      const x=u+s*(w*.5-.095)
      if(q.line===0){
        m.pane(x,v,d-.13,y+.183,y+1.66,2*s)
        m.slab(x,v,.124,d-.13,y,y+.202,0x707d7d)
        m.slab(x,v,.144,d-.13,y+1.643,y+1.714,0xd0d2ce)
        if(m.detail){
          for(const side of [-1,1])m.slab(x,v+side*d*.242,.102,.08,y+.193,y+1.666,0x788589)
          m.slab(x,v,.137,1.72,y+.547,y+.992,0x364146)
          for(const side of [-1,1]){
            legend(m,'security',x+.074*side,v,y+.76,.204,2*side,0xf4dfac,1.48)
          }
        }
      }else{
        m.slab(x,v,.14,d-.13,y,y+1.378,0x666e69,METAL)
        if(m.detail){
          m.slab(x,v,.184,d-.15,y+1.378,y+1.491,0xe1e1d5)
          legend(m,'security',x+.08*s,v,y+.76,.206,2*s,0xf4dfac,min(1.48,d-.19))
        }
      }
    }
    if(m.detail)furniture(m,q,p)
  }
}
