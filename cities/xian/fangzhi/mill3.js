import {P,mark} from './finish.js'


function engineWall(g,x,z,w,h,j){
  g.wall(x-w/2,-4,x+w/2,h,z,j%4?P.brick:P.red)
  if(g.level<0)return
  g.wall(x-w/2,-4,x+w/2,.91,z+.012,P.base)
  const span=(w-.9)/3
  for(let i=-1;i<=1;i++){
    const c=x+i*span,a=span*.422
    g.wall(c-a,2.71,c+a,h-.92,z+.036,(i+j)%3?P.milk:P.glass,[i*8,j*9,i*8+8,j*9+9])
    if(g.level<1)continue
    g.box(c,h-.94,z+.08,2*a+.23,.197,.31,P.cement)
    g.box(c,2.61,z+.11,2*a+.17,.133,.42,P.plaster)
    g.box(c,2.66,z+.083,.086,h-3.58,.102,P.iron)
  }
  g.box(x-w/2+.27,-4,z+.149,.42,h+4.03,.36,P.cement)
}

export function cotton(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2,p=s.d/15
  const {ridge,eave}=s
  const east=batch.facade(s,3),west=batch.facade(s,1)
  for(let j=0;j<15;j++){
    const start=-b+j*p,mid=start+p/2
    const recess=j>=6&&j<=8
    const r=recess?a-8.34:a
    g.quad(P.membrane,[-a,eave,start+p],[r,eave,start+p],[r,ridge,start],[-a,ridge,start])
    g.wall(-a,eave,r,ridge,start,P.milk,[0,j*5,298,j*5+5])
    if(g.level>=0){
      g.box((r-a)/2,ridge-.12,start,r+a,.29,.37,P.steel)
      if(g.level>=1)for(let i=0;i<13;i++){
        const x=(r+a)*i/12-a
        g.box(x,eave,start,.34,ridge-eave,.33,P.base)
        g.quad(P.steel,[x-.114,eave+.043,start+p],[x+.114,eave+.043,start+p],
          [x+.114,ridge+.043,start],[x-.114,ridge+.043,start])
      }
    }
    for(const [f,dir,z] of [[east,-1,r],[west,1,a]]){
      const hi=dir*start,lo=dir*(start+p)
      f.quad(P.brick,[hi,eave,z],[lo,eave,z],[hi,ridge,z],[hi,ridge,z])
      engineWall(f,dir*mid,z,p,eave,j)
      f.beam(hi,ridge-.12,lo,eave-.12,z,.162,.258,P.base)
      if(g.level>0&&j%3===2){
        f.rod([lo,0,z+.267],[lo,eave,z+.267],.123,P.oxide,6)
        f.wall(hi+dir*.94,eave+.46,hi+dir*3.61,eave+1.78,z+.013,P.soot)
      }
    }
  }
  g.wall(a-8.34,-4,a,eave,-b+p*6,P.red)
  g.wall(a-8.34,-4,a,ridge,-b+p*9,P.red)
  const z=a-8.34
  east.box(0,-.517,z+.168,8.77,6.114,.471,P.soot)
  east.box(0,5.51,z+1.513,10.33,.22,3.42,P.steel)
  east.box(0,5.79,z+.18,11.33,1.84,.28,P.grey)
  if(g.level>=0)mark(east,'third',0,6.04,z+.33,9.91,1.35)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    for(let j=0;j<15;j++)engineWall(f,(j-7)*s.w/15,b,s.w/15,eave,j)
  }
  if(g.level<1)return
  for(const j of [2,5,9,12,14])for(let i=0;i<4;i++){
    const x=(i-1.5)*39,z=(j-7.22)*p
    g.rod([x,ridge-1.34,z],[x,ridge+.21,z],.91,P.base,8)
    g.rod([x,ridge+.21,z],[x,ridge+.57,z],1.06,P.zinc,8,.57)
  }
}

