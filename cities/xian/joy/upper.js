import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {paint} from '../heritage/finishes.js'
import {trim,basalt} from './surfaces.js'

const {PI,ceil,floor}=Math
const slate=paint(0x5c6264,.041,17,.283)
const louvers=paint(0x72716a,.023,15,.39)
const fan=paint(0x494640,.027,202,.37)
const sun=paint(0x87a2a8,.07,203,.68)

function ridge(m,a,b,h){
  const n=ceil(a*2/2.86)
  m.box(0,-.086,0,2*a,.373,2*b,slate)
  for(const side of [-1,1]){
    const z=side*b
    const cols=ceil(b/1.51)
    const points=[[-a,.28,z],[a,.28,z],[a,h,0],[-a,h,0]]
    m.quad(sun,...points,[0,0,n,cols])
    m.quad(basalt,[side*a,.25,b],[side*a,.25,-b],[side*a,h,0],[side*a,h,0])
    m.box(0,.233,z,2*a,.108,.125,trim)
    if(m.level<1)continue
    const spans=ceil(a/4.35)
    for(let j=0;j<=spans;j++){
      const u=(j/spans*2-1)*a
      m.rod([u,.299,z],[u,h+.03,0],.052,M.alloy,5,.052,false)
    }
  }
  m.box(0,h-.063,0,2*a,.097,.149,M.alloy)
}

function cooling(m,w,d,h,index){
  m.box(0,-.044,0,w,.186,d,trim)
  if(m.level<0)return
  const top=h-.163
  m.box(0,.093,0,w-.61,top-.093,d-.591,louvers)
  m.box(0,top,0,w-.31,.168,d-.32,index%2?M.roof:M.satin)
  const n=floor(w/3.96),rows=floor(d/3.61)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n-w/2
    for(let j=0;j<rows;j++){
      const z=(j+.5)*d/rows-d/2
      const r=index%3?.913:1.116
      m.floor(x-r,z-r,x+r,z+r,h+.043,fan)
    }
  }
  if(m.level<1)return
  for(const s of [-1,1]){
    const depth=d/2-.235
    m.box(0,.12,s*depth,w-.43,.166,.181,basalt)
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.582)
      m.box(x,.24,s*depth,.138,h-.32,.131,M.alloy)
    }
    for(const y of [.38,.691]){
      m.rod([-w/2+.41,y,s*(depth+.132)],[w/2-.41,y,s*(depth+.132)],.092,slate,6)
    }
  }
}

export function* plantRooms(batch,site){
  for(const [index,s] of site.services.entries()){
    const {x,z,y,w,d,h}=s
    const m=frame(batch,x,y,z,w<d?PI/2:0)
    const wide=Math.max(w,d),short=Math.min(w,d)
    if(s.type==='plant')cooling(m,wide,short,h,index)
    else ridge(m,wide/2,short/2,h)
    if(index%6===5)yield
  }
}
