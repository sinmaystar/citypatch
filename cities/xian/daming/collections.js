import {M,label} from './finishes.js'
import {street} from './street.js'
import {works} from './works.js'
import {court,table} from './tableaux.js'
import {entrance} from './openings.js'

const sides=[-1,1]
const {half,front,back}=entrance

export function rooms(f,s){
  const {w,d,ceiling,rise}=s
  for(const k of sides){
    f.box(k*(half+.15),0,(front+back)/2,.3,rise+.19,front-back,M.brickwork)
    f.box(k*(half+.15),rise+.19,(front+back)/2,.364,.04,front-back,M.cap)
  }
  f.box(0,ceiling,back-.11,2*half+.62,rise+.19-ceiling,.22,M.brickwork)
  f.box(0,rise+.19,back-.11,2*half+.71,.04,.29,M.cap)
  if(f.level<0)return
  for(const k of sides){
    const x=k*(half-.023)
    for(let j=0;j<8;j++){
      const v=back+1.07+2*j,h=.57+j*.58
      f.box(x,h,v,.045,.19,.34,M.black)
      f.box(x-k*.025,h+.047,v,.016,.096,.283,M.warm)
    }
    // Recessed brass guides continue down both sides of the stairwell.
    f.box(k*(half+.27),rise+.228,3,.041,.006,front-back,M.brass)
  }
  f.wall(-1.64,ceiling+.23,1.64,rise-.23,back+.009,label('collection'))
  f.floor(-w,-d,w,back,0,M.slateFloor)
  f.floor(-w,-36.75,13.2,-d,0,M.slateFloor)
  f.floor(-w,-d,w,back,ceiling-.015,M.black)
  f.floor(-w,-36.75,13.2,-d,ceiling-.015,M.black)
  for(const [x,z,w,d] of s.walls){
    f.box(x,0,z,w,ceiling,d,M.lining)
    f.box(x,0,z,w+.035,.13,d+.035,M.black)
    f.box(x,.13,z,w+.026,.019,d+.026,M.brass)
  }
  // Crossheads leave both passages between the foyer and the display
  // rooms clear. The central partition is open at either end.
  f.box(0,2.98,-16.75,13.43,ceiling-2.98,.32,M.lining)
  f.wall(-1.74,1.38,1.74,2.13,-16.58,label('collection'))
  for(const k of sides){
    f.box(k*1.83,.61,-16.571,.12,2.51,.054,M.crimson)
    f.wall(k*3.4-1.16,3.12,k*3.4+1.16,3.655,-16.579,label(k<0?'tang':'conserve'))
    f.box(k*3.4,2.94,-16.75,2.83,.06,.32,M.iron)
    f.wall(k*3.4+1.15,3.12,k*3.4-1.15,3.655,-16.922,label('collection'))
  }
  f.wall(2.08,2.39,4.32,2.99,-28.756,label('audience'))
  f.box(3.2,2.31,-28.742,2.37,.77,.023,M.crimson)
  if(f.level<1)return
  for(const {u,v,a,b,h} of s.lights){
    f.box(u,3.72,v,.34,.148,.14,M.steel)
    const m=.244/(3.55-h),end=[u+(a-u)*m,3.52,v+(b-v)*m]
    f.rod([u,3.731,v],end,.096,M.black,6,.127)
    f.rod(end,[end[0],3.507,end[2]],.091,M.warm)
  }
  // Dark ceiling tracks, with a lower lit return at the wall.
  for(const x of [-5.09,1.45,5.11,10.99])f.box(x,3.763,-26.58,.102,.104,19.48,M.steel)
  for(const z of [-34.6,-30.44,-20.1,-10.44]){
    f.box(z< -16?3.2:0,3.786,z,z< -16?19.55:13.04,.079,.107,M.steel)
  }
  for(const k of sides){
    f.box(3.2,3.583,-26.75+9.57*k,19.31,.078,.088,M.brass)
    f.box(3.2,3.571,-26.75+9.57*k,19.31,.015,.056,M.warm)
    f.box(3.2+9.57*k,3.583,-26.75,.088,.078,19.29,M.brass)
    f.box(3.2+9.57*k,3.571,-26.75,.056,.015,19.29,M.warm)
  }
}

function panel(f,s){
  const {w,d,height}=s
  f.box(0,.34,0,w*2,height-.34,d*2,M.black)
  f.wall(-w+.11,1.76,-1.88,2.14,d+.008,label('palaces'))
  for(let j=0;j<3;j++){
    const x=j*1.67-1.05
    f.box(x,.89,d,1.563,1.56,.063,M.ochre)
    f.wall(x-.779,.89,x+.779,2.45,d+.034,M.plans[j])
  }
}

export function cabinet(f,s){
  const {w,d,work,height}=s
  if(work==='street')return street(f,s)
  if(work==='plans')return panel(f,s)
  const freestanding=work==='settlement'||work==='park'||work==='court'
  const width=2*w,depth=2*d,h=freestanding?.72:.83
  f.floor(-w-.102,-d-.032,w+.102,d+.097,.004,M.black)
  f.box(0,0,0,width-.13,.16,depth-.17,M.black)
  f.box(0,.16,0,width,h-.16,depth,M.lining)
  f.box(0,h-.042,0,width+.007,.042,depth+.007,M.steel)
  f.box(0,h,0,width-.044,.026,depth-.036,freestanding?M.paper:M.linen)
  if(freestanding){
    if(work==='court'){
      f.wall(-1.08,.31,1.08,.566,d+.008,label('court'))
      if(f.level>=1)court(f)
    }else if(f.level>=1)table(f,work==='park')
    return
  }
  f.box(0,h,-d+.036,width,height-h,.072,M.felt)
  f.box(0,height-.13,0,width,.13,depth,M.black)
  f.box(0,height-.145,d-.16,width-.16,.015,.051,M.warm)
  f.wall(-.91,.26,.91,.635,d+.008,label(work==='tiles'?'end':work))
  for(const k of sides){
    f.box(k*(w-.035),h,0,.07,height-h,depth,M.black)
    f.box(k*(w-.024),h,d,.038,height-h,.03,M.brass)
  }
  if(f.level<1)return
  f.box(0,height-.28,-d+.08,width-.16,.14,.026,M.crimson)
  works(f,work)
}
