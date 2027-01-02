import {woodland} from './woods.js'
import {key} from '../../../src/engine/survey/data.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {entrances,reserved,freeOfWalls,clearOfRoads,sections} from '../streets/verge.js'

const {min,max,abs,floor,ceil,hypot}=Math
const radius={scholar:.021,pendula:.039,plane:.021,ginkgo:.015,willow:.024,pine:.017,poplar:.013,oak:.021,tabuliformis:.019,fruit:.02,cypress:.017}
const mature={scholar:10.6,plane:13.35,ginkgo:10.8,willow:9.82,pine:13.65,poplar:16.2}
const keyAt=(x,z)=>key(floor(x/256),floor(z/256))
const growth=(kind,u)=>mature[kind]*(.68+u*.51)

function avenue(x,z,f){
  let name=0
  if(f.name)for(let i=0;i<f.name.length;i++)name=(Math.imul(name,31)+f.name.charCodeAt(i))|0
  const n=spotSeed(name||floor(x/372),name||floor(z/372))%10
  if(x> -2070&&x<2185&&z> -1870&&z<912)return n<6?'scholar':'plane'
  if(z>3240&&x< -2200||z< -7500)return n<4?'ginkgo':n<7?'plane':'poplar'
  return n<4?'plane':n<7?'scholar':n<9?'ginkgo':'poplar'
}

// The southern traffic loop borders the open gate square. It has
// neither a tree-lined island nor a row between each pair of lanes.
function southSquare(x,z){
  if(z<1134||z>1292||x< -177||x>53)return 1
  const width=abs(x+63)
  if(z<1202&&width<115-.42*(z-1134))return 0
  if(z<1264&&width<29&&z>1195)return 0
  if(z<1239&&width>36&&width<101)return .68
  if(z<1262&&width<58)return .56
  return 1
}

function roadRows(data,tile,plant,inside){
  sections(data,tile,11,(f,x,z,u,v,length,offset)=>{
    if(f.type===16||f.type===20||f.h<4.1)return
    const kind=avenue(x,z,f)
    const bank=f===data.chanba?.baliuRoad
    const step=kind==='poplar'?7.2:f.type<=17?9.74:11.8
    const phase=2.8+(spotSeed(f.pts[0]*8,f.pts[1]*8)%327)/100
    const limit=f.h*.5+(f.type<=17?1.73:1.32)
    const start=ceil((offset-phase)/step)
    for(let i=start,t=i*step+phase-offset;t<length;i++,t+=step){
      for(const side of [-1,1]){
        const a=x+u*t-v*limit*side,b=z+v*t+u*limit*side
        if(!inside(a,b))continue
        // Beside the tower, the two one-way ways share a low divider.
        // Only the outer kerbs carry small trees in the shopping blocks.
        const shops=data.avenue?.besideShops(f,a,b)
        // Baliu already has three tree rows between the road and river.
        if(shops&&side<0||bank&&side>0)continue
        const seed=spotSeed(a*8,b*8)
        if(seed%100<(f.type===19?77:f.type===18?24:9))continue
        const size=growth(kind,((seed>>8)&255)/255)*(f.type===19?.74:1)
        const scale=shops?.49:bank?.74:southSquare(a,b)
        if(!scale)continue
        const tree=plant(a,b,kind,size*scale,5.57,'avenue')
        if(tree){tree.alongX=u;tree.alongZ=v}
      }
    }
  })
}

// OSM orchard parcels near Bailuyuan have a median axis 26 degrees
// clockwise from east. West of town the common bearing is close to north.
function orchard(data,tile,inside,plant){
  const x=tile.x+128,z=tile.z+128
  const east=x>18800&&x<30200&&z>4820&&z<15100
  const angle=(east?25:x>0&&z<0?-6:-3)*Math.PI/180
  const u=Math.cos(angle),v=Math.sin(angle)
  const axis=u*x+v*z,row=u*z-v*x
  const step=5.37,aisle=6.43
  for(let j=ceil((row-182)/aisle);j<=(row+182)/aisle;j++){
    if(j%13===0)continue
    const age=.88+.24*(spotSeed(j,428)&255)/255
    for(let i=ceil((axis-182)/step);i<=(axis+182)/step;i++){
      const seed=spotSeed(i,j)
      if(seed%100<8)continue
      const a=i*step+((seed&255)-127)*.0023
      const b=j*aisle+((seed>>8&255)-127)*.0012
      const px=u*a-v*b,pz=v*a+u*b
      if(!inside(px,pz)||data.zone(px,pz)!==8)continue
      const h=age*(4.32+1.02*(seed>>>24)/255)
      plant(px,pz,'fruit',h,3.82,'orchard')
    }
  }
}

