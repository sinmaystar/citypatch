import {woodwork} from './carpentry.js'
import {posts} from './layout.js'
import {lightKind,M,paint,scroll,tablet,carving} from './finishes.js'
import {brackets} from './dougong.js'
import {pull} from './leaves.js'
import {roof} from './roof.js'

const darkGold=paint(0x966937,2.12,3,.41)
const vermilion=paint(0x972817,1.41,0,.28)
const redSilk=paint(0xffded1,1.54,7,.09,lightKind.screen)
const cinnabar=paint(0x942816,1.14,3,.2)
const pine=paint(0xb0d2c8,1.13,8,.21)
const pineBar=paint(0x334f40,.87,3,.23)
const whitewash=paint(0xffefd6,1.49,3,.03,lightKind.plaster)
const casework=paint(0xa5291d,1.18,3,.19)
const lowerScreen=M.shutter
const urn=paint(0xf3c662,1.81,3,.89,lightKind.copper)
const ridgeline=paint(0x746340,1.13,3,.57)
const cypress=paint(0x363628,2.3,3)

export function lantern(g,x,y,z,r,drop=.73){
 if(g.level===1){
  g.wall(x-.035,y,x+.035,y+drop,z,M.metal)
  g.rod([x,y-.57*r,z],[x,y+.57*r,z],r,M.flame,5,r*.9,false)
  return
 }
 const n=10
 const ring=(lo,a,hi,b,p)=>g.rod([x,y+lo*r,z],[x,y+hi*r,z],a*r,p,n,b*r,false)
 ring(-.83,.26,-.59,.26,M.gilt)
 ring(-.61,.45,-.32,.91,vermilion)
 ring(-.32,.91,.2,1,M.flame)
 ring(.2,1,.57,.53,M.flame)
 ring(.57,.29,.72,.29,M.gilt)
 ring(.7,.057,drop/r,.057,M.metal)
 ring(-1.27,.1,-.81,.036,M.amber)
 ring(.25,.93,.306,.92,vermilion)
 ring(-.63,.41,-.56,.49,M.gilt)
}

function levelDoor(g,x,z,y,w,h,level,screen){
 const n=level===2?4:2
 g.wall(x-w/2,y,x+w/2,y+h,z,screen===lowerScreen?casework:M.red,undefined,[.71,.71,.34,.34])
 for(let i=0;i<n;i++){
  const d=w/n,a=x-w/2+i*d
  const carved=screen===lowerScreen
  const uv=carved?[0,0,d*2.23,h*1.18]:[0,0,d*1.25,h*.63]
  g.wall(a+.074,y+h*.265,a+d-.074,y+h*.93,z+.045,screen,uv,[.78,1,.56,.34])
  if(level===2){
   g.box(a+.015,y,z+.04,.092,h,.114,screen===lowerScreen?casework:vermilion)
   for(const sign of [-1,1]){
    const u=a+d/2+sign*(d*.5-.076)
    g.wall(u-.012,y+h*.265,u+.012,y+h*.938,z+.067,darkGold)
   }
   if(carved)carving(g,(x<0?0:8)+i,a+.072,a+d-.072,y+.13,h*.214-.13,z+.065)
   else g.wall(a+.072,y+.157,a+d-.072,y+h*.229,z+.063,M.brocade)
   if(i===1||i===2)pull(g,a+d*.49,y+(h>3?1.08:.892),z+.045)
  }
 }
 if(level>0)g.box(x,y+h*.24,z+.055,w,.094,.085,M.lacquer)
}

export function column(g,x,y,z,h,r){
 if(g.level>0)g.rod([x,y,z],[x,y+h,z],r,M.lacquer,g.level===2?10:6,r*.92,false)
 else g.box(x,y,z,r*1.9,h,r*1.9,M.lacquer)
 if(g.level===2){
  g.box(x,y,z,2.62*r,.18,2.62*r,M.stone)
  g.rod([x,y+.18,z],[x,y+.36,z],r*1.28,M.marble,8,r,false)
  g.box(x,y+h-.16,z,2.04*r,.12,2.04*r,M.bronze)
 }
}

