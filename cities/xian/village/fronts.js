import {compressor} from './domestic.js'
import {words,board,poster} from './lettering.js'
import {p,cladding} from './palette.js'
import {eaves,shopHeight} from './plan.js'

const {round,max}=Math
const doors=[p.jade,p.walnut,p.lead,p.iron,p.plum,p.teal]
const intercom=[p.frame,p.jade,p.blue]

function safe(g,x,y,z,w,h,tone){
  g.wall(x-w*.5,y,x+w*.5,y+h,z+.014,tone)
  g.wall(x-w*.5+.04,y+.038,x+w*.5-.04,y+h-.053,z+.025,p.glass,[0,0,3,1.32])
  g.wall(x-w*.5,y,x+w*.5,y+h,z+.109,p.grille,[0,0,w*7.,h*1.8])
  for(const k of [-1,1])g.box(x+k*(w*.5-.015),y,z+.056,.043,h,.127,p.lead)
  g.floor(x-w*.5-.071,z,x+w*.5+.071,z+.182,y,p.stone)
  g.floor(x-w*.5-.063,z,x+w*.5+.063,z+.168,y+h,p.lead)
}

function meter(g,x,z,seed){
  g.box(x,1.364,z+.074,.391,.422,.178,intercom[seed%3])
  g.wall(x-.117,1.566,x+.117,1.726,z+.168,p.shade)
  g.box(x-.127,1.394,z+.17,.064,.056,.051,p.red)
  g.rod([x,1.776,z+.079],[x,2.867,z+.079],.017,p.cable,4,.017,false)
  g.rod([x,2.864,z+.079],[x+.065,2.946,z-.018],.017,p.cable,4,.017,false)
  g.rod([x,1.366,z+.069],[x-.09,1.046,z-.005],.031,p.lead,5,.031,false)
}

function gate(g,x,z,w,seed){
  const a=w*.5,tone=doors[seed%doors.length]
  const n=w>1.46?2:1,h=2.264+.138*(seed%4),sign=seed%7
  g.box(x,-.239,z+.057,w+.174,.354,.281,p.stone)
  g.box(x,.071,z+.028,w+.196,h,.086,tone)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    g.wall(u-a/n+.019,.119,u+a/n-.019,h,z+.077,p.lead)
    g.wall(u-a/n+.038,.138,u+a/n-.038,h-.02,z+.085,tone)
    const c=u-a/n+.109,r=u+a/n-.109
    g.wall(c,.31,r,1.024,z+.092,p.walnut)
    g.wall(c+.029,.336,r-.029,.984,z+.103,tone)
    g.wall(c,1.209,r,h-.147,z+.096,p.shade,[0,0,2,2.32])
    g.wall(c,1.209,r,h-.147,z+.108,p.grille,[0,0,6,3])
    const edge=i?c+.024:r-.024
    g.box(edge,1.074,z+.122,.039,.227,.073,p.chrome)
  }
  if(seed%5!==2){
    const reach=.451+.13*(seed%4)
    g.box(x,h+.064,z+reach*.5,w+.498,.145,reach+.029,seed%3?p.stone:p.iron)
    g.box(x,h+.036,z+.187,.492,.047,.074,p.strip)
    if(seed%2)for(const i of [-1,1]){
      const u=x+i*(a+.123)
      g.rod([u,h-.328,z],[u,h+.095,z+reach*.879],.019,p.lead,5,.019,false)
    }
  }
  if(sign===2||sign===3){
    const suffix=sign===2?'luck':'family'
    for(const dir of [-1,1]){
      const u=x+(a+.166)*dir
      words(g,dir<0?'fortune':suffix,u,.35,z+.014,.151,1.799)
    }
    words(g,'welcome',x,h+.235,z+.012,.954,.19)
  }else if(sign===0||sign===4){
    const key=sign?'beds':'vacant'
    g.box(x,h+.257,z+.009,1.282,.373,.032,board(key))
    words(g,key,x,h+.292,z+.036,1.213,.319)
  }else if(sign===1)words(g,'latch',x,1.318,z+.117,.646,.214)
}