// Interpolate between small stands. The slower change in conifer
// abundance with altitude runs across this local patchwork.
function standMix(x,z){
  const a=x/73,b=z/73,i=floor(a),j=floor(b)
  const u=a-i,v=b-j
  const n=(spotSeed(i,j)&255)*(1-u)+(spotSeed(i+1,j)&255)*u
  const s=(spotSeed(i,j+1)&255)*(1-u)+(spotSeed(i+1,j+1)&255)*u
  return (n*(1-v)+s*v)/255
}

// The 32 m survey distinguishes closed woodland, scrub and open land.
// Crown class and height within a sample are estimates, not a tree census.
function mountain(plant,x,z,y,belt,test,k,s){
  const mix=standMix(x,z)
  const broken=belt>=11
  const low=belt===3||y>2680
  const rate=broken?.12:low?.68+.29*mix:belt>=4?.32:.99
  if(test>rate)return
  const conifers=min(.97,max(.024,.27+.00052*(y-1190)+(mix-.5)*1.42))
  const lishan=x>21700&&z<0
  const kind=lishan&&k<.245?'cypress':k>=conifers?'oak':y>1730&&k<(y-1730)*.00096?'pine':'tabuliformis'
  const h=(broken?7.38:low?11.3:14.91)*(.69+.48*s+.11*mix)
  const width=kind==='cypress'?1.15:kind==='oak'?1.16:1.24
  plant(x,z,kind,h,4.08,'infill',undefined,{width})
}

// The wooded mound at Lishanyuan rises above a mixture of open grass,
// cultivated ground and narrow shelter belts on the surrounding terraces.
// Approximate axes from OpenStreetMap ways 257071487 and 378143131.
function park(plant,x,z,belt,test,k,s){
  const v=z+13355,u=x-28624+.046*v
  const mound=abs(u)<177&&abs(v)<178
  const mix=standMix(x,z)
  const line=abs(u)>464||abs(v+283)>1086
  const group=belt<=4&&belt>0
  const rate=mound?.96:line?.72:group?.31+.59*mix:belt===5||belt===6?.12+.41*mix:.034+.18*mix**3
  if(test>rate)return
  const cone=mound?.37:.16
  const kind=k<cone*.54?'cypress':k<cone?'pine':k<cone+.14?'tabuliformis':k<.73?'scholar':group?'oak':'poplar'
  plant(x,z,kind,(mound?11.3:10.9)*(.71+.53*s),4.27,'infill')
}

