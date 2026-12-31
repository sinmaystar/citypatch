import {paint} from '../heritage/finishes.js'
import {paper} from './print.js'

const brown=paint(0x55382b,.23,0,.34),steel=paint(0xacb0aa,.41,0,.87)
const rubber=paint(0x302a24,.119),tile=paint(0x49474a,.29,paper.eave,.43)
const clay=paint(0x474441,.41,0,.36),cast=paint(0x262328,.22,0,.36)
const lamp=paint(0xeffaff,2.64,0,.12,1),white=paint(0xe7f1ff,1.338,0,.08,1)
const shutter=paint(0xb2b5ae,.29,paper.shutter,.24)
const closed=paint(0x745744,.19,paper.shutter,.17,2)
const name=[.327,-.348,.757,-.232],second=[.327,-.476,.54,-.363]
const picture=[.77,-.476,.989,-.232],card=[.327,-.476,.989,-.232]
const ink=i=>paint(0xeaf4ff,1.621,i+1,.093,1)

function menu(g,dish){
  const plate=ink(dish)
  if(dish!==10){
    g.wall(-1.123,2.259,1.123,2.613,2.163,plate,name)
    g.wall(-1.173,.236,1.173,.856,2.113,plate,card)
    return
  }
  g.wall(-1.166,2.258,1.166,2.623,2.163,white)
  g.wall(-.976,2.289,-.56,2.551,2.168,plate,name)
  g.wall(-.48,2.289,.107,2.551,2.168,plate,second)
  g.wall(.187,2.289,.991,2.551,2.168,ink(16),name)
  g.wall(-1.173,.224,1.173,.867,2.113,white)
  for(const [i,k] of [10,16,11].entries()){
    const x=(i-1)*.767
    g.wall(x-.362,.39,x+.362,.849,2.12,ink(k),picture)
    g.wall(x-.347,.238,x+.347,.388,2.12,ink(k),name)
  }
}

// The covered carts fit the same pitches as the temporary canvas stalls.
export function trolley(g,s){
  g.wall(-1.23,.014,1.23,2.654,.015,shutter)
  g.box(0,.179,1.664,2.483,.765,.876,brown)
  g.box(0,.924,1.667,2.512,.066,.894,steel)
  g.box(0,2.241,2.044,2.433,.412,.23,brown)
  for(const a of [-1.203,1.203]){
    g.box(a,.153,1.985,.063,2.521,.081,brown)
    g.box(a,-.048,.064,.068,2.718,.094,brown)
    g.box(a,2.247,1.042,.068,.407,1.879,brown)
  }
  g.wall(-1.216,.983,1.216,2.241,2.131,closed)
  g.box(0,2.653,1.034,2.827,.091,2.45,cast)
  for(const a of [-1,1]){
    const v=1.034+a*1.225
    g.quad(tile,[-1.414,2.719,v],[1.414,2.719,v],[1.414,3.032,1.034],[-1.414,3.032,1.034],[0,0,.8125,.45])
    const x=a*1.414
    g.quad(clay,[x,2.717,-.191],[x,2.717,2.259],[x,3.032,1.034],[x,3.032,1.034])
  }
  menu(g,s.dish)
}

export function fittings(g,s){
  g.box(0,2.192,1.989,1.893,.052,.099,lamp)
  g.box(0,.181,2.11,2.422,.027,.042,steel)
  g.box(0,.886,2.11,2.422,.023,.042,steel)
  for(const [x,z,y] of s.casters){
    const h=y+.079
    g.rod([x-.027,h,z],[x+.027,h,z],.079,rubber,8)
    g.rod([x-.032,h,z],[x+.032,h,z],.054,steel,8)
    g.box(x,h,z-.024,.076,.116,.041,steel)
  }
  for(const x of [-1.216,1.216]){
    g.box(x,.198,2.114,.044,.704,.041,steel)
    g.box(x,.221,1.672,.078,.037,.668,steel)
    g.box(x,.847,1.672,.078,.037,.668,steel)
    g.box(x,.186,1.354,.077,.745,.054,brown)
    g.rod([x,2.087,.093],[x,2.398,.728],.014,steel,4,.014,false)
    g.rod([x,2.398,.728],[x,2.527,1.406],.014,steel,4,.014,false)
  }
  for(let i=-6;i<=6;i++){
    const x=i*.2175
    g.rod([x,2.714,2.254],[x,2.702,2.307],.069,clay,8)
    g.rod([x,2.702,2.306],[x,2.699,2.318],.043,cast,8,.043,false)
    if(i===6)continue
    g.quad(clay,[x+.026,2.683,2.306],[x+.11,2.591,2.306],
      [x+.194,2.683,2.306],[x+.11,2.719,2.306])
  }
  g.rod([-1.427,3.019,1.034],[1.427,3.019,1.034],.067,cast,7)
}
