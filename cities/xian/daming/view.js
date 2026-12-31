import {random} from '../../../src/engine/sampling.js'
import {deltaKite} from './kite.js'
import {study} from './study.js'
import {rooms,cabinet} from './collections.js'
import {drawGlass} from './glass.js'
import {Masonry} from '../heritage/mesh.js'
import {M,material,label,cutoutDepth} from './finishes.js'
import {gate} from './gate.js'
import {wangxian,ropeRail} from './wangxian.js'
import {viewer} from './viewing-frame.js'
import {outline,boardwalk} from './steel.js'
import {earth,gallery} from './exhibits.js'
import {model,modelGate,overlook} from './miniatures.js'

const {ceil,min,max,cos,sin}=Math

function paving(f,s,park){
  const {w,d,height}=s
  const step=f.level>=0?(s.step??11):(s.step?10:32)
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
  if(s.finish==='asphalt'&&f.level>=0){
    const strip=(a,b,z,width,m)=>{
      const [x,y]=point(a,z),[u,v]=point(b,z)
      f.quad(m,[x,y+.006,z+width],[u,v+.006,z+width],[u,v+.006,z-width],[x,y+.006,z-width])
    }
    for(let i=0;i<width;i++){
      const a=2*w*i/width-w,b=2*w*(i+1)/width-w
      for(const side of [-1,1])strip(a,b,side*(d-.12),.12,M.cap)
    }
    for(let x=-w+1;x+3<w;x+=6)strip(x,x+3,0,.059,M.line)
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
  if(s.observation){
    for(const k of [-1,1]){
      f.box(0,-.49,k*(d-.22),2*w,.21,.21,M.mahogany)
      if(f.level<0)continue
      for(let i=-5;i<=5;i++)f.box(i*2.32,-1.55,k*(d-.22),.19,1.16,.19,M.iron)
    }
    if(f.level>0)for(let i=-40;i<=40;i++)f.floor(.296*i,-d,.296*i+.014,d,.003,M.mahogany)
  }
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
  if(s.pads&&f.level>=0){
    for(const [x,z] of s.pads){
      f.box(x,0,z,1.53,.11,1.53,M.cap)
      if(f.level>0)f.rod([x,.11,z],[x,.147,z],.683,M.brick,12,.625)
    }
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
  if(s.boardwalk)return boardwalk(f,s)
  if(s.kind==='incline'){
    f.quad(s.masonry?M.stone:M.sandstone,[-w,0,d],[w,0,d],[w,rise,-d],[-w,rise,-d])
    for(const x of [-w,w]){
      f.quad(s.masonry?M.brickwork:M.adobe,[x,-.63,d],[x,-.63,-d],[x,rise,-d],[x,0,d])
      if(s.masonry){
        const u=x<0?x+.45:x-.45
        f.quad(M.cap,[x,.012,d],[u,.012,d],[u,rise+.012,-d],[x,rise+.012,-d])
      }
    }
    return
  }
  const belt=s.finish==='escalator',display=belt||s.finish==='gallery'
  const tread=belt?M.step:s.finish==='gallery'?M.museum:s.finish==='brick'?M.stone:M[s.finish]
  const edge=belt?M.iron:s.finish==='sandstone'?M.adobe:s.finish==='plank'?M.wood:M.ash
  if(f.level>=0){
    const run=(2*d-s.landing)/n
    for(let j=0;j<n;j++){
      const z=d-j*run,y=(j+1)*rise/n
      f.floor(-w,j===n-1?-d:z-run,w,z,y,tread,belt?[0,0,w*4,1]:undefined)
      f.wall(-w,y-rise/n,w,y,z,edge)
      if(f.level===2)f.floor(-w+.16,z-.046,w-.16,z-.018,y+.004,belt?M.line:M.cap)
    }
  }else f.quad(tread,[-w,0,d],[w,0,d],[w,rise,-d],[-w,rise,-d])
  for(const sign of [-1,1]){
    const x=sign*w
    f.quad(display?M.steel:M[s.finish],[x,-.25,d],[x,-.25,-d],[x,rise,-d],[x,rise/n,d])
    if(belt)f.quad(M.truss,[x,0,d],[x,rise,-d],[x,rise+.26,-d],[x,.26,d])
  }
}

function barrier(f,s){
  const {w,rise}=s,n=ceil(w*2/3.05)
  for(const h of [.174,.891]){
    f.beam(-w,h,w,h+rise,0,.072,.089,M.gilded)
  }
  for(let i=0;i<=n;i++){
    const x=w*(2*i/n-1),y=rise*i/n
    f.box(x,y-.034,0,.142,1.02,.142,M.gilded)
    if(i<n){
      const a=x+2*w/n,b=y+rise/n
      f.quad(M.inset,[x,y+.22,0],[a,b+.22,0],[a,b+.9,0],[x,y+.9,0])
    }
    if(f.level<1)continue
    f.box(x,y-.037,0,.43,.12,.46,M.gilded)
    f.box(x,y+.083,0,.326,.095,.38,M.aged)
    f.box(x,y+.178,0,.23,.047,.245,M.gilded)
    f.box(x,y+.951,0,.155,.106,.155,M.gilded)
    if(f.level>1){
      f.box(x,y+.923,0,.18,.032,.18,M.brass)
      f.box(x,y+1.057,0,.168,.027,.168,M.brass)
      for(const side of [-1,1]){
        f.wall(x-.046,y+.3,x+.046,y+.901,side*.072,M.aged)
        f.wall(x-.029,y+.31,x+.029,y+.892,side*.074,M.gilded)
      }
    }
  }
}

function railing(f,s){
  if(s.finish==='rope')return ropeRail(f,s)
  if(s.finish==='gilded')return barrier(f,s)
  if(s.finish==='parapet'){
    f.beam(-s.w,-.054,s.w,s.rise-.054,0,.854,.29,M.adobe)
    f.beam(-s.w,.68,s.w,s.rise+.68,0,.098,.36,M.aged)
    f.beam(-s.w,.778,s.w,s.rise+.778,0,.147,.39,M.sandstone)
    return
  }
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
  if(s.finish==='display'||s.finish==='court'){
    const light=s.finish==='display',n=ceil(s.w*2/(light?2.4:2.8))
    const m=light?M.steel:M.pillar
    f.beam(-s.w,1.01,s.w,s.rise+1.01,0,.094,.13,light?M.iron:m)
    f.beam(-s.w,.069,s.w,s.rise+.069,0,.083,.092,m)
    if(!light)for(const h of [.41,.72])f.beam(-s.w,h,s.w,s.rise+h,0,.069,.083,M.dou)
    if(f.level>0)for(let i=0;i<=n;i++){
      const x=s.w*(i*2/n-1),y=s.rise*i/n,size=light?.062:.133
      f.box(x,y,0,size,light?1.02:1.29,size,m)
      if(f.level===2)f.box(x,y-.028,0,size+.089,.144,size+.089,M.bronze)
    }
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

function sedges(f,s){
  const n=s.wet?11:5,h=s.wet?.93:.49
  for(let i=0;i<n;i++){
    const x=s.w*(1-(i+.5)*2/n),z=s.d*sin(i*4.17+s.x)
    const height=h*(.78+.32*cos(s.z+i*3.61))
    if(i%2===0){
      f.quad(M.reed,[x-.61,-.18,z-.37],[x+.61,-.18,z+.37],
        [x+.67,height,z+.37],[x-.55,height,z-.37])
    }
    if(f.level<2)continue
    for(let j=0;j<5;j++){
      const a=j*2.341+i,u=cos(a),v=sin(a),w=.024
      const length=height*(1+.25*cos(s.x+j)),tip=length*(.37-.32*sin(a*2))
      f.quad(s.wet?M.rush:M.straw,[x-v*w,-.21,z+u*w],[x+v*w,-.21,z-u*w],
        [x+v*w*.29+tip*u,length,z-u*w*.29+tip*v],[x-v*w*.29+tip*u,length,z+u*w*.29+tip*v])
    }
    if(s.wet&&i%3===0){
      f.rod([x,-.16,z],[x+.06,height,z],.014,M.rush,4,.012,false)
      f.rod([x+.06,height,z],[x+.08,height+.186,z],.027,M.corten,5,.024,false)
    }
  }
}

// Swathes of tall grass break up the mown margins. Clumps use the same
// cutout as the lakeside reeds, with no individual tree or collision.
function meadow(f,s,park){
  const {mown,w,d}=s
  const rng=random(mown?131033:131038),spacing=mown?1.34:1.85
  const nx=ceil(2*w/spacing),nz=ceil(2*d/spacing)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=w*(2*(i+rng())/nx-1),v=d*(2*(j+rng())/nz-1)
    const swath=sin(u*.14+v*.27)+cos(v*.47-u*.17)
    const edge=min(1,(w-Math.abs(u))*.17,(d-Math.abs(v))*.17)
    const h=(mown?.073:.337)*(.92+.22*swath+.47*rng())*edge
    const width=(mown?.48:2.04)*(.78+.4*rng()),angle=rng()*Math.PI
    const x=width*cos(angle),z=width*sin(angle)
    const lean=h*.41*(rng()-.5),tip=h*(.78+.41*rng())
    const y=park.data.land(s.x+u,s.z+v)-s.y
    const m=mown||swath+1.44*rng()<.37?M.oat:M.fescue
    const base=y-(mown?.045:.112)
    // Use a 1.2 m repeat on the long strips. One 1.5 px blade in the
    // 256 px cutout is then about 7 mm wide instead of two centimetres.
    const uv=mown?undefined:[0,0,width*2/1.2,1]
    f.quad(m,[u-x,base,v-z],[u+x,base,v+z],
      [u+x+lean,y+h,v+z],[u-x+lean,y+tip,v-z],uv,[.63,.72,1,.93])
  }
}

function furniture(f,s){
  const {w,d}=s
  switch(s.kind){
    case 'camera':
      f.box(0,-.24,0,.161,6.25,.161,M.iron)
      f.box(0,5.89,.17,.171,.17,.38,M.iron)
      f.box(0,5.971,.214,.34,.215,.61,M.paper)
      f.box(0,5.976,.53,.237,.16,.046,M.black)
      f.rod([0,6.064,.55],[0,6.064,.583],.061,M.glass,8)
      break
    case 'groundLight':
      f.box(0,-.14,0,.38,.77,.32,M.iron)
      f.box(0,.35,0,.71,.455,.53,M.steel)
      f.quad(M.warm,[-.34,.667,-.36],[.34,.667,-.36],[.34,.886,.19],[-.34,.886,.19])
      break
    case 'grate':{
      const n=f.level===2?28:16,point=(r,i,y)=>[r*cos(i*2*Math.PI/n),y,r*sin(i*2*Math.PI/n)]
      f.rod([0,-.088,0],[0,.013,0],1.31,M.iron,n)
      for(let i=0;i<n;i++){
        for(const r of [.44,.75,1.02,1.24]){
          f.quad(M.truss,point(r,i,.021),point(r,i+1,.021),point(r+.042,i+1,.021),point(r+.042,i,.021))
        }
        f.quad(M.ash,point(.41,i,.027),point(1.27,i,.027),point(1.27,i+.22,.027),point(.41,i+.25,.027))
      }
      break
    }
    case 'bollard':
      f.rod([0,-.08,0],[0,.59,0],.057,M.iron)
      f.rod([0,.48,0],[0,.591,0],.086,M.brass)
      f.rod([0,.591,0],[0,.64,0],.092,M.warm,7,.049)
      break
    case 'stanchion':
      f.box(0,-.21,0,.54,.86,.45,M.iron)
      for(const k of [-1,1]){
        f.box(.154*k,.47,0,.094,1.06,.144,M.steel)
        f.box(.154*k,1.46,0,.169,.34,.219,M.iron)
        f.box(.154*k,1.52,.116,.139,.222,.026,M.glass)
      }
      break
    case 'sign':
      if(s.inscription==='entry'){
        f.box(0,-.31,0,2*w,2.19,2*d,M.iron)
        f.box(0,.52,d,.43,.66,.08,M.linen)
        f.wall(-.247,1.37,.247,1.69,d+.019,label('entry'))
        for(const h of [.47,1.29])f.box(0,h,d,.58,.036,.045,M.bronze)
        break
      }
      f.box(0,-.31,0,2*w,2.66,d*2,M.corten)
      f.box(0,2.35,0,2*w+.09,.12,d*2+.09,M.bronze)
      f.wall(-w+.13,1.26,w-.13,2.13,d+.007,label(s.inscription))
      f.box(0,1.05,d,2*w-.21,.044,.049,M.gold)
      f.wall(-w+.2,.41,w-.2,.86,d+.012,label(s.inscription==='park'?'museum':'park'))
      for(const k of [-1,1])for(const y of [.27,2.23]){
        f.rod([k*(w-.11),y,d],[k*(w-.11),y,d+.022],.028,M.brass,6,.024)
      }
      break
    case 'marker':
      f.box(0,-.28,0,2*w,1.1,2*d,M.ash)
      for(const k of [-1,1])f.quad(M.ash,[w*k,.82,d],[w*k,.82,-d],
        [w*k,1.04,-d],[w*k,.82,d])
      f.wall(w,.82,-w,1.04,-d,M.ash)
      f.quad(M.cap,[-w,.82,d],[w,.82,d],[w,1.04,-d],[-w,1.04,-d])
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
    case 'register':
      f.box(0,-.25,0,2*s.w,.43,2*s.d,M.ash)
      for(const k of [-1,1]){
        const x=k*s.w
        f.quad(M.brick,[x,.18,s.d],[x,.18,-s.d],[x,.733,-s.d],[x,.18,s.d])
        f.quad(M.register,[k*.04,.18,s.d],[x,.18,s.d],[x,.733,-s.d],[k*.04,.733,-s.d])
      }
      f.wall(s.w,.18,-s.w,.733,-s.d,M.brick)
      f.quad(M.ash,[-.04,.18,s.d],[.04,.18,s.d],[.04,.733,-s.d],[-.04,.733,-s.d])
      break
    case 'paving':if(level>=0||s.w*s.d>350)paving(f,s,park);break
    case 'slab':return slab(f,s)
    case 'incline':
    case 'stair':return staircase(f,s)
    case 'wangxian':return wangxian(f,s)
    case 'earth':return earth(f,s)
    case 'outline':return outline(f,s)
    case 'rail':if(level>=0)railing(f,s);break
    case 'collections':return rooms(f,s)
    case 'cabinet':if(level>=0)cabinet(f,s);break
    case 'study':return study(f,s)
    case 'gallery':return gallery(f,s)
    case 'sedges':if(level>0)sedges(f,s);break
    case 'meadow':if(level>0)meadow(f,s,park);break
    case 'viewer':if(level>=0)viewer(f,s);break
    case 'model':if(level>=0)model(f,s);break
    case 'modelGate':if(level>=0)modelGate(f,s);break
    case 'overlook':return overlook(f,s)
    case 'rampart':
      f.box(0,-1.4,0,2*s.w,s.h+1.4,2*s.d,M.adobe)
      if(level>=0){
        const n=ceil(s.w*.71)
        for(let k=0;k<n;k++){
          f.box(s.w*((k+.5)*2/n-1),s.h,s.d-.57,1.6,.75,.91,M.ochre)
        }
      }
      break
    default:
      if(level>0||level===0&&(s.kind==='lamp'||s.kind==='sign'||s.kind==='stanchion'))furniture(f,s)
  }
}

export function drawDaming(root,data,tile,level,u){
  const items=data.daming.tiles.get(tile.id)
  if(!items)return
  const batch=new Masonry(level)
  const finish=material(u,data.daming.gate,data.daming.museum,data.daming.study)
  for(const s of items){
    if(s.kind==='kite'){
      if(level>=0)deltaKite(root,s,finish,u)
      continue
    }
    draw(batch,s,data.daming)
    if(level>0&&s.kind==='lamp'){
      const lamps=root.userData.emitters??=[]
      lamps.push({x:s.x,z:s.z,y:s.y,r:7.8,k:0,gain:.64})
    }
  }
  if(!batch.used)return
  const mesh=batch.mesh(finish)
  mesh.name='Daming Palace National Heritage Park'
  if(level>=0&&items.some(s=>s.kind==='wangxian'||s.kind==='earth'||s.kind==='viewer'||s.kind==='sedges'||s.kind==='meadow'||s.finish==='gilded')){
    mesh.customDepthMaterial=cutoutDepth()
  }
  root.add(mesh)
  if(level>0)drawGlass(root,items,level,u,data.daming.museum,data.daming.study)
}
