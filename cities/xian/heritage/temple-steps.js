import {curl,lobe} from '../render/carve.js'
import {lightKind,paint} from './finishes.js'

const {PI,sin,cos}=Math
const ashlar=paint(0xa9a49f,.472,1,.104)
const flags=paint(0xada9a3,.583,11,.193)
const nose=paint(0xbdb6a8,.617,3,.228,lightKind.granite)
const step=paint(0xaca598,.59,3,.148,lightKind.granite)
const jade=paint(0xeee8da,.865,3,.246,lightKind.granite)
const groove=paint(0x8c867d,.521,3,.116,lightKind.granite)
const cut=paint(0xb1aa9e,.59,3,.243,lightKind.granite)

function relief(g,{entrance,going,risers,panel}){
 const {lower,upper,half}=panel,length=going*risers
 const at=(u,t,h=0)=>[u,lower+t*(upper-lower)+h,entrance-t*length]
 g.quad(cut,at(-half,0),at(half,0),at(half,1),at(-half,1))
 g.wall(-half,.047,half,lower,entrance,step)
 for(const side of [-1,1]){
  const a=half*side,b=(half-.091)*side
  g.quad(nose,at(a,0),at(a,1),at(a,1,-.194),at(a,0,-.194))
  g.quad(jade,at(a,0,.013),at(b,0,.013),at(b,1,.013),at(a,1,.013))
 }
 g.wall(-half,upper-.17,half,upper,entrance-length,jade)
 if(g.level<1)return
 const point=(u,t,h,r)=>[...at(u,t,h),r]
 for(const side of [-1,1]){
  const line=(path,p,n=5)=>curl(g,path.map(([u,t,r,h])=>point(side*u,t,h??.012,r)),p,n)
  const spine=[[.42,.096,.003],[.47,.115,.025],[.452,.157,.033],[.316,.204,.041],
   [.207,.262,.047],[.213,.329,.053],[.438,.382,.066],[.546,.441,.071],
   [.561,.511,.077],[.482,.568,.083],[.296,.634,.084],[.257,.706,.087],
   [.323,.774,.075],[.404,.787,.048]]
  line(spine,jade,8)
  if(g.level<2)continue
  for(let j=3;j<spine.length-2;j++){
   const [u,t,r]=spine[j],[v,w,d]=spine[j+1]
   const theta=Math.atan2(v-u,(w-t)*length)
   const n=Math.max(1,Math.floor(Math.hypot(v-u,(w-t)*length)/.057))
   for(let i=0;i<n;i++){
    const a=(i+.5)/n,b=r+(d-r)*a
    const p=(x,s,h)=>[u+(v-u)*a+b*(x*cos(theta)+s*sin(theta)),
     t+(w-t)*a+b*(s*cos(theta)-x*sin(theta))/length,.009,b*h+.012]
    line([p(-.867,.151,.584),p(-.411,-.29,.952),p(0,-.369,1.09),
     p(.519,-.212,.923),p(.818,.14,.677)],nose,4)
    line([p(.277,.293,1),p(.328,.424,1.193),p(.443,.124,1.321)],jade,4)
   }
  }
  lobe(g,...at(side*.306,.772,.051),.106,.104,.123,jade,9)
  line([[.26,.797,.069,.074],[.204,.82,.043,.076],[.186,.843,.056,.097]],jade,9)
  for(const k of [-1,1]){
   const bend=k*.084
   line([[.356+bend,.762,.023],[.429+bend,.836,.017],[.478+bend,.894,.009],
    [.446+bend,.933,.002]],jade)
   lobe(g,...at(side*(.296+k*.056),.789,.129),.022,.019,.025,groove,7)
   line([[.31+k*.05,.778,.013,.147],[.293+k*.071,.807,.012,.132],
    [.315+k*.09,.824,.002,.131]],nose)
   line([[.197,.826,.014,.113],[.257,.837+k*.036,.012,.103],
    [.319,.875+k*.035,.009,.054],[.295,.913+k*.026,.003,.036]],jade)
  }
  line([[.336,.761,.095,.04],[.301,.802,.07,.04],[.238,.826,.061,.041]],jade,7)
  for(const [u,t,d] of [[.33,.624,-1],[.491,.42,1],[.429,.572,1],[.355,.364,-1]]){
   const x=u+.127*d
   line([[u,t,.049],[u+.109*d,t-.023,.034],[x,t+.026,.03],[x,t+.056,.018]],jade)
   for(const k of [-1,0,1]){
    line([[x,t+.049,.021],[x+k*.044,t+.071,.014],[x+k*.053,t+.094,.001]],jade)
   }
  }
  for(const [u,t] of [[.51,.252],[.132,.418],[.532,.706]]){
   line([[u-.066,t-.03,.006],[u+.034,t-.021,.023],[u+.092,t+.009,.017],
    [u+.04,t+.034,.02],[u-.02,t+.026,.014],[u,t+.009,.002]],nose)
  }
 }
 for(let j=0;j<12;j++){
  const a=PI*j/6,x=cos(a),z=sin(a)
  curl(g,[point(0,.843,.034,.033),point(x*.114,.843+z*.053,.022,.048),
   point(x*.186,.843+z*.079,.014,.003)],jade)
 }
 lobe(g,...at(0,.843,.059),.067,.054,.076,jade,9)
}

