import {paint} from '../heritage/finishes.js'
import {position} from '../heritage/layout.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {roof,sides} from './timber.js'

const {PI,cos,sin,round,min,max}=Math
export const plaster=paint(0xf4b651,.532,L.plaster,.063)
const red=paint(0xb43b26,.674,L.lacquer,.137)
const brown=paint(0x762718,.459,L.grain,.095)
const brass=paint(0xbb8c37,.427,L.granite,.593)
const grille=paint(0xd5dbce,.669,L.academy,.22,3)
const burnt=paint(0x3f362e,.214,L.mottle,.309)

function upperWindows(f,w,z,y,h){
  const n=max(2,round((w-.27)*1.167))
  const span=(2*w-.384)/n
  f.box(0,y-.041,z,2*w-.074,.121,.217,M.slab)
  f.box(0,y+h-.016,z,2*w-.086,.107,.206,brown)
  for(let i=0;i<n;i++){
    const x=(i-n*.5+.5)*span
    const p=i%3===2?M.window:grille
    f.wall(x-span*.5,y+.063,x+span*.5,y+h,z+.012,p,[0,0,2,1],[.674,.653,.421,.416])
    f.box(x-span*.5,y,z+.046,.069,h,.079,brown)
  }
  f.box(w-.192,y,z+.046,.069,h,.079,brown)
}

// These buildings form the rear silhouette. The survey supplies no room
// plan, so the masonry wall and the collision boundary share one footprint.
export function templeHouse(batch,s){
  const {w,d,h}=s
  const g=batch.facade(s)
  g.box(0,-.372,0,2*w,h+.376,2*d,M.brick)
  if(batch.level>=0){
    for(const i of [0,1,2,3]){
      const f=batch.facade(s,i)
      const x=i%2?d:w,z=i%2?w:d
      f.wall(-x,-.23,x,h,z+.003,M.brick,[0,0,x*.91,h*.471],[.692,.73,.816,.823])
      f.box(0,-.037,z,2*x+.042,.398,.127,M.dark)
      f.box(0,h-.373,z,2*x+.104,.261,.271,brown)
      if(!i&&batch.level>0)upperWindows(f,x,z+.026,h-1.727,1.278)
    }
  }
  roof(batch,s,w+.421,d+.416,h+.097,min(2.67,.51*d+.47),.247)
}

export function upperWing(batch,s){
  const {w,d,h}=s
  const g=batch.facade(s)
  const enclosed=s.style==='templeWing'
  const y=enclosed?3.126:h-1.698
  const edge=enclosed?s.front+.12:d-.394
  g.box(0,y,0,w*2-.382,.187,2*edge+.021,M.deep)
  g.box(0,y+.183,0,w*2-.49,h-y-.28,2*edge-.095,M.slab)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    upperWindows(f,w-.244,edge,y+.193,h-y-.831)
    if(enclosed&&i===2){
      f.wall(.21-w,.426,w-.21,2.997,edge+.073,plaster,[0,0,3,1],[.714,.671,.917,.883])
      f.box(0,.409,edge+.047,2*w-.338,.123,.198,M.stone)
      f.box(0,2.932,edge+.096,2*w-.381,.147,.143,brown)
    }
  }
}

function ring(g,x,y){
  g.rod([x,y,.074],[x,y,.105],.149,burnt,12,.117)
  g.rod([x,y,.109],[x,y,.147],.082,brass,12,.064)
  g.rod([x,y,.136],[x,y-.019,.203],.021,brass,8)
  for(let i=0;i<14;i++){
    const p=j=>[x+.089*sin(j*PI/7),y-.094+.091*cos(j*PI/7),.179]
    g.rod(p(i),p(i+1),.013,brass,5,.013,false)
  }
}

export function doorLeaf(g,s,a,top){
  const u=(s.gap+.18)*a
  const [x,z]=position(g.frame,u,s.front-.67)
  const angle=s.angle+(g.frame.i+a)*PI/2
  const f=g.batch.facade({x,z,y:s.y,angle})
  f.box(0,.036,0,1.066,top-.119,.121,brown)
  for(let j=0;j<5;j++){
    const x=(j-2)*.207
    f.wall(x-.101,.074,x+.101,top-.102,.068,red,[0,0,0,.147,.97,.147,.97,0])
  }
  for(const y of [.211,.893,1.702,top-.286]){
    f.box(0,y,-.041,1.063,.071,.097,burnt)
    for(let j=-2;j<=2;j++){
      const x=.211*j
      f.rod([x,y+.04,.057],[x,y+.04,.106],.029,brass,7,.016)
    }
  }
  for(const y of [.057,top-.202])f.box(0,y,.036,1.069,.112,.102,brown)
  for(const v of [.289,top-.521]){
    const dx=a*.498
    f.rod([dx,v,.093],[dx,v+.217,.093],.046,burnt,7)
  }
  ring(f,-a*.269,1.396)
}

export function gateEaves(f,s){
  const {w,h,d}=s
  const n=round(2*w/.246)
  for(let j=0;j<n;j++){
    const x=w*((2*j+1)/n-1),y=h-.163+.36*(x/w)**8
    f.quad(brown,[x-.077,y,d+.817],[x+.077,y,d+.817],
      [x+.077,h-.39,d-.161],[x-.077,h-.39,d-.161])
    f.wall(x-.069,y,x+.069,y+.097,d+.824,red)
    f.wall(x-.039,y+.016,x+.039,y+.079,d+.828,brass)
  }
  for(const a of sides){
    const x=a*(s.gap+.113)
    f.box(x,.073,s.front+.154,.259,h-.851,.132,brown)
    f.wall(x-.103,.269,x+.103,h-.786,s.front+.229,red,[0,0,0,.219,1.131,.219,1.131,0])
    f.box(x,.012,s.front+.081,.321,.263,.408,M.stone)
  }
}
