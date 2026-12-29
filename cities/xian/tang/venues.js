import {paint} from '../heritage/finishes.js'
import {dance} from './dance.js'
import {P,board} from './material.js'
import {spill,turned} from './carpentry.js'
import words from './boards.json' with {type:'json'}

const {abs,max,round}=Math
const sides=[-1,1]
const post=paint(0x56352a,.489,10,.163)
const rail=paint(0x42322c,.291,10,.117)
const lattice=paint(0x905132,.917,10,.193)
const plain=paint(0x752324,.724,4,.15)
const lining=paint(0xcc783f,1.32,10,.21)
const flute={...P.wall,lamp:23},ridge={...P.wall,lamp:24}
const frame=paint(0x302d2c,.151,0,.319)
const silk=paint(0xc2230b,1.61,7,.144,21)
const fixture=paint(0x987346,.721,10,.316)
const cinnabar=paint(0xa82e18,1.293,10,.28)
const brass=paint(0xc6954d,1.37,8,.44)

// The folds on the red screens cast their own narrow shadows at street
// level. The same spatial period remains in the material at longer range.
export function redWall(g,r,z,opening){
  const n=round(r*6.51)
  const wall=(l,y,u,v)=>{
    const x=q=>n*(.5+q/(2*r)),h=q=>(q+1.6)/11.4
    g.wall(l,y,u,v,z,P.wall,[x(l),h(y),x(u),h(v)])
  }
  if(opening){
    wall(-r,-1.6,-7.5,5.4)
    wall(7.5,-1.6,r,5.4)
    wall(-r,5.4,r,9.8)
  }else wall(-r,-1.6,r,9.8)
  if(g.level<0)return
  g.box(0,9.721,z,2*r,.131,.422,frame)
  g.wall(-r,9.642,r,9.698,z+.217,plain)
  if(g.level===2&&g.frame.i!==2){
    const dx=r*2/n
    for(let i=0;i<n;i++){
      const x=-r+i*dx
      const b=opening&&abs(x)<7.677?5.4:-1.6
      g.quad(flute,[x,b,z+.004],[x+.047,b,z+.088],[x+.047,9.724,z+.088],[x,9.724,z+.004],
        [i,(b+1.6)/11.4,i+.152,1],[.89,.79,.87,.93])
      g.quad(ridge,[x+.047,b,z+.088],[x+.137,b,z+.004],[x+.137,9.724,z+.004],[x+.047,9.724,z+.088],
        [i+.152,(b+1.6)/11.4,i+.446,1],[.91,.98,.97,.92])
    }
  }
  for(const s of sides){
    g.box(s*(r-.12),-1.5,z,.237,11.32,.248,frame)
    const x=s*(r-9.97)
    if(g.frame.i!==3||s===1){
      g.wall(x-5.294,-.77,x+5.294,3.62,z+.122,P.display,[0,0,3,1])
      g.box(x,3.61,z+.448,10.79,.21,1.21,frame)
      if(g.level>=1){
        for(let j=-2;j<=2;j++)g.box(x+j*2.061,-.3,z+.157,.089,3.88,.12,frame)
        g.wall(x-4.88,3.659,x+4.88,3.71,z+1.069,P.light)
        g.wall(x-5.298,2.924,x+5.298,2.996,z+.203,frame)
      }
    }
    const side=opening?4.5:r-.12
    const center=s*(r-side)
    if(opening)g.wall(center-4.46,-.831,center+4.46,.64,z+.119,P.dark)
  }
}

function screen(g,x,y,z,w,h){
  g.box(x,y,z,w,h,.196,frame)
  const u=w*.5-.076
  if(g.level===2&&g.frame.site.name==='gallery'&&g.frame.i===3&&x<0){
    dance(g,x,y+h/2,z+.112)
  }else g.wall(x-u,y+.091,x+u,y+h-.091,z+.112,P.procession)
  if(g.level===2){
    g.wall(x-u,y+.071,x+u,y+.126,z+.123,fixture)
    for(const s of sides){
      const a=x+s*(u-.26)
      g.box(a,y+.14,z-.13,.11,h-.28,.21,frame)
      g.box(a,y+h-.051,z+.032,.057,.112,.39,brass)
    }
  }
}

function title(g,name,z,w,h,y){
  const width=Math.min(w,words[name].length*h*1.174)
  const shadow={...board(name,.092,1),rgb:0x4d1d14}
  const gilded=board(name,2.529,1)
  g.box(0,y-.234,z+.114,width+1.16,h+.534,.21,plain)
  for(const v of [y+.216,y+h-.216])g.box(0,v,z+.267,width+.21,.043,.079,rail)
  g.wall(-width*.5+.061,y-.051,width*.5+.061,y+h-.051,z+.307,shadow)
  g.wall(-width*.5,y,width*.5,y+h,z+.344,gilded)
}

export function marquees(g,r,z,name){
  if(g.frame.i===2)return
  if(g.frame.i===0){
    title(g,name,z,18.2,1.754,6.607)
    g.box(0,5.326,z+1.228,15.64,.336,3.426,post)
    g.wall(-7.812,5.354,7.812,5.428,z+2.952,P.light)
    if(g.level<1)return
    for(const s of sides){
      const u=s*(r-9.43)
      screen(g,u,4.731,z+.193,name==='cinema'?7.716:5.26,3.697)
    }
    for(let i=-4;i<=4;i++){
      const x=i*1.776
      g.box(x,5.671,z+1.228,.099,.161,3.421,lattice)
      if(abs(i)>=2)g.box(x,8.52,z+.152,.536,.249,.467,frame)
    }
    return
  }
  if(g.level>0){
    title(g,name,z,r*.724,1.092,5.531)
    for(const s of sides){
      const x=s*(r-8.08)
      if(g.frame.i===3&&s<0)screen(g,x,4.09,z+.187,7.4,4.098)
      else screen(g,x,4.293,z+.164,5.437,3.786)
    }
  }
}

