import {p} from './palette.js'
import {contact} from './contact.js'

export function solar(g,x,y,z,wide=true,ground=p.floor){
  const a=wide?1:.617,n=wide?15:9
  const header=z-.589,base=z+.718
  g.rod([x-a-.08,y+1.383,header],[x+a+.08,y+1.383,header],.23,p.chrome,10)
  g.box(x,y+.114,base,a*2+.043,.146,.137,p.steel)
  for(const dir of [-1,1]){
    const u=x+dir*(a-.066)
    if(g.level>=2&&ground)for(const v of [header,base])contact(g,ground,u,v,.062,.063,y,.109)
    g.box(u,y,header,.062,1.379,.063,p.frame)
    g.box(u,y,base,.062,.226,.063,p.frame)
    g.rod([u,y+1.36,header],[u,y+.119,base],.051,p.lead,5,.051,false)
  }
  if(g.level<2){
    g.quad(p.tube,[x-a,y+.224,base],[x+a,y+.224,base],[x+a,y+1.387,header],[x-a,y+1.387,header])
    return
  }
  for(let i=0;i<n;i++){
    const u=x+a*(2*i+1-n)/n
    g.rod([u,y+.216,base],[u,y+1.392,header],.053,p.tube,6,.053,false)
  }
  const edge=x+a+.079
  g.rod([edge,y+1.335,header],[edge,y,header],.026,p.plaster,5,.026,false)
  for(const dir of [-1,1]){
    const u=x+dir*(a+.081)
    g.rod([u,y+1.383,header],[u+dir*.023,y+1.383,header],.219,p.blue,9)
  }
}

function cloth(g,x,y,z,w,h,tone,shirt){
  const n=6,deep=z-.026
  for(let i=0;i<n;i++){
    const left=x+w*(i/n-.5),right=left+w/n
    const fold=t=>z+.039*Math.cos(t*2.572)
    const low=t=>y-h+.036*Math.cos(t*2.734)
    g.quad(tone,[left,low(i),fold(i)],[right,low(i+1),fold(i+1)],[right,y,deep],[left,y,deep])
    if(!shirt)g.quad(tone,[left,y,deep],[right,y,deep],[right,y-h*.37,z-.106],[left,y-h*.37,z-.106])
  }
  if(shirt)for(const side of [-1,1]){
    const u=x+side*w/2,v=u+side*.159
    g.quad(tone,[u,y,deep],[v,y-.145,z],[v-.053*side,y-.315,z+.027],[u,y-.246,z-.017])
    g.rod([x,y+.144,deep],[u,y,deep],.013,p.black,4,.013,false)
  }
  for(const side of [-1,1])g.box(x+side*w*.409,y-.05,deep,.036,.088,.058,p.red)
}

export function rack(g,x,y,z,w,seed,ground=p.floor){
  const a=w/2
  for(const side of [-1,1]){
    const u=x+side*a
    if(g.level>=2&&ground)contact(g,ground,u,z,.231,1.038,y,.112)
    g.box(u,y,z,.231,.109,1.038,p.stone)
    for(const dir of [-1,1]){
      g.rod([u,y+.079,z+dir*.415],[u,y+1.619,z-.026],.023,p.frame,5,.023,false)
    }
  }
  g.rod([x-a-.077,y+1.593,z-.026],[x+a+.077,y+1.593,z-.026],.021,p.chrome,5)
  const fabrics=[p.denim,p.linen,p.quilt,p.sheet,p.cotton,p.cloth]
  const n=Math.max(3,Math.floor(w/.562))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const shirt=(seed+i)%3===0
    cloth(g,u,y+(shirt?1.453:1.603),z,w/n*(shirt?.58:.819),shirt?.646:.899+.173*Math.sin(i+seed),
      fabrics[(i+seed)%6],shirt)
  }
}

export function compressor(g,x,y,z){
  g.box(x,y,z+.222,.861,.524,.357,p.plaster)
  g.wall(x-.416,y+.019,x+.037,y+.505,z+.41,p.fan)
  g.wall(x+.149,y+.296,x+.376,y+.392,z+.41,p.blue)
  for(const dir of [-1,1]){
    const u=x+dir*.31
    g.box(u,y-.036,z+.211,.051,.047,.454,p.rust)
    g.rod([u,y-.249,z],[u,y-.034,z+.314],.016,p.lead,4,.016,false)
  }
  const v=x+.444
  g.rod([v-.022,y+.19,z+.241],[v+.108,y+.05,z+.268],.027,p.plaster,4,.027,false)
  g.rod([v+.108,y+.05,z+.268],[v+.116,y-.059,z],.027,p.plaster,4,.027,false)
}
