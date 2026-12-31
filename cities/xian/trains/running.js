import {ENAMEL,VENT} from './paint.js'
import {heightOfCar,lengthOfCab} from './body.js'

const {sin,cos,PI}=Math
const shadow=0x25282b,iron=0x3b4041,sheen=0x8a8c89,insulator=0x794539

// The rail crown is the origin. The flange sits inside a 1435 mm gauge.
function wheel(m,x,side,r){
  const inner=.654*side,edge=.785*side,hub=.801*side
  const pt=(a,z,q)=>[x+cos(a)*q,r+sin(a)*q,z]
  for(let i=0;i<14;i++){
    const a=PI*i/7-PI/2,b=PI*(i+1)/7-PI/2
    m.face(pt(a,edge,r),pt(b,edge,r),pt(b,inner,r),pt(a,inner,r),0,sheen,1,1,side<0)
    m.face(pt(a,edge,r),pt(a,hub,r*.73),pt(b,hub,r*.73),pt(b,edge,r),0,iron,1,1,side>0)
    m.face(pt(a,hub,.73*r),pt(b,hub,.73*r),[x,r,hub],null,0,shadow,1,1,side<0)
    m.face(pt(a,inner,r+.028),pt(b,inner,r+.028),[x,r,inner],null,0,iron,1,1,side>0)
  }
}

function bogie(m,x,{express,power}){
  const half=power?1.45:express?1.25:1.3
  const r=power?.625:express?.46:.458
  m.slab(x,0,half*2+.56,1.354,.266,.859,shadow)
  for(const s of [-1,1]){
    m.slab(x,s*.95,half*2+.435,.293,r-.076,r+.24,iron)
    m.slab(x,s*1.103,1.21,.27,r-.14,r+.385,shadow)
    m.slab(x,s*1.175,1.057,.234,r-.083,r+.192,iron)
    for(const dir of [-1,1]){
      const u=x+half*dir
      wheel(m,u,s,r)
      m.slab(u,s*1.097,.378,.228,r-.124,r+.155,shadow)
      m.facing(u,s*1.217,.173,r-.072,r+.072,s,sheen)
      m.beam([u,r+.09,s*1.23],[x,r-.014,s*1.23],.076,0x555452)
      m.slab(u+dir*.284,s*.941,.247,.19,r+.07,r+.401,0x797874,VENT)
    }
  }
}

export function underframe(m,car){
  const r=car.length*.5,w=car.width*.5
  const left=-car.separation/2,right=-left
  bogie(m,left,car)
  bogie(m,right,car)
  if(car.end){
    const lo=right-2,hi=r-(car.express?.936:.57)
    const frac=car.power?.8:car.express?.59:.714
    const edge=(x,s,y)=>[x,y,s*w*(1.-frac*Math.max(0,(x-lo)/(hi-lo))**2)]
    for(const s of [-1,1]){
      for(let i=0;i<8;i++){
        const a=lo+(hi-lo)*i/8,b=lo+(hi-lo)*(i+1)/8
        const base=i<3?.565:.305
        m.face(edge(a,s,base),edge(b,s,base),edge(b,s,.767),edge(a,s,.767),ENAMEL,i<3?shadow:iron,1,1,s<0)
      }
    }
    m.slab(hi-.551,0,1.102,1.24,.345,.878,iron)
  }
  m.slab(0,0,car.separation-3.96,car.width-.167,.254,.715,0x53595c,ENAMEL)
  for(const s of [-1,1]){
    m.facing(0,s*(w-.077),car.separation-4.05,.292,.644,s,0x55595c,VENT)
    for(let j=0;j<4;j++){
      const p=(j/3-.5)*(car.separation-4.24)
      m.facing(p,s*(w-.061),.056,.293,.646,s,0x686967)
    }
    if(!car.end||s<0)m.slab(s*(r-1.151),0,2.216,2.482,.398,.95,iron)
  }
  for(const s of car.end?[-1]:[-1,1]){
    const j=car.inset/3
    m.slab(s*(r+car.inset*.5),0,car.inset+.008,2.659,.811,3.687,shadow)
    for(let i=0;i<3;i++){
      m.slab(s*(r+(i+.49)*j),0,j*.53,2.822,.814,3.824,0x434746)
    }
    m.slab(s*(r+car.inset*.5),0,car.inset,.768,.572,1.039,iron)
  }
}

// The arms stay folded under the station roofs.
function collector(m,x,h){
  for(const s of [-1,1]){
    for(const d of [-1,1])m.post(x+.804*d,s*.563,h-.044,h+.194,.078,insulator)
    m.beam([x+.806,h+.178,s*.48],[x-1.597,h+.428,s*.21],.081,iron)
    m.beam([x-1.597,h+.428,s*.21],[x+.418,h+.56,s*.31],.056,0x573837)
    m.beam([x+.288,h+.595,s*.871],[x+.288,h+.536,s*1.081],.051,shadow)
    m.slab(x+.414+s*.137,0,.074,1.81,h+.572,h+.62,iron)
  }
  m.slab(x,0,1.977,1.23,h+.146,h+.213,iron)
}

export function roof(m,car){
  const r=car.length*.5,h=heightOfCar(car)
  const air=car.power?h+.045:car.express?h+.12:h+.221
  const centres=car.power?[1.5]:car.end?[-4.512]:[-5.837,5.837]
  for(const x of centres){
    m.slab(x,0,3.626,1.661,h-.126,air,car.express?0x979fa9:0x535c60,ENAMEL)
    for(const s of [-1,1]){
      m.facing(x,.835*s,3.485,h-.019,air-.007,s,0x666767,VENT)
      m.flat(x+.858*s,0,1.236,1.235,air+.006,0x33393c,VENT)
    }
  }
  if(car.power)collector(m,-4.045,h-.16)
  if(car.express&&(car.number===3||car.number===6))collector(m,0,h)
  const end=r-(car.end?lengthOfCab(car):0)
  if(end-r< -4)return
  for(const s of [-1,1])m.slab((end-r)*.5,s*.944,r+end-.521,.065,h-.091,h-.024,0x879099)
}
