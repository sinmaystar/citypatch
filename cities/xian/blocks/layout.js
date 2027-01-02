import {contains,closest} from '../../../src/engine/survey/data.js'
import {landUse,revise,neighbourhoodHeight} from './profile.js'
import {shidaiSkyline} from '../modern/changan.js'
import {xianghuwan} from '../chanba/skyline.js'
import {installShijia} from './shijia-plan.js'
import {installScreen} from './xiejiacun.js'
import {housing} from './rows.js'
import uses from './uses.json' with {type:'json'}

const {abs,min,max,floor,round,sqrt,imul}=Math
const {residence,...patterns}=uses
const address=new RegExp(residence)
const purposes={
  school:'campus',university:'campus',hospital:'campus',dormitory:'campus',
  hotel:'hotel',office:'office',warehouse:'shed',industrial:'shed',
  house:'house',terrace:'house',detached:'house',retail:'shop'
}
const tags=Object.entries(patterns).map(([use,text])=>[use,new RegExp(text)])

export function seed(x,z){
  let n=imul(round(x*8),73856093)^imul(round(z*8),19349663)
  n=imul(n^(n>>>16),0x7feb352d)
  n=imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}

// The longest surveyed eave supplies a local axis even for a rotated row.
// Work with its normal projection, not the width of the world bounding box.
function site(data,f){
  const {x,z,pts:p}=f
  let signed=0,longest=0,c=0,s=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],d=dx*dx+dz*dz
    signed+=p[j]*p[i+1]-p[i]*p[j+1]
    if(d>longest){longest=d;c=dx;s=dz}
  }
  const span=sqrt(longest)||1
  c/=span;s/=span
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity
  for(let i=0;i<p.length;i+=2){
    const u=p[i]*c+p[i+1]*s,v=p[i+1]*c-p[i]*s
    u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)
  }

  const source=data.osmUses?.[f.profile>>>25]
  const area=abs(signed)*.5
  let zone=landUse(f,data.zone(x,z))
  const home=(source==='residential'||source==='apartments')&&zone!==4&&zone!==13
  const numbered=f.type===2&&!!f.name&&address.test(f.name)
  if(home)zone=1
  if(source==='commercial'&&!zone)zone=2
  // Approximate inner face of the four long runs, in survey metres.
  const wall=min(x+2057,2169-x,z+1836+.014*x,846-.012*x-z)
  const old=wall>=0
  const bazaar=old&&x< -254&&x> -1540&&z< -85&&z> -1320
  const scholars=old&&z>642&&x> -52&&x<765
  const south=abs(x-1540)<445&&z>3930&&z<6950
  const promenade=abs(x-1526)<147&&z>4810&&z<6350
  const gaoxin=x< -3420&&x> -10300&&z>1970&&z<10800
  const outer=max(abs(x)/15600,abs(z)/15100)
  const group=seed(floor(x/245),floor(z/205))
  const r=seed(f.x,f.z)
  let use
  if(f.name)for(const [type,pattern] of tags)if(pattern.test(f.name)){use=type;break}
  if(home&&use!=='campus')use=undefined
  if(source!=='house'||area<420)use??=purposes[source]
  let mid=(v0+v1)*.5
  if(v1-v0>u1-u0){mid=-(u0+u1)*.5;const t=c;c=-s;s=t}
  return {area,reverse:signed>0,c,s,mid,
    width:min(u1-u0,v1-v0),length:max(u1-u0,v1-v0),
    zone,old,wall,bazaar,scholars,south,promenade,gaoxin,outer,group,r,use,home,numbered,
    height:f.h,style:'',rise:0,plant:null}
}