function grove(data,tile,plant,inside){
  const central=tile.x+128,south=tile.z+128
  const high=data.grade(central,south)
  const cover=data.cover(central,south)
  const region=data.region
  const dense=cover===1&&region&&[1,2].includes(region.biome(central,south))
  const imperial=central>27980&&central<29320&&south> -14900&&south< -12380
  const n=cover===3||high>715||dense||imperial?31:cover===1?24:19
  let fruit=false
  const step=256/n
  const scatter=random(spotSeed(tile.x+993,tile.z+724))
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=tile.x+step*(i+.08+scatter()*.84),z=tile.z+step*(j+.08+scatter()*.84)
    const test=scatter(),k=scatter(),s=scatter()
    const district=data.zone(x,z),code=data.cover(x,z)
    if(code===5||code===6||district===11||district===13)continue
    if(district===8){fruit=true;continue}
    if(imperial&&district===5&&x>28108&&x<29180&&z> -14765&&z< -12509){
      park(plant,x,z,region?.biome(x,z)??0,test,k,s)
      continue
    }
    const edge=data.shore.signed(x,z)
    const y=data.grade(x,z)
    const mountains=y>715&&z>14000||y>609&&x>21700&&z<3900
    const quiet=code===1&&district===0
    const belt=quiet||mountains?region?.biome(x,z)??0:0
    if(mountains&&(district===7||!district||district===5&&belt<=3)){
      mountain(plant,x,z,y,belt,test,k,s)
      // The shore distance saturates at 31.75 m throughout the interior.
      if(edge>5&&edge<31&&test<.83&&belt<11){
        const width=1.38+.31*s
        plant(x,z,'shrub',2.71+1.86*k,0,'brush',undefined,{width})
      }
      continue
    }
    const coppice=belt===1||belt===2
    const wood=code===3||district===7||coppice
    const field=belt>=4&&belt<=10||district===9
    const scarcity=belt===15?.124:belt>=11?.018:field?.023:belt===3?.52:.155
    const old=x> -2040&&x<2060&&z> -1840&&z<875
    const bank=edge<12.5
    const density=wood?.984:bank?.69:district===5?.465:district===6?.297:
      district===4?.225:district===9?.026:district===1?.182:quiet?scarcity:old?.048:code===2?.089:.043
    if(test>density)continue
    if(region?.floodplain&&region.floodplain.sand(x,z)>.31)continue
    const kind=bank?k<.7?'willow':k<.85?'poplar':'plane':
      wood?k<.39?'pine':k<.74?'scholar':k<.9?'poplar':'plane':
      k<.36?'scholar':k<.63?'plane':k<.85?'ginkgo':k<.92?'pine':'poplar'
    const h=growth(kind,s)*(wood?1.14:1)
    plant(x,z,kind,h,wood?4.18:5.37,bank?'riparian':'infill')
  }
  if(fruit)orchard(data,tile,inside,plant)
  // Cluster the understorey in drifts, especially at the transition
  // between deep water and mown grass. It never blocks a footpath.
  for(let i=0;i<n*5;i++){
    const x=tile.x+scatter()*256,z=tile.z+scatter()*256
    const cover=data.cover(x,z),shore=data.shore.signed(x,z)
    if(cover===5||cover===6||cover===2&&shore>9||data.zone(x,z)===9||data.zone(x,z)===8)continue
    const belt=cover===1&&data.zone(x,z)===0?region?.biome(x,z)??0:0
    if(belt>=4&&shore>9)continue
    if(region?.floodplain&&region.floodplain.sand(x,z)>.53)continue
    const kind=shore<4||scatter()<.69?'grass':'shrub'
    const scale=kind==='grass'?(shore<4?.68:.35):1.14
    const a=scatter()*Math.PI*2,u=Math.cos(a),v=Math.sin(a)
    const count=3+floor(scatter()*7)
    for(let j=0;j<count;j++){
      const d=(j-count*.5)*scale*.79
      const xx=x+u*d+.8*(scatter()-.5),zz=z+v*d+.8*(scatter()-.5)
      const h=scale*(.45+scatter())
      if(inside(xx,zz))plant(xx,zz,kind,h,0,'low')
    }
  }
}

