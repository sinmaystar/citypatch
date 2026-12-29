import {p} from './palette.js'
import {board,verticalWords,words} from './lettering.js'

const signs={rooms:'innTall',hotpot:'hotpotTall',market:'hotel',stay:'roomsTall',rice:'meals',breakfast:'roomsTall'}

// Faded enamel and canvas signs sit on their own brackets. Wide fascias
// share a lettering atlas with signs hung perpendicular to the walls.
function blade(g,s,key,z){
  const w=.627,h=key==='roomsTall'?2.94:key==='hotpotTall'?3.32:2.34
  const x=-s.w*.5+.37
  const y=3.92+(s.seed%5)*.281
  g.box(x,y,z+.642,.171,h,w,board(key))
  for(const dir of [-1,1])verticalWords(g,key,x+dir*.099,y+.04,z+.642,w-.035,h-.08,dir)
  for(const a of [y-.067,y+h]){
    g.box(x,a,z+.47,.098,.071,1.004,p.steel)
    g.box(x,a,z+.068,.237,.235,.095,p.lead)
    g.rod([x,a+.02,z+.754],[x,a+.308,z+.112],.023,p.steel,5,.023,false)
  }
  if(s.trade==='rooms'){
    const k='internet'
    g.box(x,y-.906,z+.61,.184,.782,.91,board(k))
    for(const i of [1,-1]){
      const f=dir=>[x+.103*i,dir,z+.61+i*.448]
      const b=dir=>[x+.103*i,dir,z+.61-i*.448]
      const base=y-.881
      // Use a short horizontal strip on the main face of the room sign.
      g.quad(p.red,f(base),b(base),b(base+.707),f(base+.707))
    }
  }
}

function awning(g,a,z,tone){
  const panels=6
  for(let i=0;i<panels;i++){
    const l=2*a*i/panels-a,r=l+2*a/panels
    const h=t=>2.71-.181*Math.sin(Math.PI*t/panels)
    g.quad(tone,[l,h(i),z+1.177],[r,h(i+1),z+1.177],[r,2.97,z],[l,2.97,z])
    g.quad(tone,[l,h(i)-.148,z+1.177],[r,h(i+1)-.148,z+1.177],
      [r,h(i+1),z+1.177],[l,h(i),z+1.177])
    g.beam(l,h(i)-.159,r,h(i+1)-.159,z+1.177,.019,.033,p.paper)
  }
  for(const x of [-a,a]){
    g.rod([x,2.153,z+.067],[x,2.735,z+1.192],.019,p.steel,5,.019,false)
    g.rod([x,2.946,z+.067],[x,2.711,z+1.192],.024,p.frame,5,.024,false)
  }
}

export function storefront(g,s){
  const a=s.w*.5,z=s.d*.5
  const tone=board(s.trade)
  g.box(0,2.726,z+.186,s.w-.069,1.034,.359,tone)
  const width=Math.min(s.w-.283,s.trade==='breakfast'?6.12:3.56)
  words(g,s.trade,0,2.798,z+.39,width,.882)
  if(g.level<1)return
  for(const y of [2.72,3.74])g.box(0,y,z+.21,s.w-.07,.063,.473,p.frame)
  g.box(0,2.671,z+.279,2.061,.056,.067,p.strip)
  for(const x of [-a+.131,a-.131])g.box(x,-.35,z+.132,.232,3.1,.247,p.stone)
  if(s.street&&signs[s.trade])blade(g,s,signs[s.trade],z)
  if(s.street&&['market','buns','tea','fruit','pharmacy','barber','clothing'].includes(s.trade)){
    awning(g,a-.122,z,s.trade==='market'?p.rust:tone)
  }
}