function shutter(g,x,z,w,seed){
  const h=2.49+.094*(seed%4)
  g.wall(x-w/2,-.097,x+w/2,h,z+.028,p.shutter)
  for(const side of [-1,1])g.box(x+side*w*.5,-.194,z+.042,.094,h+.211,.11,p.lead)
  g.box(x,.063,z+.039,w,.087,.079,p.iron)
  g.box(x,h-.063,z+.062,w+.142,.153,.214,p.frame)
  g.box(x,.112,z+.077,.214,.128,.079,p.black)
  if(seed%7===5)words(g,'keepout',x,1.077,z+.076,.826,.247)
}

// These bays describe doors into closed buildings. Open shops and
// the stair have their own interior walls, lintels and thresholds.
function serviceWall(g,s,left,right,z){
  const shoe=s.trade==='buns'
  const tone=shoe?p.tile:p.brick
  g.wall(left,-.684,right,shopHeight,z,tone,undefined,[.672,.672,1,1])
  g.wall(left,-.653,right,.637,z+.012,p.cement)
  if(s.trade==='fruit')return
  const x=right-(shoe?1.751:2.147)
  safe(g,x,1.967,z,1.693,.838,p.lead)
  g.box(x,2.844,z+.172,2.01,.119,.36,p.cement)
  if(g.level<2)return
  if(shoe){
    words(g,'leather',x,1.418,z+.013,1.087,.278)
    for(const sign of [-1,1]){
      const u=x+sign*.758
      g.box(u,.994,z+.073,.047,.893,.147,p.rust)
      g.box(u,1.827,z+.146,.051,.042,.271,p.chrome)
      g.box(u,1.08,z+.046,.241,.096,.136,p.wood)
    }
  }else{
    g.box(x,1.653,z+.076,1.487,.057,.157,p.lead)
    g.box(x-.379,1.703,z+.094,.324,.052,.093,p.white)
    g.box(x-.379,1.753,z+.094,.168,.058,.079,p.teal)
    g.rod([x+.439,1.707,z+.079],[x+.439,1.92,z+.079],.063,p.blue,7,.044)
  }
}

function entrance(g,s,i,left,right,z,seed){
  const width=right-left,x=(left+right)*.5
  const shop=s.trade&&i===0
  const tone=seed%5===1?p.brick:seed%3?cladding(s.seed):p.plaster
  g.wall(left,-.931,right,shopHeight,z,tone,undefined,[.791,.791,.985,.985])
  g.wall(left,-.919,right,.412,z+.005,p.cement)
  const bays=max(1,round(width/(shop?3.63:3.11)))
  const bay=width/bays,door=seed%bays
  for(let j=0;j<bays;j++){
    const u=left+(j+.5)*bay
    if(shop&&((seed+j)%4===1||s.trade==='repair')||!shop&&j!==door&&(seed+j*11)%7===4){
      shutter(g,u,z,bay-.421,seed)
    }else if(shop&&j!==door){
      safe(g,u,.406,z,bay-.284,2.201,p.frame)
    }else if(j===door&&(i%2===0||seed%3)){
      const w=Math.min(bay-.755,[1.267,1.653,1.943,1.386][seed%4])
      gate(g,u,z,w,seed)
      if(g.level>1&&bay>w+1.002&&seed%7!==2&&seed%7!==3)meter(g,u+(bay+w)*.249,z,seed)
    }else if((seed+7*j)%11!==1){
      safe(g,u,.94+.17*(j%3),z,bay*.658,1.463,seed%3?p.white:p.lead)
    }else{
      const key=seed%2?'notice':'post'
      const count=Math.max(3,Math.min(5,round(bay*1.21)))
      g.box(u,.983,z+.034,bay*.641,1.012,.083,p.lead)
      g.wall(u-bay*.316,1.017,u+bay*.316,1.946,z+.084,p.plaster)
      words(g,key,u,1.731,z+.096,1.11,.223)
      const span=bay*.582/count
      for(let k=0;k<count;k++){
        const v=u+span*(k-(count-1)/2)
        poster(g,(seed+k*3)%8,v,1.194-.034*((k+seed)%4),z+.097,span-.031)
      }
    }
  }
  if(width>3.56&&g.level>1){
    const u=x+(width*.5-.069)*(seed%2===0?-1:1)
    g.rod([u,-.096,z+.068],[u,shopHeight,z+.068],.052,p.stone,6,.052,false)
  }
}

