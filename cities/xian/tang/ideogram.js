import {board,letterAtlas,gateLetters} from './material.js'
import {paint} from '../heritage/finishes.js'
import {spill} from './carpentry.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const bronze=paint(0x592b2c,.684,0,.58)
const face=paint(0x69323a,.745,0,.493)
const relief=paint(0x653138,.579,0,.459,36)
const dark=paint(0x321b24,.453,0,.37)
const edge=paint(0xa47b3b,1.368,0,.754)
const base=paint(0x333635,.638,9,.541)
const sill=paint(0x48515a,.521,0,.637)

// Sample the same system-font mask used on the two faces. Trace its
// boundary once and join the two faces with extruded bronze edges.
const strokes=new Map()
function outline(layer){
  if(strokes.has(layer))return strokes.get(layer)
  const atlas=letterAtlas().image
  const {width:w,height:h,data}=atlas
  const n=h
  const sample=(x,y)=>data[(layer*h+y)*w+(w-h)/2+x]/255-.33
  const segments=[]
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
    const values=[sample(i,j),sample(i+1,j),sample(i+1,j+1),sample(i,j+1)]
    const points=[]
    for(let k=0;k<4;k++){
      const a=values[k],b=values[(k+1)%4]
      if(a*b>=0)continue
      const t=a/(a-b)
      const u=i+(k===0?t:k===1?1:k===2?1-t:0)
      const v=j+(k===1?t:k===2?1:k===3?1-t:0)
      points.push([((u+.5)/n-.5)*1.519,1.745+(.5-(v+.5)/n)*1.617])
    }
    if(points.length)segments.push(...points)
  }
  strokes.set(layer,segments)
  return segments
}

function glyph(g,i){
  const letters={...board(gateLetters[i],1.641,34),rgb:0xedc36c,gloss:208}
  for(const s of sides)g.wall(-.7595,.9365,.7595,2.5535,s*.102,letters)
  if(g.level<1||typeof document==='undefined')return
  const path=outline(letters.layer-16)
  for(let j=0;j<path.length;j+=2){
    const a=path[j],b=path[j+1]
    g.quad(edge,[...a,-.102],[...b,-.102],[...b,.102],[...a,.102])
  }
}

function lattice(g,x,y){
  const slat=(u,v,w,h)=>g.box(x*u,1.745+y*v-h*.5,0,w,h,.19,bronze)
  slat(.876,.461,.037,.627)
  slat(.668,.741,.463,.038)
  slat(.704,.614,.226,.032)
  slat(.791,.535,.031,.172)
  slat(.75,.474,.137,.037)
  slat(.599,.661,.036,.114)
  slat(.493,.716,.034,.148)
  if(g.level>1){
    slat(.537,.682,.097,.036)
    slat(.699,.717,.029,.148)
    slat(.775,.674,.167,.032)
    slat(.699,.538,.026,.176)
    slat(.741,.543,.095,.026)
    slat(.849,.403,.079,.03)
    slat(.823,.357,.031,.103)
    slat(.424,.776,.03,.071)
  }
}

export function ideogram(batch,p){
  const g=batch.facade(p)
  g.box(0,-.127,0,2.319,.263,1.075,base)
  g.box(0,.127,0,2.376,.14,1.145,sill)
  g.box(0,.267,0,2.097,.088,.815,dark)
  g.box(0,.351,0,1.999,.611,.547,face)
  g.box(0,2.523,0,1.999,.599,.547,face)
  for(const s of sides){
    g.box(s*.952,.348,0,.095,2.773,.567,bronze)
    if(g.level>=0){
      for(const y of [.452,2.593]){
        g.box(0,y,s*.279,1.778,.426,.039,dark)
        g.box(0,y+.036,s*.299,1.706,.354,.026,bronze)
        g.wall(-.838,y+.041,.838,y+.381,s*.318,relief,[0,0,7,1])
      }
    }
  }
  const n=g.level===2?48:g.level===1?32:18
  const at=(i,r,z)=>[r*cos(i*2*PI/n),1.745+r*sin(i*2*PI/n),z]
  for(let i=0;i<n;i++){
    const band=(r,s,h,k,m)=>g.quad(m,at(i,r,h),at(i+1,r,h),at(i+1,s,k),at(i,s,k))
    band(.861,.861,-.267,.267,bronze)
    band(.932,.932,-.267,.267,dark)
    for(const s of sides)band(.861,.932,s*.267,s*.267,face)
  }
  if(g.level>0){
    for(const x of sides)for(const s of sides)lattice(g,x,s)
    spill(g,0,.63,4.382,.932)
  }
  glyph(g,p.letter)
}
