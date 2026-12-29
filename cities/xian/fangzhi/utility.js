import {P,mark} from './finish.js'

const {sin,cos,PI}=Math

// Three steam and dye lines span the service passage on a riveted rack.
export function pipes(batch,s){
  const g=batch.facade(s),{d,w}=s
  const half=d/2
  for(const dir of [-1,1]){
    const x=dir*w*.432
    g.box(x,4.46,0,.123,.17,d,P.iron)
    g.box(x,5.16,0,.092,.107,d,P.oxide)
    if(g.level<1)continue
    for(let j=0;j<8;j++){
      const z0=-half+j*d/8,z1=z0+d/8
      g.rod([x,4.54,z0],[x,5.19,z1],.055,P.steel,4,.055,false)
      g.rod([x,5.19,z0],[x,4.54,z1],.055,P.steel,4,.055,false)
    }
    g.box(0,4.41,dir*(half-.471),w,.28,.73,P.base)
    g.rod([0,3.65,dir*half],[0,4.43,dir*(half-1.24)],.142,P.steel,4)
  }
  for(let j=-1;j<=1;j++){
    const x=j*.48,r=j===-1?.182:j===1?.079:.133
    const p=j===1?P.patina:j===0?P.oxide:P.zinc
    g.rod([x,4.71+r,-half],[x,4.71+r,half],r,p,8,r,false)
    if(g.level<2)continue
    for(const v of [-2.74,0,2.74]){
      g.rod([x,4.71+r,v-.08],[x,4.71+r,v+.08],r+.029,P.steel,8)
      g.rod([x,4.71+r,v+.23],[x,4.71+r,v+.367],r+.004,j?P.ochre:P.paint,8,r+.004,false)
    }
  }
  if(g.level>0)for(let i=-2;i<=2;i++){
    g.box(0,4.59,i*1.37,w,.125,.173,P.steel)
  }
  if(!s.panel)return
  for(const side of [1,3]){
    const f=batch.facade(s,side)
    f.box(0,4.37,w/2-.031,4.81,1.05,.221,P.verdigris)
    f.wall(-2.28,4.46,2.28,5.331,w/2+.093,P.patina)
    mark(f,s.panel,0,4.551,w/2+.112,3.84,.667)
    if(g.level>0){
      f.box(0,5.39,w/2+.184,4.94,.099,.499,P.steel)
      f.box(0,5.354,w/2+.371,3.92,.04,.089,P.strip)
    }
  }
}

export function lines(batch,s){
  const g=batch.facade(s)
  for(const [y,p] of [[5.62,P.oxide],[5.96,P.verdigris]]){
    g.rod([-s.w/2,y,0],[s.w/2,y,0],.142,p,8)
    if(g.level<1)continue
    for(let i=-5;i<=5;i++){
      const x=i*12.3
      g.rod([x-.074,y,0],[x+.074,y,0],.193,P.steel,8)
      g.box(x,y-.186,-.247,.27,.106,.71,P.iron)
    }
  }
}

function scroll(g,x,z,h,i){
  // The spindles rise out of the basin at different angles.
  const r=.412,p=i%2?P.verdigris:P.rust
  const slope=i%2?.217:-.179
  const centre=y=>[x+slope*y,y,z]
  g.rod(centre(.48),centre(h),r,p,12)
  for(const y of [.64,h-.127])g.rod(centre(y),centre(y+.173),r*1.45,P.brass,12)
  if(g.level<1)return
  for(let k=0;k<18;k++){
    const a=k*PI/9
    const at=(t,y)=>[x+slope*y+cos(t)*.443,y,z+sin(t)*.443]
    const c=k%3===1?P.tan:P.paper
    g.quad(c,at(a,.823),at(a+.25,.823),at(a+.69,h-.131),at(a+.44,h-.131))
  }
}

// Raised stone basin. Jets leave the ends of the pipe at the rim and
// follow the same parabolic arc irrespective of the camera.
export function basin(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  g.box(0,-.952,0,s.w,1.41,s.d,P.granite)
  for(const sign of [-1,1]){
    g.box(0,.44,sign*(b-.146),s.w+.073,.211,.356,P.base)
    g.box(sign*(a-.146),.44,0,.356,.21,s.d-.619,P.base)
    if(g.level>0)for(let j=-3;j<=3;j++)g.box(j*2.12,.371,sign*(b+.042),.462,.065,.055,P.lamp)
  }
  g.floor(-a+.283,-b+.283,a-.283,b-.283,.526,P.water)
  for(let i=-1;i<=1;i++)scroll(g,i*2.842,i*.492,3.61-Math.abs(i)*1.145,i)
  if(g.level<1)return
  for(const dir of [-1,1]){
    const x=dir*(a-.623)
    g.rod([x,.412,0],[x,1.76,0],.214,P.rust,12)
    g.rod([x+dir*.213,1.58,0],[x-dir*.611,1.58,0],.177,P.oxide,12)
    const at=t=>[x-dir*(.61+2.12*t),1.581-1.133*t*t,0]
    for(let j=0;j<12;j++){
      g.rod(at(j/12),at((j+1)/12),.097,P.stream,7,.097,false)
    }
    if(g.level===2){
      for(let j=0;j<14;j++){
        const t=j*PI/7
        const x=at(1)[0],r=.33+.19*sin(t*5)
        g.rod([x,.521,0],[x+r*cos(t),.627+.126*cos(t*3),r*sin(t)],.044,P.stream,5,.011)
      }
    }
  }
}
