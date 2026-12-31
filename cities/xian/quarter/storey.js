import {paint} from '../heritage/finishes.js'
import {paper} from './print.js'

const {round,max,min}=Math
const brick=paint(0xbab6ae,.32,paper.brick,.09)
const timber=paint(0xe3c4ab,.24,paper.sill,.14)
const glaze=paint(0x615949,.34,paper.eave,.19)
const bronze=paint(0xbb905d,.32,0,.5)
const gutter=paint(0x777570,.19,0,.43)
const rebate=paint(0x241f1d,.13)
const frames=[0x54261e,0x543a2b,0x743427,0x40322c].map(col=>paint(col,.37,0,.2))
const casement=paint(0xbeb5a2,.26,0,.38)
const pane=paint(0x536064,.27,0,.47)
const shade=paint(0x48483b,.28,0,.38)
const lattice=paint(0xf8d5af,.38,paper.carving,.18)

function hood(g,near,s,eave,frame,wood){
  const w=s.w+.027
  const depth=wood?.76+s.house%5*.043:.45
  const rise=wood?.322:.066
  const metal=wood?frame:gutter
  g.quad(wood?glaze:gutter,[-w,eave,depth],[w,eave,depth],[w,eave+rise,.012],[-w,eave+rise,.012],[0,0,w*.641,.8])
  g.wall(-w,eave-.122,w,eave,depth,metal)
  if(g.level<1)return
  g.floor(-w,depth,w,.018,eave-.122,wood?timber:rebate)
  for(const side of [-1,1]){
    const x=side*w
    g.quad(metal,[x,eave-.122,.018],[x,eave-.122,depth],[x,eave,depth],[x,eave+rise,.018])
  }
  if(g.level<2||!wood)return
  near.box(0,eave-.157,depth-.132,w*2,.048,.203,frame)
  near.wall(-w,eave-.111,w,eave-.088,depth+.006,bronze)
  for(const x of [w-.182,-w+.182]){
    near.box(x,eave-.327,.369,.118,.185,.668,frame)
    near.quad(timber,[x-.047,eave-.516,.299],[x+.047,eave-.516,.299],
      [x+.047,eave-.324,.677],[x-.047,eave-.324,.677])
  }
}

// The wall and the eaves follow one property line. Individual tenants
// attach different sign boxes to it, at slightly different heights.
export function upperStorey(g,s,top,near=g){
  const {house,upper,w,seed}=s
  const wood=house%8<(s.id==='beiyuan'?7:s.id==='yang'?5:2)
  const frame=wood?frames[(house>>>5)%frames.length]:casement
  const eave=min(upper-.42,6.84)
  const bottom=top+.29
  if(eave-bottom<1.21)return
  const half=w-.141,low=bottom+(wood?.22:.32),high=eave-.24
  const n=max(2,round(2*half/(wood?.812:1.18)))
  const pitch=half*2/n
  const light=wood?lattice:seed%3?shade:pane
  const back=wood?timber:brick
  g.wall(-w,top+.012,w,eave-.08,.082,back,[0,0,w*.803,(eave-top)*.564])
  g.wall(-half,low,half,high,.171,light,[0,0,n*.484,(high-low)*.536])
  hood(g,near,s,eave,frame,wood)
  if(g.level<1)return
  g.box(0,low-.101,.202,w*2,.124,.316,frame)
  g.box(0,high-.092,.201,w*2,.143,.271,frame)
  for(const x of [-half,half])g.box(x,bottom,.181,.137,eave-bottom-.145,.294,frame)
  if(g.level<2)return
  const split=high-(high-low)*.317
  near.box(0,split,.211,half*2,.064,.15,frame)
  for(let i=1;i<n;i++)near.box(i*pitch-half,low,.217,wood?.093:.056,high-low,.131,frame)
  if(!wood)return
  near.box(0,low-.023,.331,2*w,.027,.083,bronze)
  for(let i=0;i<n;i++){
    const x=i*pitch-half
    if((i+house)%3===0){
      near.wall(x+.049,split+.066,x+pitch-.049,high-.1,.188,pane)
      near.box(x+pitch*.5,split+.066,.196,.036,high-split-.164,.043,frame)
    }
    near.wall(x+.05,low+.024,x+pitch-.05,low+.144,.192,frame)
  }
}
