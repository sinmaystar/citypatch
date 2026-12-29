import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import words from './boards.json' with {type:'json'}

const {max,min,round,cos,sin,PI}=Math

export function inscription(g,name,x,y,z,w,h,power){
  const width=min(w,h*words[name].length*1.09)
  g.box(x,y-.08,z,width+.33,h+.16,.18,P.ochre)
  g.wall(x-width*.5,y,x+width*.5,y+h,z+.101,board(name,power))
  if(g.level===2)g.wall(x-width*.5,y,x+width*.5,y+h,z-.097,P.bloom,[0,0,round(width/h),1])
}

// Profile rings share a seam. The local axis is vertical. A long silk
// body has the same number of ribs as a round one.
export function turned(g,x,y,z,profile,p,n=8){
  let a,b
  for(let i=0;i<=n;i++){
    const u=i/n,c=cos(2*PI*u),s=sin(2*PI*u)
    b=profile.map(([v,r])=>[x+r*c,y+v,z+r*s])
    if(i)for(let j=1;j<b.length;j++){
      g.quad(p,a[j-1],b[j-1],b[j],a[j],[(i-1)/n,(j-1)/(b.length-1),u,j/(b.length-1)])
    }
    a=b
  }
}

export function lantern(g,x,y,z,r,pearl=false){
  const tint=pearl?P.pearl:P.lantern
  if(g.level<2||r<.245){
    g.rod([x,y-.65*r,z],[x,y+.65*r,z],r,tint,5,r,false)
    return
  }
  if(r<.41){
    turned(g,x,y,z,[[-.81*r,.42*r],[0,r],[.745*r,.47*r]],tint,5)
    return
  }
  turned(g,x,y,z,[[-.77*r,.35*r],[-.38*r,.9*r],[.24*r,r],[.71*r,.36*r]],tint,7)
  g.rod([x,y-1.35*r,z],[x,y-.72*r,z],.103*r,P.gold,4,.15*r,false)
  g.rod([x,y+.64*r,z],[x,y+1.16*r,z],.31*r,P.ochre,5,.057*r,false)
}

export function spill(g,u,v,r,gain,k=0){
  const {site,c,s}=g.frame
  g.batch.lights.push({x:site.x+u*c-v*s,z:site.z+u*s+v*c,y:site.y,r,gain,k})
}

function finial(g,x,y,s){
  // A hollow curve on the inner edge of the ridge-end tail.
  const profile=[[-.65,0,.16],[.09,.58,.29],[.19,1.24,.47],[-.13,1.59,.7],[-.56,1.79,.27]]
  const points=(i,dz)=>{
    const [u,v,w]=profile[i]
    return [[x+s*(u-w),y+s*v,dz*s],[x+s*(u+w),y+s*v,dz*s]]
  }
  for(let i=1;i<profile.length;i++){
    const [a,b]=points(i-1,.21),[c,d]=points(i,.21)
    const [l,r]=points(i-1,-.21),[p,q]=points(i,-.21)
    g.quad(P.gold,a,b,d,c)
    g.quad(P.gold,r,l,p,q)
    g.quad(P.ochre,b,r,q,d)
    g.quad(P.ochre,l,a,c,p)
    if(g.level>0){
      g.rod(c,a,.036*s,P.strip,4,.036*s,false)
      if(i===2)g.rod([x+s*.1,y+s*.95,s*.2],[x+s*.1,y+s*.95,s*.26],.23*s,P.copper,8)
    }
  }
}

const grey=paint(0x655e58,.318,2,.41,29)
const shadow=paint(0x4f4c49,.278,2,.43,29)
const stone=paint(0xbab09d,.983,0,.182)