// Each stack carries a cross-arm on the projecting lever below it.
function bracket(g,x,y,z,s,waist=false){
 if(g.frame.site.id==='bell')return brackets(g,x,y,z,s,waist)
 if(g.level===1){
  g.quad(M.soffit,[x-.12,y,z+.15],[x+.12,y,z+.15],[x+.43,y+s,z+.82],[x-.43,y+s,z+.82])
  for(let i=0;i<3;i++){
   const v=z+(.37+i*.31)*s,h=y+(.16+i*.28)*s,w=(.32+i*.095)*s
   g.wall(x-w,h+.054,x+w,h+.176,v,M.teal)
   g.wall(x-.105,h-.032,x+.105,h+.16,v+.108,M.bronze)
   for(const sign of [-1,1]){
    const u=x+sign*(w-.084)
    g.wall(u-.08,h+.176,u+.08,h+.297,v+.019,darkGold)
   }
  }
  return
 }
 const timber=(l,b,r,t,d,depth,p)=>{
  g.quad(p,[x+l*s,y+b*s,z+d*s],[x+r*s,y+b*s,z+d*s],
   [x+r*s,y+t*s,z+d*s],[x+l*s,y+t*s,z+d*s],undefined,[1,1,.66,.66])
  g.quad(M.soffit,[x+l*s,y+b*s,z+depth*s],[x+r*s,y+b*s,z+depth*s],
   [x+r*s,y+b*s,z+d*s],[x+l*s,y+b*s,z+d*s])
  for(const u of [l,r])g.quad(cypress,
   [x+u*s,y+b*s,z+d*s],[x+u*s,y+t*s,z+d*s],
   [x+u*s,y+t*s,z+depth*s],[x+u*s,y+b*s,z+depth*s],undefined,[.86,.7,.33,.42])
 }
 timber(-.19,0,.19,.22,.16,-.18,darkGold)
 for(let i=0;i<3;i++){
  const h=.16+i*.28,v=.37+i*.31,w=.32+i*.095
  timber(-.105,h-.052,.105,h+.15,v+.12,-.14,M.bronze)
  timber(-w,h+.063,w,h+.193,v,v-.17,M.teal)
  for(const sign of [-1,1]){
   const a=sign*(w-.092)
   timber(a-.092,h+.193,a+.092,h+.341,v+.022,v-.15,darkGold)
   g.quad(M.bronze,[x+s*(a-.073),y+s*(h+.191),z+s*(v+.025)],
    [x+s*(a+.073),y+s*(h+.191),z+s*(v+.025)],[x+s*(a+.107),y+s*(h+.32),z+s*(v+.025)],
    [x+s*(a-.107),y+s*(h+.32),z+s*(v+.025)],undefined,[1,1,.76,.76])
  }
 }
}