function estimate(f,m,mean=0){
  const {zone,use,wall,old,bazaar,scholars,south,gaoxin,outer,group,r}=m
  const {area,width,length}=m
  const light=area<335||width<9
  const hall=use==='courtyard'
  const rural=zone===8||zone===9||outer>1.15&&zone===0
  const works=f.type===4||use==='shed'||zone===3&&!use||zone===13
  if(use==='altar')return 1.7
  if(use==='ruin')return old?4.2+r*1.65:1.2+r*2.4
  if(use==='museum')return (area<510?4.55:area<3600?8.1:10.4)+r*3.3
  if(use==='parking')return (3+floor(3*r))*3.33
  if(use==='dealer')return 6.2+floor(r*2.43)*3.3
  if(area<45||width<3.5)return 3.15+r*.95
  if(works)return (area>1820?10:area>400?7:4)+r*(area>1100?5:2.6)
  if(use==='house')return (1+floor(r*2.89))*3.16+.6
  if(use==='shop')return (area<240?1:area>2800?4:2+floor(r*2.7))*4.12+.61
  if(hall)return (area>370?10.3:area>95?6.7:4.2)+r*2.6
  if(light){
    const small=rural||zone>=5&&zone<=9||old&&wall<68
    const n=small||area<76?r<.64?1:2:area<150?1+floor(r*2.4):2+floor(r*(old?2:3))
    return n*3.1+.55+.42*group
  }
  if(old){
    const edge=wall<87||scholars&&area<730
    const low=bazaar&&area<890
    const floors=edge?2+floor(1.9*r):low?3+floor(1.97*r):
      use==='mall'||use==='hotel'||area>1310?5+floor(2.98*r):4+floor(2.85*r)
    return min(edge?10.5:24,floors*(use?3.65:3.19)+.6)
  }
  if(use==='parkOffice')return (6+floor(6*group+r))*3.85+.7
  if(south)return min(25,(area<1100?3:4)*3.95+floor(r*3)*3.58)
  if(zone===5||zone===7||zone===12||zone===14||rural)return 4.7+floor(3*r)*3.3
  if(use==='mall'||area>4800||width>68)return min(36,(3+floor(r*5))*4.5)
  if(use==='campus'||zone===4){
    const floors=area<590?3+floor(3*r):5+floor(3*group)+(area>1240&&r>.84?5:0)
    return floors*3.58+.57
  }
  const commercial=use==='office'||use==='hotel'||f.type===3||zone===2
  const towerSite=width>17&&length<94&&area>570
  if(commercial||towerSite&&gaoxin&&!zone&&width>28){
    const tall=towerSite&&width<49&&length<90&&(use==='office'||gaoxin||mean>25)
    const floors=tall?13+floor((gaoxin?20:13)*(.7*group+.3*r)):5+floor(6*r)
    if(mean>0&&tall&&use!=='office'&&mean<25)return (6+floor(.28*mean+group*4))*3.85+.75
    return floors*3.92+.8
  }
  // Narrow pre-lift slabs and larger, deeper apartment footprints can
  // share a residential land-use code. Keep cohorts of towers together.
  const deep=width>14.4||width>11.1&&f.pts.length>14
  const score=(zone===1?.21:0)+(deep?.34:0)+(area>540?.19:0)+(gaoxin?.14:0)
    +(abs(f.x)+abs(f.z)>6700?.12:0)+.52*group+.1*r
  if(width>10&&width<44&&length<113&&area>380&&score>1.035){
    const floors=mean?min(28,max(6,round(mean*.72+group*5))):outer>1.1?6:11+floor(13*group)
    return floors*3.08+.65
  }
  return (area<460?4+floor(r*3):5+floor(2.95*group))*3.15+.66
}

function architecture(f,h,m){
  const {zone,use,old,bazaar,scholars,south,gaoxin,group,r}=m
  if(use==='ruin'||use==='altar')return 'ruin'
  if(f.type===5||h<2.3)return 'cover'
  if(use==='museum')return 'museum'
  if(use==='dealer')return 'dealer'
  if(use==='parking')return 'parking'
  if(use==='parkOffice')return 'office'
  if(use==='campus')return 'campus'
  if(f.type===4||use==='shed'||zone===13||zone===3&&!use&&h<20)return 'shed'
  if(h<17&&(use==='courtyard'||scholars||bazaar&&r<.37||old&&m.wall<99||south&&r<.63||zone===5&&r<.59))return 'court'
  if(h<27&&(south||old&&m.area>365&&(bazaar||abs(f.z)<112||abs(f.x+62)<100))){
    if(use==='mall'||use==='hotel'||use==='office'||r>.89)return 'mall'
    return r<.34||south&&r<.72?'avenue':'gallery'
  }
  if(use==='mall'||use==='shop'||zone===2&&m.area>3500)return 'mall'
  if(zone===4&&h<48)return 'campus'
  if(h>114||h>13&&(use==='office'||use==='hotel'||zone===2||f.type===3||gaoxin&&!zone&&m.width>28))return 'office'
  if(h>31)return 'tower'
  if(h<13.5)return 'lane'
  return group<.38?'brick':'slab'
}

function roof(f,m){
  if(f.bot||f.flags&4||m.width<3.6||m.area<32)return
  const shed=m.style==='shed'&&m.area>580
  const house=m.style==='lane'&&m.r<.27&&m.height<11
  if(m.style==='court'||(shed||house)&&f.pts.length===8&&m.area>.93*m.width*m.length){
    m.rise=min(shed?1.55:2.72,m.width*(shed?.057:.191),m.height*.229)
    return
  }
  if(f.infill||m.height<17||m.width<12||m.r<.12||m.style==='shed')return
  if(m.height<30&&m.r<.62||m.old&&m.height>22.2)return
  const plant=zhuqueView(f)?.plant
  const z=plant?.shaft??f.z
  if(!contains(f,f.x,z))return
  // The plant room must fit inside the footprint, including re-entrant
  // corners. Bound its diagonal by the nearest wall.
  const radius=sqrt(closest(f,f.x,z,Infinity,true).d2)
  if(radius<3.6)return
  m.plant={w:min(radius*.858,m.length*.235,plant?.halfSpan??Infinity),d:min(radius*.42,m.width*.217),z}
  if(plant?.crest)m.plant.crest=plant.crest
  m.rise=plant?(plant.crest??f.h)-f.h+plant.rise:m.height>40?3.15:1.73
}

