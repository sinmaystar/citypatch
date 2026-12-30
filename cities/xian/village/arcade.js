import {p} from './palette.js'
import {words} from './lettering.js'
import {profile,bay,eave} from './market.js'

function fascia(g,a,z){
  for(let j=-6;j<6;j++){
    const x=j/6,b=(j+1)/6
    g.quad(p.canopy,[a*x,eave-.137,z],[a*b,eave-.137,z],
      [a*b,profile(b)+.045,z],[a*x,profile(x)+.045,z])
    g.beam(a*x,profile(x),a*b,profile(b),z+.022,.138,.174,p.rust)
  }
  g.box(0,eave-.179,z-.099,2*a,.057,.344,p.iron)
  words(g,'gate',0,eave-.126,z+.009,2.72,.329)
}

function bow(g,a,z,full){
  g.beam(-a,eave-.035,a,eave-.035,z,.07,.071,p.iron)
  for(let j=-4;j<4;j++){
    const x=j/4,b=x+.25
    g.beam(a*x,profile(x)-.068,a*b,profile(b)-.068,z,.074,.074,p.iron)
    if(!full)continue
    const i=Math.abs(j)%2===0
    g.beam(a*x,i?eave:profile(x)-.05,a*b,i?profile(b)-.05:eave,z,.032,.041,p.rust)
  }
}

export function arcade(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  const n=g.level<1?8:16
  for(let j=0;j<n;j++){
    const l=j*2/n-1,r=(j+1)*2/n-1
    const x=l*a,y=profile(l),u=r*a,v=profile(r)
    g.quad(p.opal,[x,y,b],[u,v,b],[u,v,-b],[x,y,-b])
    if(g.level>=0&&j%2===0)g.box(x,y-.068,0,.054,.083,s.d,p.rust)
  }
  for(const dir of [-1,1]){
    const x=dir*a
    g.box(x,eave-.145,0,.108,.22,s.d+.211,p.iron)
    g.box(x,eave-.014,0,.207,.053,s.d+.193,p.rust)
  }
  for(const i of [0,2])fascia(batch.facade(s,i),a,b+.19)
  for(let i=0;i<=s.count;i++){
    const z=b-i*bay
    g.rod([0,-.35,z],[0,eave,z],.139,p.stone,g.level>0?10:6,.128,false)
    if(g.level<0)continue
    g.box(0,eave-.156,z,.386,.155,.348,p.iron)
    if(g.level>0){
      g.rod([0,-.345,z],[0,.537,z],.178,p.cement,9,.163)
      for(const y of [.514,2.613,3.021])g.rod([0,y,z],[0,y+.053,z],.157,p.steel,9,.157,false)
      g.box(0,2.63,z-.161,.256,.359,.11,p.lead)
      g.box(.142,.122,z,.029,eave-.114,.038,p.steel)
      if(i>0&&i<s.count)bow(g,a,z,true)
      if(i<s.count){
        const v=z-bay/2
        bow(g,a,v,true)
        g.box(0,eave-.107,v,1.19,.108,.12,p.lead)
        g.box(0,eave-.142,v,1.04,.049,.079,p.strip)
      }
    }else if(i>0&&i<s.count)bow(g,a,z,false)
  }
}
