import {frame} from '../zhonglou/architecture.js'
import {paint} from '../heritage/finishes.js'
import {M,room} from './material.js'
import {write} from './art.js'

const enamel=[0xf1f0ec,0x3b454c,0x913a38,0x565e68,0x1a2334,0x2a4652,0xddd5c8]
const glass=paint(0x34434f,.08,9,.51)
const rubber=paint(0x211e1b,.07),dark=paint(0x29303d,.12)
const rim=paint(0xb9bab7,.21),red=paint(0x9e2422,.42),blue=paint(0x17538d,.15)

const {sin,cos,PI}=Math
const arch=paint(0x0f0e0d,.016)
const chrome=paint(0xbbc0bf,.28,9,.83)

// Chine points run from the centre of the grille to the rear bumper.
// A second, narrower contour tucks the rocker panel under the doors.
const hull=[
 [-2.282,.636,.656],[-2.164,.849,.728],[-1.811,.937,.781],
 [-1.342,.943,.901],[.324,.952,.941],[1.631,.925,.962],
 [2.048,.882,.92],[2.276,.729,.827]
]
function wheels(m,s,z){
 const k=11
 for(let i=0;i<k;i++){
  const a=i*PI*2/k,b=a+PI*2/k
  const p=(angle,r,x)=>[x*s,.328+r*cos(angle),z+r*sin(angle)]
  m.quad(rubber,p(a,.327,.756),p(a,.327,.966),p(b,.327,.966),p(b,.327,.756))
  m.quad(arch,p(a,.327,.963),p(b,.327,.963),p(b,.21,.974),p(a,.21,.974))
  m.quad(chrome,p(a,.209,.975),p(b,.209,.975),p(b,.188,.979),p(a,.188,.979))
  m.quad(dark,p(a,.188,.974),p(b,.188,.974),p(b,0,.977),p(a,0,.977))
  m.quad(rim,p(a,.19,.982),p(a+.215,.19,.982),p(b,.056,.986),p(b-.479,.056,.986))
 }
}
function car(m,style,tint){
 m.floor(-.852,-2.139,.852,2.144,.013,arch)
 for(const s of [-1,1]){
  for(let i=1;i<hull.length;i++){
   const [z,a,u]=hull[i-1],[v,b,w]=hull[i]
   const side=(lo,hi,d,f,finish)=>m.quad(finish,
    [s*a*d,lo,z],[s*b*d,lo,v],[s*b*f,hi,v],[s*a*f,hi,z])
   side(.156,.263,.89,.975,dark)
   side(.263,.564,.975,1,tint)
   m.quad(tint,[s*a,.564,z],[s*b,.564,v],[s*b*.982,w-.121,v],[s*a*.982,u-.121,z])
   m.quad(tint,[s*a*.982,u-.121,z],[s*b*.982,w-.121,v],[s*b*.921,w,v],[s*a*.921,u,z])
   m.quad(tint,[s*a*.921,u,z],[s*b*.921,w,v],[0,w+.021,v],[0,u+.021,z])
  }
  for(const v of [-1.367,1.411])wheels(m,s,v)
  const [z,a,u]=s<0?hull[0]:hull.at(-1)
  m.wall(-a,.16,a,u,z,tint)
  m.wall(-a*.952,.223,a*.952,.348,z+.009*s,dark)
  m.wall(-.237,.356,.237,.491,z+.024*s,blue)
  for(const t of [-1,1]){
   m.wall(t*.356,u-.143,t*a,u-.037,z+.016*s,s>0?red:rim)
   m.wall(t*.372,u-.115,t*a,u-.086,z+.024*s,chrome)
  }
  const nose=[s*.866,.901,-1.342],tail=[s*.851,.962,1.631]
  const front=[s*.699,1.433,-.56],back=[s*.72,1.445,style]
  m.quad(glass,nose,tail,back,front)
  m.quad(tint,[s*.858,.916,-.007],[s*.859,.922,.068],[s*.715,1.437,.17],[s*.71,1.437,.074])
  m.quad(chrome,[s*.871,.893,-1.342],[s*.856,.953,1.631],[s*.856,.98,1.631],[s*.871,.919,-1.342])
  m.quad(glass,nose,front,[0,1.46,-.56],[0,.918,-1.342])
  m.quad(glass,tail,back,[0,1.451,style],[0,.983,1.631])
  m.quad(tint,front,back,[0,1.451,style],[0,1.46,-.56])
  for(const v of [-.153,.812]){
   m.quad(chrome,[s*.941,.733,v],[s*.941,.733,v+.159],[s*.942,.765,v+.159],[s*.942,.765,v])
  }
  m.box(.897*s,.958,-.935,.203,.114,.17,tint)
  m.wall(s*.878,.985,s*.977,1.056,-.846,rim)
 }
}

function canopy(batch,f){
 const m=frame(batch,148,f.y,3996)
 for(const s of [-1,1]){
  const z=s*2.102
  for(const t of [-1,0,1])m.box(t*5.86,0,z,.143,2.76,.167,M.steel)
  m.box(0,2.686,z,12.213,.663,.219,M.charcoal)
  write(m,'parking',0,2.81,z+s*.125,3.5*s,.387)
  m.box(0,2.696,z,12.269,.051,.236,M.amber)
 }
 m.box(0,3.316,0,12.264,.194,4.566,M.stone)
 for(let j=-4;j<=4;j++)m.box(j*1.372,3.38,0,.167,.211,4.642,M.alloy)
}

export function parking(batch,site,f){
 let j=f.i
 for(const {x,y,z} of site.cars){
  if(y!==f.y)continue
  const c=enamel[j%enamel.length],inside=y<site.roof
  const coat=inside?room(c,.33):paint(c,0,0,.37)
  const m=frame(batch,x,y,z,z>3984?Math.PI:0)
  car(m,j%2?.761:1.113,coat)
  j++
 }
 if(f.i!==9)return canopy(batch,f)
 for(const x of [32,72,116,146]){
  const m=frame(batch,x,f.y,4002)
  for(const s of [-1,1])m.box(s*1.506,3.09,0,.074,f.ceiling-f.y-3.08,.074,M.steel)
  m.box(0,2.671,0,4.293,.734,.213,M.board)
  write(m,'parking',0,2.876,.114,3.25,.337)
 }
}
