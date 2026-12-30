import {bellStand} from './layout.js'
import {M,paint,bellMetal,lightKind} from './finishes.js'

const {cos,sin,PI}=Math
const bronze=paint(0x735b3b,.492,3,.533,lightKind.bronze)
const mount=paint(0x613924,.868,3,.307)
const edge=paint(0x90724c,.523,3,.571,lightKind.bronze)
const shadow=paint(0x32271b,.21,3)
const scale=paint(0x594c36,.45,3,.41,lightKind.bronze)
const rail=paint(0x88231d,.933,3,.312,lightKind.lacquer)
const {side,u,v,span,depth,beam,lip,radius,casting}=bellStand

function gantry(g,y){
 for(const s of [-1,1]){
  const x=u+s*span
  for(const dir of [-1,1]){
   const z=v+dir*depth
   g.box(x,y,z,.283,.228,.283,M.stone)
   g.rod([x,y+.18,z],[x,y+beam-.13,z],.096,rail,8,.086,false)
   if(g.level===2){
    g.rod([x,y+.16,z],[x,y+.33,z],.127,mount,8,.109,false)
    g.box(x,y+beam-.515,z,.228,.117,.232,M.red)
    g.rod([x,y+beam-.467,z],[x,y+beam-.341,z],.128,rail,8,.104,false)
    g.rod([x,y+beam-.406,z+dir*.066],[x,y+beam-.406,z+dir*.153],.062,mount,8)
   }
  }
  g.box(x,y+beam-.35,v,.23,.153,depth*2+.45,rail)
  g.box(x-s*.061,y+beam-.21,v,.322,.207,1.375,rail)
  g.box(x-s*.207,y+beam-.21,v,.57,.19,.368,M.red)
  g.beam(x-s*.09,y+beam-.531,x-s*.487,y+beam-.177,v,.095,.216,rail)
 }
 g.box(u,y+beam-.084,v,3.08,.107,.291,M.red)
 g.box(u,y+beam,v,3.26,.204,.317,rail)
 g.box(u,y+beam-.19,v,.133,.414,.351,mount)
}

function hanger(g,y){
 const top=y+lip+casting
 const crown=(x,h,z)=>[u+x,top+h,v+z]
 for(const s of [-1,1]){
  let last=crown(s*.24,-.221,0)
  for(let j=1;j<=6;j++){
   const a=j*PI/12
   const next=crown(s*.24*cos(a),-.221+.178*sin(a),.036*sin(a*2))
   g.rod(last,next,.044,scale,7,.049,false)
   last=next
  }
  g.rod(crown(s*.119,-.108,0),crown(s*.184,-.19,.024),.049,bronze,6,.065)
  g.rod(crown(0,-.081,.067*s),[u,y+beam-.103,v+.079*s],.033,mount,7,.045,false)
 }
 g.rod(crown(0,-.081,-.092),crown(0,-.081,.092),.034,mount,8)
}

// The skirt is an open casting. Each of the six shallow arches returns
// inside the lip, then fades into the circular waist above it.
function castingSkin(g,y){
 const n=g.level===2?60:24
 const at=(a,r,h)=>[u+r*cos(a),y+lip+h+.079*(1.-cos(a*6))*Math.max(0,1.-h/.29),v+r*sin(a)]
 const rings=[[0,radius],[.067,.818],[.293,.789],[.74,.753],[1.26,.724],[1.79,.67],
  [1.986,.607],[2.137,.469],[2.218,.316],[2.254,.096]]
 const normal=(i,a)=>{
  const [h,r]=rings[Math.max(0,i-1)],[t,s]=rings[Math.min(rings.length-1,i+1)]
  const y=(r-s)/(t-h),d=Math.hypot(1,y)
  return [cos(a)/d,y/d,sin(a)/d]
 }
 for(let j=0;j<n;j++){
  const a=j*2*PI/n,b=(j+1)*2*PI/n
  for(let k=1;k<rings.length;k++){
   const [h,r]=rings[k-1],[t,s]=rings[k]
   const face=k>=3&&k<=5?bellMetal:k===1?edge:bronze
   g.quad(face,at(a,r,h),at(a,s,t),at(b,s,t),at(b,r,h),
    [j*8/n,0,j*8/n,1,(j+1)*8/n,1,(j+1)*8/n,0],undefined,
    [normal(k-1,a),normal(k,a),normal(k,b),normal(k-1,b)])
  }
  g.quad(edge,at(a,radius,0),at(b,radius,0),at(b,.767,0),at(a,.767,0))
  g.quad(shadow,at(a,.767,0),at(b,.767,0),at(b,.6,1.91),at(a,.6,1.91))
  if(g.level<2)continue
  for(const [h,r] of [rings[2],rings[3],rings[4],rings[5]]){
   g.quad(edge,at(a,r+.008,h),at(b,r+.008,h),at(b,r+.008,h+.018),at(a,r+.008,h+.018))
  }
  if(j%5===0){
   g.rod(at(a,.79,.288),at(a,.724,1.26),.008,edge,4,.008,false)
   g.rod(at(a,.724,1.26),at(a,.667,1.79),.009,scale,4,.009,false)
  }
 }
 g.rod([u,y+lip+1.9,v],[u,y+lip+1.924,v],.609,shadow,12)
 if(g.level<2)return
 for(let i=0;i<8;i++)for(const [h,r] of [[.406,.78],[.975,.742],[1.394,.719],[1.591,.691]]){
  const a=i*PI*.25+PI/8
  g.rod(at(a,r-.012,h),at(a,r+.037,h),.051,scale,7,.047,false)
  g.rod(at(a,r+.035,h),at(a,r+.062,h),.043,edge,7,.029)
 }
}

export function suspendedBell(batch,site){
 const g=batch.facade(site,side)
 gantry(g,site.deck)
 hanger(g,site.deck)
 castingSkin(g,site.deck)
}