function gallery(g,y,upper){
 const {w,d,row}=posts(g.frame)
 const inset=upper?.8:0
 const z=d-inset,span=w-inset
 const front=d-2.3
 const h=upper?2.32:3.49
 const drum=g.frame.site.id==='drum'
 const screen=drum?M.screen:upper?redSilk:lowerScreen
 const locations=row.map((u,i)=>Math.abs(u)===w?Math.sign(u)*span:u)
 const {opening}=g.frame.site.rooms
 const edge=w-2.3
 const paintwork=drum?M.lime:upper?cinnabar:whitewash
 const wash=paintwork===whitewash
 const panel=(a,b)=>g.wall(a,y,b,y+h,front,paintwork,[a*.2,0,b*.2,1.5],wash?[1,1,.78,.78]:[1,1,.54,.54])
 if(g.level<0){
  panel(-edge,edge)
  g.wall(-edge,y+h,edge,y+(upper?5.31:8.65),front,M.walnut)
 }
 else{
  panel(-edge,-opening)
  panel(opening,edge)
  g.wall(-edge,y+h,edge,y+(upper?5.31:8.65),front,M.walnut,[-w*.21,0,w*.21,2])
  g.wall(-edge,y+h-.05,edge,y+h+.43,front-.129,M.beam,[0,0,edge*.515,1])
  for(const sign of [-1,1]){
   g.box(sign*(opening+.042),y,front,.168,h,.291,M.lacquer)
   g.box(sign*(opening+.157),y,front+.052,.139,h,.274,M.bronze)
   if(g.level>0&&drum){
    const x=sign*(opening+.097)
    g.box(x,y,front-.59,.113,h-.09,1.06,casework)
    g.box(x,y+h*.26,front-.59,.131,h*.63,.86,screen)
    g.box(x,y+.923,front-.92,.244,.091,.116,M.bronze)
   }
  }
  if(g.level>0){
   g.box(0,y+h-.141,front,2*edge,.17,.348,M.walnut)
   for(const side of [-1,1]){
    const width=edge-opening
    g.wall(side*(opening+.18),y+.145,side*(edge-.15),y+h-.143,front-.085,
     M.screen,[0,0,width*.77,h*.63],[.85,.76,.47,.47])
    g.box(side*(opening+width/2),y+.61,front-.126,width,.122,.095,M.lacquer)
   }
  }
 }
 g.wall(-span+.1,y+h+.46,span-.1,y+h+2.14,z-.1,drum?M.soffit:M.walnut,[-w,0,w,1],[.55,.55,.21,.21])
 if(!drum&&g.level>0){
  g.wall(-span,y+h+.56,span,y+h+1.28,z-.074,M.shutter,[0,.11,span*1.51,.94],[.43,.43,.19,.19])
  g.wall(-span-.5,y+h+1.27,span+.5,y+h+1.48,z+.22,M.azure,[0,0,12,1],[.8,.8,.72,.72])
 }
 if(g.level<0){
  g.wall(-front*.62,y,front*.62,y+h,front+.03,screen,[-w/2,0,w/2,3])
  for(const x of locations)g.wall(x-.21,y,x+.21,y+h,z,M.lacquer)
 }
 if(upper){
  g.box(0,y-.31,z,span*2+.37,.34,.43,M.bronze)
  g.wall(-span-.15,y-.298,span+.15,y,z+.223,M.scroll,[0,0,span*.7,1])
  g.wall(-span,y,span,y+.91,z+.075,drum?M.fret:pine,[0,0,span*1.33,1])
  if(g.level===2)for(let i=0;i<2*span/.23;i++){
   const x=i*.23-span
   g.wall(x-.016,y+.1,x+.016,y+.86,z+.094,drum?ridgeline:pineBar)
  }
  g.box(0,y+.85,z+.075,2*span,.108,.12,M.red)
  g.box(0,y+.045,z+.075,2*span,.1,.125,M.red)
 }
 if(g.level>=0){
  for(let k=1;k<locations.length;k++){
   const x=locations[k],left=locations[k-1],mid=(x+left)/2
   column(g,x,y,z,h,upper?.143:.216)
   if(k>1&&k<locations.length-1&&(upper||k>2&&k<locations.length-2)){
    if(Math.abs(mid)>.01)levelDoor(g,mid,front+.06,y,x-left-.09,h,g.level,screen)
    else if(x>opening+.39)for(const sign of [-1,1]){
     levelDoor(g,sign*(x+opening+.19)*.5,front+.06,y,x-opening-.26,h,g.level,screen)
    }
   }
   if(g.level>0){
    g.box(x,y+h-.03,z-1.15,.24,.31,2.62,M.walnut)
    g.wall(left,y+h,x,y+h+.54,z+.238,upper?M.brocade:drum?M.beam:M.azure,[0,0,drum?2:1,1])
    if(drum&&k>1&&k<locations.length-1){
     lantern(g,mid,y+h-.65,z+.28,upper?.355:.386)
    }
    if(!upper&&k>=2&&k<=5){
     if(!drum){
      scroll(g,k-2,x,y+.366,z+.235)
      continue
     }
     g.box(x,y+.42,z+.224,.252,2.69,.058,M.ink)
     for(const side of [-1,1]){
      const u=x+side*.105
      g.wall(u-.009,y+.47,u+.009,y+3.06,z+.258,M.bronze)
     }
     g.wall(x-.105,y+.47,x+.105,y+.54,z+.258,M.scroll,[0,0,.25,1])
     g.wall(x-.105,y+2.99,x+.105,y+3.06,z+.258,M.scroll,[0,0,.25,1])
    }
   }
  }
  if(drum&&g.level>0)lantern(g,span+1.55,y+h+.48,z+1.55,.53,2.12)
 }
 g.box(0,y+h,z,2*span+.42,.55,.463,M.walnut)
 const soffit=y+h+.54
 g.quad(M.soffit,[-span-.35,soffit,z+.35],[span+.35,soffit,z+.35],
  [edge,soffit,front],[-edge,soffit,front],[-w*.15,-d*.15,w*.15,d*.15])
 g.box(0,y+h+1.45,z+.82,span*2+1.94,.42,.38,M.walnut)
 if(g.level>0)g.wall(-span-.97,y+h+1.45,span+.97,y+h+1.62,z+1.02,M.brocade,[0,0,span*.77,1])
 if(g.level>=0){
  const count=drum&&!(g.frame.i%2)?21:13
  for(let i=0;i<count;i++){
   const a=(i/(count-1)*2-1)*span
   if(g.level>0)bracket(g,a,y+h+.55,z+.04,.9)
   else g.box(a,y+h+.5,z+.18,.48,.8,.65,M.bronze)
  }
 }
}

