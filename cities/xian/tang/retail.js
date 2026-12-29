import {paint} from '../heritage/finishes.js'
import {turned,spill} from './carpentry.js'
import {P,board} from './material.js'
import words from './boards.json' with {type:'json'}

const alloy=paint(0x48372f,.218,0,.511)
const copper=paint(0xb19769,.947,0,.618)
const led=paint(0xffebb1,2.41,0,.19)
const calf=paint(0x8a5633,.617,10,.217)
const celadon=paint(0x829484,.749,0,.644)
const cream=paint(0xe4d6b4,.766,0,.412)
const rouge=paint(0x984241,.821,0,.294)
const sky=paint(0x536e80,.817,0,.364)
const goods=[calf,celadon,cream,rouge,sky]

function wares(g,x,z,i){
  const c=goods[i%5],v=z-.51
  if(i%3===0){
    turned(g,x,.897,v,[[0,.122],[.147,.192],[.29,.118],[.363,.067],[.426,.081]],c,6)
    g.rod([x,1.323,v],[x,1.369,v],.098,copper,6,.051)
  }else if(i%3===1){
    g.box(x,.891,v,.689,.446,.532,c)
    g.wall(x-.344,.896,x+.344,1.336,v+.271,P.spines,[0,0,9,1])
    g.box(x,1.337,v,.674,.082,.51,cream)
  }else{
    for(const s of [-1,1]){
      const u=x+s*.179
      g.box(u,.896,v,.314,.554-s*.119,.331,c)
      g.wall(u-.11,.999,u+.11,1.249,v+.167,P.bloom)
    }
  }
}

// Solid shop fronts have a shallow, sealed case. Put the stock behind
// the collision face so passers-by can see round it through the glass.
export function windows(g,a,b,z,n){
  const panes=g.batch.panes?.facade(g.frame.site,g.frame.i)
  if(!panes){
    g.wall(a,-2,b,4.44,z,P.display,[0,0,n,1])
    return
  }
  const width=(b-a)/n
  const rear=z-1.11
  g.wall(a,-2,b,.618,z,P.dark)
  g.wall(a,.587,b,2.943,rear,P.display,[0,.126,n,.987])
  g.wall(a,2.881,b,4.44,z,alloy)
  g.wall(a,2.96,b,3.391,z+.024,P.screen,[0,0,n*6,1])
  g.wall(a,.526,b,.571,z+.026,copper)
  g.wall(a,.611,b,.897,z-.168,alloy)
  g.wall(a,.79,b,.836,z-.16,copper)
  g.floor(a,rear,b,z-.163,.896,calf)
  g.floor(a,rear,b,z,2.893,P.ink)
  g.wall(a,2.817,b,2.877,z-.342,led)
  const setback=g.frame.i===0?g.frame.site.setback:0
  panes.wall(a,.581,b,2.901,z,P.glass,setback?[setback,.581,setback,2.901]:undefined)
  const first=Math.abs(Math.round(g.frame.site.x+g.frame.site.z+a))
  for(let i=0;i<=n;i++){
    const l=a+i*width
    g.quad(alloy,[l,.569,z],[l,.569,rear],[l,2.964,rear],[l,2.964,z])
    g.box(l,-.317,z-.022,.163,3.701,.172,alloy)
    if(i===n)continue
    for(let j=1;j<=2;j++){
      const x=l+width*j/3
      g.wall(x-.039,.568,x+.039,2.918,z+.023,alloy)
      g.wall(x-.011,.572,x+.011,2.913,z+.029,copper)
    }
    for(let j=0;j<3;j++)wares(g,l+width*(j+.5)/3,z,first+i*2+j)
  }
}

const marble=paint(0xd3c7b5,.426,9,.153)
const cove=paint(0xffecd1,3.723,0,.116,2)
const deepRed=paint(0xbc2521,1.283,10,.164)
const black=paint(0x262329,.226,0,.232)
const porcelain=paint(0xbeb193,.574,9,.143)
const interior=paint(0x332e27,.326,0,.448,18)

// Wall-mounted red light boxes face the procession. Read a single atlas
// character per square, top to bottom, leaving a separate ivory header.
function banner(g,x,z,y,name){
  const n=Array.from(words[name]).length,size=Math.min(1.15,3.161/n)
  const w=size*1.28,h=n*size
  g.box(x,y-.219,z,w,h+.438,.087,deepRed)
  g.wall(x-w/2,y+h+.154,x+w/2,y+h+.207,z+.057,cove)
  g.wall(x-w/2,y-.211,x+w/2,y-.148,z+.057,brassBand)
  for(let i=0;i<n;i++){
    const b=y+(n-i-1)*size
    g.wall(x-size/2,b,x+size/2,b+size,z+.051,board(name,2.826,1),[i/n,0,(i+1)/n,1])
  }
}

const brassBand=paint(0xffbf64,1.347,0,.328)

// In the southern block a pale two-storey post and beam grid wraps the
// corner. Backlit fascias sit forward of a second, darker line of glazing.
export function shopGallery(g,w,z,h,count){
  const {i,site}=g.frame
  const end=w*.5
  const pitch=w/count
  const floors=h>13?2:1
  const level=(h-6.133)/floors
  g.wall(-end,4.44,end,h,z,interior,[0,0,count,floors],[.671,.671,.53,.53])
  g.box(0,4.242,z+.269,w,.812,.668,marble)
  g.wall(-end,4.247,end,4.325,z+.61,cove)
  if(g.level<1)return
  for(let j=1;j<=floors;j++){
    const y=5.074+level*j
    g.box(0,y-.302,z+.083,w,.481,.373,marble)
    g.box(0,y+.617,z+.107,w,.271,.431,porcelain)
    if(j===floors)g.wall(-end,y+.596,end,y+.689,z+.331,cove)
  }
  if(g.level<2)return
  for(let j=0;j<=count;j++){
    const x=pitch*j-end
    g.box(x,4.489,z+.223,.477,h-4.656,.446,marble)
    g.wall(x-.072,4.943,x+.072,h-1.281,z+.454,porcelain)
    if(i)g.wall(x-.228,-1.136,x+.228,4.25,z+.052,porcelain)
    else{
      if(!site.room||Math.abs(x)>2.1)g.box(x,-1.39,z+.158,.43,5.677,.497,marble)
      if(j<count)spill(g,x+pitch*.5,z+.82,8,.56,2)
    }
    if(j===count)continue
    const a=x+pitch*.5
    g.wall(a-.081,5.061,a+.081,h-.727,z+.049,black)
    for(let k=1;k<=floors;k++){
      const y=5.074+level*k
      for(const s of [-1,1])g.wall(a+s*.61-.088,y+.158,a+s*.61+.088,y+.643,z+.267,marble)
    }
    if((i===0||i===1&&j<4)&&(j%4===1||j===count-2)){
      banner(g,a,z+.108,5.517,site.name)
    }
  }
}

export function channelLetters(g,name,width){
  const w=Math.min(width,Array.from(words[name]).length*1.041+.638)
  const z=g.frame.d*.5-1.24
  g.box(0,3.371,z+.622,w+.223,1.298,.431,black)
  for(const y of [3.347,4.674])g.box(0,y,z+.846,w+.328,.053,.062,cove)
  for(const s of [-1,1])g.box(s*(w/2+.117),3.36,z+.849,.063,1.341,.064,cove)
  g.wall(-w/2,3.492,w/2,4.569,z+.883,board(name,3.841,31))
}
