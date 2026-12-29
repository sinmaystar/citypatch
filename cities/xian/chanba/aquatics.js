import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {sign} from './signs.js'
import {deck,water,board,basins,lane,starters} from './pool.js'

const {PI,sin,cos,abs,ceil}=Math
const aquaticsScreen=paint(0x354454,.83,36,.36)
const porcelain=paint(0xabc9d9,.49,18,.22)
const navy=paint(0x19577c,.32,18,.16)
const red=paint(0xe94434,.96,19),blue=paint(0x3261a2,.83,19)
const green=paint(0x26ab75,.83,19),yellow=paint(0xebc248,.91,19)

function facade(f,w,d){
  const u=w-4,z=d-4
  f.wall(-w,6.3,w,26.8,d,M.glass,[0,0,roundPanes(w),6],[.53,.53,.94,.94])
  f.wall(-w,26.8,w,30.15,d,M.alu)
  f.box(0,5.63,d-2.8,2*w,.67,5.6,M.edge)
  const end=d>w
  if(f.level>=0){
    const r=u-2.5,inner=z-2.5
    f.wall(-r,5.63,r,25.87,inner,M.glass,[0,0,roundPanes(r),6])
    f.box(0,5.58,inner,2*r,.19,.67,M.steel)
    for(const h of [9.01,15.7,21.17]){
      f.box(0,h,inner-.07,2*r,.193,.49,M.alu)
      f.box(0,h-.08,inner-.26,2*r,.069,.13,M.light)
    }
    const n=end?14:20
    for(let i=0;i<=n;i++){
      const x=r*(i*2/n-1)
      f.box(x,5.47,inner-.094,.57,20.38,.73,M.alu)
      if(f.level<1)continue
      for(const s of [-1,1]){
        f.beam(x,19,x+4.08*s,25.67,inner-.15,.34,.39,M.alu)
      }
    }
  }
  if(end){
    for(const side of [-1,1]){
      f.wall(6.5*side,-.3,(u-2.5)*side,5.63,z-2.5,M.door,[0,0,28,2])
      if(f.level>=0)f.box(side*6.64,deck,z-2.5,.42,5.5,.55,M.steel)
    }
    f.box(0,5.5,z-2.5,13,.17,.57,M.light)
    f.box(0,6.3,d+.5,21.2,4.58,.97,M.charcoal)
    f.wall(-10.58,6.3,10.58,10.83,d+1,sign('pool'))
  }else{
    f.wall(-u+2.5,-.3,u-2.5,5.63,z-2.5,M.door,[0,0,roundPanes(u),2])
  }
  const n=f.level<0?12:end?60:84
  for(let i=0;i<=n;i++){
    const x=w*(2*i/n-1),r=abs(x/w),width=f.level<0?1.1:.47+r*r*.22
    const y=6.3+(1-r**5)*(end?5.64:4.2)
    const p=x*(.947+.028*r)
    f.quad(M.silver,[p-width,y,d+.12],[p+width,y,d+.12],
      [x+width,30.15,d+2.08],[x-width,30.15,d+2.08],[0,0,3,1])
    if(f.level<0)continue
    for(const side of [-1,1]){
      const a=p+side*width,b=x+side*width
      f.quad(M.alu,[a,y,d],[a,y,d+.12],[b,30.15,d+2.08],[b,30.15,d])
    }
    if(f.level>=1&&i%2===0)f.rod([x,29.95,d+1.73],[p,y,d+.171],.061,M.light,4,.043,false)
  }
  f.box(0,29.76,d+1,2*w,.4,2.22,M.white)
  for(const side of [-1,1]){
    f.box(side*(w-2.5),5.36,d-2,5.03,24.79,4.15,M.alu)
    f.quad(M.silver,[side*(w-4),.02,d-6],[side*(w-14),.02,d-6],
      [side*(w-10),27,d+1.27],[side*w,27,d+1.27],[0,0,16,1])
  }
}

function roundPanes(w){return ceil(2*w/1.72)}

