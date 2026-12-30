import {point,box} from '../passage/stairs.js'

// Original copper landscapes. Recessed panels sit between the red frieze
// and dark skirting on both sides of each angled gallery.
function relief(k,f,t,base,w,phase){
  const p=(x,h,d)=>point(f,t+x,-d,base+h)
  const sheet=(colour,x,y,width,height,d=.124)=>{
    k.rail.face(colour,p(x-width/2,y-height/2,d),p(x+width/2,y-height/2,d),
      p(x+width/2,y+height/2,d),p(x-width/2,y+height/2,d))
  }
  const y=1.566
  box(k.rail,0x392924,f,t,-.06,base+y,w,1.93,.118)
  sheet(0xb99060,0,y,w-.073,1.873)
  sheet(phase%2?0x8d4a36:0x875035,0,y,w-.143,1.787,.128)
  const sun=phase%2?2.12:-2.74
  for(let i=0;i<23;i++){
    const q=j=>p(sun+.338*Math.cos(j*2*Math.PI/23),1.966+.338*Math.sin(j*2*Math.PI/23),.131)
    k.rail.face(0xffd780,p(sun,1.966,.131),q(i),q(i+1))
  }
  for(let j=0;j<3;j++){
    const d=.135+j*.013
    const copper=[0xc49060,0x92593d,0x473831][j]
    const x=i=>(i/47-.5)*(w-.212)
    const a=i=>i*.34+phase*7.52+j*2.46
    const h=i=>1.597+.275*Math.cos(a(i))+.095*Math.sin(a(i)*2.278)-.25*j
    for(let i=0;i<47;i++){
      const u=x(i),v=x(i+1)
      k.rail.face(copper,p(u,.71,d),p(v,.71,d),p(v,h(i+1),d),p(u,h(i),d))
      k.rail.face(0xe1bc86,p(u,h(i),d),p(v,h(i+1),d),p(v,h(i+1)+.021,d),p(u,h(i)+.021,d))
    }
  }
  const u=phase%2?-1.21:1.02
  for(const dir of [-1,1]){
    sheet(0x40312b,u+dir*.456,1.246,.656,.534,.17)
    for(let i=0;i<6;i++)sheet(0x40312b,u+dir*(.082+i*.117),1.554,.068,.095,.174)
  }
  sheet(0x503b2f,u,1.751,1.059,.366,.172)
  for(const h of [1.63,1.814,1.998]){
    const a=1.03-(h-1.6)*.72
    for(const s of [-1,1]){
      k.rail.face(0x322d29,p(u,h-.078,.18),p(u+s*a*.72,h-.064,.18),p(u+s*a,h+.101,.18),p(u,h+.106,.18))
      k.rail.face(0xe5bb70,p(u,h-.085,.184),p(u+s*a*.72,h-.071,.184),p(u+s*a,h+.097,.184),p(u,h-.05,.184))
    }
  }
  for(const h of [.534,2.594])box(k.light,0xffdea5,f,t,-.115,base+h,w-.21,.041,.083)
}

export function reliefs(hall,k){
  let phase=0
  for(const f of hall.walls){
    if(f.len<34||Math.abs(f.dz)<.47)continue
    const n=2
    for(let i=0;i<n;i++)relief(k,f,(i+.5)*f.len/n,hall.base,12.33,phase++)
  }
}
