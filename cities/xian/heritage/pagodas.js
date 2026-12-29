import {M,paint} from './finishes.js'

const {sin,cos,PI,abs,max,min}=Math
const shadedBrick=paint(0x957c65,.54,2,.05,2)
const litGlass=paint(0x927550,10.43,0,.38,3)
const litLedge=paint(shadedBrick.rgb,1.38,2,.05,2)
const litCoping=paint(M.coping.rgb,.94,1,.06)
const floodlight=paint(0x392e26,.33,3,.13)
const source=paint(0xffe9b6,4.83)
const recess=paint(0x57473a,.46,2)
const spire=paint(0xd0b387,1.79,3,.21)
const brick=(a,b,c,d)=>[a*.263,b*.319,c*.263,d*.319]

function arcade(g,{y,r,h,taper,body,great,k}){
 const littleBack=!great&&g.frame.i%2!==0
 const opening=littleBack?0:great?(k===0?1.28:1.01-k*.042):k===0?1.15:.356-k*.004
 const edge=dy=>r-taper*dy/h
 const point=(x,dy,z=0)=>[x,y+dy,edge(dy)+z]
 const n=g.level===2?(!k?32:16):g.level===1?10:6
 for(const sign of [-1,1]){
  const bands=g.level>0?[0,.088,.84,1]:[0,1]
  for(let j=1;j<bands.length;j++){
   const a=bands[j-1]*h,b=bands[j]*h,l=edge(a)*sign,u=edge(b)*sign
   const ao=j===1?.68:.98,top=j===bands.length-1?.59:.96
   g.quad(body,point(sign*opening,a),point(l,a),point(u,b),point(sign*opening,b),
    [sign*opening*.263,(y+a)*.319,l*.263,(y+a)*.319,u*.263,(y+b)*.319,sign*opening*.263,(y+b)*.319],[ao,ao,top,top])
  }
 }
 if(!opening)return
 const spring=k===0?(great?2.52:2.38):great?2.19-k*.122:max(.13,h*.84-opening)
 const depth=k===0?1.34:opening*.64
 const tile=k===0?.38:great?.19:.12
 const inset=(x,q)=>point(x,q,-depth)
 const glass=great&&k!==0?litGlass:M.void
 for(let j=0;j<n;j++){
  const a=j*PI/n,b=(j+1)*PI/n,l=cos(a)*opening,u=cos(b)*opening
  const base=spring+sin(a)*opening,top=spring+sin(b)*opening
  g.quad(body,point(l,base),point(u,top),point(u,h),point(l,h),
   [l*.263,(y+base)*.319,u*.263,(y+top)*.319,u*.263,(y+h)*.319,l*.263,(y+h)*.319],[1,1,.59,.59])
  g.quad(recess,point(l,base),point(u,top),inset(u,top),inset(l,base),[j*.09,0,(j+1)*.09,.55])
  g.quad(glass,inset(l,spring),inset(u,spring),inset(u,top),inset(l,base))
  if(g.level>0){
   const project=(a,rise)=>point((opening+rise)*cos(a),spring+(opening+rise)*sin(a),.024)
   const shade=.92+.08*cos(52*j)
   g.quad(body,project(a,0),project(b,0),project(b,tile),project(a,tile),[.001,.001,.092,.029],[shade,.91,shade,.96])
  }
 }
 for(const side of [-1,1]){
  const x=opening*side
  g.quad(recess,point(x,0),point(x,spring),inset(x,spring),inset(x,0),brick(0,0,spring,depth))
  if(k===0&&g.level>0){
   const t=x+side*.27
   g.quad(body,point(x,0,.024),point(t,0,.024),point(t,spring,.024),point(x,spring,.024),brick(x,0,t,spring))
  }
 }
 const s=opening
 g.quad(recess,point(-s,0),point(s,0),inset(s,0),inset(-s,0))
 g.quad(k===0?M.walnut:glass,inset(-s,0),inset(s,0),inset(s,spring),inset(-s,spring))
 if(g.level<=0)return
 if(!k){
  g.box(0,y,r-depth+.03,.063,spring,.05,M.ink)
  g.box(0,y+spring-.127,r-depth+.018,s*2,.16,.33,M.ink)
  g.box(0,y,r-depth+.32,s*2,.122,.83,M.coping)
  if(g.level===2){
   for(let i=-6;i<=6;i++){
    const x=i*s*.15
    if(i)g.box(x,y+.12,r-depth+.02,.016,spring-.18,.03,M.ink)
    const limit=Math.sqrt(s*s-x*x)
    g.box(x,y+spring,r-depth-.073,.037,limit,.16,M.walnut)
   }
  }
  for(const sign of [-1,1]){
   for(const f of [.28,.7])g.box(sign*s*.65,y+spring*f,r-depth+.05,.78,.075,.113,M.ink)
   const bx=sign*.204,bz=r-depth+.14
   g.box(bx,y+1.21,bz-.05,.18,.245,.15,M.metal)
   if(g.level===2){
    g.rod([bx,y+1.29,bz],[bx,y+1.29,bz+.12],.043,M.bronze,8)
    const at=t=>[bx+.093*cos(t),y+1.192+.107*sin(t),bz+.09]
    for(let i=0;i<12;i++)g.rod(at(i*PI/6),at((i+1)*PI/6),.018,M.bronze,5,.018,false)
    for(const j of [.28,.7])for(let k=0;k<4;k++){
     const x=sign*(s*.65+(k-1.5)*.195)
     g.rod([x,y+spring*j+.04,bz-.06],[x,y+spring*j+.04,bz],.031,M.metal,5,.024)
    }
   }
  }
 }else if(great){
  g.box(0,y+spring-.13,r-depth+.023,2*s,.085,.24,M.ink)
  g.box(0,y+.02,r-depth+.18,1.47*s,.16,.273,floodlight)
  g.floor(-.654*s,r-depth+.084,.654*s,r-depth+.276,y+.182,source)
  g.box(0,y,r-depth+.02,.065,spring,.22,M.ink)
  const count=g.level===2?6:2
  for(let i=0;i<=count;i++)g.box((2*i/count-1)*s,y,r-.071,.082,.98,.12,M.walnut)
  g.box(0,y+.83,r-.071,s*2+.08,.104,.14,M.walnut)
 }
}

