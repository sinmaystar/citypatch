import {M,paint,tablet} from './finishes.js'
import {column,lantern} from './towers.js'
import {roof} from './roof.js'

const roofTile=paint(0x615b50,.25,4,.2)
const plaster=paint(0xe0d0b8,.55,3)
const screen=paint(0xe1b68d,.76,7)
const timber=paint(0x80301f,.92,3,.17)
const {min,max,abs}=Math

function lintels(g){
 const {a,b,d,gate,columns,colY,sign,w,stacked}=g.frame.site
 const hasSign=g.frame.i===0&&sign
 const entrance=gate?1.55:0,z=d*.87
 const baseHeight=colY-.67
 const lining=stacked?colY:colY+.91
 for(const side of [-1,1]){
  const x=side*entrance
  g.wall(x,-1,side*a,lining,b,plaster,undefined,[.91,.85,.48,.48])
  g.wall(x,-1,side*a,.42,b+.027,M.coping,[0,0,a*.33,.28])
  if(gate)g.quad(timber,[x,-1,0],[x,-1,b],[x,lining,b],[x,lining,0])
 }
 g.wall(-a,baseHeight+.44,a,lining,b-.021,timber)
 g.beam(-a-.16,baseHeight,a+.16,baseHeight,z,.62,.27,timber)
 g.floor(-a-.48,0,a+.48,z+.22,colY-.11,M.soffit)
 g.wall(-a-.16,baseHeight+.04,a+.16,colY-.32,z+.145,M.beam,[0,0,w*.71,1])
 for(let i=0;i<columns.length;i++){
  const x=columns[i]
  if(g.level===2&&sign)column(g,x,.13,z,baseHeight-.1,.14)
  else if(g.level===2)g.box(x,-.15,z,.235,baseHeight+.15,.235,M.red)
  else g.wall(x-.12,.05,x+.12,baseHeight,z,M.red)
  if(!i)continue
  const left=columns[i-1]
  const mid=(x+left)*.5
  if(g.level===2){
   g.box(x,baseHeight+.26,z,.44,.35,.5,M.walnut)
   g.box(x,baseHeight+.53,z,.78,.18,.68,M.bronze)
   if(hasSign&&i!==columns.length/2&&i%2===1)lantern(g,mid,baseHeight-.43,z,.326,.6)
  }
  if(abs(mid)<entrance)continue
  const width=x-left-.31
  const center=abs(mid)<a*.39
  const start=center?.22:.96
  g.wall(left+.12,start,x-.12,baseHeight-.06,b+.04,timber)
  g.wall(left+.18,start+.31,x-.18,baseHeight-.15,b+.06,screen,[0,0,max(1,width),max(1,baseHeight-start)])
  if(g.level===2){
   for(let k=1;k<4;k++){
    const u=left+(x-left)*k*.25
    g.wall(u-.034,start,u+.034,baseHeight,b+.072,M.red)
   }
   g.box(mid,start+.17,b+.08,width,.32,.083,timber)
  }
 }
 if(hasSign){
  const px=min(1.84,w*.43)
  const y=stacked?colY+.82:baseHeight-.59
  const end=stacked?b+.24:d+.23
  if(!stacked)for(const x of [-px*.79,px*.79])g.box(x,y+.76,end-.13-.5*(end-z),.09,.15,end-z,M.walnut)
  g.box(0,y,end-.14,px*2+.14,px*.795,.28,M.walnut)
  g.wall(-px,y+.057,px,y+px*.78,end+.014,tablet(sign))
 }
}

function wall(g){
 const {a,b,h,colY,stacked}=g.frame.site
 const top=stacked?h*.741:colY+.91
 g.wall(-b,-1,b,top,a,plaster,undefined,[.94,.94,.43,.43])
 g.wall(-b,-1,b,.48,a+.016,M.brick,[-b*.25,-.25,b*.25,.12])
 g.wall(-b,.48,b,colY-.13,a+.022,timber)
 for(let j=0;j<3;j++){
  const x=b*(j-1)*.56
  g.wall(x-b*.222,1.18,x+b*.222,colY-.45,a+.039,screen,[0,0,b*.43,2.62])
 }
}

function distantHall(batch,site){
 const {w,d,a,b,h,colY,stacked,gate}=site
 const eave=stacked?h*.741:colY+.24
 const core=batch.facade(site)
 if(gate){
  for(const sign of [-1,1])core.box(sign*(a+1.55)/2,-1,0,a-1.55,colY+.42,2*b,timber)
  core.box(0,colY-.58,0,2*a,eave-colY+1.2,2*b,timber)
 }else core.box(0,-1,0,2*a,eave+1.66,2*b,timber)
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i),f=g.frame
  const ridge=max(.07,w-d)
  const x=i%2?.04:ridge,z=i%2?ridge:.04
  const n=batch.level<0?1:6
  for(let j=0;j<n;j++){
   const u=2*j/n-1,v=2*(j+1)/n-1
   const k=n===1?0:.41
   const A=[u*f.w,eave+k*u**8,f.d],B=[v*f.w,eave+k*v**8,f.d]
   g.quad(roofTile,A,B,[v*x,h,z],[u*x,h,z],[u*f.w*.5,0,v*f.w*.5,d*.46])
   if(k)g.quad(M.drip,[A[0],A[1]-.22,f.d],[B[0],B[1]-.22,f.d],B,A,[A[0],0,B[0],1])
  }
  if(batch.level===0&&i%2===0){
   g.wall(-a,colY-.6,a,colY,b+.12,M.beam,[-a*.3,0,a*.3,1])
   for(const x of site.columns)g.wall(x-.13,0,x+.13,colY,d*.87,M.red)
  }
 }
}

export function hall(batch,site){
 const {w,d,a,b,h,colY,stacked,lanternTower,gate,sign}=site
 if(batch.level<=0)return distantHall(batch,site)
 const core=batch.facade(site)
 if(!gate){
  core.box(0,-1,0,2*a+.36,1.163,2*b+.37,M.coping)
  core.box(0,.051,0,2*a+.9,.08,2*d*.923,M.walk)
 }
 const eave=stacked?h*.741:colY+.24
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  if(i%2)wall(g)
  else{
   lintels(g)
   if(stacked){
    g.wall(-a,colY,a,eave+.17,b,timber)
    g.wall(-a+.14,colY+.33,a-.14,eave-.22,b+.05,screen,[0,0,a*1.2,1.52])
    for(const x of site.columns)g.box(x,colY,b+.07,.146,eave-colY,.16,timber)
   }
  }
 }
 if(stacked)roof(batch,site,{w,d,eave:colY+.025,run:min(w*.37,d*.42),rise:.83,kick:.49})
 const out=stacked?.899:1
 const extW=w*out,extD=d*out
 const run=extD*(lanternTower?.932:.316)
 const peak=h-(sign?.82:.54)
 const rise=lanternTower?h-eave-.54:(peak-eave)*.38
 roof(batch,site,{w:extW,d:extD,eave,run,rise,kick:min(.81,d*.115),peak:lanternTower?null:peak})
 if(lanternTower)core.rod([0,h-.65,0],[0,h,0],.23,M.bronze,8,.062)
}
