import {M} from './finishes.js'
import {moor} from './moorings.js'
import {paint} from '../heritage/finishes.js'

const {sin,cos,PI,abs}=Math
const sides=[-1,1]
const gold=paint(0xf6b723,0,16,.42)
const honey=paint(0xffce42,0,16,.14)
const trim=paint(0xe5a53e,0,16,.27)
const rope=paint(0xcabfa5,0,5)
const vermilion=paint(0x9a3322,0,16,.22)
const orange=paint(0xf05526,0,0,.12)
const hullRed=paint(0x611f1f,0,16,.31)
const pewter=paint(0xb5bbc1,0,0,.91)
const sea=paint(0x345776,0,0,.31)
const canvas=paint(0xb3c7d2,0,16,.24)
const silk=paint(0xbd2130,0,10,.11,12)
const life=paint(0xffe5c3,0,0,.13)
const boards=paint(0x916142,0,4)
const teak=paint(0x874133,0,5,.11)

export function buoy(f,x,y,z,r,angle=0,rubber=false){
  const n=f.level===2?16:8,m=f.level===2?6:4
  const c=cos(angle),s=sin(angle),thickness=r*(rubber?.33:.259)
  const ring=(i,j)=>{
    const a=2*PI*i/n,b=2*PI*j/m
    const d=r+cos(b)*thickness,w=sin(b)*thickness
    return [x+c*d*cos(a)-s*w,y+d*sin(a),z+s*d*cos(a)+c*w]
  }
  for(let i=0;i<n;i++){
    const tint=rubber?M.black:i%(n/4)===0?life:orange
    for(let j=0;j<m;j++)f.quad(tint,ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1))
  }
}

// All three hulls use the same stations. A point on each chine lies
// below the waterline so a small change in roll never shows a gap.
function hull(f,{w,d},deck,paint,rail,planks){
  const p=[[-1,.84],[-.86,.975],[-.58,1],[.42,1],[.72,.929],[.93,.674],[1,.402]]
  const at=(i,k,h,s)=>[p[i][0]*(w*.5-.085*s),deck+h,p[i][1]*(d*.5-.16*s)*k]
  for(let i=0;i<p.length-1;i++){
    const u=p[i][0]*w*.5,v=p[i+1][0]*w*.5
    f.quad(planks,at(i,1,0,0),at(i+1,1,0,0),at(i+1,-1,0,0),at(i,-1,0,0),[u,0,v,d])
    for(const k of sides){
      f.quad(paint,at(i,k,-deck-.28,1),at(i+1,k,-deck-.28,1),
        at(i+1,k,0,0),at(i,k,0,0),undefined,[.29,.29,1,.95])
      if(f.level<1)continue
      const lip=(t,s)=>f.quad(t,at(i,k,s,-.19),at(i+1,k,s,-.19),at(i+1,k,s+.056,-.19),at(i,k,s+.056,-.19))
      lip(M.black,-.133)
      lip(rail,-.065)
      f.rod(at(i,k,.007,0),at(i+1,k,.007,0),.027,rail,5,.027,false)
    }
  }
  for(const i of [0,p.length-1]){
    f.quad(paint,at(i,-1,-deck-.28,1),at(i,1,-deck-.28,1),at(i,1,0,0),at(i,-1,0,0),
      undefined,[.31,.31,.93,.93])
    f.quad(rail,at(i,-1,-.063,-.09),at(i,1,-.063,-.09),at(i,1,0,-.09),at(i,-1,0,-.09))
  }
}

function awning(f,x1,x2,b,y,lift,fabric){
  const n=f.level>0?6:2
  const edge=(x,j,hem)=>{
    const t=(j/n-.5)*2
    return [x,y+lift*(1-t*t)+hem,t*b]
  }
  for(let i=0;i<n;i++){
    f.quad(fabric,edge(x1,i,0),edge(x2,i,0),edge(x2,i+1,0),edge(x1,i+1,0))
    for(const x of [x1,x2])f.quad(fabric,edge(x,i,0),edge(x,i+1,0),edge(x,i+1,-.094),edge(x,i,-.094))
  }
  for(const z of [-b,b]){
    f.wall(x1,y-.142,x2,y,z,fabric)
    if(f.level===2)f.rod([x1,y-.14,z],[x2,y-.14,z],.014,life,5,.014,false)
  }
}

