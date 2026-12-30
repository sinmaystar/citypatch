import {ShapeUtils,Vector2} from 'three'
import {paint} from '../../heritage/finishes.js'
import {side,frame} from '../../zhonglou/architecture.js'
import {west,paper} from '../print.js'
import {windows,pipe,utility,fittings} from './hardware.js'
import {entrance,washing} from '../xiaopi/doors.js'
import {apartments} from './apartments.js'

const {min,max,round,abs}=Math
const parapet=paint(0xb9b3a8,.161,west.stucco,.16)
const lintel=paint(0x968e80,.18,west.stucco,.12)
const concrete=paint(0xb7b7b0,.19,west.stucco,.17)
const tar=paint(0x817c79,.19,west.stucco,.21)
const sheet=paint(0x607e9a,.184,paper.shutter,.394)
const opening=paint(0x55606b,.187,west.glazing,.399)
const bronze=paint(0x716146,.129,0,.67)
const blue=paint(0x42638b,.257,0,.47)
const facings={
  brick:[0xd9c2b9,0xf5e7d6,0xfff4e6,0xd5c6bf,0xf2e1d7],
  tile:[0xf6f3ec,0xe4e0da,0xebebe1,0xcac9c8,0xf3e9e0],
  stucco:[0xe4d7cb,0xe6e2d9,0xdecdb9,0xfff6ea,0xc4c5bf]
}

const shutter=paint(0x797b77,.232,paper.shutter,.351)
const hatch=paint(0x424440,.118,0,.562)
const gate=paint(0x74624f,.181,west.stucco,.098)
const clear=paint(0x25303a,.126,west.glazing,.314)
const iron=paint(0x574e44,.248,0,.442)
const handle=paint(0xbbb8a9,.234,0,.683)
const tile=paint(0xcbbfb3,.144,west.tile,.212)
const pathLight=paint(0xf2dbbb,1.453,0,.327)

// A recessed alley door, small service windows and a hood over the
// meter cupboard on the exposed return of a row.
function passage(batch,home,site,detail,step){
  const {x,z,w,seed}=site
  const g=batch.facade(site)
  const near=detail?.(x,z)?.facade(site)
  const lintel=home.y+home.shopHeight-site.y
  const width=Math.min(w*.632,1.18),a=-width,b=width
  const front=seed%4!==2
  const t=front?2.434:2.074
  if(front){
    g.wall(a-.082,-.16,b+.082,t+.116,.032,hatch)
    g.wall(a,-.127,b,t,.057,seed%4===1?gate:shutter)
    if(near){
      near.box(0,t+.117,.144,2*width+.224,.093,.372,concrete)
      near.box(0,t+.083,.172,width*.613,.047,.076,pathLight)
      if(seed%4===1){
        near.wall(a+.063,.217,b-.063,1.795,.074,hatch)
        near.wall(a+.119,.314,b-.119,1.683,.081,gate)
        near.wall(a+.106,1.87,b-.106,2.333,.074,clear)
        for(let i=-4;i<=4;i++)near.wall(i*width*.19-.016,1.869,i*width*.19+.016,2.333,.115,iron)
        near.box(0,-.085,.095,.079,t,.055,iron)
        near.box(.138,.881,.139,.054,.348,.073,handle)
      }else{
        near.box(0,.104,.082,2*width,.084,.086,iron)
        near.wall(-.15,.318,.15,.411,.097,hatch)
      }
    }
  }else{
    g.wall(-w,-.242,w,.877,.026,tile,[0,-.4,w/1.316,0])
    g.wall(a,1.091,b,t,.047,clear,[0,-.5,.55,0])
    if(near)for(let i=-5;i<=5;i++){
      const u=i*width*.187
      near.wall(u-.014,1.071,u+.014,t+.037,.095,hatch)
    }
  }
  for(let i=1;i<home.floors;i++){
    const lo=lintel+(i-1)*step
    g.wall(a+.129,lo+.757,b-.129,lo+step-.454,.032,opening,[0,0,.6,.5])
    if(g.level>0){
      g.wall(-.029,lo+.713,.029,lo+step-.437,.073,handle)
      g.wall(a+.052,lo+.652,b-.052,lo+.767,.097,concrete)
    }
  }
  if(!near)return
  if(seed%4===2)pipe(near,w-.194,home.h+home.y-site.y)
  if(seed%3!==0)return
  const u=a-.193
  near.box(u,1.15,.087,.334,.585,.202,handle)
  near.wall(u-.105,1.502,u+.105,1.678,.192,clear)
  near.box(u+.095,1.283,.214,.026,.11,.042,hatch)
  near.rod([u,1.18,.096],[u,.156,.118],.023,iron,4,.023,false)
  near.rod([u,1.73,.112],[u,lintel,.046],.021,iron,4,.021,false)
}