function rack(g,x,y,z,w,seed){
  const a=w*.5,h=1.883
  const d=.248+.079*(seed%3)
  g.floor(x-a,z,x+a,z+d,y,p.stone)
  g.wall(x-a,y-.053,x+a,y+.023,z+d,p.cement)
  g.wall(x-a,y,x+a,y+h,z+d,p.grille,[0,0,round(w*7.68),5])
  for(const end of [x-a,x+a]){
    g.quad(p.grille,[end,y,z],[end,y,z+d],[end,y+h,z+d],[end,y+h,z],[0,0,3,5])
  }
  const cover=seed%4===2?p.blue:seed%3?p.lead:p.rust
  g.quad(cover,[x-a-.077,y+h,z+d+.104],[x+a+.077,y+h,z+d+.104],
    [x+a+.077,y+h+.115,z],[x-a-.077,y+h+.115,z])
  g.wall(x-a-.081,y+h-.048,x+a+.081,y+h+.012,z+d+.105,cover)
  if(seed%3===1){
    const tone=[p.denim,p.quilt,p.cotton,p.linen,p.cloth][seed%5]
    const v=z+d-.029
    g.wall(x-a+.106,y+.26,x-.051,y+h-.281,v,tone)
    g.wall(x+.095,y+.483,x+a-.191,y+h-.281,v,p.sheet)
    g.rod([x-a,y+h-.275,v],[x+a,y+h-.275,v],.016,p.steel,4,.016,false)
  }
}

function fittings(g,s,i,left,right,z,bays,seed){
  const a=g.frame.w*.5,span=a*2/bays
  const side=g.frame.i%2
  if(i===2&&s.shop?.through)return
  if(i===0&&s.trade&&s.street||!side&&seed%4===2)return
  for(let j=0;j<bays;j++){
    const x=(j+.5)*span-a
    if(x-.457*span<left||x+.457*span>right)continue
    const unit=(seed+107*j)%31
    if(unit%5===0)continue
    const floor=1+unit%(s.n-1)
    if(unit%2&&span>2.19)compressor(g,x+.134,eaves(floor)+.055,z)
    for(let k=1;k<s.n;k++){
      if((unit+k*7)%6<3&&!s.street)rack(g,x,eaves(k)+.551,z,span*.713,seed+11*k+j)
    }
  }
  if(i===0&&s.trade||right-left<1.51||seed%4===3)return
  const x=seed%2?left+.196:right-.188
  const tone=seed%3?p.plaster:p.rust
  g.rod([x,-.164,z+.098],[x,s.h+.31,z+.098],.066,tone,7,.066,false)
  g.rod([x,s.h+.309,z+.099],[x,s.h+.312,z-.061],.074,tone,6,.074,false)
  for(let k=1;k<s.n;k++)g.box(x,eaves(k)+.176,z+.073,.135,.081,.219,p.lead)
}

export function frontage(g,s,opening){
  const {i}=g.frame,a=g.frame.w/2,z=g.frame.d/2+(s.flat?.009:0)
  const bays=max(1,round(a*2/3.18)),seed=s.seed+i*173,phase=seed%139
  const wall=g.level<0?cladding(seed,1):seed%13===1?p.oldWall:cladding(s.seed,7)
  // Party walls have no exterior services. A short neighbour can
  // expose a portion at the back of a lot, beside a courtyard.
  const overlap=s.neighbours[i]
  const left=-a+(i===3?overlap:0),right=a-(i===1?overlap:0)
  if(!opening){
    if(g.level<1||right-left<2.28)g.wall(-a,-.93,a,shopHeight,z,wall,[phase,-.93/shopHeight,phase+bays,1])
    else{
      if(overlap>0)g.wall(-a,-.93,a,shopHeight,z-.012,p.cement)
      if(s.street&&overlap>0)serviceWall(g,s,left,right,z)
      else entrance(g,s,i,left,right,z,seed)
    }
  }
  g.wall(-a,shopHeight,a,s.h,z,wall,[phase,1,phase+bays,s.n])
  g.wall(-a,s.h,a,s.h+.36,z,p.cement)
  if(g.level<1||right-left<.103)return
  if(g.level>1)fittings(g,s,i,left,right,z,bays,seed)
  if(i%2===0){
    g.box(0,s.h+.294,z+.027,a*2,.082,.137,p.plaster)
    const skirt=seed%7===4?p.brick:seed%5===3?p.blue:p.cement
    for(let j=1;j<s.n;j++){
      const y=eaves(j),h=seed%4===0?.263:.111
      g.wall(-a+.043,y-h,a-.043,y+.032,z+.013,skirt)
    }
  }
}