function pedal(f,site){
  hull(f,site,.39,gold,honey,honey)
  awning(f,-1.52,1.17,.964,1.726,.114,site.i%3===1?gold:honey)
  for(const k of sides){
    for(const x of [-1.25,1.01]){
      f.rod([x,.4,k*.824],[x,1.76,k*.824],.028,pewter,5,.028,false)
    }
    if(f.level<1)continue
    f.box(0,.385,k*.881,2.97,.228,.163,gold)
    f.box(.68,.398,k*.399,.526,.129,.611,honey)
    f.rod([-.52,.451,k*.517],[-.69,1.073,k*.517],.066,M.iron)
    f.box(-.67,.66,k*.413,.138,.438,.719,orange)
  }
  if(f.level<1)return
  f.box(-1.01,.389,0,1.031,.224,1.654,honey)
  f.box(-.21,.432,0,.594,.18,1.63,vermilion)
  f.box(1.195,.393,0,.65,.19,1.33,gold)
  if(f.level===2){
    for(const k of sides){
      buoy(f,1.43,.59,k*.575,.207,-k*PI*.27)
      f.rod([.71,.517,k*.48],[.491,.809,k*.48],.027,M.iron)
    }
    f.rod([.48,.817,-.744],[.48,.817,-.233],.038,M.black)
  }
}

function launch(f,site){
  hull(f,site,.598,M.ivory,sea,canvas)
  awning(f,-3.43,2.83,1.521,2.58,.182,site.i%3===2?M.ivory:canvas)
  for(const k of sides){
    const v=k*1.415
    for(let i=-3;i<=2;i++){
      if(f.level<=0&&i!==-3&&i!==2)continue
      f.rod([i,.607,v],[i,2.61,v],.049,M.ivory,5,.049,false)
    }
    if(f.level<1)continue
    for(const h of [.83,1.31])f.rod([-3.465,h,v],[2.57,h,v],.034,pewter,5,.034,false)
    f.box(-.38,.588,k*1.03,5.518,.328,.54,sea)
    f.box(-.38,.88,k*1.26,5.518,.518,.11,M.ivory)
    f.box(-.03,2.38,v,6.674,.198,.075,M.ivory)
    f.rod([2.07,1.28,v],[3.18,1.28,k*.881],.037,pewter)
    if(f.level===2){
      buoy(f,-1.47,1.33,k*1.518,.279)
      buoy(f,2.11,1.33,k*1.521,.28)
    }
  }
  if(f.level>0){
    f.box(2.29,.59,0,.574,.68,2.14,canvas)
    f.rod([3.18,1.28,.885],[3.18,1.28,-.885],.037,pewter)
    f.box(-3.645,.11,0,.52,.879,.693,sea)
    f.box(-3.789,.837,0,.477,.14,.722,M.ivory)
    buoy(f,3.724,.668,0,.31,PI*.5)
  }
}

function gildedRoof(f){
  const n=f.level>0?12:4
  const at=(u,v)=>[3.46*u,3.51-.72*abs(v)+.36*v*v+.32*u**4*(.32+v*v),1.83*v]
  for(const k of sides)for(let i=0;i<n;i++){
    const a=i*2/n-1,b=a+2/n
    for(let j=0;j<3;j++){
      const c=j*k/3,d=(j+1)*k/3
      f.quad(gold,at(a,c),at(b,c),at(b,d),at(a,d))
      if(f.level===2)f.rod(at(a,c),at(a,d),.024,honey,5,.024,false)
    }
    const q=at(a,k),r=at(b,k)
    f.beam(q[0],q[1]-.164,r[0],r[1]-.164,q[2],.161,.091,vermilion)
    f.rod(q,r,.055,honey,5,.055,false)
  }
  f.rod(at(-1,0),at(1,0),.085,honey)
  for(const k of sides){
    f.rod(at(k,0),[k*3.71,3.764,0],.094,honey,7,.056)
    for(const v of sides){
      for(let i=0;i<3;i++){
        const a=i*v/3,b=(i+1)*v/3
        f.quad(trim,at(k,a),at(k,b),[k*3.46,3.01,1.83*b],[k*3.46,3.01,1.83*a])
      }
      f.rod(at(k,v),[3.71*k,3.794,1.961*v],.092,gold,7,.036)
    }
  }
}

