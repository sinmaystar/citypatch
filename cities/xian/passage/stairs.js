const {ceil,min}=Math
const silver=0xb8c4c2,basalt=0x585d5c,trim=0x353a38

export function point(line,t,c,h){
  const [x,z]=line.point(t,c)
  return [x,h,z]
}
export function box(kit,color,line,t,c,y,w,h,d){
  const [x,z]=line.point(t,c)
  kit.box(color,x,y,z,w,h,d,line.yaw)
}

export function railing(f,side,steel,lamps){
  const c=(f.half-.116)*side,wall=(f.half-.012)*side
  const {count,depth,rise,base,len}=f
  const mid=count/2,turn=depth*mid
  const fold=middle=>base+rise*middle+.87
  const begin=len-turn
  const joints=[
    [-.44,fold(.5)],[0,fold(.5)],[turn,fold(mid+.5)],[begin,fold(mid+.5)],
    [len,fold(count+.5)],[len+.31,fold(count+.5)]
  ]
  for(let i=1;i<joints.length;i++){
    const [a,y]=joints[i-1],[b,h]=joints[i]
    steel.rod(silver,point(f,a,c,y),point(f,b,c,h),.033,.033,8)
    if(b-a<.5)continue
    steel.rod(trim,point(f,a,c,y-.57),point(f,b,c,h-.57),.047,.047,5)
    lamps.rod(0xffe3af,point(f,a,c-side*.038,y-.579),point(f,b,c-side*.038,h-.579),.018,.018,5)
    const posts=ceil((b-a)/1.55)
    for(let j=0;j<posts;j++){
      const t=(j+.32)/posts,v=a+t*(b-a),u=y+t*(h-y)
      steel.rod(trim,point(f,v,c,u),point(f,v,c,u-.131),.021)
      steel.rod(trim,point(f,v,c,u-.131),point(f,v,wall,u-.131),.024)
    }
  }
}

function cheeks(f,side,k,detail){
  const {len,base,half,level}=f
  const inner=side*half,outer=side*(half+.19),cap=side*(half+.086)
  const corner=(t,c,h)=>point(f,t,c,level(t,c)+h)
  const edge=(t,h)=>corner(t,inner,h)
  const n=detail?ceil(len/1.56):1
  for(let i=0;i<n;i++){
    const a=len*i/n,b=len*(i+1)/n
    k.lining.face(0xaba59a,point(f,a,inner,base-.06),point(f,b,inner,base-.06),edge(b,.26),edge(a,.26))
    k.outer.face(0x79786e,corner(a,outer,-.38),corner(b,outer,-.38),corner(b,outer,.26),corner(a,outer,.26))
    k.outer.face(basalt,edge(a,.26),corner(a,outer,.26),corner(b,outer,.26),edge(b,.26))
    if(!detail)continue
    box(k.metal,trim,f,a,cap,level(a,cap)+.62,.077,.78,.085)
    box(k.metal,silver,f,a,cap,level(a,cap)+.305,.117,.09,.12)
  }
  k.outer.face(basalt,edge(len,-.29),corner(len,outer,-.29),corner(len,outer,.26),edge(len,.26))
  if(!detail)return
  box(k.metal,trim,f,len,cap,level(len,cap)+.62,.077,.78,.085)
  for(const h of [.395,.577,.76,1.01]){
    const r=h>1?.048:.019
    k.metal.rod(h>1?silver:trim,corner(-.09,cap,h),corner(len+.02,cap,h),r,r,h>1?8:4)
  }
  railing(f,side,k.rail,k.light)
}

export function stair(f,roof,k,detail,signs){
  const {half,level}=f
  const w=2*half
  for(const side of [-1,1])cheeks(f,side,k,detail)
  const y=level(0)
  box(k.lining,0xbcb4a7,f,-.095,0,(y+roof+.27)*.5,w+.38,y-roof+.27,.19)
  box(k.metal,trim,f,-.09,0,y+.615,w+.38,.84,.186)
  if(detail){
    signs?.sign(f,.012,y+.624,min(w-.13,4.02),'entry',2,-1)
    signs?.sign(f,-.193,y+.624,min(w-.13,4.02),'entry',2)
    const signY=roof-.46,width=min(w-.24,3.48)
    box(k.rail,trim,f,-.42,0,signY,width+.112,.704,.115)
    signs?.sign(f,-.486,signY,width,f.id)
    signs?.sign(f,-.355,signY,width,'caution',0,-1)
    for(const c of [-1.1,1.1])box(k.rail,silver,f,-.42,c,roof-.117,.043,.235,.045)
  }
  treads(f,k,detail)
}

export function treads(f,k,detail){
  const {len,half,base,count,edge,rise}=f
  const stone=(d,v,h)=>point(f,d,v,h)
  if(!detail){
    k.lining.face(0x716d63,stone(0,-half,base),stone(0,half,base),
      stone(len,half,f.street),stone(len,-half,f.street))
    return
  }
  for(let i=0;i<count;i++){
    const a=edge(i),b=edge(i+1),h=base+rise*(i+1)
    const p=stone(a,-half,h),q=stone(a,half,h)
    k.lining.face(i%3===0?0xa9a395:0xa29e93,p,q,stone(b,half,h),stone(b,-half,h))
    k.lining.face(0x635f5b,p,q,stone(a,half,h-rise),stone(a,-half,h-rise))
    const warning=i===0||i===count-1||i===count/2||i===count/2-1
    const stripe=warning?0xd9ad54:0x545253
    const end=warning?.102:.054
    k.rail.face(stripe,stone(a+.018,-half,h+.002),stone(a+.018,half,h+.002),
      stone(a+end,half,h+.002),stone(a+end,-half,h+.002))
    for(const side of [-1,1]){
      const c=half*side
      k.rail.face(0x595449,stone(a,c,h+.003),stone(b,c,h+.003),
        stone(b,c-side*.115,h+.003),stone(a,c-side*.115,h+.003))
    }
  }
}
