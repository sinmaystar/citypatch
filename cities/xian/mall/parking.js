import {frame} from '../zhonglou/architecture.js'
import {paint} from '../heritage/finishes.js'
import {M,room} from './material.js'
import {write} from './art.js'

const enamel=[0xf1f0ec,0x3b454c,0x913a38,0x565e68,0x1a2334,0x2a4652,0xddd5c8]
const glass=paint(0x34434f,.08,0,.51)
const rubber=paint(0x211e1b,.07),dark=paint(0x29303d,.12)
const rim=paint(0xb9bab7,.21),red=paint(0x9e2422,.42),blue=paint(0x17538d,.15)

function car(m,style,tint){
 const l=.94
 m.floor(-.86,-2.26,.864,2.21,.018,rubber)
 m.box(0,.186,0,1.848,.594,4.46,tint)
 for(const s of [-1,1]){
  const x=.912*s
  for(const z of [-1.38,1.38]){
   m.rod([x,.328,z],[x+s*.062,.328,z],.327,rubber,9,.327)
   m.rod([x+s*.063,.328,z],[x+s*.081,.328,z],.207,rim,7,.207)
   m.rod([x+s*.082,.328,z],[x+s*.094,.328,z],.096,dark,5)
  }
  m.quad(tint,[x,.774,-2.23],[x,.774,2.23],[x,.95,1.52],[x,.95,-1.54])
  m.quad(glass,[x,.95,-1.54],[x,.95,1.52],[s*.734,1.465,style],[s*.734,1.465,-.78])
  m.quad(tint,[x,.94,-.066],[x,.94,.031],[s*.738,1.485,.063],[s*.738,1.485,-.088])
  m.box(.849*s,.941,-.951,.193,.124,.246,tint)
  m.quad(tint,[-l,.762,s*2.229],[l,.762,s*2.229],[l,.951,s*1.537],[-l,.951,s*1.537])
  const u=s>0?style:-.78
  m.quad(glass,[-.91,.951,s*1.517],[.91,.951,s*1.517],[.734,1.465,u],[-.734,1.465,u])
  m.wall(-.873,.182,.873,.334,s*2.244,dark)
  m.wall(-.231,.37,.231,.518,s*2.244,blue)
  for(const t of [-1,1])m.wall(t*.431,.547,t*.898,.741,s*2.244,s>0?red:rim)
 }
 m.box(0,1.466,(style-.78)/2,1.511,.041,.884+style,tint)
}

export function parking(batch,site){
 let j=0
 for(const {x,y,z} of site.cars){
  const c=enamel[j%enamel.length],inside=y<site.roof
  const coat=inside?room(c,.33):paint(c,0,0,.37)
  const m=frame(batch,x,y,z,z>3984?Math.PI:0)
  car(m,j%2?.915:1.168,coat)
  j++
 }
 const f=site.floors[9]
 for(const x of [32,72,116,146]){
  const m=frame(batch,x,f.y,4002)
  for(const s of [-1,1])m.box(s*1.506,3.09,0,.074,f.ceiling-f.y-3.08,.074,M.steel)
  m.box(0,2.671,0,4.293,.734,.213,M.board)
  write(m,'parking',0,2.876,.114,3.25,.337)
 }
}