// Scale the roof finish in metres across the whole block. A
// separate square per triangle stretches into fans at the corners.
function cover(batch,y,pts,top,finish=tar){
  const g=frame(batch,0,y,0),ring=[]
  for(let i=0;i<pts.length;i+=2)ring.push(new Vector2(pts[i],pts[i+1]))
  for(const [i,j,k] of ShapeUtils.triangulateShape(ring,[])){
    const a=ring[i],b=ring[j],c=ring[k]
    const scale=finish===sheet?.48:.284
    g.quad(finish,[a.x,top,a.y],[b.x,top,b.y],[c.x,top,c.y],[c.x,top,c.y],
      [a.x*scale,a.y*scale,b.x*scale,b.y*scale,c.x*scale,c.y*scale,c.x*scale,c.y*scale])
  }
}

// The tiled bay projects ahead of the adjoining kitchen. Its shallow
// gate is still on the survey wall, in the slot left beside the bay.
function bay(g,home,s,step){
  const {w,h,y,bay:{depth,gap}}=s
  const top=home.h+home.y-y
  const t=h+step
  const tileWall=paint(0xfffefd,.374,west.tile,.407)
  const stucco=paint(0xefe9e4,.298,west.stucco,.085)
  const metal=paint(0x777779,.149,0,.596)
  const panel=paint(0xcaccbd,.473,west.glazing,.603)
  g.wall(-w,-.5,w,h,0,hatch)
  g.wall(-w,h,w,t,0,tileWall,[0,-step/2.75,w/1.375,0])
  g.wall(-w,t,w,top,0,stucco,[0,-1,w/1.4,0])
  g.floor(-w,-depth,w,0,top,tar)
  for(const x of [-w,w]){
    g.quad(stucco,[x,-.44,-depth],[x,-.44,0],[x,top,0],[x,top,-depth],
      [0,-(top+.44)/2.75,depth/2.75,0],[.55,.76,.801,.593])
  }
  if(g.level<0)return
  const r=w*.62
  g.wall(-r,h+.717,r,t-.468,.029,panel,[0,0,.4,.5])
  g.wall(-r,t+.654,r,top-.748,.043,hatch)
  g.wall(-r,t+.678,r,t+1.151,.065,panel,[0,.132,.4,.403])
  const gateX=w+.132
  g.wall(gateX,.053,w+gap-.124,h-.214,.123-depth,shutter)
  if(g.level<1)return
  g.box(0,t-.188,-depth/2,2*w+.444,.269,depth+.448,concrete)
  g.box(0,h-.098,-depth/2,2*w+.136,.127,depth+.192,lintel)
  g.box(0,top-.184,-depth/2,2*w+.186,.189,depth+.254,parapet)
  g.wall(-r,h+2.038,r,h+2.102,.068,metal)
  for(const x of [-r,0,r]){
    g.wall(x-.034,h+.691,x+.034,t-.446,.069,metal)
    g.wall(x-.024,t+.667,x+.024,top-.729,.091,hatch)
  }
  for(const dir of [-1,1]){
    const x=dir*(w+.011)
    for(let i=1;i<7;i++){
      const y=top*i/7
      g.quad(lintel,[x,y,-depth],[x,y,0],[x,y+.027,0],[x,y+.027,-depth])
    }
  }
  g.box(w+gap/2,h-.238,.159-depth,gap-.094,.155,.321,concrete)
  g.box(w+gap*.289,1.432,.184-depth,.103,.247,.091,metal)
}

// The exposed brick end above the bakery has a single high window
// set against the northern pier. The upper storey is blind.
function gableWindow(g,near,s,step){
  const a=.251-s.w,b=a+1.043,y=s.h+.454,t=s.h+step-.318
  g.wall(a,y,b,t,.023,hatch)
  g.wall(a+.072,y+.08,b-.064,t-.079,.042,clear,[0,0,.29,.5])
  if(g.level===0)return
  g.box((a+b)/2,t,.028,b-a+.291,.132,.212,concrete)
  g.box((a+b)/2,y-.127,.072,b-a+.184,.132,.216,lintel)
  g.wall(a,t-.537,b,t-.48,.06,iron)
  if(!near)return
  for(const x of [a,b])near.box(x,y,.063,.079,t-y,.128,lintel)
  // A blue-painted casement hinges outward beneath a fixed transom.
  const u=a+.68,v=.414
  near.quad(opening,[a,y,.118],[u,y,v],[u,t-.537,v],[a,t-.537,.118])
  near.box(u,y,v,.048,t-y-.537,.054,blue)
  for(const h of [y+.043,t-.556])near.rod([a,h,.118],[u,h,v],.031,blue,4,.031,false)
}

