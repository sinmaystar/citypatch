import {arrivals} from './terrace.js'
import {signs,street,foyerTop} from './plan.js'
import {STONE,OFFICE,PAVING} from './finishes.js'

export const hipRise=t=>.58*t+.42*t*t
export const tilt=u=>.095*Math.max(0,(Math.abs(u)-.86)/.14)**2

function roof(s,x,z,w,d,y,h,hip=d*.35){
  const r=w*.5
  const wall=s.block(x,z,w,d,y-.32,y+h)
  wall.roofY=(a,b)=>{
    const u=Math.abs(s.across(a,b)-x),v=Math.abs(s.along(a,b)-z)
    const t=Math.max(0,Math.min(1-v*2/d,(r-u)/hip))
    return s.y+y+h*(hipRise(t)+tilt(u/(r-t*hip))*(1-t))
  }
  s.block(x,z,w-2*hip,.48,y+h-.24,y+h+.24)
  s.part('hipped',x,z,{w,d,y,h,hip})
}

function doors(s,x,z,w,side=1){
  const fixed=x===0&&z!==154?.109:.238
  s.part('doors',x,z,{w,side,fixed})
  s.block(x,z,w,.29,3.32,6.22)
  for(const dir of signs){
    s.block(x+dir*w*(1-fixed)*.5,z,w*fixed,.12,.05,3.38)
  }
}

// The old wings have a continuous upper storey over a recessed arcade.
function wing(s,x,w,back,h,tint){
  s.solid(x,(back+146.5)/2,w,146.5-back,0,4.87,tint,OFFICE)
  s.solid(x,(back+149.5)/2,w,149.5-back,4.87,h,tint,OFFICE)
}

function shops(s,x,sign){
  s.solid(x,147,69,1,0,4.87,0x9f9387,STONE)
  s.solid(x,149,69,3,3.18,4.87,0xb5a18c,STONE)
  s.floor(x,149,69,3,null,street,PAVING)
  for(const dir of signs)s.solid(x+dir*33.44,149,2.12,3,0,3.18,0xd4be9e,STONE)
  for(let i=-2;i<=2;i++){
    const u=x+i*13
    if(i!==2)s.solid(u+6.5,149,.59,3,0,3.18,0xbaa88c,STONE)
    for(const dir of signs)s.block(u+dir*3.84,148.82,4.48,2.64,0,1.15)
  }
  s.part('annex',x,150.57,{sign})
  s.path(x-31,152,x+31,152,null,4.7)
}

// 陕西省志 铁路志 p.99 records the original 142.8 × 52 m envelope.
// The clock bay and porch have different column pitches.
function historic(s){
  const w=142.8,columns=[4.9,12.3]
  s.part('historic',0,154,{w,columns})
  s.block(0,141,w,26,19.72,20.34)
  // In the view from Jiefangmen, the short crown ends just above
  // the main ridge. Its depth is inferred from the visible soffit.
  roof(s,0,143,147,28,20.03,3.38)
  roof(s,0,148,24.1,7.6,23.58,3.87,1.04)
  roof(s,0,160,38.7,14.3,7.84,1.52)
  doors(s,0,154,9.3)
  s.block(0,115,w,26,19.72,23.4)
  s.block(0,160,36,12,7.46,7.84)
  s.block(0,164,36,1.1,5.08,7.46)
  s.block(0,164,2*columns[1],.41,3.36,5.08)
  s.block(0,154,w,.58,5.8,20.3)
  for(const sign of signs){
    roof(s,sign*44,158,54,9,5.67,1.38)
    for(const [a,w] of [[8.55,6.1],[14.5,4],[22.5,10],[34,11],[43.5,6.4]])doors(s,sign*a,154,w)
    s.block(sign*59.2,154,24.4,1,0,6)
    for(const x of [5.1,12,17,28,40]){
      s.block(x*sign,154,.94,1.23,0,6)
    }
    for(const x of columns)s.block(x*sign,164,1.14,1.14,0,6.8)
    s.block(sign*44,158,54,8,5.22,6.12)
    for(let i=0;i<7;i++)s.block(sign*(21+7.5*i),161,.72,.72,0,5.41)
    // The flanking buildings stop before the Tianjie access on the east.
    const x=sign*105.5
    if(sign>0){
      roof(s,x,127,69.5,48,15.67,2.04)
      wing(s,x,69,102.5,15.6,0xc7b69d)
    }else{
      // The two taller blocks to the west are separate properties.
      roof(s,-95.75,127,49.73,48,15.67,2.04)
      wing(s,-95.75,49.5,102.5,15.6,0xc7b69d)
      roof(s,-130.25,144.42,19.7,12.75,14.49,1.63)
      wing(s,-130.25,19.5,138,14.42,0xb39e86)
    }
    shops(s,x,sign)
  }
}

export const postLine=(z,x)=>z-(Math.abs(x)<75?4.84:.43)

export function frontage(s){
  const old=s.id==='old'
  if(old)historic(s)
  for(const side of old?[-1]:signs){
    const w=old?110:s.edge
    const v=side<0?s.north:s.south
    const z=side*v
    const h=foyerTop(s,side)+1
    const bay=old?10:8
    s.part(old?'daming':'express',0,z,{side,w,h,bay})
    s.block(0,side*(v+s.span)*.5,2*w,v-s.span,h-1,h)
    for(let i=-4;i<=4;i++)doors(s,bay*i,z,bay-1.5,side)
    if(old)s.block(0,z,2*w,1.1,6.16,h)
    else{
      arrivals(s,side,z)
      s.block(0,z,2*w,1.1,12.25,h)
    }
    for(const sign of signs){
      s.block(sign*(w+bay*4.5)*.5,z,w-bay*4.5,1.12,0,6.16)
      for(let i=0;i<(old?10:8);i++){
        const x=sign*(i+.5)*bay
        if(old||i<5)s.block(x,z,1.67,1.16,0,6.17)
        if(old)s.block(x,postLine(z,x),2.08,2.02,0,h-8)
        else s.block(x,z+side*5.06,3.2,3.4,0,14.28)
      }
    }
    if(old){
      roof(s,0,-141,226,57,22.8,.96)
      s.block(0,z-5,2*w,10,h-8.42,h)
    }else{
      for(const sign of signs){
        s.block(sign*66,side*224,5.6,34,h,h+.81)
        s.block(sign*53,side*224,2.9,34,h,h+.45)
      }
      s.block(0,z+side*3.38,2*w,6.76,12.26,h-.61)
      s.block(0,z+side*8.14,2*w+2.4,2.76,h-.62,h+.11)
    }
  }
}
