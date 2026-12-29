import {paint} from '../heritage/finishes.js'
import {turned} from './carpentry.js'
import {P} from './material.js'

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
  panes.wall(a,.581,b,2.901,z,P.glass)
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
