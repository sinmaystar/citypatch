import {airUnit,casement,leader,serviceDoor} from '../zhonglou/service-windows.js'
import {display} from './display.js'
import {P,paint} from '../zhonglou/material.js'
import {displayLight,storefront,tablet,turn} from '../zhonglou/architecture.js'

const {round,min,max,PI}=Math
export const limestone=paint(0xd5ccb8,.228,1,.09)
export const sand=paint(0xb8a793,.187,1)
export const dark=paint(0x523e35,.105,0,.52)
export const bronze=paint(0x97704f,.346,0,.59)
export const wash=paint(0xe1c9a3,.46,1,.08,5)
export const grey=paint(0x9d9d96,.119,1)
export const smoke=paint(0x40403c,.202,3,.51)
export const blue=paint(0x37494e,.14,3,.69)
const curtain=paint(0x4e4943,.293,3,.62,6)
const greens=paint(0x47544f,.19,2,.69)
const pilaster=paint(0xb4a38b,.278,1,.19)
const neck=paint(0x70564a,.194,0,.16,4)
const oil=paint(0x312d2a,.101,0,.51)
const marble=paint(0xc9c3b6,.24,6,.31)
const brass=paint(0xba955f,.534,0,.776)
const door=paint(0x352f27,.52,3,.19)
const fire=paint(0xa82517,1.1,0,.29,2)
const flood=paint(0xffcd89,3.47)
const shades=[0x523728,0x312e28,0x35504c,0x6e2924,0x403029,0x172c37,0x663431,0x4c4841]

// A raised head and a narrower sill cast deep shade on white tile.
// At a distance keep the broken rhythm of dark rooms without the mouldings.
export function rooms(m,base,top,count,step,glazing=curtain,inset=0){
  const w=m.span,n=max(1,round(w/step))
  const dx=(w-.65)/n,dy=(top-base)/count
  const offset=round(m.frame.site.z*2)
  for(let j=0;j<count;j++){
    const y=base+dy*j
    const bottom=y+.91+inset,head=y+dy-.47-inset
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*dx
      const l=x-dx*.338+inset,r=x+dx*.338-inset,u=offset+i
      m.wall(l,bottom,r,head,.081,glazing,[u,j,u+1,j+1],[.92,.92,.63,.63])
      if(m.level<1)continue
      m.wall(l-.047,bottom-.09,r+.047,bottom,.201,sand)
      m.floor(l-.047,.033,r+.047,.202,bottom,limestone)
      m.wall(x-.036,bottom,x+.036,head,.128,oil)
      m.wall(l,head-.44,r,head-.382,.147,oil)
      if(m.level<2)continue
      for(const u of [l,r]){
        m.quad(grey,[u,bottom,.081],[u,bottom,.202],[u,head,.202],[u,head,.081])
      }
      m.floor(l,.083,r,.22,head,P.shadow)
    }
  }
}

function deliveryEntrance(m,x){
  // The service court is 26 cm below this part of the slab.
  const y=-.26
  serviceDoor(m,x,y,2.08,true)
  if(m.level<1)return
  const top=y+3.08
  m.box(x,top,.529,2.78,.116,1.083,grey)
  m.box(x,top-.027,1.067,2.813,.132,.069,dark)
  m.box(x,top-.043,.711,1.162,.048,.076,P.white)
  if(m.level<2)return
  for(const d of [-1,1]){
    const u=x+d*1.113
    m.rod([u,top+.094,.966],[u,top+.669,.02],.026,oil,5)
  }
}

export function service(m,h,court){
  if(m.level<0||m.span<3.32||h<6)return
  const n=max(1,round(m.span/4.23)),count=max(1,round(h/3.75))
  const step=(m.span-.38)/n
  const seed=round(m.frame.site.x)+9*round(m.frame.site.z)
  if(court){
    m.wall(-m.span/2,-.86,m.span/2,.52,.027,grey)
    m.wall(-m.span/2,3.431,m.span/2,3.556,.054,sand)
    leader(m,-m.span/2+.264,.044,h-.19)
    leader(m,m.span/2-.271,.081,h-.22)
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step,r=step*.254,k=seed+i*3
    if((i+seed)%8===1)continue
    for(let j=0;j<count;j++){
      const y=j*h/count+1.084
      if(y+1.72>h)continue
      if(court&&i===1&&!j){
        deliveryEntrance(m,x)
        continue
      }
      const glass=(k+11*j)%7===3?blue:(k+3*j)%5===2?P.window:smoke
      if(court){
        casement(m,x,y,2*r,1.72,k,j,glass)
      }else{
        m.wall(x-r,y,x+r,y+1.72,.068,glass,[k,j,k+1,j+1],[.94,.94,.7,.7])
        if(m.level===2){
          m.wall(x-r,y+1.313,x+r,y+1.368,.134,oil)
          m.wall(x-.036,y,x+.036,y+1.72,.128,oil)
          m.wall(x-r,y-.073,x+r,y,.142,grey)
          if(j>0&&Math.abs(k-3*j)%7===2){
            const side=(k+j)%2?1:-1
            airUnit(m,x+side*(r-.374),y-.79,side,1)
          }
        }
        continue
      }
      if(!m.level)continue
      if(!j){
        const a=x-r-.083,b=x+r+.083
        for(const v of [y-.04,y+.81,y+1.754])m.box(x,v,.302,b-a+.052,.041,.043,oil)
        for(let u=a;u<=b+.001;u+=(b-a)/17)m.wall(u-.012,y-.031,u+.012,y+1.78,.296,dark)
      }
      if(j>0&&(j*3+i)%5<2){
        const side=(k+j)%2?1:-1
        airUnit(m,x+side*(r-.374),y-.79,side)
      }
    }
  }
}

