import {M,paint} from './finishes.js'
import {pitched} from './pitched.js'
import {pavilion} from './pavilion.js'

const {abs,max,min,round}=Math
const lime=paint(0xe3d6bf,.43,3)
const soot=paint(0x9d968e,.37,1,.087)
const ash=paint(0xc0b8af,.42,1,.103)
const grey=paint(0x6d685f,.24,3)
const cedar=paint(0x5e3024,.61,3,.17)
const side=paint(0x392621,.19,3,.07)
const post=paint(0x712d21,.44,3,.17)
const panel=paint(0x512b1f,.35,3,.14)
const light=paint(0x928678,.58,7,.13)
const dim=paint(0x696457,.31,7,.12)

function pier(g,x,z,h){
 if(g.level===2){
  g.rod([x,.27,z],[x,h,z],.129,post,8,.105,false)
  g.rod([x,-.36,z],[x,.258,z],.196,M.coping,8,.178)
  g.rod([x,.231,z],[x,.36,z],.17,M.stone,8,.124)
  g.box(x,h-.48,z,.416,.147,.29,cedar)
  g.box(x,h-.368,z,.661,.091,.346,side)
  g.box(x,h-.263,z,.342,.145,.618,cedar)
 }else if(g.level===1)g.box(x,-.44,z,.23,h+.44,.23,post)
 else g.wall(x-.12,-.34,x+.12,h,z,post)
}

function opening(g,l,r,y,t,z,door,lit){
 const u=z+.054,w=r-l
 g.wall(l,y,r,t,u,side)
 g.wall(l+.082,y+.076,r-.082,t-.111,u+.023,cedar)
 const base=door?y+(t-y)*.41:y+.118
 g.wall(l+.133,base,r-.133,t-.166,u+.046,lit?light:dim,
  [0,0,max(1,round(w)),max(1.5,(t-base)*.93)])
 if(g.level<2)return
 const n=door?4:3
 for(let i=1;i<n;i++){
  const x=l+(r-l)*i/n
  g.box(x,y+.053,u+.052,.06,t-y-.161,.064,panel)
 }
 const transom=t-.54
 for(const h of [base-.068,transom])g.box((l+r)/2,h,u+.059,w-.126,.07,.072,cedar)
 if(door)for(let j=0;j<4;j++){
  const a=l+j*w/4
  g.wall(a+.104,y+.19,a+w/4-.101,base-.165,u+.057,panel)
 }
}

function facade(g,back){
 const {site}=g.frame
 const {eave,a,b,d,kind,posts}=site
 const abbot=kind==='abbot'
 const n=posts.length-1
 const span=2*a/n
 const colour=back||abbot?ash:lime
 const e=eave-.54
 const depth=back?b+.03:d-.471
 g.wall(-a,-.64,a,eave+.08,b,colour,[-a*.41,0,a*.41,eave*.48],[.86,.86,.49,.49])
 g.wall(-a-.035,-.61,a+.035,.652,b+.025,soot,[-a*.45,0,a*.45,.67])
 g.wall(-a,.651,a,.771,b+.037,grey)
 g.wall(-a-.083,e-.05,a+.083,eave-.136,depth,cedar)
 if(!back)g.floor(-a,depth+.111,a,b-.006,e,side)
 if(g.level===2)g.box(0,e-.072,depth,a*2+.21,.127,.29,panel)
 for(let j=0;j<n;j++){
  const x=(j+.5)*span-a
  if(back&&j%2&&n>3)continue
  const door=!back&&(abs(x)<.12||abs(x)>7&&j%4===2)
  const margin=door?.213:back?.24*span:.148*span
  const l=x-span*.5+margin,r=x+span*.5-margin
  const lit=!back&&((j+Math.round(site.x*.5))%5===1)
  const top=abbot||e>5.4?3.19:min(e-.172,3.54)
  opening(g,l,r,door?.16:back?1.27:.97,top,b,door,lit)
  if(abbot||e>5.4)opening(g,l,r,top+1.28,e-.179,b,false,lit)
 }
 if(abbot||e>5.4){
  g.box(0,3.67,b+.101,a*2,.21,.327,grey)
  g.box(0,3.89,b+.101,a*2,.107,.47,cedar)
 }
}

function doorway(g){
 const {a,b,gap,eave}=g.frame.site
 const top=eave-.62
 for(const s of [-1,1]){
  const x=s*(gap+a)/2
  g.box(x,-.78,0,a-gap,top+.78,2*b,ash)
 }
 g.box(0,top,0,a*2,.636,2*b,cedar)
 if(g.level<0)return
 for(const s of [-1,1]){
  g.box(s*(gap+.14),-.317,0,.28,top+.34,b*2+.23,post)
  g.box(s*(a-.21),-.317,0,.25,top+.34,b*2+.23,post)
  g.box(0,top+.042,s*(b+.108),2*a+.17,.147,.24,side)
  if(g.level>=1)g.box(0,top+.24,s*(b+.092),a*1.99,.213,.183,M.beam)
 }
}

export function wing(batch,site){
 const {kind,eave,a,b,d,posts}=site
 if(kind==='peony')return pavilion(batch,site)
 const g=batch.facade(site)
 if(kind==='gate')doorway(g)
 else if(kind!=='walk'){
  if(batch.level<1)g.box(0,-.95,0,2*a,eave+.97,b*2,ash)
  else{
   facade(g,false)
   facade(batch.facade(site,2),true)
   for(let i=1;i<4;i+=2){
    const f=batch.facade(site,i)
    f.wall(-b,-.9,b,eave-.16,a,kind==='abbot'?ash:lime,[-b*.42,0,b*.42,eave*.45],[.95,.95,.61,.61])
    f.wall(-b,-.92,b,.68,a+.027,soot,[-b*.47,0,b*.47,.81])
    f.wall(-b,.68,b,.78,a+.051,grey)
   }
   g.box(0,-.59,0,a*2+.26,.784,d*2-.34,M.coping)
  }
 }
 if(batch.level>=0)for(const [u,v] of posts)pier(g,u,v,eave-.196)
 pitched(batch,site,eave)
}