function building(batch,home,detail,lights){
  const {seed,y,pts,h,wall,shopHeight,floors}=home
  const color=home.marquee||home.gable?0xfffefd:facings[wall][seed%5]
  const tone=paint(color,wall==='stucco'?.298:.374,west[wall],wall==='tile'?.407:.085)
  const step=(h-shopHeight-.42)/max(floors-1,1)
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const g=side(batch,y,pts[j],pts[j+1],pts[i],pts[i+1])
    const w=g.span,a=-w/2,b=w/2
    const main=home.shops[i/2]
    if(w<.05)continue
    const scale=wall==='tile'||home.gable?2.52:3.04
    const u=(seed%13)/13
    const upright=wall==='tile'&&(home.marquee||seed%3===0)
    const uv=upright?[0,u,0,u-w/3.13,(h+.9)/3.13,u-w/3.13,(h+.9)/3.13,u]:
      [u,-(h+.9)/scale,u+w/scale,0]
    const openings=g.level>0&&home.openings?.[i/2]
    if(openings){
      // A serving window shares the shop's outer frame and fascia.
      // Keep the original wall on both sides and across the lintel.
      const sill=shopHeight-.122,rise=sill+.9
      if(upright)uv[0]=uv[2]=rise/3.13
      else uv[3]=-rise/scale
      const shade=.74+.246*rise/(h+.9)
      g.wall(a,sill,b,h,0,tone,uv,[shade,shade,.984,.989])
      let l=a
      for(const [start,end] of openings){
        g.wall(l,-.9,start,sill,0,tone)
        l=end
      }
      g.wall(l,-.9,b,sill,0,tone)
    }else g.wall(a,-.9,b,h,0,tone,uv,[.74,.74,.984,.989])
    if(g.level<0)continue
    if(!main){
      if(w<3.5||abs(pts[i]-pts[j])>.67*w)continue
      const count=max(1,round(w/3.7))
      for(let k=1;k<floors;k++){
        g.wall(a+.426,shopHeight+(k-1)*step+.748,b-.426,shopHeight+k*step-.496,.023,opening,[0,0,count,.5])
      }
      continue
    }
    g.wall(a,shopHeight-.178,b,shopHeight+.141,.037,lintel)
    if(g.level>0){
      if(home.gable){
        g.box(0,h-.124,.047,w+.052,.132,.192,concrete)
        continue
      }
      const line=seed%4===1?blue:parapet
      g.box(0,h-.23,.094,w+.046,.264,seed%3?.407:.99,line)
      if(seed%3!==2)g.box(0,h-.027,.062,w+.036,.091,.557,concrete)
      if(seed%6===0){
        g.box(0,h-.321,.229,w+.105,.063,.674,bronze)
        g.wall(a+.167,h-.551,b-.167,h-.383,.054,lintel)
      }
      if(floors>2&&seed%3!==0){
        const top=shopHeight+step
        g.box(0,top-.102,.174,w+.045,.156,.401,parapet)
        g.wall(a,top-.279,b,top-.023,.021,lintel)
      }
    }
  }
  if(home.bay)for(const s of home.stores)bay(batch.facade(s),home,s,step)
  if(batch.level<0)return
  for(const site of home.returns)passage(batch,home,site,detail,step)
  for(const s of home.stores){
    const g=batch.facade(s)
    const near=detail?.(s.x,s.z)
    const work=near?.facade(s)
    if(s.entry)entrance(g,work,s)
    if(home.gable)gableWindow(g,work,s,step)
    else if(!s.bay)for(let k=0;k<floors-1;k++){
      const code=(s.seed>>>5)+k*41
      windows(g,work,s.w,s.h+step*k,step,code,s.marquee&&k===0)
    }
    if(work){
      if(s.seed%3!==0)pipe(work,s.w-.086,h+y-s.y)
      if(s.rail)washing(work,s)
      fittings(work,s)
      if(s.post)utility(near,s,lights)
    }
  }
}

export function drawWest(batch,homes,lights,detail){
  for(const home of homes){
    cover(batch,home.y,home.pts,home.h,home.sheet?sheet:tar)
    if(home.row){
      cover(batch,home.y,home.podium.pts,home.podium.h)
      for(const bay of home.corners??[])cover(batch,home.y,bay.pts,bay.h)
      apartments(batch,home,detail,lights)
    }
    else building(batch,home,detail,lights)
  }
}
