import {Masonry} from '../heritage/mesh.js'
import {M,material,label} from './finishes.js'
import {gate} from './gate.js'
import {outline,earth,viewer,model,gallery} from './exhibits.js'

const {ceil,min,max,cos,sin}=Math

function paving(f,s,park){
  const {w,d,height}=s,step=f.level>=0?11:32
  const width=ceil(2*w/step),depth=ceil(2*d/step)
  const point=(u,v)=>{
    const [x,z]=park.point(s,u,v)
    return [u,height(x,z)-s.y,v]
  }
  for(let i=0;i<width;i++){
    const x=2*w*i/width-w,u=2*w*(i+1)/width-w
    for(let j=0;j<depth;j++){
      const z=2*d*j/depth-d,v=2*d*(j+1)/depth-d
      f.quad(M[s.finish],point(x,v),point(u,v),point(u,z),point(x,z))
    }
  }
  if(f.level>=0)for(let i=0;i<4;i++){
    const sign=i<2?-1:1,count=i%2?depth:width
    const end=j=>i%2?point(sign*w,d*(2*j/count-1)):point(w*(2*j/count-1),sign*d)
    for(let j=0;j<count;j++){
      const a=end(j),b=end(j+1)
      f.quad(M.ash,a,b,[b[0],b[1]-.28,b[2]],[a[0],a[1]-.28,a[2]])
    }
  }
}

function slab(f,s){
  const {w,d,depth,bases,pier}=s
  const brick=s.finish==='brick'
  if(brick){
    const a=s.flare
    for(const k of [-1,1]){
      f.quad(M.brickwork,[-w-a,-depth,k*(d+a)],[w+a,-depth,k*(d+a)],[w,0,k*d],[-w,0,k*d],
        undefined,[.69,.71,.98,.98])
      f.quad(M.brickwork,[k*(w+a),-depth,-d-a],[k*(w+a),-depth,d+a],[k*w,0,d],[k*w,0,-d],
        undefined,[.73,.68,.98,.98])
    }
  }else f.box(0,-depth,0,2*w,depth,2*d,M[s.finish])
  if(s.stage){
    f.box(0,-3.62,0,2*w-4,3.16,2*d-4,M.brickwork)
    for(const k of [-1,1]){
      f.box(k*(w-.38),-.64,0,.28,.32,2*d,M.wood)
      f.box(0,-.64,k*(d-.38),2*w,.32,.28,M.wood)
      if(f.level<0)continue
      for(let j=-8;j<=8;j++)f.box(j*3.23,-2.89,k*(d-.38),.26,2.27,.26,M.wood)
      for(let j=-5;j<=5;j++)f.box(k*(w-.38),-2.89,j*3.15,.26,2.27,.26,M.wood)
    }
  }
  if(pier){
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
      f.rod([i*4.83,-8,j*6.97],[i*4.83,-.28,j*6.97],.27,M.wood,6,.24,false)
    }
  }
  if(!brick)return
  f.floor(-w,-d,w,d,.007,M.stone)
  if(f.level>=0)for(const k of [-1,1]){
    f.box(0,-.26,k*(d-.15),2*w+.22,.26,.52,M.cap)
    f.box(k*(w-.15),-.26,0,.52,.26,2*d-.8,M.cap)
    f.box(0,-.42,k*d,2*w,.14,.15,M.ash)
  }
  if(!bases||f.level<0)return
  const [a,b]=bases
  for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){
    const x=(w-5)*(2*i/a-1),z=(d-4.7)*(2*j/b-1)
    f.box(x,0,z,1.5,.115,1.5,M.cap)
    if(f.level>=1)f.rod([x,.115,z],[x,.222,z],.65,M.ash,8,.59)
  }
}

function staircase(f,s){
  const {w,d,rise,n}=s
  const tread=s.finish==='brick'?M.stone:M[s.finish],edge=s.finish==='brick'?M.ash:M.wood
  if(f.level>=0){
    for(let j=0;j<n;j++){
      const z=d-j*2*d/n,y=(j+1)*rise/n
      f.floor(-w,z-2*d/n,w,z,y,tread)
      f.wall(-w,y-rise/n,w,y,z,edge)
      if(f.level===2)f.floor(-w+.16,z-.046,w-.16,z-.018,y+.004,M.cap)
    }
  }else f.quad(tread,[-w,0,d],[w,0,d],[w,rise,-d],[-w,rise,-d])
  for(const sign of [-1,1]){
    const x=sign*w
    f.quad(M[s.finish],[x,-.25,d],[x,-.25,-d],[x,rise,-d],[x,rise/n,d])
  }
}

function barrier(f,s){
  const {w,rise}=s,n=ceil(w*2/3.4)
  for(const h of [.174,.891]){
    f.beam(-w,h,w,h+rise,0,.072,.089,M.gilded)
  }
  for(let i=0;i<=n;i++){
    const x=w*(2*i/n-1),y=rise*i/n
    f.box(x,y-.077,0,.16,1.13,.16,M.gilded)
    if(i<n){
      const a=x+2*w/n,b=y+rise/n
      f.quad(M.inset,[x,y+.22,0],[a,b+.22,0],[a,b+.9,0],[x,y+.9,0])
    }
    if(f.level<1)continue
    f.box(x,y-.074,0,.39,.185,.39,M.bronze)
    f.box(x,y+.111,0,.28,.083,.28,M.gilded)
    f.box(x,y+.964,0,.21,.102,.21,M.gold)
    if(f.level>1)f.rod([x,y+1.064,0],[x,y+1.15,0],.13,M.gilded,4,.05,false)
  }
}

