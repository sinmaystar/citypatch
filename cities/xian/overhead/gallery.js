import {METAL,EDGE,SHEET,GLASS,LIGHT,CAST} from './finish.js'

const {round,max}=Math
const silver=0xc3c5c0,frame=0x727974,cladding=0xa0a6a2

function gallery(m,start,end,a,b,d,height,hall,accent,open=false){
  const n=max(1,round((end-start)/(hall?4.74:2.67)))
  const r=d/2,sill=.87
  function shelf(v,x,y){
    m.face([start,a+y,-v],[end,b+y,-v],[end,b+y,v],[start,a+y,v],x,silver,1,1,true)
  }
  function sideBand(sign,z,bot,top,color,kind=METAL){
    const v=z*sign
    m.face([start,a+bot,v],[end,b+bot,v],[end,b+top,v],[start,a+top,v],
      kind,color,1,1,sign<0)
  }
  for(const sign of [-1,1]){
    sideBand(sign,r,0,sill,cladding)
    sideBand(sign,r-.12,sill,height-.54,0x647d84,GLASS)
    sideBand(sign,r+.085,height-.56,height,silver)
    sideBand(sign,r+.016,sill-.156,sill-.048,accent,EDGE)
    if(!m.detail)continue
    const v=sign*(r+.17)
    m.beam([start,a+height-.103,v],[end,b+height-.103,v],.178,frame)
    m.beam([start,a+sill-.046,v],[end,b+sill-.046,v],.105,silver)
    for(let j=0;j<=n;j++){
      const x=start+(end-start)*j/n,y=a+(b-a)*j/n
      const k=hall?.264:.127
      m.slab(x,sign*r,k,k,y+.18,y+height-.338,hall?silver:frame)
      if(m.close&&j<n){
        const middle=x+.5*(end-start)/n,h=y+.5*(b-a)/n
        m.slab(middle,sign*(r-.078),.061,.108,h+sill-.036,h+height-.534,0xb9c2bd)
        if(!hall){
          const t=j%2?sill:height-.57,u=j%2?height-.57:sill
          m.beam([x,y+t,v],[x+(end-start)/n,y+(b-a)/n+u,v],.123,silver)
        }
      }
    }
  }
  shelf(r+.181,SHEET,height)
  m.face([start,a,-r],[end,b,-r],[end,b,r],[start,a,r],CAST,0x99998b)
  for(const t of open?[]:[0,1]){
    const x=t?end:start,y=t?b:a
    m.face([x,y,-r],[x,y,r],[x,y+height,r],[x,y+height,-r],
      hall?GLASS:METAL,hall?0x63777b:0xb0b3ae,1,1,!!t)
  }
  if(m.close){
    for(let j=0;j<n;j++){
      const x=start+(end-start)*(j+.5)/n,y=a+(b-a)*(j+.5)/n
      m.slab(x,0,.158,d,y-.154,y+.074,0x777b73,CAST)
      if(j%3===1)m.slab(x,0,.12,1.143,y-.19,y-.148,0xf1e8c4,LIGHT)
    }
  }
}

export function galleries(m,q,accent){
  for(const s of q.links??[]){
    const {w,d,underside:y,ramp,hall}=s
    m.site=s
    if(!ramp)gallery(m,0,w,y,y,d,hall?4.63:3.57,hall,accent)
    else{
      const {start,end,h}=ramp
      gallery(m,start,end,h,y,d,3.5,false,accent,q.shuttle)
      gallery(m,end,w,y,y,d,3.5,false,accent)
      if(m.detail){
        for(const side of [-1,1]){
          const v=side*(d*.5-.21)
          m.beam([start,h+.12,v],[end,y+.12,v],.418,0x8a8d87,CAST,.579)
        }
      }
    }
  }
  m.site=q
}
