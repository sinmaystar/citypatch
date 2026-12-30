import {M,paint,lintelStone,steleStone} from './finishes.js'

const {sin,cos,PI,min}=Math
const shadedBrick=paint(0x998475,.29,2,.05)
const litGlass=paint(0x5b747e,4.75,0,.39,3)
const transom=paint(0x302825,.51,3,.16)
const handrail=paint(0x603933,.86,3,.09)
const capital=paint(0xb49c85,.54,3,.05)
const corbel=paint(0x867a6f,.47,2,.05)
const littleCorbel=paint(0xaba08d,.43,2,.05)
const soffit=paint(0x5e554d,.39,3,.023)
const ridge=paint(0x776e65,.29,1,.062)
const courses=paint(0x978572,.42,2,.046)
const voussoir=paint(0xbfa896,.66,2,.054)
const floodlight=paint(0x392e26,.33,3,.13)
const source=paint(0xffe9b6,4.83)
const recess=paint(0x88705f,.52,2)
const spire=paint(0xc4a778,.59,3,.21)
const brick=(a,b,c,d)=>[a*.263,b*.319,c*.263,d*.319]

const limestone=paint(0xa49481,.72,3,.105)

// The stone lintel sits inside the brick vault. The west door at
// Ci'en has a pavilion. Jianfu has paired figures and foliated jambs.
function doorFrame(g,great,y,z,s,h){
 const strip=great?(g.frame.i===1?1:0):2
 const top=y+h-.19,front=z+.299
 g.box(0,top,z+.146,s*2,.286,.294,limestone)
 g.wall(-s+.035,top+.018,s-.035,top+.27,front,lintelStone,[.004,-(strip+.976)/4,.996,-(strip+.024)/4])
 for(const dir of [-1,1]){
  const x=dir*(s-.078)
  g.box(x,y,z+.14,.156,h-.19,.306,limestone)
  if(g.level===2){
   g.quad(lintelStone,[x-.059,y+.15,front],[x+.059,y+.15,front],[x+.059,top,front],[x-.059,top,front],
    [.018,-.992,.018,-.759,.982,-.759,.982,-.992])
  }
 }
}

function steles(g,x,y,r){
 for(const dir of [-1,1]){
  const u=dir*x,z=r+.052
  const face=steleStone[dir>0?0:1]
  g.box(u,y+.126,r,1.32,2.38,.09,shadedBrick)
  g.box(u,y+.031,r,1.52,.183,.327,limestone)
  g.box(u,y+2.47,r,1.52,.127,.319,capital)
  g.box(u,y+2.596,r,1.42,.098,.241,courses)
  for(const side of [-1,1])g.box(u+side*.613,y+.184,r,.149,2.298,.285,limestone)
  g.wall(u-.525,y+2.268,u+.525,y+2.46,z,lintelStone,[.01,-.996,.99,-.754])
  for(let j=0;j<2;j++){
   const base=y+.226+(1-j)*1.017
   g.wall(u-.517,base,u+.517,base+1.017,z,face[j],[.004,-.998,.996,-.002])
  }
 }
}