export function cottonGate(batch,s){
  const g=batch.facade(s)
  for(const dir of [-1,1]){
    const x=dir*9.87
    g.box(x,-.48,0,1.66,7.14,1.44,P.red)
    g.box(x,-.48,0,1.87,1.46,1.63,P.granite)
    g.box(x,6.66,0,1.97,.198,1.81,P.plaster)
    g.box(x,6.858,0,1.642,.281,1.5,P.white)
    g.box(dir*14.9,-.56,0,8.7,2.47,.64,P.brick)
    g.box(dir*14.9,1.88,0,8.71,.15,.74,P.cement)
    g.box(dir*7.61,.106,0,2.86,.182,.457,P.base)
    g.box(dir*7.61,1.28,0,2.86,.137,.316,P.zinc)
    g.box(dir*6.316,-.062,0,.379,1.682,.603,P.steel)
    if(g.level<1)continue
    g.box(dir*6.316,1.493,0,.27,.146,.419,P.fire)
    for(let k=0;k<7;k++){
      const a=dir*(6.45+k*.379),b=a+dir*.379
      g.beam(a,.228,b,1.328,.031,.062,.102,P.zinc)
      g.beam(b,.228,a,1.328,-.073,.071,.088,P.steel)
      g.box(a,-.074,0,.092,1.539,.085,P.iron)
      g.rod([a,.081,-.287],[a,.081,.289],.122,P.dark,7)
    }
    for(let j=0;j<6;j++)g.box(x,1.59+j*.54,.732,1.68,.094,.078,P.plaster)
    g.rod([x,7.14,0],[x,7.49,0],.246,P.lamp,8,.184)
  }
  g.box(0,5.19,0,18.09,1.51,1.12,P.plaster)
  g.box(0,5.17,0,18.11,.097,1.28,P.granite)
  g.box(0,6.63,0,18.09,.113,1.27,P.white)
  for(const side of [0,2])mark(batch.facade(s,side),'gate',0,5.322,.59,8.86,1.224,P.paint)
  if(g.level<2)return
  for(let j=-3;j<=3;j++){
    const x=2.56*j
    g.box(x,5.074,0,.88,.082,.36,P.lamp)
    g.box(x,6.671,0,.113,1.358,.103,P.steel)
    g.box(x,6.743,0,.231,.23,.228,P.base)
    g.quad(P.paint,[x,7.93,0],[x+.94,7.81,-.39],[x+.96,7.24,-.36],[x,7.27,0])
  }
}

export function compound(batch,s){
  const g=batch.facade(s)
  g.box(0,4.25,0,9.74,.91,1.27,P.red)
  g.box(0,5.14,0,9.82,.18,1.48,P.cement)
  g.box(0,4.19,0,9.79,.16,1.41,P.plaster)
  if(g.level>=0)for(const side of [0,2])mark(batch.facade(s,side),'workers',0,4.349,.648,3.42,.742)
  for(const dir of [-1,1]){
    const x=dir*4.31
    g.box(x,-.247,0,.98,4.511,1.13,P.red)
    g.box(x,-.247,0,1.04,1.41,1.24,P.base)
    g.box(dir*10.8,-.511,0,12,1.261,.46,P.brick)
    g.box(dir*10.8,.74,0,12,.14,.52,P.plaster)
    g.box(dir*10.8,1.74,0,12,.081,.101,P.patina)
    if(g.level<1)continue
    for(let j=0;j<50;j++)g.box(dir*(4.86+j*.241),.862,0,.043,1.08,.045,P.patina)
    g.box(x,2.404,.587,.7,.46,.064,P.patina)
    mark(g,'west',x,2.47,.628,.532,.312)
    g.box(x,3.51,.648,.69,.19,.37,P.strip)
  }
}

export function headhouse(batch,s){
  const g=batch.facade(s)
  const {w,d,h}=s
  const z=d/2
  g.box(0,-3,0,w,h+3,d,P.brick)
  g.box(0,-2.9,z+1.866,11.37,h+5.421,3.74,P.red)
  g.box(0,h-.343,0,w+.738,.343,d+.73,P.cement)
  g.box(0,h+2.478,z+1.961,12.12,.397,4.312,P.white)
  for(const dir of [-1,1]){
    g.box(dir*5.369,-2.31,z+3.724,.663,h+4.781,.628,P.plaster)
    g.box(dir*(w/2-.38),-2.39,z,.738,h+2.26,.385,P.sand)
  }
  if(g.level<0)return
  for(let i=-4;i<=4;i++){
    const x=i*3.205
    const center=Math.abs(i)<2
    const v=center?z+3.756:z+.036
    for(let j=center?1:0;j<6;j++){
      const y=1.404+j*3.611
      g.wall(x-1.152,y,x+1.152,y+2.438,v,j%4?P.glass:P.milk,[0,0,4,5])
      if(g.level<1)continue
      g.box(x,y-.134,v+.093,2.567,.157,.412,P.plaster)
      g.box(x,y+2.441,v+.096,2.54,.175,.336,P.sand)
      g.box(x,y,v+.036,.08,2.42,.167,P.steel)
    }
  }
  const front=z+3.769
  g.box(0,.34,front,9.63,3.97,.23,P.base)
  g.box(0,4.313,front+1.134,11.396,.347,3.04,P.plaster)
  g.box(0,4.582,front+1.148,11.65,.121,3.17,P.granite)
  g.wall(-3.83,.361,3.83,4.208,front+.132,P.glass,[0,0,8,5])
  for(let i=-2;i<=2;i++)g.box(i*1.953,.427,front+.193,.138,3.822,.174,P.brass)
  g.box(0,h+.212,front,10.789,1.967,.236,P.plaster)
  mark(g,'third',0,h+.222,front+.132,9.18,1.89,P.paint)
  for(const [end,top] of s.treads)g.box(0,-.771,(end+12.685)/2,9.48,top+.771,end-12.685,P.granite)
  for(const dir of [-1,1]){
    g.box(dir*4.36,.61,front+1.997,.62,3.78,.61,P.white)
    g.box(dir*4.36,.583,front+1.997,.773,.59,.777,P.base)
  }
}
