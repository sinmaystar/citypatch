import {humpback} from './humpback.js'
import {lanternPost} from './crossing.js'
import {P} from './material.js'
import {lantern,spill} from './carpentry.js'

const sides=[-1,1]
const {round,max}=Math

// A run of railing or a roof plane has the same two mitres as its deck.
// The faces meet across the joint even on the curved lake galleries.
export function walkway(batch,p){
  if(p.arch)return humpback(batch,p)
  const {level}=batch
  const g=batch.facade(p)
  const {d,w,rise,start,end,bay,raised,roof,railing}=p
  const r=w*.5
  const a=(x,y)=>[x,y,-d*.5+x*start]
  const b=(x,y)=>[x,y+rise,d*.5+x*end]
  const at=(x,y,t)=>[x,y+t*rise,d*(t-.5)+x*(start+(end-start)*t)]
  function strip(x,y,u,v,m,uv){
    g.quad(m,a(x,y),b(x,y),b(u,v),a(u,v),uv)
  }
  function moulding(x,y,width,h,m){
    const u=x-width*.5,v=x+width*.5
    strip(u,y,v,y,m)
    strip(u,y-h,u,y,m)
    strip(v,y,v,y-h,m)
  }
  const stone=p.stone?P.stone:P.beam
  if(level<0&&!raised&&!roof)return
  g.quad(P.flag,a(-r,0),a(r,0),b(r,0),b(-r,0),
    roof?[.96,.08,.86,.09]:railing?[.42,.31,.33,.28]:[.1,.08,.17,.09])
  if(level<0&&!roof)return
  for(const s of sides){
    const x=s*(r-.12)
    if(!p.stone)strip(s*r,0,s*r,raised?-.39:-.26,raised?P.stone:P.dark)
    if(raised&&level>=0){
      if(!p.stone)strip(s*r,-.216,s*r,-.068,P.light)
      if(p.stone){
        strip(s*r,0,s*r,-.98,P.stone)
        strip(s*r*1.006,-.74,s*r*1.006,-.56,P.light)
        strip(s*r*1.006,-.42,s*r*1.006,-.261,P.cool)
      }
      if(!p.stone&&bay%2===0)g.box(x,-7,a(x,0)[2],.31,6.86,.31,P.dark)
    }
    if(railing&&level>=0){
      moulding(x,.968,.123,.122,p.stone?P.whiteRidge:stone)
      if(p.postLight&&level>=1){
        moulding(x,.921,.146,.036,P.chestnut)
        moulding(x,.134,.178,.128,P.umber)
        strip(x+s*.087,.125,x+s*.087,.112,P.ochre)
      }
      if(level===2){
        strip(x,.46,x,.57,stone)
        strip(x,.21,x,.29,stone)
        const n=max(2,round(d/.86))
        for(let i=1;i<n;i++){
          const t=i/n
          g.quad(stone,at(x,0,t-.044/d),at(x,0,t+.044/d),at(x,.936,t+.044/d),at(x,.936,t-.044/d))
        }
      }
      if(!roof){
        g.box(x,-.11,a(x,0)[2],.201,1.22,.201,stone)
        if(p.postLight){
          lanternPost(g,x,a(x,0)[2],bay%3===0)
          if(p.last){
            g.box(x,rise-.11,b(x,0)[2],.201,1.22,.201,stone)
            lanternPost(g,x,b(x,0)[2],true,rise)
          }
        }else if(level===2){
          g.box(x,1.067,a(x,0)[2],.236,.13,.236,P.ochre)
          if(bay%4===0){
            g.box(x,1.19,a(x,0)[2],.209,.271,.209,P.light)
            g.box(x,1.46,a(x,0)[2],.267,.081,.267,P.ink)
          }
        }
      }
    }
    if(!roof)continue
    const edge=s*(r+.86),bend=.57*edge
    const eave=3.78
    strip(edge,eave,bend,4.064,P.darkTile,[0,0,d*4,5])
    strip(bend,4.064,0,5.03,P.darkTile,[0,5,d*4,11])
    strip(edge,eave,edge,eave-.228,P.drip,[0,0,d*4,1])
    if(level<0)continue
    strip(edge,eave-.227,x,3.59,P.soffit,[0,0,d,1])
    strip(x,3.59,x,3.316,P.beam)
    strip(x,3.336,x,3.41,P.strip)
    g.rod(a(x,-.03),a(x,3.54),.154,P.column,level===2?7:4,.143,false)
    if(p.last)g.rod(b(x,-.03),b(x,3.54),.154,P.column,7,.143,false)
    if(level<2)continue
    const v=a(x,0)[2]
    g.box(x,-.03,v,.361,.36,.361,P.stone)
    g.box(x,3.07,v,.38,.27,.38,P.copper)
    g.box(x,3.34,v,.729,.18,.507,P.ochre)
    strip(x-.17*s,3.4,x-.17*s,3.665,P.bloom,[0,0,d*3,1])
    if(bay%2===(s<0?0:1)){
      const [u,y,v]=at(x,2.92,.5)
      g.rod([u,y+.19,v],[u,y+.47,v],.017,P.ochre,3,.017,false)
      lantern(g,u,y,v,.282)
    }
  }
  if(!roof||level<0)return
  strip(-r+.12,3.58,r-.12,3.58,P.soffit,[0,0,d,3])
  moulding(0,5.13,.184,.17,P.ochre)
  if(level>0){
    g.rod(a(-r,3.43),a(r,3.43),.142,P.beam,4,.142,false)
    spill(g,0,0,6.42,.82)
  }
}