function arcade(g,{y,r,h,taper,body,great,k,opening,spring,depth}){
 if(!great&&g.frame.i%2)opening=0
 const edge=dy=>r-taper*dy/h
 const point=(x,dy,z=0)=>[x,y+dy,edge(dy)+z]
 const n=g.level===2?(!k?44:16):g.level===1?8:6
 const shadow=g.level>0?h*.88:h
 const bands=g.level>0?[[0,.83],[h*.088,.98],[shadow,.96],[h,.61]]:[[0,.83],[h,.61]]
 for(const sign of [-1,1]){
  for(let j=1;j<bands.length;j++){
   const [a,ao]=bands[j-1],[b,top]=bands[j]
   const l=edge(a)*sign,u=edge(b)*sign
   g.quad(body,point(sign*opening,a),point(l,a),point(u,b),point(sign*opening,b),
    [sign*opening,a,l,a,u,b,sign*opening,b],[ao,ao,top,top])
  }
 }
 if(!opening)return
 // The small pagoda has concentric rings of radial work, separated
 // by courses laid flat. Retain the whole outline in a simpler distance tier.
 const rings=k?[great?.22:.096]:great?[.359,.081]:[.255,.085,.264,.081,.247]
 const front=(angle,rise)=>point((opening+rise)*cos(angle),spring+(opening+rise)*sin(angle),.015)
 const arc=PI*opening/n
 const inset=(x,q)=>[x,y+q,r-depth]
 // Carry the same eave shadow across the crown of the opening.
 if(shadow<h)g.quad(body,point(-opening,shadow),point(opening,shadow),point(opening,h),point(-opening,h),
  [-opening,shadow,opening,h],[.96,.96,.61,.61])
 const topShade=shadow<h?.96:.61
 for(let j=0;j<n;j++){
  const a=j*PI/n,b=(j+1)*PI/n,l=cos(a)*opening,u=cos(b)*opening
  const base=spring+sin(a)*opening,top=spring+sin(b)*opening
  g.quad(body,point(l,base),point(u,top),point(u,shadow),point(l,shadow),
   [l,base,u,top,u,shadow,l,shadow],[.98,.98,topShade,topShade])
  g.quad(recess,point(l,base),inset(l,base),inset(u,top),point(u,top),
   brick(0,j*arc,depth,(j+1)*arc),[.96,.41,.41,.96])
  if(g.level>0){
   let width=0
   for(const [i,t] of rings.entries()){
    const edge=width+t
    const shade=.92+.08*cos(52*j+i)
    const uv=i%2?[j*.038,0,(j+1)*.038,1/32]:[0,0,.1,1/32]
    const a0=front(a,width),a1=front(a,edge),b0=front(b,width),b1=front(b,edge)
    if(i%2)g.quad(voussoir,a0,b0,b1,a1,uv)
    else g.quad(voussoir,a0,a1,b1,b0,uv,[shade,.98,shade,.92])
    width=edge
   }
  }
 }
 for(const side of [-1,1]){
  const x=opening*side
  g.quad(recess,point(x,0),inset(x,0),inset(x,spring),point(x,spring),brick(0,0,depth,spring),[.96,.42,.42,.96])
  if(k===0&&g.level>0){
   const t=x+side*.27
   g.quad(body,point(x,0,.024),point(t,0,.024),point(t,spring,.024),point(x,spring,.024),[x,0,t,spring])
  }
 }
 const s=opening
 if(k)g.quad(recess,point(-s,0),point(s,0),inset(s,0),inset(-s,0))
 // The arch masks a flat backing. No triangle fan is needed for the glass.
 if(!k){
  g.wall(-s,y,s,y+spring,r-depth,M.walnut)
  g.wall(-s,y+spring,s,y+spring+s,r-depth,M.void)
 }else if(great){
  for(const side of [-1,1]){
   g.wall(0,y,side*s,y+spring+s,r-depth,litGlass,undefined,[.9,.42,.53,.75])
  }
 }else g.wall(-s,y,s,y+spring+s,r-depth,M.void)
 if(g.level<=0)return
 if(!k){
  g.box(0,y,r-depth+.03,.063,spring,.05,M.ink)
  doorFrame(g,great,y,r-depth,s,spring)
  g.box(0,y,r-depth+.32,s*2,.122,.83,limestone)
  if(g.level===2){
   for(let i=-6;i<=6;i++){
    const x=i*s*.15
    if(i)g.wall(x-.008,y+.12,x+.008,y+spring-.06,r-depth+.003,M.ink)
    const limit=Math.sqrt(s*s-x*x)
    g.box(x,y+spring,r-depth-.073,.037,limit,.16,M.walnut)
   }
  }
  for(const sign of [-1,1]){
   for(const f of [.28,.7])g.box(sign*s*.56,y+spring*f,r-depth+.05,.61*s,.075,.113,M.ink)
   const bx=sign*.204,bz=r-depth+.14
   g.box(bx,y+1.21,bz-.05,.18,.245,.15,M.metal)
   if(g.level===2){
    g.rod([bx,y+1.29,bz],[bx,y+1.29,bz+.12],.043,M.bronze,8)
    const at=t=>[bx+.093*cos(t),y+1.192+.107*sin(t),bz+.09]
    for(let i=0;i<12;i++)g.rod(at(i*PI/6),at((i+1)*PI/6),.018,M.bronze,5,.018,false)
    for(const j of [.28,.7])for(let k=0;k<4;k++){
     const x=sign*s*(.56+(k-1.5)*.16)
     g.box(x,y+spring*j+.013,bz-.015,.052,.052,.06,M.metal)
    }
   }
  }
 }else if(great){
  const rear=r-depth
  g.box(0,y+spring-.08,rear+.027,2*s,.084,.18,transom)
  g.box(0,y,rear+.02,.095,spring,.16,transom)
  const count=g.level===2?6:2
  for(let i=0;i<=count;i++){
   const x=(2*i/count-1)*(s-.053)
   g.rod([x,y,r-.088],[x,y+1.07,r-.088],.065,handrail,4,.059,false)
   if(g.level===2){
    g.rod([x,y+1.07,r-.088],[x,y+1.158,r-.088],.059,handrail,4,.022,false)
   }
  }
  g.box(0,y+.86,r-.088,s*2,.111,.154,handrail)
  if(g.level===2){
   g.box(0,y+.02,rear+.18,1.47*s,.16,.273,floodlight)
   g.floor(-.654*s,rear+.084,.654*s,rear+.276,y+.182,source)
   g.box(0,y+.056,r-.085,s*2,.086,.135,handrail)
   for(const dir of [-1,1])g.box(dir*s*.52,y+.11,rear+.023,.054,spring-.16,.063,transom)
  }
 }
}