function paving(g,w,t,b,level){
 const {a,b:d,sanctuary:{front,tables,fixtures}}=g.frame.site
 if(g.level<1)return g.floor(-w,t,w,b,level,flags,[-w*.426,t*.415,w*.426,b*.415])
 const {abs,min,max}=Math
 const aisle=-fixtures[0].z-.556
 const ink=(u,v)=>{
  const x=abs(u),z=abs(v)
  if(x>a||z>d)return .68+.315*min(1,max(x-a,z-d)/1.21)
  let span=min(aisle-x,d-z)
  for(const q of tables)span=min(span,max(x-q.w,abs(v-q.z)-q.d))
  const door=Math.exp(-.145*u*u-.436*(v-d)**2)
  return min(.969,.246+.392*min(1,max(0,span)*1.506)+door*.692)
 }
 const side=[tables[1].w,tables[0].w,4.61,aisle-1,aisle-.26,aisle,a,w]
 const xs=[...side.map(v=>-v).reverse(),-1.251,0,1.251,...side]
 const zs=[t,-d,-4.326,-3.688,-3.41,-2.231,-.546,-.121,.757,1.012,1.739,3,d-.511,d,front,b]
 const shade=zs.map(v=>xs.map(u=>ink(u,v)))
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const l=xs[i-1],r=xs[i],n=zs[j-1],s=zs[j]
  g.floor(l,n,r,s,level,flags,[l*.426,-s*.415,r*.426,-n*.415],
   [shade[j][i-1],shade[j][i],shade[j-1][i],shade[j-1][i-1]])
 }
}

export function terrace(g){
 const {terrace:{w,north,south},stair,deck}=g.frame.site.sanctuary
 const depth=south-north,z=(north+south)/2
 g.box(0,-.383,z,w*2,deck+.283,depth,ashlar)
 g.box(0,deck-.116,z,w*2+.066,.107,depth+.065,nose)
 paving(g,w+.033,north-.032,south+.032,deck)
 if(g.level>0){
  g.wall(-w,.055,w,deck-.119,north-.009,ashlar,[-w*.48,0,w*.48,.246])
  for(const dir of [-1,1]){
   const a=stair.half*dir,b=w*dir
   g.wall(a,.055,b,deck-.119,south+.009,ashlar,[a*.48,0,b*.48,.246])
   const x=w*dir+dir*.004
   g.quad(ashlar,[x,.041,north],[x,.041,south],[x,deck-.114,south],
    [x,deck-.114,north],[north*.48,0,south*.48,.263])
  }
 }
 const {rise,going,risers,entrance,half}=stair
 for(let j=0;j<risers;j++){
  const y=deck-rise*(risers-j-1),v=entrance-(j+.5)*going
  g.box(0,-.156,v,half*2,y+.146,going,step)
  g.floor(-half,v-going/2,half,v+going/2,y,flags,[-half*.231,j*.25,half*.231,(j+1)*.25])
  if(g.level>0)g.box(0,y-.042,v+going/2-.009,2*half,.043,.049,nose)
 }
 if(stair.panel)relief(g,stair)
}
