import {M,paint,tablet} from './finishes.js'
import {column} from './towers.js'
import {pitched} from './pitched.js'
import {roof} from './roof.js'
import {guardians} from './guardians.js'
import {spandrel} from './dougong.js'
import {leaf} from './door-leaves.js'

const grey=paint(0x858890,.29,1,.113)
const band=paint(0x9a9890,.413,3,.178)
const stone=paint(0xb9b3a7,.519,3,.169)
const dark=paint(0x38332c,.336,3,.123)
const door=paint(0x6a241a,.81,3,.157)

function masonry(g,u,v,w,h,d){
 g.box(u,-.13,v,w,h+.13,d,grey)
 if(g.level<1)return
 g.box(u,-.124,v,w+.063,.472,d+.057,band)
 g.box(u,.327,v,w+.083,.071,d+.087,stone)
 g.box(u,h-.213,v,w+.059,.057,d+.044,band)
 g.box(u,h-.095,v,w+.082,.123,d+.077,dark)
}

function entrance(g,site){
 const {gap,main,clear,eave}=site.portal
 const {a,b}=site
 const z=b+.148
 g.wall(-a,clear,a,eave+.442,.213,door)
 g.box(0,eave-.573,b,a*2+.414,.461,.224,door)
 g.box(0,eave-.507,z-.077,a*2+.247,.24,.118,M.frieze)
 g.wall(-a-.162,eave-.219,a+.162,eave+.156,z-.08,M.soffit)
 for(const s of [-1,1]){
  if(main){
   const l=s>0?gap+.204:-a+.126,r=s>0?a-.126:-gap-.204
   for(let i=0;i<2;i++)leaf(g,l+(r-l)*i/2+.014,l+(r-l)*(i+1)/2-.014,.231,clear)
  }
  g.box(s*(gap+.105),-.126,.198,.206,clear+.316,.158,door)
 }
 if(g.level<0)return
 for(const u of site.columns){
  if(main&&g.level>0)for(const s of [-1,1]){
   if(Math.abs(u+s*.77)<a)spandrel(g,u,eave-.571,b,s)
  }
  g.box(u,eave-.649,b,.445,.119,.522,M.walnut)
  g.box(u,eave-.557,b+.018,.673,.113,.546,M.teal)
  if(g.level===2){
   g.box(u,eave-.413,b+.053,.827,.147,.551,M.azure)
   for(const dx of [-.265,.265])g.box(u+dx,eave-.279,b+.082,.108,.119,.317,M.red)
  }
 }
 if(g.level>0){
  const n=Math.ceil(a*2/.206)
  const unit=2*a/n
  for(let k=0;k<n;k++){
   const x=(k+.5)*unit-a
   g.box(x,eave-.338,(site.d+b)/2,.123,.112,site.d-b-.111,door)
   g.wall(x-.056,eave-.33,x+.056,eave-.235,site.d-.049,M.brocade)
  }
 }
 if(!main||g.frame.i!==0)return
 // The tablet sits behind the drip edge on two short brackets.
 const v=z+.32,h=eave-.872
 for(const x of [-.836,.836])g.box(x,h+.193,z+.048,.107,.396,.49,dark)
 g.box(0,h,v-.09,2.539,.813,.172,dark)
 g.wall(-1.214,h+.037,1.214,h+.787,v,tablet(site.sign))
}

function threshold(g,site){
 const {a,b,portal:{approach:{w,d},eave,main}}=site
 g.box(0,-.037,0,w*2,.205,d*2,band)
 g.floor(-w,-d,w,d,.179,M.walk,[-w*.46,-d*.65,w*.46,d*.65])
 if(g.level<1)return
 for(const s of [-1,1]){
  const z=d*s
  g.box(0,.114,z,w*2+.044,.065,.184,stone)
  g.box(s*w,.114,0,.158,.065,d*2-.207,stone)
  const v=b*s/2
  for(const u of site.columns){
   g.box(u,eave-.54,v,.224,.284,b,M.walnut)
   if(g.level===2)g.box(u,eave-.591,v,.197,.062,b,M.teal)
  }
  const n=main?8:3
  for(let j=0;j<n;j++)g.box(0,eave-.338,(j+.5)*b*s/n,2*a,.118,.076,door)
 }
}

export function* shanmen(batch,site){
 const g=batch.facade(site),{w,a,b}=site
 const {posts,gap,throat,eave,r,main,clear}=site.portal
 for(const s of [-1,1]){
  masonry(g,s*a,0,.426,eave+.066,2*b-.56)
  masonry(g,s*(w+a)/2,4759.625-site.z,w-a,2.77,.472)
  g.box(s*(gap+a)/2,-.21,0,a-gap,clear+.24,.401,main?door:grey)
  const open=batch.facade(site,s>0?1:3)
  leaf(open,s>0?.134:-throat,s>0?throat:-.134,-gap+.002,clear-.078,true)
 }
 g.box(0,clear,0,2*a,eave-clear+.047,.41,door)
 g.box(0,eave-.262,0,2*a,.377,b*2,M.soffit)
 threshold(g,site)
 for(const [u,v] of posts)column(g,u,.178,v,eave-.525,r)
 for(const side of [0,2])entrance(batch.facade(site,side),site)
 if(main){
  roof(batch,site,site.portal.roof)
  yield* guardians(batch,site)
 }else pitched(batch,site,eave)
}
