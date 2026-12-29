import {paint} from '../heritage/finishes.js'
import {turned} from './carpentry.js'
import {P} from './material.js'

const {min,max}=Math
const clay=paint(0x877141,2.493,2,.314,29)
const ash=paint(0x82704b,2.392,2,.286,29)
const crest=paint(0xcdba61,5.832,3,.49)
const lamp=paint(0xffdd64,6.267)
const drip=paint(0x6d5849,1.661,0,.22,19)
const beam=paint(0x593327,.661,10,.241)

// Allow both a full hip and a short lower skirt with its own crown.
// Keep the tile courses horizontal and bring up the outermost rafters.
export function courtRoof(batch,p,w,d,y,h,run,kick,upper=false){
  const far=batch.level<0
  const fine=batch.level>0
  const cuts=far?[-1,-.683,.683,1]:fine?[-1,-.862,-.675,-.347,0,.347,.675,.862,1]:[-1,-.793,0,.793,1]
  const pitch=fine?[0,.294,.653,1]:[0,.565,1]
  const tile=upper?clay:ash
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    const a=i%2?d:w,b=i%2?w:d
    const pt=(u,t,k=0,f=0)=>[u*(a-run*t),y+h*t*(.431+.569*t)+kick*u**8*(1-t)**2+k,b-run*t+f]
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],r=cuts[j]
      for(let k=1;k<pitch.length;k++){
        const t=pitch[k-1],v=pitch[k]
        const p0=pt(l,t),p1=pt(r,t),p2=pt(r,v),p3=pt(l,v)
        g.quad(tile,p0,p1,p2,p3,
          [p0[0]*4.1,run*t*3.47,p1[0]*4.1,run*t*3.47,p2[0]*4.1,run*v*3.47,p3[0]*4.1,run*v*3.47],
          [.863-.491*t,.863-.491*t,.863-.491*v,.863-.491*v])
      }
      const strip=(high,low,f,gain,color,uv)=>{
        g.quad(color,pt(l,0,low,gain),pt(r,0,low,gain),pt(r,0,high,f),pt(l,0,high,f),uv)
      }
      strip(.031,-.119,.061,.061,lamp)
      if(far)continue
      strip(-.116,-.372,.057,-.134,drip,[l*a*4.29,0,r*a*4.29,1])
      strip(-.371,-.526,-.142,-.171,beam)
      strip(-.524,-.294,-.173,-2.19,P.soffit,[l*a,0,r*a,1])
      if(!fine)continue
      strip(-.393,-.428,-.128,-.129,lamp)
      const n=Math.ceil((r-l)*a*.932)
      if(batch.level===2)for(let m=0;m<n;m++){
        const u=l+(r-l)*(m+.5)/n,f=.097/a
        g.quad(P.copper,pt(u-f,0,-.535,-.206),pt(u+f,0,-.535,-.206),
          pt(u+f,0,-.355,-1.933),pt(u-f,0,-.355,-1.933))
      }
    }
    for(let k=1;k<pitch.length;k++){
      const t=pitch[k-1],v=pitch[k]
      g.rod(pt(1,t,.03),pt(1,v,.03),upper?.181:.126,crest,far?3:5,upper?.181:.126,false)
    }
    if(fine&&upper){
      const sign=a-.483
      g.rod([sign,y+kick-.062,b-.483],[a+.219,y+kick+.492,b+.219],.192,crest,5,.093)
    }
  }
  const a=max(0,w-run),b=max(0,d-run)
  const g=batch.facade(p)
  if(!upper){
    g.floor(-a,-b,a,b,y+h,ash,[-a*3,-b*3,a*3,b*3])
    return
  }
  const r=max(a,b)
  if(r<1.3){
    turned(g,0,y+h,0,[[-.137,.583],[.275,.312],[.521,.451],[1.061,.069]],crest,7)
  }else{
    const ridge=batch.facade(p,a>b?0:1)
    ridge.box(0,y+h-.053,0,2*r+.411,.322,.382,crest)
    if(batch.level>=0)for(const s of [-1,1]){
      const u=s*(r-.411)
      ridge.beam(u,y+h+.132,s*(r+.326),y+h+.676,0,.422,.468,crest)
      ridge.beam(u,y+h+.519,s*(r+.183),y+h+1.105,0,.237,.284,crest)
    }
  }
}

export function roofTower(batch,p){
  const {w,d,v,eave,rise}=p.roof
  const [x,z]=batch.district.point(p,0,v)
  const q={...p,x,z,w,d}
  courtRoof(batch,q,w/2,d/2,eave,rise,min(w,d)/2,1.034,true)
  return q
}