function generate(data,tile,approach,authored){
  const items=[],cells=new Map(),spacing=new Map()
  const trails=data.cuihua?.tiles.has(tile.id)?data.cuihua:
    data.zhongnan?.tiles.has(tile.id)?data.zhongnan:null
  const {x:left,z:top}=tile
  const inside=(x,z)=>x>=left&&z>=top&&x<left+256&&z<top+256
  function plant(x,z,kind,h,gap,origin,y,design){
    const soft=!radius[kind]
    if(origin!=='designed'){
      if(approach(x,z)||reserved(data,x,z))return
      if(data.shore.signed(x,z)<(soft?.22:1.36))return
      if(!freeOfWalls(data,x,z,soft?.31:origin==='survey'?1.15:2.32))return
      if(!clearOfRoads(data,x,z,origin==='brush'?3.36:soft?.46:.79))return
      if(!soft&&!clearOfRoads(data,x,z,h*.313,data.bridges))return
      // Preserve the forecourts and the first view between monuments.
      if(z>4513&&z<4585&&abs(x-1512.7+.728*(z-4570))<5.5)return
      if(z>2227&&z<2276&&abs(x+520.5+.797*(z-2240.6))<4)return
    }
    const gx=floor(x/8),gz=floor(z/8)
    if(gap)for(let b=gz-1;b<=gz+1;b++)for(let a=gx-1;a<=gx+1;a++){
      const near=spacing.get(key(a,b))
      if(near)for(const q of near)if((q.x-x)**2+(q.z-z)**2<gap*gap)return
    }
    y??=data.land(x,z)
    const r=(radius[kind]??0)*h*(origin==='infill'?design?.width??1:1)
    const p={x,z,y,kind,h,seed:spotSeed(x*64,z*64),origin,radius:r,height:h*.59}
    if(design){
      if(design.origin)p.origin=design.origin
      p.width=design.width
      p.tint=design.tint
    }
    p.dx=(data.land(x+1,z)-data.land(x-1,z))*.5
    p.dz=(data.land(x,z+1)-data.land(x,z-1))*.5
    if(y>606&&(origin==='infill'||origin==='brush')){
      p.wood=woodland(data,x,z)
      // The downhill edge of a flared root can overhang a steep slope.
      // At Cuihua use the same 4 m ground triangles as the trail trees.
      if(trails||soft||abs(p.dx)+abs(p.dz)>.69){
        const soil=trails?trails.soil(x,z):y
        const drop=(soft?.19*h:2.29*r)*hypot(p.dx,p.dz)
        const foot=soil-max(0,min((soft?.54:.21)*h,drop-(soft?0:.043*h)))
        if(y-foot>.05)p.foot=foot
      }
    }
    items.push(p)
    if(soft)return
    const k=key(gx,gz),id=(gx&31)+32*(gz&31)
    if(!spacing.has(k))spacing.set(k,[])
    const trunks=spacing.get(k)
    trunks.push(p)
    cells.set(id,trunks)
    return p
  }
  for(const p of authored)plant(p.x,p.z,p.kind,p.h,0,'designed',p.y,p)
  for(const p of tile.points)if(p.type===28){
    const nearWater=data.shore.signed(p.x,p.z)<10
    const kind=nearWater?'willow':spotSeed(p.x,p.z)%3?'scholar':'plane'
    plant(p.x,p.z,kind,growth(kind,random(spotSeed(p.x*8,p.z*8))()),2.8,'survey')
  }
  roadRows(data,tile,plant,inside)
  grove(data,tile,plant,inside)
  return {items,cells}
}

// The movement query can enter a new tile ahead of its scenery. Caching
// bounds the resident area, never the area where a trunk is solid.
export function groves(data,plan,approaches){
  const protectedSite=entrances(data,plan,approaches)
  const designed=new Map(),cache=new Map()
  for(const p of [...data.districts?.trees??[],...data.zhonglou?.trees??[],...data.modern?.trees??[],...data.platforms?.trees??[],...data.ramparts?.trees??[]]){
    const id=keyAt(p.x,p.z)
    if(!designed.has(id))designed.set(id,[])
    designed.get(id).push(p)
  }
  function at(id,tile){
    let patch=cache.get(id)
    if(patch)cache.delete(id)
    else{
      patch=generate(data,tile,protectedSite,designed.get(id)??[])
      if(cache.size>=300)cache.delete(cache.keys().next().value)
    }
    cache.set(id,patch)
    return patch
  }
  function trunks(x,z,r,u=x,v=z){
    const hits=[]
    const pad=r+.59
    const l=floor((min(x,u)-pad)/8),t=floor((min(z,v)-pad)/8)
    const b=floor((max(z,v)+pad)/8),a=floor((max(x,u)+pad)/8)
    const dx=u-x,dz=v-z,len=hypot(dx,dz)
    for(let j=t>>5;j<=b>>5;j++)for(let i=l>>5;i<=a>>5;i++){
      if(len>96&&abs((i*256+128-x)*dz-(j*256+128-z)*dx)>len*(182+pad))continue
      const id=key(i,j)
      const {cells}=at(id,cache.has(id)?null:data.tile(i*256,j*256))
      for(let q=max(j*32,t);q<=min(j*32+31,b);q++)for(let p=max(i*32,l);p<=min(i*32+31,a);p++){
        const clump=cells.get((p&31)+32*(q&31))
        if(clump)hits.push(...clump)
      }
    }
    return hits
  }
  // Keep the placement cache intact. A felled tree must still reserve its
  // original spot when street lamps are generated again after travel.
  function standing(plants){
    const trees=data.destruction?.trees
    return trees?.version?plants.filter(p=>!p.radius||!trees.isDown(p.x,p.z)):plants
  }
  return {stand:tile=>at(tile.id,tile).items,cached:id=>cache.get(id)?.items,trunks,standing,protectedSite}
}
