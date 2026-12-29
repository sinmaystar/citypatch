import {GLASS,METAL,LIT,CABIN} from './material.js'
const {sin,cos,PI}=Math

const livery=[0x196081,0xaa342e,0x843454,0x4a607e,0x146055]
const white=0xe3e2dc,grey=0x9ea4a3,black=0x1c2226
const sections=[
  [34,.18,3.73],[35,.87,3.77],[37.1,1.61,3.99],[39.5,1.99,4.11],
  [62,1.99,4.11],[65,1.84,4.21],[68.4,1.256,4.61],[72,.315,5.12]
]

// The passenger aircraft are parked scenery. Positive longitudinal
// distances go from the terminal wall out towards the tail.
export function stand(m,d){
  const near=m.level>=0,high=m.level>0
  const paint=livery[d.i%livery.length]
  function p(x,y,z){
    return [d.u+d.a*x-d.b*z,y,d.v+d.b*x+d.a*z]
  }
  function barrel(start,end,r,R,c,h,z,style=METAL,n=8){
    let a,b
    for(let j=0;j<=n;j++){
      const theta=2*PI*j/n
      const u=sin(theta),v=cos(theta)
      const l=p(start,h+r*u,z+v*r),q=p(end,h+R*u,z+v*R)
      if(j)m.quad(style,c,a,l,q,b)
      a=l
      b=q
    }
  }
  function cabin(x,y,v,w,h,a,c){
    for(const s of [-1,1]){
      m.quad(METAL,c,p(x,y,v+a*s),p(x+w,y,v+a*s),p(x+w,y+h,v+a*s),p(x,y+h,v+a*s))
    }
    m.quad(0,c,p(x,y+h,v-a),p(x+w,y+h,v-a),p(x+w,y+h,v+a),p(x,y+h,v+a))
    m.quad(0,c,p(x,y,v+a),p(x+w,y,v+a),p(x+w,y,v-a),p(x,y,v-a))
    m.quad(0,c,p(x+w,y,v+a),p(x+w,y,v-a),p(x+w,y+h,v-a),p(x+w,y+h,v+a))
  }
  const {stop}=d
  const cyan=0xc1c7c2
  if(near){
    m.beam(0x797f81,p(9,-.145,5.59),p(9,20.75,5.59),.29,.168,METAL,6)
    m.beam(0x596366,p(9,20.36,3.84),p(9,20.36,7.36),.21,.21,METAL,4)
    for(let j=-1;j<=1;j++){
      const v=5.59+j*1.11
      cabin(8.8,20.11,v,.76,.75,.444,black)
      m.quad(LIT,0xffe5bd,p(9.57,20.22,v-.37),p(9.57,20.22,v+.37),
        p(9.57,20.78,v+.37),p(9.57,20.78,v-.37))
    }
    const base=-.048
    const stripe=(x0,z0,x1,z1,w,c,y=base)=>{
      const k=w/Math.hypot(x1-x0,z1-z0)
      const a=(z1-z0)*k,b=(x0-x1)*k
      m.quad(0,c,p(x0-a,y,z0-b),p(x1-a,y,z1-b),p(x1+a,y,z1+b),p(x0+a,y,z0+b))
    }
    stripe(7,-.39,stop,-.39,.149,0xc09930)
    stripe(7,.39,stop,.39,.149,0xc09930)
    if(d.jet){
      for(const s of [-1,1]){
        stripe(24,6.6*s,42,20*s,.104,0xb74731)
        stripe(42,20*s,71,20*s,.104,0xb74731)
        for(let x=39;x<=69;x+=3.5)stripe(x,19*s,x+2.06,19*s,.102,cyan)
      }
      stripe(27,0,86,0,.185,0x675a2f)
      stripe(27,0,86,0,.079,0xd1a844,base+.009)
      for(const x of [36.8,39.6,42.4])stripe(x,-1.6,x,1.6,.106,0xd1962e,base+.01)
    }
  }
  cabin(-.34,4.79,0,stop+.34,3.16,1.524,0x999e9f)
  if(near){
    for(const s of [-1,1]){
      m.quad(GLASS,0x486369,p(1,5.6,s*1.562),p(stop,5.6,s*1.562),
        p(stop,7.62,s*1.562),p(1,7.62,s*1.562),stop,2.2)
    }
    m.beam(grey,p(stop-2.05,0,0),p(stop-2.05,4.86,0),.61,.52)
    cabin(stop-.94,4.66,0,1.95,3.51,1.78,grey)
    if(!d.jet)cabin(stop,4.83,0,4.18,2.84,1.37,black)
  }
  if(!d.jet)return
  if(near){
    const a=p(stop,6.16,0),b=p(38.96,5.39,2.86)
    m.beam(0xa3a7a7,a,b,2.051,1.803,METAL,4)
    cabin(37.4,4.21,2.37,2.8,2.49,1.061,0x464841)
  }
  let before
  const n=high?16:near?10:6
  const rows=near?sections:sections.filter((_,i)=>i!==1&&i!==2&&i!==5)
  for(const [x,r,h] of rows){
    const row=[]
    for(let k=0;k<n;k++){
      const angle=2*PI*k/n
      row.push(p(x,h+sin(angle)*r,cos(angle)*r))
    }
    if(before)for(let k=0;k<n;k++){
      const j=(k+1)%n
      const c=x>67?paint:k<n/2?white:k<n*.63||k>n*.87?0xd5d8d5:0xb3b9ba
      m.quad(METAL,c,before[k],row[k],row[j],before[j])
    }
    before=row
  }
  for(const s of [-1,1]){
    const q=(x,y,z)=>p(x,y,s*z)
    if(near){
      m.quad(CABIN,white,q(40.6,4.22,2.007),q(62,4.22,2.007),q(62,5.04,1.869),q(40.6,5.04,1.869),21.4)
      m.quad(0,paint,q(42.3,3.43,1.914),q(62,3.43,1.914),q(62,3.63,1.955),q(42.3,3.63,1.955))
      m.quad(0,0x283b46,q(35.69,4.44,.042),q(36.38,4.49,1.17),q(37.34,5.039,1.29),q(36.49,5.114,.042))
      m.quad(0,0x283b46,q(36.45,4.46,1.206),q(37.819,4.494,1.72),q(37.99,4.99,1.514),q(37.38,5.04,1.319))
    }
    const root=q(47,3.08,1.44),tip=q(57.16,4.78,17.1)
    const end=q(59.3,4.79,17.24),aft=q(56.94,3.09,1.46)
    m.quad(METAL,0xb3bbbe,root,tip,end,aft)
    const lip=q(49.22,2.62,1.74)
    m.quad(METAL,grey,root,lip,end,tip)
    m.quad(METAL,grey,lip,aft,end,null)
    m.quad(METAL,paint,tip,end,q(59.73,6.58,17.86),q(58.9,6.59,17.79))
    m.quad(METAL,white,q(65,5,1.253),q(70,6,6.57),q(71.89,6,6.57),q(69.97,5,1.241))
    m.quad(METAL,paint,q(62.84,5.79,.42),q(68.86,11.69,.08),q(71.03,11.69,.08),q(70.41,5.23,.42))
    m.quad(METAL,0xf2c573,q(67.1,9.84,.234),q(68.46,10.617,.17),q(70.81,10.619,.17),q(70.73,9.85,.231))
    if(near){
      m.beam(grey,q(48.68,2.91,5.91),q(51.61,3.658,5.91),.476)
      barrel(47.3,50.33,1.17,1.251,paint,1.94,s*5.92)
      barrel(50.33,51.81,1.251,.853,grey,1.94,s*5.92)
      barrel(47.31,47.11,1.171,.992,0xb6bfbf,1.94,s*5.92)
      barrel(47.12,47.7,.996,.019,black,1.94,s*5.92,0,12)
      barrel(51.81,51.65,.853,.01,black,1.94,s*5.92)
      m.beam(grey,q(54.23,.49,2.53),q(54.23,2.96,2.53),.172)
      m.beam(black,q(54.23,.388,2.16),q(54.23,.388,2.98),.468)
      m.beam(black,q(39.8,.36,.013),q(39.8,.36,.424),.442)
      m.beam(black,q(39.8,.35,.192),q(39.8,2.37,.192),.122)
      m.beam(s<0?0x23d995:0xc02125,tip,q(57.48,4.81,17.21),.113,.096,LIT,4)
    }
  }
}