export function ledge(m,y,depth,mat,light=true){
  const w=m.span
  if(m.level<0){
    m.wall(-w/2,y,w/2,y+.31,.21,mat)
    return
  }
  m.box(0,y,.31*depth,w+.19,.37,depth,mat)
  if(light)m.wall(-w/2,y+.065,w/2,y+.174,.82*depth,flood)
  if(m.level>0)m.box(0,y+.354,.38*depth,w+.312,.104,depth+.048,limestone)
}

function blade(m,x,y,id){
  const s=turn(m,x,1.01,PI/2)
  s.box(0,y,0,1.98,.779,.22,oil)
  for(const dir of [1,-1]){
    const f=turn(s,0,0,dir===1?0:PI)
    tablet(f,id,0,y+.13,.137,1.78,.537)
    f.wall(-.95,y+.056,.95,y+.092,.139,brass)
  }
  for(const dz of [.17,1.71])m.box(x,y+.78,dz,.063,.482,.069,oil)
  m.box(x,y+1.24,1,.093,.087,2,oil)
}

const corporate=new Set(['express','icbc','boc','ccb','postsec','zhongda','orange','crystalInn','xianBank','baihuo',
  'wang','skp','grandPark','hopson'])
const bank=new Set(['icbc','boc','ccb','xianBank','postsec'])
// Banks keep one long fascia over several glazed bays, including a
// pair of recessed doors. The adjacent tenancies have individual heads.
function lobby(m,g,x,w,base,h,id,seed){
  const a=x-w*.5,b=x+w*.5
  const banking=bank.has(id)
  const slab=banking?marble:id==='zhongda'?oil:neck
  const colour=id==='icbc'||id==='boc'?0x9f1614:banking?0x115480:0xfce6bc
  const lintel=h-1.286
  const pitch=w/max(1,round(w/3.92))
  const n=round(w/pitch)
  m.wall(a,base-.69,b,lintel,.039,door,[seed,0,seed+n*2,1])
  m.box(x,lintel,.229,w,1.28,.598,slab)
  tablet(m,id,x,lintel+.153,.567,min(9.6,w*.79),.996,colour,banking?1.7:3.31)
  if(m.level<1)return
  displayLight(m,x,.11,w,base,id)
  m.box(x,lintel-.156,.616,w,.127,1.443,oil)
  m.wall(a,lintel-.139,b,lintel-.091,1.35,flood)
  for(let i=0;i<n;i++){
    const left=a+i*pitch,right=left+pitch
    const entrance=i===Math.floor(n*.5)
    const middle=(left+right)*.5,v=entrance?.246:.514
    m.box(left+.073,base-.32,.219,.197,lintel-base+.31,.621,pilaster)
    m.wall(left+.153,base+.487,right-.017,lintel-.52,.11,entrance?P.shadow:smoke,[i,2,i+2,3])
    m.wall(left+.153,lintel-.52,right-.04,lintel-.439,v+.017,oil)
    m.wall(middle-.041,base-.08,middle+.041,lintel-.15,v+.027,oil)
    if(g)g.wall(left+.153,base+.018,right-.04,lintel-.176,v,greens)
    if(!entrance){
      m.wall(left+.153,base-.39,right-.04,base+.527,v+.015,slab)
      m.wall(left+.15,base+1.063,right-.04,base+1.139,v+.019,banking?fire:brass)
      if(m.level>1){
        if(banking){
          m.wall(left+.37,base+1.29,right-.37,lintel-.79,.167,P.ash)
          m.wall(left+.44,base+1.38,right-.44,lintel-.86,.18,greens)
          for(let j=0;j<3;j++){
            const y=base+1.5+.19*j
            m.wall(left+.58,y,left+pitch*(.44+.093*j),y+.074,.187,P.cream)
          }
        }else if(i%3===1)m.wall(left+.32,base+1.21,right-.26,lintel-.67,.181,P.bottle)
        m.floor(left+.19,.06,right-.12,.54,base+.518,P.ash)
      }
    }else{
      m.floor(left+.13,.062,right,.58,base+.06,marble)
      for(const d of [-1,1])m.box(middle+.14*d,base+.75,v+.084,.048,1.08,.091,brass)
    }
  }
}

export function shops(m,panes,entries,h,seed){
  const w=m.span/entries.length
  const g=panes?.facade(m.frame.site)
  entries.forEach(({name,bottom},j)=>{
    const x=(j+.5-entries.length/2)*w
    const serial=seed+j
    if(corporate.has(name))lobby(m,g,x,w,bottom,h,name,serial)
    else{
      storefront(m,g,x,.019,w,bottom-.07,h-bottom+.07,name,shades[serial%shades.length],serial,display)
      if(m.level>1&&h>4&&w>5&&serial%3===2)blade(m,x-w*.37,2.48,name)
    }
  })
}

export function glassBay(m,b,t,cols,rows,glass,offset=0){
  const half=m.span/2-.206
  m.wall(-half,b,half,t,.065,glass,[offset,0,offset+cols,rows],[.87,.87,.64,.64])
  if(m.level<0)return
  for(let i=1;i<cols;i++){
    if(m.level===0&&i%3)continue
    const x=(2*i/cols-1)*half
    m.wall(x-.052,b,x+.052,t,.177,oil)
  }
  for(let j=1;j<rows;j++){
    const y=b+(t-b)*j/rows
    m.wall(-half,y-.21,half,y+.213,.189,oil)
    if(m.level>=1)m.wall(-half,y-.063,half,y+.045,.207,bronze)
  }
}
