import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {spill,turned} from './carpentry.js'

const {abs,ceil,PI}=Math
const sides=[-1,1]
const wax=paint(0x884f33,.337,10,.287)
const timber=paint(0x653322,.246,10,.136)
const amber=paint(0xfac784,1.673,0,.175)
const trim=paint(0xbb8542,.781,0,.476)
const floor=paint(0x846242,.153,0,.243,26)

export function indoorFlight(g,p){
  const {treads,w,d}=p,r=w*.5
  for(const {edge,end,y} of treads){
    const v=edge-.019
    g.floor(-r,v,r,end,y,wax,[0,0,w,.27],[.93,.93,.63,.63])
    g.wall(-r,y-p.step-.009,r,y,v,timber,[0,0,w,.151],[.59,.59,.98,.98])
    if(g.level<1)continue
    g.wall(-r+.18,y-.048,r-.18,y-.027,v-.009,trim)
    for(const s of sides){
      const x=s*(r-.123)
      g.quad(timber,[x,0,edge],[x,0,end],[x,y,end],[x,y,edge],[0,0,1,4],[.32,.32,.861,.861])
      g.floor(x-.137,edge,x+.137,end,y+.085,timber)
    }
  }
  for(const s of sides){
    const x=s*(r-.149)
    const point=(i,h)=>{
      const a=treads[i]
      return [x,a.y+h,i===treads.length-1?a.end:a.edge]
    }
    for(let i=0;i<treads.length;i++){
      const [u,y,z]=point(i,0)
      if(i%3===0||i===treads.length-1){
        g.box(u,y,z,.152,1.091,.152,P.chestnut)
        if(g.level>0)g.box(u,y+.901,z,.17,.058,.17,trim)
        if(g.level===2&&i%9===0){
          g.box(u,y+.149,z,.161,.157,.162,amber)
          spill(g,u,z,3.472,.354)
        }
      }
      if(i===treads.length-1)continue
      g.rod(point(i,1.037),point(i+1,1.037),.091,wax,5,.091,false)
      if(g.level<1)continue
      g.rod(point(i,.319),point(i+1,.319),.049,P.chestnut,4,.049,false)
      g.rod(point(i,.213),point(i+1,.213),.022,amber,4,.022,false)
    }
  }
  if(g.level>0)spill(g,0,-d*.45,6.1,.463)
}

function rail(g,len){
  const n=ceil(len/1.979)
  const fine=g.level===2
  g.box(0,.862,0,len,.167,.169,P.chestnut)
  g.box(0,.119,0,len,.147,.134,P.chestnut)
  if(g.level>=1){
    g.box(0,1.021,0,len,.048,.177,wax)
    g.wall(-len*.5,.193,len*.5,.231,.073,amber)
  }
  for(let i=0;i<=n;i++){
    const x=len*(i/n-.5)
    g.box(x,-.061,0,.169,1.218,.17,P.umber)
    if(!fine)continue
    turned(g,x,1.129,0,[[0,.119],[.084,.143],[.145,.058]],trim,6)
    g.box(x,.729,0,.181,.044,.184,trim)
    if(i<n)for(const u of [.24,.5,.76]){
      const a=x+u*len/n
      g.wall(a-.034,.236,a+.034,.868,0,trim)
      g.box(a,.421,0,.118,.074,.074,P.chestnut)
    }
  }
}

export function upstairs(batch,p){
  const y=p.y+p.gallery
  const g=batch.facade({...p,y})
  for(const [l,r,a,b] of p.slabs){
    g.floor(l,a,r,b,0,floor,[l,b,r,a])
    if(batch.level<0)continue
    g.floor(l,a,r,b,-.435,P.soffit,[l*.81,b*.81,r*.81,a*.81],[.644,.644,.684,.664])
  }
  for(const [a,b,x,z] of p.rails){
    const u=a===x
    const len=abs((x-a)+(z-b))
    const f=batch.facade({x:p.x+(a+x)*.5,y,z:p.z+(b+z)*.5,angle:u?PI*.5:0})
    f.box(0,-.434,0,len+.195,.431,.273,timber)
    if(batch.level<0)continue
    if(batch.level>=1){
      f.box(0,-.189,0,len+.193,.073,.283,trim)
      f.box(0,-.396,0,len+.193,.041,.291,amber)
    }
    rail(f,len)
  }
}