function roof(f){
  f.floor(-87,-62,87,62,30.13,M.membrane,[0,0,29,23])
  f.floor(-80.5,-55.5,80.5,55.5,25.8,M.slate)
  for(const end of [-1,1]){
    f.box(end*84.53,30.09,0,.71,.39,121,M.white)
    for(const side of [-1,1]){
      f.box(end*42.47,30.09,side*60.64,83.43,.55,.59,M.white)
      const x=end*65.22,z=side*28
      f.box(x,30.06,z,15.21,.33,37.72,M.slate)
      for(let i=0;i<6;i++){
        const u=x+3.57*(i%3-1),v=z+7.73*(i<3?1:-1)
        f.box(u,30.36,v,2.91,1.66,8.45,M.alu)
        if(f.level<0)continue
        f.box(u,31.96,v,2.99,.146,8.53,M.white)
        for(const w of [-2.02,2.02]){
          f.rod([u,32.1,v+w],[u,32.23,v+w],1.04,M.steel,9)
          if(f.level>0){
            f.box(u,32.196,v+w,.16,.084,2.06,M.alu)
            f.box(u,32.197,v+w,2.06,.084,.16,M.alu)
          }
        }
      }
      if(f.level<0)continue
      f.box(end*52,30.27,z,.82,.48,33.7,M.alu)
      f.box(end*51.74,30.76,side*11.5,26,.52,.72,M.alu)
      for(let i=0;i<6;i++){
        const u=end*(4.1+i*8.25)
        f.box(u,30.07,side*52.16,4.71,.42,2.32,M.alu)
        f.box(u,30.47,side*52.16,4.4,.052,1.91,M.steel)
      }
    }
  }
  if(f.level<0)return
  for(let x=-75;x<=75;x+=10){
    f.box(x,22.98,0,.43,.39,111,M.steel)
    f.box(x,25.41,0,.31,.24,111,M.steel)
    for(let i=-5;i<=5;i++){
      const z=i*10
      f.box(x,22.8,z,1.61,.19,2.36,M.alu)
      f.floor(x-.72,z-1.11,x+.72,z+1.11,22.77,M.flood)
      if(f.level<1)continue
      for(const side of [-1,1]){
        f.rod([x,23.08,z],[x,25.53,z+5*side],.13,M.alu,4,.13,false)
      }
    }
  }
  for(let i=-5;i<=5;i++)f.box(0,23.36,10*i,160,.14,.14,M.alu)
}

function stands(f){
  f.wall(-53,.08,53,1.16,-22,M.glass,[0,0,52,1])
  f.wall(-53,13.43,53,22.5,-46,M.glass,[0,0,46,3])
  for(const x of [-53,53]){
    f.quad(M.slate,[x,0,-22],[x,0,-46],[x,13.5,-46],[x,1.16,-22])
  }
  for(let i=0;i<10;i++){
    const x=10.6*(i-5),n=f.level<1?1:28
    for(let j=0;j<n;j++){
      const y=1.16+12.34*j/n,h=1.16+12.34*(j+1)/n
      const z=-22-24*j/n,d=-22-24*(j+1)/n
      const p=i%3===0?M.blue:M.azure
      if(n===1){
        f.quad(p,[x,y,z],[x+9.4,y,z],[x+9.4,h,d],[x,h,d],[0,0,19,28])
      }else{
        f.wall(x,y,x+9.4,h,z,p,[0,j,19,j+1],[.58,.58,1,1])
        f.floor(x,d,x+9.4,z,h,p,[0,j,19,j+1],[.95,.95,.55,.55])
      }
    }
    f.quad(M.tread,[x+9.4,1.16,-22],[x+10.6,1.16,-22],[x+10.6,13.5,-46],[x+9.4,13.5,-46])
    f.wall(x,13.6,x+10.6,14.5,-45.8,M.ribbon)
    if(f.level>=1){
      f.box(x+5.3,1.09,-22,10.6,.08,.11,M.stainless)
      f.box(x+5.3,1.16,-22,.084,.5,.084,M.steel)
    }
  }
}