function waist(g,y,h,inset,top){
 const {w,d}=posts(g.frame)
 const r=w-inset,z=d-inset
 const drum=g.frame.site.id==='drum'
 const count=Math.round(r*1.32)
 g.wall(-r,y,r,y+h,z,drum?M.brocade:M.frieze,[0,0,drum?r*.57:count/2,drum?2:1],[.97,.97,.25,.25])
 if(top){
  g.wall(-r,y+h,r,y+h+1.15,z,M.soffit,[0,0,r*.4,1],[.68,.68,.34,.34])
  g.box(0,y+h-.08,z+.78,r*2+2.42,.54,.41,M.walnut)
 }
 if(g.level>=0){
  g.box(0,y+.3,z,2*r+.21,.13,.21,M.teal)
  g.box(0,y+h*.5,z,2*r+.18,.123,.13,M.walnut)
  g.box(0,y+h-.94,z,2*r+.26,.16,.25,M.walnut)
  if(g.level>0){
   for(let i=0;i<=count;i++)bracket(g,(i/count*2-1)*r,y+h-1,z+.056,1.08,true)
   g.box(r,y,z,.2,h,.2,M.red)
  }
 }
 if(drum&&top&&g.frame.i%2===0){
  g.box(0,y+.27,z+1.11,8.24,2.18,.27,M.gilt)
  g.wall(-4,y+.37,4,y+2.35,z+1.261,tablet(g.frame.i?'drumNorth':'drumSouth'))
 }
}

function suspendedBell(batch,site){
 const g=batch.facade(site),y=site.deck,x=-14.1,z=-14.1
 for(const side of [-1,1]){
  for(const a of [-1,1])g.box(x+side*1.51,y,z+a*.64,.21,3.61,.21,M.lacquer)
  g.box(x+side*1.51,y+3.4,z,.265,.256,1.69,M.red)
  for(const a of [-1,1]){
   g.box(x+side*1.51,y,z+a*.64,.37,.24,.37,M.stone)
   g.beam(x+side*1.51,y+2.64,x+side*.85,y+3.32,z+a*.64,.14,.17,M.red)
  }
  g.box(x,y+3.26,z+side*.64,3.7,.26,.25,M.red)
 }
 g.box(x,y+3.45,z,3.84,.33,.29,M.lacquer)
 g.rod([x,y+3.25,z],[x,y+3.56,z],.09,M.metal,6)
 const rings=[[.31,1.01],[.58,.96],[1.32,.89],[2.23,.78],[2.64,.67],[2.91,.48],[3.09,.18],[3.32,.11]]
 for(let i=1;i<rings.length;i++){
  const [a,r]=rings[i-1],[b,end]=rings[i]
  g.rod([x,y+a,z],[x,y+b,z],r,M.metal,18,end,false)
  if(i<6)g.rod([x,y+a,z],[x,y+a+.039,z],r+.022,darkGold,18,r+.018,false)
 }
 if(g.level===2)for(let i=0;i<12;i++){
  const u=Math.cos(i*Math.PI/6),v=Math.sin(i*Math.PI/6)
  for(const [h,r] of [[.39,.99],[1.12,.913],[2.44,.73]]){
   g.rod([x+r*u,y+h,z+r*v],[x+(r+.043)*u,y+h,z+(r+.043)*v],.064,darkGold,5,.053)
  }
  g.rod([x+.963*u,y+.59,z+.963*v],[x+.784*u,y+2.24,z+.784*v],.012,darkGold,4,.012,false)
 }
}

