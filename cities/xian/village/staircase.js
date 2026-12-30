import {p} from './palette.js'
import {words} from './lettering.js'
import {back,shaft} from './dwelling.js'
import {bedsit} from './bedsit.js'

function flight(g,r){
  const {left,right,start,end,bot,top,n,tread,rise}=r
  const x=(left+right)/2,w=right-left
  for(let i=1;i<=n;i++){
    const y=bot+i*rise,v=start+tread*(i-.5)
    g.box(x,y-rise-.028,v,w,rise+.028,Math.abs(tread),p.stone)
    g.box(x,y-.018,v-tread*.378,w,.019,.053,p.frame)
  }
  const u=tread<0?left+.096:right-.096
  g.rod([u,bot+.874,start],[u,top+.874,end],.036,p.walnut,7)
  for(let i=0;i<=n;i+=2){
    const v=start+i*tread,y=bot+i*rise+.842
    g.box(u,y-.114,v,.04,.134,.039,p.lead)
    g.box(u+(tread<0?-.047:.047),y-.119,v,.132,.031,.04,p.lead)
  }
}

function doors(g,r){
  const {levels}=r
  const u=shaft-.107,v=-1.055
  for(const [i,y] of levels.entries()){
    if(i!==1&&i!==levels.length-1){
      g.box(u,y,v,.059,2.213,1.237,p.walnut)
      g.box(u-.032,y+.167,v,.041,.713,.986,p.wood)
      g.box(u-.033,y+1.217,v,.041,.813,.986,p.glass)
      g.box(u-.102,y+.961,v+.427,.131,.032,.222,p.chrome)
    }
    for(const side of [-1,1])g.box(shaft-.017,y,v+side*.662,.277,2.21,.083,p.wood)
    g.box(shaft-.017,y+2.164,v,.277,.094,1.411,p.walnut)
    g.box(-1.821,y+2.36,-.305,.814,.095,.19,p.frame)
    g.box(-1.821,y+2.37,-.433,.689,.056,.088,p.strip)
    g.box(-1.593,y+1.553,-.245,.729,.326,.054,p.blue)
    const rear=g.batch.facade(r,2)
    words(rear,i+1===levels.length?'roof':'floor'+(i+1),1.593,y+1.563,.281,.689,.305)
  }
}

function entrance(g){
  g.box(-2.62,-.239,-.037,1.291,.239,.389,p.stone)
  g.box(-2.62,2.463,.322,2.114,.235,.801,p.stone)
  g.box(-2.62,2.698,.322,2.211,.055,.83,p.plaster)
  for(const x of [-3.238,-2.008])g.box(x,0,.021,.097,2.396,.216,p.jade)
  g.box(-2.621,2.284,.021,1.301,.117,.218,p.jade)
  g.box(-2.621,2.409,.311,.659,.057,.093,p.strip)
  g.box(-1.146,1.484,.029,1.471,.528,.109,p.white)
  words(g,'vacant',-1.146,1.523,.093,1.391,.449)
  words(g,'stairs',-2.621,2.809,.011,1.251,.273)
  g.box(-3.156,0,-.269,.218,2.214,.133,p.jade)
  g.box(-3.154,0,-.759,.071,2.247,1.061,p.jade)
  g.box(-3.099,.951,-1.188,.053,.176,.041,p.chrome)
  g.box(-.732,.697,.078,.478,.46,.208,p.lead)
  g.box(-.732,.871,.186,.32,.162,.033,p.glass)
  g.box(-.732,-.14,.11,.054,.864,.067,p.steel)
}

export function staircase(batch,r){
  const g=batch.facade(r),a=r.w/2
  const right=(a+shaft)*.5
  g.box(right,-.306,-.123,a-shaft,r.levels[1]+.306,.245,p.tile)
  g.wall(shaft,r.levels[2]-.144,a,r.roof,0,p.wall,[18,2,19,5])
  for(const {u,v,w,d,low,high,surface} of r.panels)g.box(u,low,v,w,high-low,d,p[surface])
  g.floor(-a,-r.d,a,back,r.roof,p.floor)
  g.floor(shaft,back,a,0,r.roof,p.floor)
  g.box((shaft-a)*.5,r.roof+2.635,back*.5,a+shaft,.161,-back,p.stone)
  if(g.level<1){
    g.box(-2.62,-.229,-.231,1.239,2.553,.124,p.jade)
    g.floor(-a,back,shaft,0,0,p.stone)
    return
  }
  for(const {u,v,w,d,h} of r.landings)g.box(u,h-.129,v,w,.129,d,p.floor)
  for(const run of r.runs)flight(g,run)
  doors(g,r)
  entrance(g)
  bedsit(g,r)
}