function pilasters(g,{y,r,h,taper,body,k}){
 const n=k<2?9:k<4?7:5
 const w=r-.265
 const height=h-.41
 for(let i=0;i<=n;i++){
  const mid=k===0?2.15:1.59
  const x=Math.sign(i-n*.5)*(mid+(Math.abs(i-n*.5)-.5)*(w-mid)/((n-1)*.5))
  const u=x/w,l=x-.208,m=x+.208,end=r-taper
  const a=[l,y,r+.108],b=[m,y,r+.108]
  const c=[m-taper*u,y+height,end+.132],d=[l-taper*u,y+height,end+.132]
  g.quad(body,a,b,c,d,brick(l,y,m,y+height),[.78,.78,.93,.93])
  if(g.level<2)continue
  for(const [start,top] of [[a,d],[b,c]]){
   g.quad(shadedBrick,start,top,[top[0],top[1],end],[start[0],start[1],r],brick(0,0,height,.1))
  }
  g.box(x-taper*u,y+height-.05,end+.084,.65,.158,.228,M.coping)
  g.box(x-taper*u,y+height+.1,end+.128,.78,.127,.273,body)
 }
 g.box(0,y+height+.165,r-taper,2*(r-taper)+.12,.167,.211,body)
}

function vents(g,{y,r,h,body,k}){
 if(!k||g.level<2)return
 for(let i=-2;i<=2;i++)if(i){
  const x=i*r*.4
  g.wall(x-.102,y+h-.21,x+.102,y+h-.077,r+.021,M.void)
 }
 if(k<4||k>10||g.frame.i%2)return
 for(const side of [-1,1]){
  const x=side*1.07
  for(let j=0;j<3;j++){
   g.box(x,y+.03+j*.133,r,.86-j*.125,.131,.46-j*.062,body)
   g.box(x,y+.117+j*.133,r,.92-j*.125,.077,.51-j*.062,shadedBrick)
  }
 }
}