function drum(g,x,y,z,r){
 const h=y+r+.5
 const n=g.level===2?16:6
 const ring=(d1,d2,a,b,p)=>g.rod([x,h,z+r*d1],[x,h,z+r*d2],r*a,p,n,r*b,false)
 if(g.level===1){
  ring(-.53,.53,.95,.95,M.red)
  g.wall(x-r,h-r,x+r,h+r,z+r*.54,M.drum)
  return
 }
 ring(-.53,-.43,.85,.94,M.red)
 ring(-.43,0,.94,1.07,M.lacquer)
 ring(0,.43,1.07,.94,M.lacquer)
 ring(.43,.53,.94,.85,M.red)
 for(const sign of [-1,1]){
  const v=z+sign*.54*r
  for(let i=0;i<n;i++){
   const angle=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
   const a1=Math.cos(angle),a2=Math.sin(angle),b1=Math.cos(b),b2=Math.sin(b)
   g.quad(M.drum,[x,h,v],[x+.88*r*a1,h+.88*r*a2,v],[x+.88*r*b1,h+.88*r*b2,v],[x,h,v],
    [.5,.5,.5+.5*a1,.5+.5*a2,.5+.5*b1,.5+.5*b2,.5,.5])
  }
  g.box(x+sign*r*.68,y,z,.13,.58+r*.49,r*.66,M.walnut)
 }
 g.box(x,y+.15,z,2*r+.33,.2,.54,M.walnut)
}

function instruments(batch,site){
 if(site.id==='bell')suspendedBell(batch,site)
 else for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  if(i%2)drum(g,0,site.deck,12.3,1.47)
  else for(let j=0;j<12;j++)drum(g,(j-5.5)*2.52,site.deck,13.15,.79)
 }
}

function finial(batch,site){
 const g=batch.facade(site)
 if(batch.level===2){
  for(const y of [32.52,32.81,33.44,33.79,34.08,35.46,35.68]){
   const r=y<33?.985:y<34?.852:.715
   g.rod([0,y,0],[0,y+.056,0],r,y<34?M.bronze:M.gilt,24,r+.008,false)
  }
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,u=Math.cos(a),v=Math.sin(a)
   g.rod([u*.88,32.7,v*.88],[u*.704,33.44,v*.704],.037,M.bronze,5,.038,false)
   g.rod([u*.598,34.06,v*.598],[u*.742,35.48,v*.742],.017,M.gilt,4,.014,false)
  }
 }
 const tiers=[[32.18,1.14],[32.52,.99],[32.72,.91],[33.02,.81],[33.29,.72],[33.46,.69],
  [33.56,.79],[33.75,.87],[33.91,.77],[34.06,.58],[35.46,.738],[35.64,.792],[35.78,.676],[35.93,.352],[36,.026]]
 for(let j=1;j<tiers.length;j++){
  const [y,r]=tiers[j-1],[h,s]=tiers[j]
  g.rod([0,y,0],[0,h,0],r,j>=9?urn:j%2?M.jade:M.metal,batch.level>1?24:batch.level>0?10:6,s,false)
 }
}

export function tower(batch,site){
 const {deck:y,colX:w,colZ:d,id}=site
 const bell=id==='bell'
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  gallery(g,y,false)
  waist(g,y+6.17,2.87,1.71,false)
  gallery(g,y+9.01,true)
  waist(g,y+(bell?13.3:13.56),bell?3.02:3.73,1.98,true)
 }
 const lower=bell?3.09:2.64,upper=bell?2.04:1.59
 roof(batch,site,{w:w+lower,d:d+lower,eave:y+5.47,rise:1.27,run:lower+1.91,kick:.77,glazed:bell})
 roof(batch,site,{w:w+upper,d:d+upper,eave:y+(bell?12.81:13.09),rise:bell?1.38:1.14,run:upper+2.19,kick:.67,glazed:bell})
 if(bell){
  roof(batch,site,{w:11.46,d:11.46,eave:25.07,rise:7.43,run:10.89,kick:1.33,glazed:true})
  finial(batch,site)
 }else roof(batch,site,{w:w+1.32,d:d+1.32,eave:y+17.64,rise:2.28,run:4.44,kick:1.4,peak:32.18})
 woodwork(batch,site)
 if(batch.level>0)instruments(batch,site)
}