function pilasters(g,{y,r,h,taper,body,k}){
 const n=k<2?9:k<4?7:5
 const w=r-.265
 const height=h-.426
 const mid=k===0?2.15:1.59
 if(k===0&&g.frame.i===0&&g.level>=1)steles(g,mid+(w-mid)/(n-1),y,r)
 for(let i=0;i<=n;i++){
  const x=Math.sign(i-n*.5)*(mid+(Math.abs(i-n*.5)-.5)*(w-mid)/((n-1)*.5))
  const u=x/w,l=x-.208,m=x+.208,end=r-taper
  const a=[l,y,r+.057],b=[m,y,r+.057]
  const c=[m-taper*u,y+height,end+.068],d=[l-taper*u,y+height,end+.068]
  g.quad(body,a,b,c,d,[l,0,m,0,c[0],height,d[0],height],[.84,.84,.94,.94])
  if(g.level<1)continue
  for(const [start,top] of [[a,d],[b,c]]){
   g.quad(shadedBrick,start,top,[top[0],top[1],end],[start[0],start[1],r-.003],
    [0,0,0,height*.319,.017,height*.319,.017,0])
  }
  if(g.level<2)continue
  g.box(x-taper*u,y+height-.05,end+.042,.531,.158,.142,capital)
  g.box(x-taper*u,y+height+.1,end+.044,.66,.112,.173,capital)
 }
 const span=r-taper
 g.box(0,y+height+.19,span,2*span+.15,.147,.157,capital)
 g.box(0,y+height+.337,span,2*span+.186,.089,.186,courses)
}

function vents(g,{y,r,h,taper,k}){
 if(!k||g.level<2)return
 for(let i=-2;i<=2;i++)if(i){
  const x=i*r*.4,z=r-taper+.012
  g.wall(x-.084,y+h-.213,x+.084,y+h-.098,z,M.void,undefined,[.61,.61,.27,.27])
  g.wall(x-.096,y+h-.237,x+.096,y+h-.213,z,capital)
 }
 if(k<4||k>10||g.frame.i%2)return
 // The votive towers beside the openings survive to different heights.
 for(const side of [-1,1]){
  const x=side*(.88+r*.068)
  const layers=k===5&&side>0||k===6&&side<0?2:3
  for(let j=0;j<layers;j++){
   g.box(x,y+.024+j*.143,r,.96-j*.125,.117,.46-j*.062,capital)
   g.box(x,y+.129+j*.143,r,1.04-j*.125,.058,.51-j*.062,shadedBrick)
  }
 }
}

// Two rows of bricks laid on the diagonal. The lower rows show their
// actual projecting points from below. Keep their pitch in the upper print.
function cornice(g,{y,r,h,taper,k,great,edge,lip,top,upper}){
 let z=r-taper,b=y+h
 const faces=great?corbel:littleCorbel
 const stripe=(start,end,z1,z2,p,uv,shade,normals)=>{
  g.quad(p,[-z1,start,z1],[z1,start,z1],[z2,end,z2],[-z2,end,z2],uv,shade,normals)
 }
 if(g.level>0){
  const step=min(.129,(lip-b)*.108)
  const n=Math.round(z*6.5)
  const near=g.level===2&&k<(great?1:3)
  for(let j=0;j<2;j++){
   const v=b+step
   stripe(b,v,z,z+.018,near?soffit:M.teeth,[0,0,n/8,1])
   if(near)for(let t=0;t<n;t++){
    const x=((t+.5)/n*2-1)*z,w=z/n
    const point=[x,b,z+.092],peak=[x,v,z+.092]
    const left=[x-w,b,z],right=[x+w,b,z]
    g.quad(courses,left,point,peak,[x-w,v,z],brick(x,b,x+w,v))
    g.quad(courses,point,right,[x+w,v,z],peak,brick(x,b,x+w,v))
    g.quad(courses,point,left,right,point,brick(x,b,x+w,v))
   }
   stripe(v,v,z+.018,z+.092,soffit,brick(-z,0,z,.073))
   stripe(v,v+.072,z+.092,z+.092,courses,brick(-z,0,z,.072))
   z+=.092
   b=v+.072
  }
  const count=g.level===2?11:5
  const run=(edge-z)/count,rise=(lip-b)/count
  // A shared normal for the entire slope lets the shader blend adjacent
  // treads and risers once a course projects to a couple of pixels.
  const length=Math.hypot(run,rise)
  const normals=Array(4).fill([0,-run/length,rise/length])
  for(let j=0;j<count;j++){
   const next=z+run
   stripe(b,b,z,next,faces,brick(-z,0,z,run),[.62,.62,.67,.67],normals)
   // Each riser is a course. Advance by one row in the running bond.
   stripe(b,b+rise,next,next,faces,[-next*.263,j/32,next*.263,(j+1)/32],[.96,.96,.73,.73],normals)
   z=next
   b+=rise
  }
 }else stripe(b,lip,z,edge,faces,brick(-z,b,z,lip),[.77,.77,.81,.81])
 if(lip<top){
  const dx=edge-upper,v=Math.hypot(top-lip,dx)*.26
  stripe(lip,top,edge,upper,ridge,[-edge/4,0,edge/4,0,upper/4,v,-upper/4,v],[.8,.8,1,1])
 }
}

