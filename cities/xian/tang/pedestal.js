import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned,spill} from './carpentry.js'
import {metal as M} from './cast.js'

const {cos,sin,PI,ceil,max,min}=Math
const sill=paint(0x9b8978,.257,9,.133)
const coping=paint(0xc0afa1,.34,9,.19)
const granite=paint(0xbdb4ab,1.64,9,.147,19)
const cord=paint(0x4d2217,.24,8,.28)
const silk=paint(0xbe2109,1.46,7,.194,21)
const peach=paint(0xef6120,1.93,7,.136,21)

// Four sloping stone faces join at the mitres. Repeating UVs on the lower
// steps follow the intervals between the lamps. The high inscription stone
// gets one continuous wash across each face.
export function ashlar(batch,site,w,d,bottom,top,paint=coping,bevel=0,repeat=0){
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i)
    const a=(i%2?d:w)*.5,b=(i%2?w:d)*.5
    const k=bevel,r=a-k,z=b-k
    const n=repeat>0?ceil(2*a/repeat):1
    const tone=bevel<0?.5:1
    g.quad(paint,[-a,bottom,b],[a,bottom,b],[r,top,z],[-r,top,z],
      [0,0,n,1],[.68*tone,.69*tone,tone,tone])
  }
  const r=w*.5-bevel,z=d*.5-bevel
  batch.facade(site).floor(-r,-z,r,z,top,coping)
}

// Flat wrought ribs, fixed into a channel rather than a sheet with cutouts.
// U turns the crest. Each rib rises further up the crest and tips forward.
export function swags(g,r,y,z,h,count,paint=P.fringe){
  if(g.level<1)return
  const n=count*(g.level===2?18:8)
  const wires=g.level===2?6:3
  const thick=min(.038*h+.008,.038)
  const pt=(u,v,d)=>{
    const crest=.5+.5*cos(2*PI*u-.977*v)
    const slope=sin(2*PI*u-.977*v)
    const tip=.021+.184*v+(.12+.68*v)*crest**1.193
    const width=d*(1+Math.abs(slope)*v*.47)
    return [(2*u/count-1)*r,y+h*tip+width,z+.106*v+.029*crest]
  }
  const rack=g.level===2
  g.box(0,y-.042,z-.042,2*r,.094,.231,cord)
  for(let k=0;k<wires;k++){
    const v=k/(wires-1)
    for(let j=0;j<n;j++){
      const u=j*count/n,a=(j+1)*count/n
      g.quad(paint,pt(u,v,0),pt(a,v,0),pt(a,v,thick),pt(u,v,thick),
        [u,v,a,v+.037],[.53,.53,1,1])
    }
  }
  for(let i=0;i<=count;i++){
    const u=min(count,i+.062)
    const [x,b,t]=pt(u,1,0)
    g.rod([x,y,z],[x,b,t-.013],.019,cord,3,.016,false)
    if(!rack)continue
    const anchor=i===count?x-.15:x+.18
    g.box(anchor,y-.096,z-.14,.079,.12,.31,M.old)
    g.box(anchor,y-.063,z+.032,.185,.053,.048,P.light)
    g.rod([anchor,y,z-.044],[x,b-.101,t],.011,M.old,3,.013,false)
    if(i%2===0)spill(g,x,z,5.3,.461)
  }
}

export function standard(g,x,y,z,r,i){
  const tint=i%3===1?peach:silk
  const post=y+.363
  g.rod([x,y-.06,z],[x,post,z],.043,M.old,5,.031,false)
  if(g.level<2){
    g.rod([x,post,z],[x,post+r*2.25,z],r,tint,5,r,false)
    return
  }
  g.box(x,y-.018,z,.237,.091,.24,M.green)
  const {site,c,s}=g.frame
  if(site.kind==='rider'||site.name==='empress'||site.name==='kaiyuan'){
    const centre=[site.x+c*x-s*z,site.y+post+1.13*r,site.z+s*x+c*z]
    g.batch.crowns.halo(i%3===1?0xf78125:0xee240b,centre,r*3.23)
  }
  turned(g,x,post,z,[[-.042,r*.46],[0,r*.74],[.041,r*.648]],M.old,8)
  turned(g,x,post,z,[[.024,.56*r],[r*.267,r*.91],[r*.511,r],
    [r*1.903,r*.99],[r*2.112,.91*r],[r*2.271,.61*r]],tint,10)
  g.rod([x,post+2.23*r,z],[x,post+2.46*r,z],.671*r,M.old,8,.55*r)
  for(let j=0;j<10;j++){
    const a=j*2*PI/10
    const point=(u,h)=>[x+cos(a)*u*r,post+r*h,z+sin(a)*u*r]
    g.rod(point(1.001,.31),point(1.001,2.069),.015,M.old,3,.015,false)
  }
}

function tier(batch,site,w,d,y,top){
  ashlar(batch,site,w,d,y,top-.133,granite,.016,2.62)
  ashlar(batch,site,w-.03,d-.03,top-.133,top-.081,sill,-.039)
  ashlar(batch,site,w+.048,d+.048,top-.081,top,coping,.029)
}

export function base(batch,site,h){
  const {w,d}=site
  const high=site.kind==='rider'
  const festival=high||site.name==='empress'||site.name==='tribute'
  if(batch.level<0)return ashlar(batch,site,w,d,-.69,h)
  const waves=festival&&site.name!=='tribute'
  const step=high?.991:site.name==='empress'?1.167:.526
  ashlar(batch,site,w+.061,d+.061,-.69,.094,sill,.038)
  tier(batch,site,w,d,.094,step)
  tier(batch,site,w-.662,d-.767,step,high?1.523:h)
  if(high){
    tier(batch,site,w-1.153,d-8.22,1.523,1.901)
    tier(batch,site,w-1.492,d-8.95,1.901,h)
  }
  if(batch.level<1){
    if(festival)for(let i=0;i<4;i++){
      const g=batch.facade(site,i)
      const r=g.frame.w*.5-.13,z=g.frame.d*.5+.168
      if(waves){
        g.wall(-r,step-.387,r,step-.271,z,P.fringe,[0,0,8,1])
        g.wall(-r,step-.174,r,step-.122,z,P.strip)
      }
      for(let k=0;k<4;k++){
        const x=(k-1.5)*r*.5
        g.box(x,high?1.523:h,z-.681,.37,.64,.374,k%2?peach:silk)
      }
    }
    return
  }
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i),a=g.frame.w*.5,b=g.frame.d*.5
    const z=b-(i%2?.331:.3835)
    const r=a-(i%2?.3835:.331)
    if(waves){
      swags(g,a-.153,.158,b+.096,step-.207,max(3,ceil(a*.691)))
      swags(g,r-.109,step+.046,z+.163,high?.937:site.name==='empress'?1.132:.613,max(3,ceil(r*.68)))
    }
    const n=max(2,ceil((r-.36)/1.28))
    const height=high?1.523:h
    for(let j=0;j<n;j++){
      const x=(r-.144)*((j+.5)*2/n-1)
      if(!festival&&((j+i)%2||i%2&&Math.abs(x)<2.37))continue
      if(high&&i%2&&Math.abs(x)>10.76)continue
      standard(g,x,height,z-.175,festival?.288:.175,i+j)
      if(j%2===0)spill(g,x,z+.24,6.57,.69)
    }
  }
}