// X/Z half spans. A truncated lower roof stops at the upper pavilion.
export function hip(batch,site,w,d,eave,rise,run,kick,upper=true,quiet=false){
  const {level}=batch
  const large=w+d>28
  const fine=!quiet&&level===2&&w+d>14
  const rows=fine?5:level<1?1:2,columns=fine&&large?14:fine?8:level<1?2:4
  const [runX,runZ]=Array.isArray(run)?run:[run,run]
  const edge=large?.41:.24
  const venue=site.kind==='hall'
  const palace=site.kind==='chamber'||site.garden
  const gate=site.kind==='gatehouse',tower=site.kind==='watch'
  const tile=gate?grey:tower?shadow:palace?P.slate:quiet?P.darkTile:P.tile
  const ridge=gate||tower?stone:palace?P.whiteRidge:P.gold
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i)
    const half=i%2?d:w,depth=i%2?w:d
    const length=i%2?runZ:runX,pitch=i%2?runX:runZ
    const pt=(u,t,h=0)=>[u*(half-length*t),eave+rise*t*(.42+.58*t)+kick*u**8*(1-t)**2+h,depth-pitch*t]
    for(let j=0;j<columns;j++){
      const l=2*j/columns-1,r=2*(j+1)/columns-1
      for(let k=0;k<rows;k++){
        const a=k/rows,b=(k+1)/rows
        const p=pt(l,a),q=pt(r,a),m=pt(r,b),n=pt(l,b)
        g.quad(tile,p,q,m,n,[p[0]*4,a*pitch*4,q[0]*4,a*pitch*4,m[0]*4,b*pitch*4,n[0]*4,b*pitch*4],
          [1-.31*a,1-.31*a,1-.31*b,1-.31*b])
      }
      if(level>=0){
        const a=pt(l,0,-edge),b=pt(r,0,-edge)
        g.quad(palace||venue?P.umber:P.drip,a,b,pt(r,0),pt(l,0),[a[0]*4,0,b[0]*4,1])
        // Match the curve of the tiles. A single soffit chord through
        // the lifted corners can protrude above a smaller roof.
        for(let k=0;k<rows&&k*pitch/rows<3.78;k++){
          const t=k/rows,v=(k+1)/rows
          g.quad(palace?P.chestnut:P.soffit,pt(l,t,-edge),pt(r,t,-edge),pt(r,v,-edge),pt(l,v,-edge),
            [a[0],t*pitch,b[0],v*pitch],k?[.42,.42,.36,.36]:[1,1,.42,.42])
        }
        if(palace){
          const band=(u,h)=>[u*half,eave+kick*u**8+h,depth+.031]
          g.quad(P.red,band(l,-edge*.95),band(r,-edge*.95),band(r,-edge*.77),band(l,-edge*.77))
          g.quad(ridge,band(l,-edge*.36),band(r,-edge*.36),band(r,.021),band(l,.021))
        }else if(venue){
          const pt=(u,h,v)=>[u*half,eave+kick*u**8+h,depth+v]
          const uv=[a[0]*3.93,0,b[0]*3.93,1]
          g.quad(P.roofEnd,pt(l,-.49,.027),pt(r,-.49,.027),pt(r,-.223,.027),pt(l,-.223,.027),uv)
          g.quad(P.roofEnd,pt(l,-.644,-.149),pt(r,-.644,-.149),pt(r,-.426,.02),pt(l,-.426,.02),uv)
          g.quad(P.chestnut,pt(l,-.644,-.149),pt(r,-.644,-.149),pt(r,-.043,-1.96),pt(l,-.043,-1.96))
          if(fine){
            const offset=(u,h,d)=>[u*half,eave+kick*u**8+h,depth+d]
            const divide=g.frame.i===2?1:4
            for(let k=0;k<divide;k++){
              const u=l+(r-l)*(k+.5)/divide
              const a=offset(u,-.652,-.219),b=offset(u,-.274,-1.918)
              const width=.097/half
              const c=offset(u-width,-.652,-.219),d=offset(u+width,-.652,-.219)
              g.quad(P.soffit,c,d,[b[0]+.116,b[1],b[2]],[b[0]-.116,b[1],b[2]])
              g.quad(P.drip,c,d,[a[0]+.092,a[1]-.091,a[2]+.097],[a[0]-.092,a[1]-.091,a[2]+.097])
            }
            g.quad(P.light,pt(l,-.626,-.128),pt(r,-.626,-.128),pt(r,-.561,-.073),pt(l,-.561,-.073))
          }
        }else if(fine){
          g.quad(P.strip,pt(l,0,-.058),pt(r,0,-.058),pt(r,.006),pt(l,.006))
          g.quad(P.gold,pt(l,0,.031),pt(r,0,.031),pt(r,.034,.028),pt(l,.034,.028))
        }
      }
    }
    if(level>=1&&!quiet)for(let k=0;k<rows;k++){
      g.rod(pt(1,k/rows,.042),pt(1,(k+1)/rows,.042),edge*.48,ridge,4,edge*.48,false)
    }
  }
  if(!upper)return
  const scale=venue?1.611:gate?.957:tower?min(.811,w*.172):min(1.08,max(.25,min(w,d)*.057))
  const spanX=w-runX,spanZ=d-runZ
  if(max(spanX,spanZ)<.15){
    if(level>=0)turned(batch.facade(site),0,eave+rise,0,
      [[0,scale],[scale*.31,scale*.43],[scale*1.14,scale*.51],[scale*2.43,.03]],P.gold)
    return
  }
  for(const side of spanX>spanZ?[0,2]:[1,3]){
    const g=batch.facade(site,side)
    const l=max(spanX,spanZ)
    const y=eave+rise
    g.beam(-l,y-.1,l,y-.1,scale*.119,scale*.67,.37*scale,ridge)
    if((level===2||level===1&&(gate||tower))&&!quiet&&w+d>8)finial(g,l,y,scale)
  }
}

export function brackets(g,w,z,y,n,large=false,clear=0){
  const gap=w/n
  g.box(0,y-.7,z,w,.48,.68,P.beam)
  if(g.level<2)return
  g.wall(-w/2,y-.66,w/2,y-.29,z+.348,P.bloom,[0,0,n*8,1])
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w
    const wood=g.frame.site.palace?P.umber:large?P.copper:P.beam
    g.box(x,y-.36,z,.74,.5,.81,wood)
    g.box(x,y+.14,z+.07,1.68,.3,1.32,wood)
    if(large){
      for(const s of [-1,1]){
        g.box(x+s*.61,y+.44,z+.32,.33,.33,.88,P.ochre)
        g.box(x+s*.61,y+.77,z+.48,.91,.2,1.15,wood)
        g.beam(x+s*.15,y+.15,x+s*1.34,y+.99,z-.04,.25,.37,P.copper)
      }
    }
    if(i<n&&!g.frame.site.palace){
      const u=x+gap*.5
      if(Math.abs(u)<clear)continue
      g.rod([u,y-.49,z+.291],[u,y-.23,z+1.27],.047,P.ochre,4,.036,false)
      g.rod([u,y-.23,z+1.27],[u,y-.68,z+1.27],.029,P.ink,3,.023,false)
      lantern(g,u,y-.85,z+1.27,large?.57:.28)
    }
  }
}