// Two rows of diagonal bricks precede the stepped corbel. At street level
// the projecting points cast shadows. The higher courses use the same pitch.
function cornice(g,tier,upper){
 const {y,r,h,taper,k,great,body}=tier
 const height=upper[0]-y-h,ledge=height*(great?.64:.79)
 const size=r-taper,over=great?.94:.742
 const brickwork=great?litLedge:body
 const stripe=(start,end,z1,z2,p,uv)=>{
  g.quad(p,[-z1,start,z1],[z1,start,z1],[z2,end,z2],[-z2,end,z2],uv||brick(-z1,start,z1,end))
 }
 let z=size,b=y+h
 if(g.level>=0){
  const step=min(.129,ledge*.108)
  for(let j=0;j<2;j++){
   const n=Math.round(z*6.5)
   stripe(b,b+step,z,z+.034,M.teeth,[0,0,n/8,1])
   if(g.level===2&&k<3){
    for(let t=0;t<n;t++){
     const x=((t+.3+.4*j)/n*2-1)*z
     const tip=[x,b,z+.149],top=[x,b+step,z+.149]
     for(const side of [-1,1]){
      g.quad(side>0?shadedBrick:body,[x+side*.145,b,z],tip,top,[x+side*.145,b+step,z+.033],brick(x,b,x+.18,b+step))
     }
    }
   }
   stripe(b+step,b+step*1.46,z+.034,z+.064,body)
   z+=.064
   b+=step*1.46
  }
 }
 const edge=size+over,eavesY=y+h+ledge
 const count=g.level===2?11:g.level===1?6:g.level===0?3:1
 const run=(edge-z)/count,rise=(eavesY-b)/count
 for(let j=0;j<count;j++){
  const next=z+run
  stripe(b,b+rise*.09,z,next,shadedBrick)
  stripe(b+rise*.09,b+rise,next,next,brickwork)
  z=next
  b+=rise
 }
 const [floor,width]=upper
 stripe(eavesY,floor,edge,width,great?litCoping:M.coping,[-edge*.27,0,edge*.27,(edge-width)*.28])
}

function stupa(batch,site){
 const g=batch.facade(site)
 const stone=paint(0xa99b85,.88,2)
 const rings=[[57.85,6.84],[58.65,4.72],[59.62,2.88],[60.22,2.14],[60.64,1.48]]
 for(let i=1;i<rings.length;i++){
  const [y,r]=rings[i-1],[h,d]=rings[i]
  for(let k=0;k<4;k++)batch.facade(site,k).quad(stone,[-r,y,r],[r,y,r],[d,h,d],[-d,h,d],brick(-r,y,r,h))
 }
 const bulb=[[60.64,1.51],[61.13,1.19],[61.34,.79],[61.89,1.02],[62.51,.92],[62.67,.68],
  [63.08,.93],[63.67,.75],[63.81,.48],[64.21,.51],[64.517,.13]]
 g.floor(-1.5,-1.5,1.5,1.5,60.64,spire)
 for(let i=1;i<bulb.length;i++){
  const [y,r]=bulb[i-1],[h,d]=bulb[i]
  g.rod([0,y,0],[0,h,0],r,i%3===0?M.bronze:spire,batch.level>0?16:8,d,false)
 }
 if(batch.level===2)for(const sign of [-1,1])for(const dir of [-1,1]){
  g.rod([dir*6.18,58.1,sign*6.18],[0,63.73,0],.018,M.metal,4,.018,false)
 }
}

function brokenCrown(batch,site){
 const top=site.h,bottom=42.75,r=2.51
 const count=batch.level>0?16:6
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,offset=(t-.5)*2
   const left=2*r*k/count-r,right=2*r*(k+1)/count-r
   const y=i===0&&k===1?top:top-.115*Math.round(2+1.2*sin(15*t+i)+max(0,5-abs(offset+.11)*7))
   const q=i===2&&k<4?.18:0
   const a=[left,y,r-q],b=[right,y,r-q],c=[right*.58,y,r*.58],d=[left*.58,y,r*.58]
   g.quad(M.ash,[left,bottom,r-q],[right,bottom,r-q],b,a,brick(left,bottom,right,y))
   g.quad(M.coping,a,b,c,d,brick(left,0,right,1.25))
   g.quad(shadedBrick,d,c,[c[0],bottom,c[2]],[d[0],bottom,d[2]])
   if(batch.level>=1)for(const [f,rear] of [[a,d],[c,b]]){
    g.quad(M.coping,f,rear,[rear[0],bottom,rear[2]],[f[0],bottom,f[2]])
   }
  }
 }
 batch.facade(site).floor(-r,-r,r,r,bottom,M.dark)
}

export function pagoda(batch,site){
 const great=site.id==='great'
 for(let k=0;k<site.tiers.length;k++){
  // The upper courses catch the floodlights above the temple roofs.
  // The day colour of the loess brick stays the same from base to crown.
  const body=great?paint(M.loess.rgb,1.837+min(4,k)*.276,2,.03,2):M.ash
  const [y,r,h]=site.tiers[k],taper=great?.31:k===0?.24:.04
  const tier={y,r,h,taper,body,great,k}
  const next=site.tiers[k+1]||(great?[57.85,6.84]:[42.75,2.51])
  for(let i=0;i<4;i++){
   const g=batch.facade(site,i)
   arcade(g,tier)
   if(great&&batch.level>=0)pilasters(g,tier)
   if(!great)vents(g,tier)
   cornice(g,tier,next)
  }
 }
 if(great)stupa(batch,site)
 else brokenCrown(batch,site)
}