// A turned silk lamp hangs outboard of the row of brackets. The brass top
// is attached to a short rod below the soffit.
function lantern(g,x,y,z,r){
  g.rod([x,y-.294,z],[x,y+.314,z],.018,post,3,.018,false)
  if(g.level<2){
    g.rod([x,y-.987,z],[x,y-.246,z],r,silk,6,r*.91,false)
    return
  }
  turned(g,x,y-.589,z,[[-r*.763,r*.547],[-r*.483,r*.893],[0,r],
    [r*.446,r*.914],[r*.797,r*.528]],silk,9)
  g.rod([x,y-.927,z],[x,y-.876,z],.194,brass,6,.211,false)
  g.rod([x,y-.897,z],[x,y-1.153,z],.043,plain,5,.076,false)
}

function cantilever(g,x,z,y,lit){
  const tint=lit?lining:lattice
  g.box(x,y-1.211,z,.537,.427,.689,post)
  g.box(x,y-.814,z+.135,1.043,.243,1.094,tint)
  g.box(x,y-.571,z+.27,.447,.239,1.454,post)
  g.box(x,y-.822,z+1.27,.248,.267,.352,cinnabar)
  g.rod([x,y-1.123,z+.03],[x,y-.36,z+1.723],.193,tint,4,.116)
  g.box(x,y-.441,z+1.571,.667,.21,.381,post)
  if(g.level<2)return
  for(const s of sides){
    const u=x+s*.566
    g.box(u,y-.61,z+.253,.387,.293,.948,tint)
    g.box(u,y-.317,z+.492,.878,.222,1.061,lattice)
    g.box(u,y-.317,z+1.19,.42,.223,.671,tint)
    g.box(x+s*.278,y-.746,z+1.245,.271,.171,.33,lattice)
    g.rod([x,y-.76,z+1.144],[x+s*.663,y-.294,z+1.257],.103,tint,4,.091)
    g.beam(x+s*.056,y-.817,x+s*.873,y-.267,z-.041,.143,.339,post)
  }
  g.rod([x,y-.427,z+.214],[x,y-.176,z+1.441],.11,tint,4,.119)
}

export function loggia(g,r,z,low,top){
  const n=max(4,round((2*r-4)/5.09)),length=r-1.677
  g.wall(-r+2.283,9.8,r-2.283,low+.084,z-2.283,P.loggia,[0,0,n,1], [.78,.78,.43,.43])
  g.wall(-r+4.94,low+.843,r-4.94,top,z-4.94,lattice,[0,0,n-1,1],[.51,.51,.96,.96])
  if(g.level<0)return
  const cap=low-.956
  g.box(0,cap,z-1.374,length*2,.329,.676,post)
  g.box(0,top-1.312,z-4.479,2*r-8.83,1.036,.841,lining)
  g.box(0,top-1.393,z-4.456,2*r-8.751,.142,1.149,lattice)
  g.wall(-r+4.402,top-1.314,r-4.402,top-1.24,z-4.039,P.strip)
  g.wall(-r+.329,9.842,r-.329,10.25,z-.217,rail)
  g.wall(-r+.364,9.973,r-.364,10.033,z-.196,P.light)
  if(g.level<1)return
  const fine=g.level===2&&g.frame.i!==2
  g.box(0,10.817,z-.247,2*r-.371,.119,.153,post)
  g.wall(-r+.219,10.869,r-.219,10.946,z-.166,lining)
  for(let j=0;j<=n;j++){
    const x=length*(j*2/n-1)
    g.box(x,9.764,z-1.38,.463,low-10.164,.467,post)
    g.box(x,9.801,z-.227,.169,1.111,.17,rail)
    if(fine){
      g.box(x,10.784,z-.224,.282,.186,.278,fixture)
      g.box(x,9.861,z-1.38,.601,.239,.603,limestone)
    }
    if(g.frame.i!==2)cantilever(g,x,z-1.244,low-.109,false)
    if(fine){
      // Independent uplights recessed in a shallow channel above the fascia.
      for(const s of sides){
        const v=x+s*1.011
        g.box(v,9.884,z-.39,.391,.144,.272,frame)
        g.rod([v,9.939,z-.4],[v,10.091,z-.28],.13,post,4,.123,false)
        g.wall(v-.091,10.014,v+.091,10.113,z-.192,P.cool)
      }
    }
    if(j<n){
      const u=x+length/n
      const lift=1.22*(u/(r+1.32))**8
      lantern(g,u,low+lift-.416,z+.895,.527)
      if(fine){
        g.wall(u-.933,10.241,u+.933,10.319,z-.296,fixture)
        for(const s of sides)g.box(u+s*.906,9.803,z-.251,.089,1.012,.11,post)
      }
      if(j%2===0)spill(g,u,z+.84,9.28,.467,2)
    }
  }
  if(g.frame.i===2)return
  for(let j=0;j<n;j++){
    const x=(r-4.583)*(2*j/(n-1)-1)
    cantilever(g,x,z-4.436,top-.141,true)
    if(j===n-1)continue
    const u=x+(r-4.583)/(n-1)
    const lift=1.31*(u/(r-1.69))**8
    lantern(g,u,top+lift-.403,z-2.187,.534)
  }
}

const limestone=paint(0xa79b86,.38,9,.131)
