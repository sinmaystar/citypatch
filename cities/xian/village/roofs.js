import {p,sheeting,cladding} from './palette.js'
import {solar,rack} from './domestic.js'

function stairHead(batch,s,detail){
  const {w,d,h,seed}=s
  const g=batch.facade(s),a=w*.5,b=d*.5
  const wall=seed%5===4?p.brick:seed%3===0?cladding(seed):p.plaster
  const roof=sheeting(seed%4===1?13:9,seed)
  g.wall(-a,0,a,h,b,wall)
  g.wall(-a,0,a,h,-b,wall)
  for(const dir of [-1,1]){
    const x=dir*a
    g.quad(wall,[x,0,b],[x,0,-b],[x,h,-b],[x,h,b])
  }
  if(!detail)g.floor(-a,-b,a,b,h,roof)
  if(g.level<1)return
  const x=-a+.943
  g.wall(x-.591,0,x+.591,h-.261,b+.011,p.lead)
  g.wall(x-.503,.046,x+.503,h-.334,b+.024,seed%4?p.jade:p.wood)
  g.wall(x-.404,h-1.186,x+.404,h-.429,b+.035,p.glass,[0,0,3,2])
  if(!detail)return
  g.box(x+.384,.971,b+.067,.084,.198,.097,p.chrome)
  g.box(0,h-.129,0,w+.186,.129,d+.204,roof)
  const side=batch.facade(s,1)
  side.wall(-.622,h-1.049,.622,h-.396,a+.013,p.shade,[0,0,3,1])
  side.box(0,h-1.083,a+.064,1.304,.075,.163,p.tile)
  side.wall(-.622,h-1.053,.622,h-.396,a+.071,p.grille,[0,0,8,2])
}

function collector(batch,s,detail){
  const g=batch.facade(s)
  if(g.level<0)return
  if(detail){
    solar(g,0,0,0,true,false)
    return
  }
  g.rod([-1.086,1.389,-.585],[1.086,1.389,-.585],.234,p.chrome,6)
  g.quad(p.absorber,[-1,.143,.733],[1,.143,.733],[1,1.387,-.576],[-1,1.387,-.576])
  for(const x of [-.912,.912]){
    g.quad(p.frame,[x-.056,0,-.589],[x+.056,0,-.589],[x+.056,1.359,-.589],[x-.056,1.359,-.589])
  }
  g.wall(-1,0,1,.184,.733,p.lead)
}

export function fixtures(batch,s){
  const detail=s.kind==='house'&&batch.level>1
  for(const a of s.loads){
    if(a.type==='stairs')stairHead(batch,a,detail)
    if(a.type==='collector')collector(batch,a,detail)
    if(a.type==='rack'&&detail)rack(batch.facade(a),0,0,0,a.w-.239,a.seed,false)
  }
}

export function rooftop(g,s){
  const a=s.w*.5,b=s.d*.5,y=s.h+.36
  const sheet=s.street?12:13
  g.floor(-a,-b,a,b,y,s.seed%7<3?p.cement:sheeting(sheet,s.seed))
  for(let i=0;i<4;i++){
    const f=g.batch.facade(s,i)
    const w=f.frame.w/2,v=f.frame.d/2
    const lot=s.seed%7===1?p.brick:p.stone
    f.wall(-w,y,w,y+s.rail,v,lot)
    if(g.level<0)continue
    f.wall(-w,y,w,y+s.rail,v-.146,lot)
    f.floor(-w,v-.15,w,v,y+s.rail,p.plaster)
  }
  fixtures(g.batch,s)
}