function railing(f,s){
  if(s.finish==='gilded')return barrier(f,s)
  if(s.finish==='folding'){
    const {w,rise}=s,n=ceil(w*2/.56)
    for(const h of [.17,.88])f.beam(-w,h,w,h+rise,0,.042,.062,M.steel)
    if(f.level>0)for(let i=0;i<n;i++){
      const x=w*(i*2/n-1),y=rise*i/n
      f.box(x,y,0,.04,1.16,.051,M.iron)
      f.beam(x,y+.12,x+2*w/n,y+1.09,0,.08,.025,M.iron)
      f.beam(x,y+1.09,x+2*w/n,y+.12,0,.08,.025,M.iron)
    }
    for(const k of [-1,1])f.box(w*k,k<0?0:rise,0,.28,1.17,.38,M.steel)
    return
  }
  const metal=s.finish==='iron',timber=s.finish==='plank'
  const a=metal?M.iron:timber?M.wood:M.cap,b=metal?M.bronze:timber?M.wood:M.ash
  const count=ceil(s.w*2/(metal?2.65:3.15)),size=metal?.063:.18
  for(const h of [.44,.97])f.beam(-s.w,h,s.w,h+s.rise,0,size*.67,size,h===.97?a:b)
  if(f.level<1)return
  for(let i=0;i<=count;i++){
    const x=s.w*(i*2/count-1),y=s.rise*i/count
    f.box(x,y,0,size,1.12,size,a)
    if(!metal&&f.level>1){
      f.box(x,y+1.12,0,size*1.21,.06,size*1.21,b)
      f.box(x,y,0,size*1.55,.17,size*1.55,b)
    }
  }
}

function furniture(f,s){
  const {w,d}=s
  switch(s.kind){
    case 'grate':
      f.floor(-w,-d,w,d,.021,M.ash)
      for(let i=0;i<16;i++)f.floor(-w+.06,-1.3+i*.17,w-.06,-1.24+i*.17,.027,M.iron)
      break
    case 'sign':
      f.box(0,-.31,0,2*w,2.66,d*2,M.corten)
      f.box(0,2.35,0,2*w+.09,.12,d*2+.09,M.bronze)
      f.wall(-w+.13,1.26,w-.13,2.13,d+.007,label(s.inscription))
      f.box(0,1.05,d,2*w-.21,.044,.049,M.gold)
      for(let i=0;i<5;i++)f.box(-.09,.94-i*.061,d+.005,1.66*w-.27*sin(i),.014,.017,M.sandstone)
      break
    case 'marker':
      f.box(0,-.28,0,2*w,1.1,2*d,M.ash)
      f.quad(M.cap,[-w,.81,d],[w,.81,d],[w,1.04,-d],[-w,1.04,-d])
      f.wall(-min(w*.92,1.88),.19,min(w*.92,1.88),.74,d+.01,label(s.inscription))
      break
    case 'lamp':
      f.box(0,-.28,0,.31,.77,.31,M.bronze)
      f.box(0,.41,0,.102,4.89,.102,M.iron)
      f.box(0,5.17,0,.8,.14,.29,M.iron)
      f.box(0,5.08,0,.73,.102,.26,M.warm)
      f.box(0,4.94,0,.27,.24,.27,M.warm)
      break
    case 'bench':
      for(const k of [-1,1])f.box(k*w*.76,-.26,0,.21,.68,.68,M.iron)
      for(let i=0;i<5;i++)f.box(0,.41,-.3+i*.15,2*w,.062,.121,M.wood)
      for(const k of [-1,1])f.box(k*w*.76,.41,-.33,.09,.55,.095,M.iron)
      for(let i=0;i<3;i++)f.box(0,.55+i*.155,-.29,2*w,.131,.056,M.wood)
  }
}

function draw(batch,s,park){
  const {level}=batch
  if(s.kind==='gate')return gate(batch,s)
  const f=batch.facade(s)
  switch(s.kind){
    case 'paving':if(level>=0||s.w*s.d>350)paving(f,s,park);break
    case 'slab':return slab(f,s)
    case 'stair':return staircase(f,s)
    case 'earth':return earth(f,s)
    case 'outline':return outline(f,s)
    case 'rail':if(level>=0)railing(f,s);break
    case 'gallery':return gallery(f,s)
    case 'viewer':if(level>=0)viewer(f,s);break
    case 'model':if(level>=0)model(f,s);break
    case 'rampart':
      f.box(0,-1.4,0,2*s.w,s.h+1.4,2*s.d,M.adobe)
      if(level>=0){
        const n=ceil(s.w*.71)
        for(let k=0;k<n;k++){
          f.box(s.w*((k+.5)*2/n-1),s.h,s.d-.57,1.6,.75,.91,M.ochre)
        }
      }
      break
    default:if(level>=1||level===0&&s.kind==='lamp')furniture(f,s)
  }
}

export function drawDaming(root,data,tile,level,u){
  const items=data.daming.tiles.get(tile.id)
  if(!items)return
  const batch=new Masonry(level)
  for(const s of items)draw(batch,s,data.daming)
  if(!batch.used)return
  const mesh=batch.mesh(material(u))
  mesh.name='Daming Palace National Heritage Park'
  root.add(mesh)
}