function laneLine(f,z,p){
  const point=(x,t)=>[x,water+.056*cos(t*PI/3),z+.056*sin(t*PI/3)]
  for(const [a,b,s] of [[-36,-31,red],[-31,9,p],[9,14,red]]){
    for(let j=0;j<6;j++)f.quad(s,point(a,j),point(b,j),point(b,j+1),point(a,j+1),[0,0,b-a,1])
    if(f.level>=1){
      for(const x of [-21,-11,-1]){
        if(x<=a||x>=b)continue
        f.rod([x-.23,water,z],[x+.23,water,z],.059,M.rope,6,.059,false)
      }
    }
  }
}

function racing(f){
  for(let i=0;i<=10;i++){
    const k=abs(i-5)
    laneLine(f,2.5*(i-5),k<=1?yellow:k<4?blue:green)
    if(i===10)break
    const z=lane(i)
    for(const x of starters){
      f.box(x,deck,z,.42,.63,.44,M.alu)
      f.box(x,.742,z,1.04,.098,.61,blue)
      if(f.level>=1){
        f.box(x+(x<0?-.31:.31),.84,z,.21,.13,.61,M.white)
        f.box(x<0?-36.046:14.046,.28,z,.072,.171,.51,M.steel)
      }
    }
  }
  if(f.level<1)return
  for(const x of [-31,9]){
    f.rod([x,3.66,-13.2],[x,3.66,13.2],.013,M.white,4,.013,false)
    for(const z of [-13.2,13.2])f.rod([x,deck,z],[x,3.78,z],.046,M.steel,5)
    for(let j=0;j<50;j++){
      const z=j*.5-12.5,p=[x,3.37,z+.25]
      f.quad(j%2?blue:M.white,[x,3.66,z],[x,3.66,z+.41],p,p)
    }
  }
}

function diving(f){
  f.box(46.5,board-.57,0,9,.57,4.2,M.white)
  f.box(50,deck,0,2,board-.57-deck,4.2,M.alu)
  f.floor(42,-1.88,51,1.88,board+.014,blue)
  const face=f.batch.facade(f.frame.site,1)
  face.wall(-2.1,deck,2.1,board-.57,-48.977,porcelain,[0,0,4.2,9.4])
  face.box(0,.18,-48.901,3.17,8.12,.16,navy)
  face.wall(-1.47,7.14,1.47,7.884,-48.809,sign('ten'))
  face.box(0,board-.6,-41.962,4.19,.271,.11,navy)
  for(const v of [-1.73,1.73]){
    face.box(v,.16,-48.911,.094,8.37,.16,M.stainless)
    face.box(v,board-1.081,-47.67,.54,.52,2.73,M.alu)
    face.box(v,board-1.48,-48.01,.54,.42,1.98,M.alu)
    face.box(v,board-.601,-44.18,.047,.066,4.71,M.light)
  }
  if(f.level>0)for(let j=-3;j<=3;j++){
    const x=j*.324
    face.box(x,.23,-48.798,.074,6.29+.35*cos(j*1.9),.057,porcelain)
  }
  for(const sign of [-1,1]){
    f.box(49,deck,sign*6.7,4.4,6.1-deck,2.9,M.white)
    f.box(44,5.61,sign*6.7,5.6,.46,2.5,M.alu)
    f.floor(41.2,sign*6.7-1.14,48,sign*6.7+1.14,6.12,blue)
    face.wall(sign*6.7-1.38,.18,sign*6.7+1.38,5.6,-46.772,porcelain,[0,0,2.76,5.44])
    face.box(sign*6.7,5.61,-41.191,2.49,.204,.058,navy)
    for(const v of [-1.051,1.051]){
      face.box(sign*6.7+v,.19,-46.746,.25,5.39,.081,navy)
      for(let j=0;j<4;j++){
        f.box(43.4+j*1.47,6.05,sign*6.7+v,.061,.95,.066,M.stainless)
      }
      f.box(45.61,6.94,sign*6.7+v,4.45,.072,.078,M.steel)
    }
    const z=sign*2
    f.wall(43,board,51,board+.15,z,M.alu)
    f.quad(M.alu,[51,deck,z],[69,deck,z],[51,board,z],[51,deck,z])
    f.beam(43,board+1,51,board+1,z,.07,.092,M.steel)
    f.beam(51,board+1,69,deck+1,z,.07,.092,M.steel)
    if(f.level<1)continue
    for(let i=0;i<21;i++){
      const x=44+1.25*i,y=x<51?board:board+(deck-board)*(x-51)/18
      f.box(x,y,z,.071,1,.07,M.stainless)
    }
  }
  const n=f.level<1?1:56
  if(n===1){
    f.quad(M.steps,[69,deck,-2.1],[51,board,-2.1],[51,board,2.1],[69,deck,2.1])
  }else for(let i=0;i<n;i++){
    const a=69-18*i/n,b=69-18*(i+1)/n,y=deck+(board-deck)*i/n,h=deck+(board-deck)*(i+1)/n
    f.floor(b,-2.1,a,2.1,h,M.tread)
    f.quad(M.edge,[a,y,-2.1],[a,y,2.1],[a,h,2.1],[a,h,-2.1])
  }
}

