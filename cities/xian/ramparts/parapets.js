import {faceOffset} from './crest.js'
import {paint} from './materials.js'

const {round}=Math
const parapet=paint(0x706a65,20,.153)
const header=paint(0x817c75,23,.219)
const ash=paint(0x4a4541,20,.027),bed=paint(0x595553,13,.027)
const litParapet=paint(parapet.color,26),litHeader=paint(header.color,27)
const shortFace=paint(parapet.color,40),shortCap=paint(header.color,41)
const merlonWidth=.747
const gap=(1-merlonWidth)*.5
// On outward faces, the along-wall coordinate is in merlon pitches.
// The lamps turn at the same height on the crest and both returns.
const outerSpan=[gap,1-gap,1-gap,gap]
const drain=paint(0xc7c3bd,13,.12)

function merlon(k,p,l,r,h,wide,station,rise,lights=null,lit,capLight){
 const front=faceOffset,back=-wide
 const corners=[[l,front],[r,front],[r,back],[l,back]]
 const top=h+rise,cap=top-.109
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
  const shade=i%2?.83:.96
  const span=i===0?lights:null
  const along=[station(x),station(u),station(u),station(x)]
  k.face(span?lit:parapet,p(x,h,z),p(u,h,v),p(u,cap,v),p(x,cap,z),shade,[h,h,cap,cap],span)
  k.face(span?capLight:header,p(x,cap,z),p(u,cap,v),p(u,top,v),p(x,top,z),shade,span?[cap,cap,top,top]:along,span)
 }
 k.face(header,p(l,top,front),p(r,top,front),p(r,top,back),p(l,top,back),1,[station(l),station(r),station(r),station(l)])
}

export function parapets(k,p,{len,wide,style,opening,crest},station){
 const outer=style==='outer'||style==='parade',wing=style==='wing'
 const h=crest?.high??(outer?1.21:wing?.387:style==='screen'?.76:1)
 const rise=crest?.rise??(wing?.637:.864)
 const count=crest?0:outer?round(len/2.58):wing?round(len/2.84):0
 const crown=k.near?h-(outer?.085:.125):h
 const pitch=len/(count||1)
 const slots=k.fine&&outer?crest?.slots??Array.from({length:count},(_,i)=>(i+.5)*pitch):[]
 const lit=crest?shortFace:litParapet,capLight=crest?shortCap:litHeader
 const sill=.025
 const front={z:faceOffset,cap:.026,half:.087,head:.25}
 const back={z:-wide,cap:-wide-.014,half:.115,head:.37}
 const across=[station(0),station(len),station(len),station(0)]
 for(const {z,cap,half,head} of [front,back]){
  const face=(x,u,a,b)=>k.face(parapet,p(x,a,z),p(u,a,z),p(u,b,z),p(x,b,z),1,[a,a,b,b])
  const span=z>0&&outer&&k.level>=0?crest?.span??(count?[0,count,count,0]:null):null
  if(!k.near&&span)k.face(lit,p(0,0,z),p(len,0,z),p(len,h,z),p(0,h,z),1,[0,0,h,h],span)
  else face(0,len,slots.length?head:-.045,crown)
  if(slots.length){
   face(0,len,-.045,sill)
   for(let i=0;i<=slots.length;i++){
    const l=i===0?0:slots[i-1]+half,r=i===slots.length?len:slots[i]-half
    face(l,r,sill,head)
   }
  }
  if(k.near)k.face(span?capLight:header,p(0,crown,z),p(len,crown,z),p(len,h,cap),p(0,h,cap),1,
   span?[crown,crown,h,h]:across,span)
 }
 if(k.level>=0){
  const build=(l,r,span)=>{
   if(k.near)merlon(k,p,l,r,h,wide,station,rise,span,lit,capLight)
   else k.face(wing?parapet:lit,p(l,h),p(r,h),p(r,h+rise),p(l,h+rise),1,[h,h,h+rise,h+rise],span)
  }
  if(crest?.merlons)for(const {l,r,span} of crest.merlons)build(l,r,span)
  for(let i=0;i<count;i++){
   const u=len*(i+.5)/count,w=len/count*(wing?.814:merlonWidth)
   build(u-w/2,u+w/2,wing?null:outerSpan)
  }
 }
 // The final half merlon returns around the end of each wing.
 // From the court the last gap falls just beyond each tower corner.
 if(style==='screen'&&k.level>=0){
  for(const u of [0,len-1.427])merlon(k,p,u,u+1.427,h,wide,station,.264)
 }
 if(!k.near){
  k.face(header,p(0,h,front.z),p(len,h,front.z),p(len,h,back.z),p(0,h,back.z),1,across)
  return
 }
 k.face(header,p(0,h,front.cap),p(len,h,front.cap),p(len,h,back.cap),p(0,h,back.cap),1,across)
 k.shadow(p(0,.019,-wide),p(len,.019,-wide),p(len,.019,-wide-1.26),p(0,.019,-wide-1.26))
 if(crest&&style==='inner'&&k.fine)plates(k,p,wide,station(0),station(len),len)
 if((style==='inner'||style==='gallery')&&k.fine&&!opening)drains(k,p,len,wide)
 // Close the exposed ends beside stairs and on the returns to the towers.
 for(const u of [0,len]){
  k.face(parapet,p(u,0,front.z),p(u,0,back.z),p(u,h,back.z),p(u,h,front.z),.93,[0,0,h,h])
 }
 // The openings flare towards the walk. Keep the lower course continuous
 // until the tile at the camera is ready.
 for(const u of slots){
  const q=({z,half,head},side,top)=>p(u+side*half,top?head:sill,z)
  for(const s of [-1,1])k.face(ash,q(back,s,0),q(front,s,0),q(front,s,1),q(back,s,1),.57,[sill,sill,front.head,back.head])
  for(const t of [0,1])k.face(bed,q(back,-1,t),q(front,-1,t),q(front,1,t),q(back,1,t),t?.31:.87)
 }
}

// Two pale inserts on the face towards the walk. The larger has a
// dark centre. No lettering can be resolved in the westward view.
function plates(k,p,wide,a,b,len){
 for(const [x,w,low,high] of [[-569.5,.48,.196,.562],[-580.94,.22,.389,.602]]){
  const u=(x-a)*len/(b-a)
  if(u<0||u>len)continue
  const panel=(face,r,l,h,d)=>{
   const z=-wide-d
   k.face(face,p(u-r,l,z),p(u+r,l,z),p(u+r,h,z),p(u-r,h,z))
  }
  panel(bed,w/2+.021,low-.015,high+.017,.007)
  panel(drain,w/2,low,high,.013)
  if(w>.4)panel(ash,.036,.35,.394,.019)
 }
}

function drains(k,p,len,wide){
 const n=round(len/16)
 for(let i=0;i<n;i++){
  const u=(i+.5)*len/n
  const q=(x,z,h=.009)=>p(u+x,h,-wide-.279-z)
  k.tread(drain,q(-.33,-.159),q(.33,-.159),q(.33,.159),q(-.33,.159))
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.139
   k.tread(0x302e2c,q(x-.019,-.093,.013),q(x+.019,-.093,.013),q(x+.019,.093,.013),q(x-.019,.093,.013))
  }
 }
}