function passenger(f,site){
  hull(f,site,.64,hullRed,trim,boards)
  gildedRoof(f)
  f.box(0,2.88,0,6.46,.201,3.14,teak)
  for(const k of sides){
    const side=1.367*k
    for(const x of [-2.76,0,2.76]){
      f.rod([x,.64,side],[x,2.92,side],.085,vermilion,8)
      if(f.level>0){
        f.rod([x,.64,side],[x,.832,side],.118,trim,8,.11)
        f.box(x,2.683,side,.217,.126,.236,trim)
      }
    }
    f.box(0,2.716,side,6.3,.211,.163,vermilion)
    f.box(-.154,.62,k*1.532,7.147,.762,.117,hullRed)
    if(f.level<1)continue
    for(let j=-4;j<=4;j++){
      f.box(.77*j,.752,k*1.612,.668,.51,.082,teak)
      f.box(.77*j,.79,k*1.663,.572,.427,.014,vermilion)
    }
    f.box(-.154,1.36,k*1.532,7.147,.058,.158,trim)
    f.box(-.09,.637,k*1.169,4.72,.428,.554,teak)
    f.box(-.09,1.061,k*1.169,4.72,.077,.576,M.cut)
    for(const x of [-2.94,2.88]){
      buoy(f,x,1.269,k*1.713,.303)
      f.rod([x,1.4,k*1.54],[x,.504,k*1.79],.019,rope)
      buoy(f,x,.327,k*1.789,.232,0,true)
      if(f.level===2){
        f.rod([x,2.956,side],[x,2.323,side],.019,M.iron)
        f.rod([x,2.179,side],[x,2.546,side],.169,orange,10)
        f.rod([x,2.29,side],[x,2.456,side],.177,M.lamp,10)
      }
    }
  }
  f.box(3.48,.629,0,.46,.816,2.882,vermilion)
  if(f.level>0){
    f.box(3.48,1.416,0,.494,.059,2.952,trim)
    f.rod([-2.71,2.853,0],[2.71,2.853,0],.042,M.lamp)
    buoy(f,3.793,1.141,0,.291,PI*.5)
    f.rod([3.68,1.416,-.865],[3.966,3.638,-.865],.021,trim)
    const at=(t,h)=>[3.957+.8*t-.044*h,3.555-.414*h+.112*t,-.865+.13*sin(t*5.9)]
    for(let i=0;i<5;i++){
      const a=i*.2,b=a+.2
      f.quad(silk,at(a,0),at(a,1),at(b,1),at(b,0),[0,a,1,b])
    }
  }
}

export function craft(f,site){
  const {batch}=f,start=batch.used
  if(site.kind==='pedal')pedal(f,site)
  if(site.kind==='launch')launch(f,site)
  if(site.kind==='passenger')passenger(f,site)
  // The walkable launch is secured to the pier. The smaller craft
  // bob about their own centres, with both ends tethered.
  function bob(from,to=batch.used){
    if(site.kind==='passenger')return
    for(let i=from;i<to;i++){
      const j=i*5
      batch.attrs[j+3]=batch.attrs[j]-site.x
      batch.attrs[j+4]=batch.attrs[j+2]-site.z
      batch.finish[i*8+7]=32+site.i
    }
  }
  bob(start)
  moor(f,site,bob)
}