function stupa(batch,site){
 const g=batch.facade(site)
 const stone=paint(0x93867a,.33,2)
 const rings=site.crown
 for(let i=1;i<rings.length;i++){
  const [y,r]=rings[i-1],[h,d]=rings[i]
  for(let k=0;k<4;k++)batch.facade(site,k).quad(stone,[-r,y,r],[r,y,r],[d,h,d],[-d,h,d],brick(-r,y,r,h))
 }
 const [y,r]=rings.at(-1)
 g.floor(-r,-r,r,r,y,spire)
 const bulb=[rings.at(-1),[59.4,1.12],[59.71,.92],[60.13,1.07],[60.79,1.11],[61.15,1.01],
  [61.46,.79],[61.69,.82],[61.98,.87],[62.22,.8],[62.36,.71],[62.54,.93],[62.8,.95],
  [63.06,.77],[63.23,.55],[63.48,.5],[63.81,.43],[64.05,.354],[64.31,.195],[site.h,.096]]
 for(let i=1;i<bulb.length;i++){
  const [y,r]=bulb[i-1],[h,d]=bulb[i]
  g.rod([0,y,0],[0,h,0],r,spire,batch.level>0?16:8,d,i===bulb.length-1)
 }
 if(batch.level===2)for(const sign of [-1,1])for(const dir of [-1,1]){
  g.rod([dir*6.18,54.65,sign*6.18],[0,63.11,0],.018,M.metal,4,.018,false)
 }
}

// Missing courses, read around the parapet from the south-west corner.
// The tallest surviving fragment stands to the right of the south opening.
const losses=[
 [15,13,10,9,9,10,12,15,15,8,4,2,0,1,5,11],
 [11,10,10,9,8,6,6,8,10,12,12,12,14,16,16,14],
 [14,11,7,5,5,7,11,13,14,14,13,12,12,11,12,12],
 [12,13,12,10,8,6,4,6,8,9,10,11,12,13,14,15]
]

function brokenCrown(batch,site){
 const [bottom,r]=site.crown[0]
 const height=n=>site.h-.1*n
 for(const [i,profile] of losses.entries()){
  const g=batch.facade(site,i)
  const wall=batch.level>0?profile:profile.filter((_,j)=>j%2===0)
  for(const [k,n] of wall.entries()){
   const l=2*r*k/wall.length-r,u=2*r*(k+1)/wall.length-r
   const y=height(n),a=[l,y,r],b=[u,y,r],c=[u*.58,y,r*.58],d=[l*.58,y,r*.58]
   g.quad(M.ash,[l,bottom,r],[u,bottom,r],b,a,[l,0,u,y-bottom])
   g.quad(M.coping,a,b,c,d,brick(l,0,u,1.25))
   if(batch.level<0)continue
   g.quad(shadedBrick,d,c,[c[0],bottom,c[2]],[d[0],bottom,d[2]],brick(l,y,u,bottom))
   if(k&&n!==wall[k-1]){
    const other=height(wall[k-1])
    g.quad(M.coping,a,d,[d[0],other,d[2]],[l,other,r],brick(0,y,1.25,other))
   }
  }
 }
 batch.facade(site).floor(-r,-r,r,r,bottom,M.dark)
}

export function pagoda(batch,site){
 const great=site.id==='great'
 for(const section of site.sections){
  const {k}=section
  // The upper courses catch the floodlights above the temple roofs.
  // The day colour of the loess brick stays the same from base to crown.
  const body=great?paint(M.loess.rgb,.68+min(4,k)*.084,2,.03,2):M.ash
  const tier={...section,body}
  for(let i=0;i<4;i++){
   const g=batch.facade(site,i)
   arcade(g,tier)
   if(great&&batch.level>=0)pilasters(g,tier)
   if(!great)vents(g,tier)
   cornice(g,tier)
  }
 }
 if(great)stupa(batch,site)
 else brokenCrown(batch,site)
}
