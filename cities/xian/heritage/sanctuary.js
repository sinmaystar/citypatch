import {M,paint,memorial} from './finishes.js'
import {backdrop,offerings} from './votive.js'
import {arhats,attendants} from './disciples.js'
import {seated} from './seated.js'
import {roof} from './roof.js'
import {column} from './towers.js'
import {bays} from './temple-bays.js'
import {terrace} from './temple-steps.js'

const timber=paint(0x622b1b,.69,3,.172)
const black=paint(0x49251b,.541,3,.237)
const underside=paint(0x835335,.714,3)
const stone=paint(0x787169,.482,3,.271)
const panel=paint(0x8e3621,.926,3,.316)

function trusses(g){
 const {w,d,a,b,columns,sanctuary:{roof,ceiling,front}}=g.frame.site
 const h=ceiling-.374
 g.box(0,ceiling,0,2*w-1.41,roof.eave-ceiling-.146,2*d-1.373,underside)
 if(g.level<1)return
 for(let i=0;i<5;i++){
  const x=columns[i],r=columns[i+1]
  g.box((x+r)/2,h,0,r-x,.379,.392,timber)
  g.wall(x,h+.018,r,h+.329,.201,M.lintel)
  for(const sign of [-1,1]){
   const z=sign*(b+.112)
   g.box((x+r)/2,h,z,r-x,.391,.43,black)
   g.wall(x,h+.015,r,h+.346,z+.22,M.azure)
  }
 }
 for(const x of columns)g.box(x,h+.137,.5*(front-b),.318,.261,front+b+.542,timber)
 if(g.level<2)return
 for(let i=-4;i<=4;i++)if(i)g.box(0,ceiling-.091,b*i/5,2*a,.103,.129,black)
}

function altar(g,t,y){
 const {x,w,h,d,z}=t
 g.box(x,y,z,w*2-.213,h,d*2-.078,black)
 g.box(x,y,z,2*w,.145,2*d,stone)
 g.box(x,y+h-.133,z,2*w,.133,2*d,timber)
 if(g.level<1)return
 g.box(x,y+h-.153,z,2*w-.03,.026,2*d-.014,M.bronze)
 const n=Math.round(w*2/.8),step=(2*w-.241)/n
 for(let i=0;i<n;i++){
  const l=x-w+.127+i*step,r=l+step-.043
  g.wall(l,y+.198,r,y+h-.218,z+d-.021,panel)
  g.wall(l+.036,y+.241,r-.036,y+h-.254,z+d-.012,M.brocade)
 }
}

function* aisle(g,site,{side,w,z,back:h}){
 const {main,deck}=site.sanctuary
 altar(g,{x:0,w,h:.712,z,d:.559},deck)
 const d=z-.31,y=deck+.709
 g.box(0,y,d,w*2,h,.161,black)
 if(g.level<1)return
 g.box(0,y+h-.075,d,w*2+.071,.161,.367,timber)
 g.wall(-w+.053,y+.051,w-.053,y+h-.079,d+.086,panel)
 if(main)yield* arhats(g,w,y,z,side)
 else{
  const span=side===1?1.57:2.417
  for(let i=0;i<2;i++){
   const u=-span*i
   g.wall(u,y+.156,u+span,y+h-.14,d+.1,memorial(side===1,i))
  }
  for(const x of [-span,span])g.box(x,y+.086,d+.102,.072,h-.175,.07,M.bronze)
 }
}

export function* prayerHall(batch,site){
 const g=batch.facade(site)
 const {deck,posts,ceiling,tables,fixtures,main,roof:profile}=site.sanctuary
 terrace(g)
 for(const {u,v,r} of posts)column(g,u,deck,v,ceiling-deck-.387,r)
 if(g.level===2)yield
 bays(batch,site)
 if(g.level===2)yield
 trusses(g)
 for(const t of tables)altar(g,t,deck)
 const [seat,shelf]=tables,base=deck+seat.h
 backdrop(g,{z:seat.z,w:seat.w,base,top:ceiling-.212,main})
 if(g.level===2)yield
 seated(g,base,seat.z,main)
 if(g.level===2)yield
 if(g.level>0){
  if(main)attendants(g,base,seat.z)
  if(g.level===2)yield
  offerings(g,{x:shelf.x,y:deck+shelf.h,z:shelf.z})
 }
 if(g.level===2)yield
 for(const f of fixtures)yield* aisle(batch.facade(site,f.side===1?1:3),site,f)
 if(g.level===2)yield
 roof(batch,site,profile)
}
