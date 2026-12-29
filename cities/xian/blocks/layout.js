import uses from './uses.json' with {type:'json'}

const {abs,min,max,floor,round,sqrt,imul}=Math
const tags=Object.entries(uses).map(([use,text])=>[use,new RegExp(text)])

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
  let signed=0,longest=0,edge=0,c=0,s=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],d=dx*dx+dz*dz
    signed+=p[j]*p[i+1]-p[i]*p[j+1]
    if(d>longest){longest=d;edge=j;c=dx;s=dz}
  }
  const span=sqrt(longest)||1
  c/=span;s/=span
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity
  for(let i=0;i<p.length;i+=2){
    const u=p[i]*c+p[i+1]*s,v=p[i+1]*c-p[i]*s
    u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)
  }

  const zone=data.zone(x,z)
  // Approximate inner face of the four long runs, in survey metres.
  const wall=min(x+2057,2169-x,z+1836+.014*x,846-.012*x-z)
  const old=wall>=0
  const bazaar=old&&x< -254&&x> -1540&&z< -85&&z> -1320
  const scholars=old&&z>580&&x> -905&&x<815
  const south=abs(x-1540)<526&&z>3930&&z<6460
  const gaoxin=x< -3420&&x> -10300&&z>1970&&z<10800
  const outer=max(abs(x)/15600,abs(z)/15100)
  const group=seed(floor(x/245),floor(z/205))
  const r=seed(f.x,f.z)
  let use
  if(f.name)for(const [type,pattern] of tags)if(pattern.test(f.name)){use=type;break}
  return {area:abs(signed)*.5,reverse:signed>0,edge,c,s,
    width:min(u1-u0,v1-v0),length:max(u1-u0,v1-v0),
    zone,old,wall,bazaar,scholars,south,gaoxin,outer,group,r,use,
    height:f.h,style:'',rise:0}
}

function estimate(f,m){
  const {zone,use,wall,old,bazaar,scholars,south,gaoxin,outer,group,r}=m
  const {area,width,length}=m
  const light=area<335||width<9
  const hall=use==='courtyard'
  const rural=zone===8||zone===9||outer>1.15&&zone===0
  const works=f.type===4||use==='shed'||zone===3&&!use||zone===13
  if(area<45||width<3.5)return 3.15+r*.95
  if(works)return (area>1820?10:area>400?7:4)+r*(area>1100?5:2.6)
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
    const tall=towerSite&&(gaoxin||use==='office'||r>.61)
    const floors=tall?13+floor((gaoxin?20:13)*(.7*group+.3*r)):5+floor(6*r)
    return floors*3.92+.8
  }
  // Narrow pre-lift slabs and larger, deeper apartment footprints can
  // share a residential land-use code. Keep cohorts of towers together.
  const deep=width>14.4||width>11.1&&f.pts.length>14
  const score=(zone===1?.21:0)+(deep?.34:0)+(area>540?.19:0)+(gaoxin?.14:0)
    +(abs(f.x)+abs(f.z)>6700?.12:0)+.52*group+.1*r
  if(width>10&&length<113&&area>380&&score>1.035){
    const floors=group>.71?32:group>.49?26:group>.31?18:12
    return (floors+floor(2.25*r))*3.04+.75
  }
  return (area<460?4+floor(r*3):5+floor(2.95*group))*3.15+.66
}

function architecture(f,h,m){
  const {zone,use,old,bazaar,scholars,south,gaoxin,group,r}=m
  if(f.type===5||h<2.3)return 'cover'
  if(f.type===4||use==='shed'||zone===13||zone===3&&!use&&h<20)return 'shed'
  if(h<17&&(use==='courtyard'||scholars||bazaar&&r<.47||old&&m.wall<99||south||zone===5&&r<.59))return 'court'
  if(h<27&&(south||old&&m.area>365&&(bazaar||abs(f.z)<112||abs(f.x+62)<100)))return 'avenue'
  if(use==='mall'||zone===2&&m.area>3500)return 'mall'
  if(use==='campus'||zone===4&&h<48)return 'campus'
  if(h>114||h>13&&(use==='office'||use==='hotel'||zone===2||f.type===3||gaoxin&&!zone&&m.width>28))return 'office'
  if(h>31)return 'tower'
  if(h<13.5)return 'lane'
  return group<.38?'brick':'slab'
}

export function design(data,f){
  const m=site(data,f)
  m.style=architecture(f,f.h-f.bot,m)
  m.rise=riseOf(f,m)??0
  return m
}

// Restrict pitched roofs to quadrilaterals with two long parallel sides.
// The renderer and the walking surface use the same diagonal in each half.
function riseOf(f,m){
  if(f.bot||f.flags&4||f.pts.length!==8||m.width<3.6||m.area<32||m.area<.93*m.width*m.length)return
  const shed=m.style==='shed'&&m.area>580
  if(!shed&&m.style!=='court'&&!(m.style==='lane'&&m.r<.27&&m.height<11))return
  return min(shed?1.55:2.72,m.width*(shed?.057:.191),m.height*.229)
}

export function pitch(f,edge,rise){
  const p=f.pts
  const e=i=>{
    const j=(edge+2*i)%8
    return [p[j],p[j+1],0]
  }
  const a=e(0),b=e(1),c=e(2),d=e(3)
  const high=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,rise]
  const u=high(a,d),v=high(b,c)
  return {a,b,c,d,u,v,rise}
}

function onRoof(data,f,edge,rise){
  return (x,z)=>{
    const {a,b,c,d,u,v}=pitch(f,edge,rise)
    const faces=[[a,b,v],[a,v,u],[c,d,u],[c,u,v]]
    const bottom=data.base(f)+f.h-rise
    for(const [p,q,r] of faces){
      const dx=x-p[0],dz=z-p[1],ux=q[0]-p[0],uz=q[1]-p[1],vx=r[0]-p[0],vz=r[1]-p[1]
      const det=ux*vz-uz*vx
      const s=(dx*vz-dz*vx)/det,t=(dz*ux-dx*uz)/det
      if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)return bottom+s*q[2]+t*r[2]
    }
    return bottom
  }
}

export function refineBlocks(data,reserved){
  for(const f of data.buildings){
    if(reserved(f)||f.flags&4||f.bot||f.type===5)continue
    const m=site(data,f)
    f.h=m.height=round(estimate(f,m)*10)*.1
    if(f.pts.length!==8)continue
    m.style=architecture(f,f.h,m)
    const rise=riseOf(f,m)
    if(rise)f.roofY=onRoof(data,f,m.edge,rise)
  }
}