function apron(f){
  const tile=(a,b,c,d)=>f.floor(a,b,c,d,deck,M.tile,[a,d,c,b])
  tile(-95,-69.5,-36,69.5)
  tile(14,-69.5,20,69.5)
  tile(45,-69.5,95,69.5)
  for(const {left:a,right:b} of basins){
    tile(a,-69.5,b,-12.5)
    tile(a,12.5,b,69.5)
    f.floor(a,-12.5,b,12.5,water,M.water,[a,12.5,b,-12.5])
    for(const z of [-12.5,12.5])f.wall(a,water,b,deck,z,M.alu)
    for(const x of [a,b]){
      f.quad(M.alu,[x,water,12.5],[x,water,-12.5],[x,deck,-12.5],[x,deck,12.5])
    }
  }
}

function display(f,x,y,w,h,screen){
  f.box(x,y-.24,78.29,w+.48,h+.48,.53,M.steel)
  f.wall(x+w/2,y,x-w/2,y+h,78,screen)
  for(const side of [-1,1]){
    const u=x+side*w*.42
    f.box(u,y+h,78.32,.23,25.8-y-h,.23,M.steel)
    f.box(u,y-.28,78.25,2.71,.084,.53,M.light)
  }
}

export function aquatics(batch,site){
  const f=batch.facade(site)
  roof(f)
  apron(f)
  for(let i=0;i<4;i++){
    const side=batch.facade(site,i)
    facade(side,i%2?62:87,i%2?87:62)
    if(f.level<0)continue
    if(i===3){
      // The diving platform stands on the finish line's sightline.
      // Hang a screen on either side to keep both captions in view.
      display(side,21,10.12,24,11.1,M.panel)
      display(side,-21,10.12,24,11.1,aquaticsScreen)
    }else if(i===1)display(side,0,7.2,26.16,12.19,M.panel)
    else stands(side)
  }
  if(f.level>=0){racing(f);diving(f)}
}

export function booth(f,{w,d,h}){
  f.box(0,-1.8,0,w,h+1.8,d,M.stone)
  f.box(0,h-.76,0,w+1.4,.74,d+1.4,M.alu)
  for(let i=0;i<4;i++){
    const side=f.batch.facade(f.frame.site,i),r=(i%2?d:w)/2,z=(i%2?w:d)/2
    side.wall(-r+.75,.84,r-.75,h-1.1,z+.019,M.glass,[0,0,roundPanes(r),2])
    if(f.level<0)continue
    side.box(0,h-1.07,z+.3,2*r,.18,.67,M.steel)
    side.box(0,h-1.22,z+.5,2*r-.3,.08,.09,M.light)
  }
}