export function classify(data,f){
  const m=site(data,f)
  m.style=architecture(f,f.h-f.bot,m)
  return m
}

export function design(data,f){
  const m=classify(data,f)
  roof(f,m)
  if(f.shijia)m.shijia=f.shijia
  return m
}

// A step higher than a walking stride needs its own wall. Using roofY
// for a sheer step would push a walker to the parent building's perimeter.
function installRoof(data,f,m){
  const {c,s,mid,width,rise,plant,use}=m
  if(!rise&&use!=='altar')return !!f.name&&installShijia(data,f,m)
  if(f.blockRoof)return true
  if(plant){
    const {w,d,z,crest}=plant
    const pts=[]
    for(const [u,v] of [[-w,-d],[w,-d],[w,d],[-w,d]]){
      pts.push(f.x+u*c-v*s,z+u*s+v*c)
    }
    f.blockRoof=data.obstacle(pts,data.base(f),f.h+rise)
    if(crest)installScreen(data,f,z,crest)
  }else if(use==='altar'){
    f.blockRoof=[.792,.574,.346].map((scale,k)=>{
      const ring=f.pts.map((coord,i)=>{
        const center=i%2?f.z:f.x
        return center+(coord-center)*scale
      })
      return data.obstacle(ring,data.base(f),f.h*(k+2))
    })
  }else if(rise){
    f.roofY=(x,z)=>data.base(f)+f.h-rise*min(1,2*abs(z*c-x*s-mid)/width)
  }
  return true
}

export function fitInfill(data,f){
  const m=site(data,f)
  f.h=m.height=round(neighbourhoodHeight(f,m)*10)/10
  m.style=architecture(f,f.h,m)
  roof(f,m)
  if(m.rise)installRoof(data,f,m)
}

// Roofs visible west of Zhuque. Match both edges of the surveyed
// bounds so the lower block between the north towers stays separate.
const westRoofs=new Map([
  // 环城南路西段, in front of the distant skyline
  [-1136.625,{top:971.875,height:37.1}],
  [-1272.75,{top:980.25,height:34.7}],
  // A lower roof behind the middle tower, visible in the northern gap.
  [-2639.25,{top:776.5,height:83.5}],
  // The aligned roofs on 解家村路 have different equipment above them.
  [-2579.5,{top:724,height:96.5,plant:{halfSpan:3.2,shaft:741.1875,crest:102.4,rise:1.42}}],
  [-2579.375,{top:794.25,height:96.5,plant:{halfSpan:5.6,shaft:811.5625,crest:102.4,rise:5.12}}],
  [-2578.25,{top:860.125,height:102.4,plant:{halfSpan:5.45,rise:1.16}}]
])

function zhuqueView(f){
  if(f.type!==2||f.x< -2625||f.x> -1108||f.flags&4||f.bot)return
  const roof=westRoofs.get(f.left)
  if(roof?.top===f.top)return roof
}

export function estimateBlocks(data,reserved,apply){
  function set(f,m,match){
    const mean=match===undefined&&m.area>330&&m.width>10?data.blockHeight?.(f.x,f.z):0
    const h=xianghuwan(f)??shidaiSkyline(f)??zhuqueView(f)?.height??match??revise(f,m,estimate(f,m,mean))
    apply(f,m,round(h*10)/10)
  }
  const plan=housing(data.blockHeight)
  for(const f of data.buildings){
    if(f.bot||f.type===5)continue
    if(reserved(f)){
      // The Shidai models still define the spacing between residential rows.
      if(shidaiSkyline(f))plan.include(f,site(data,f))
      continue
    }
    const m=site(data,f)
    if(!plan.include(f,m)&&!(f.flags&4))set(f,m)
  }
  plan.apply((f,m,h)=>{
    if(!reserved(f))set(f,m,h)
  })
}

export function refineBlocks(data,reserved,onRoof){
  estimateBlocks(data,reserved,(f,m,h)=>{
    f.h=m.height=h
    if(f.rebuilt)return
    m.style=architecture(f,h,m)
    roof(f,m)
    if(installRoof(data,f,m))onRoof?.(f)
  })
}

export function refineWing(data,f){
  const m=design(data,f)
  installRoof(data,f,m)
}
