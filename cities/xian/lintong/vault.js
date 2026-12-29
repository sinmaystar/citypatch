import {P,inscription} from './materials.js'
import {doors,balcony,bed,vault,vestibule as entrances} from './museum.js'

const {abs,ceil,sin,PI}=Math
const sides=[-1,1]
const span=194.5,bays=24,step=span/bays
const joists=28
const half=34.9
const rise=z=>vault(z)-.23
const chord=z=>rise(z)-1.73-.37*(z/35)**2

function covering(g,inside){
  const n=g.level<0?12:joists
  for(let j=0;j<n;j++){
    const z=(j*2/n-1)*half,b=((j+1)*2/n-1)*half
    const y=vault(z),h=vault(b)
    const daylight=abs(z+b)<5.1
    g.quad(daylight?P.glazing:P.shell,[-97.5,y,z],[-97.5,h,b],[97.5,h,b],[97.5,y,z])
    if(!inside)continue
    if(daylight){
      for(let i=0;i<bays;i++){
        const x=-span*.5+i*step
        g.quad(P.rooflight,[x,y-.2,z],[x+step,y-.2,z],[x+step,h-.2,b],[x,h-.2,b])
      }
    }else{
      g.quad(P.soffit,[-97.5,y-.2,z],[97.5,y-.2,z],[97.5,h-.2,b],[-97.5,h-.2,b])
    }
    const special=abs(z+b)>28&&abs(z+b)<39
    if(special)for(let i=1;i<bays;i+=2){
      const x=(i+.52)*step-span*.5
      g.quad(P.rooflight,[x-.64,y-.215,z],[x+.64,y-.215,z],[x+.64,h-.215,b],[x-.64,h-.215,b])
    }
    if(g.level>1)g.box(0,rise(z)-.13,z,span,.115,.09,P.batten)
  }
  if(g.level<0)return
  for(let i=0;i<=bays;i++){
    const x=i*step-span*.5
    for(let j=0;j<n;j++){
      const z=(j*2/n-1)*half,b=((j+1)*2/n-1)*half
      g.quad(P.rib,[x-.086,vault(z)+.051,z],[x-.086,vault(b)+.051,b],
        [x+.086,vault(b)+.051,b],[x+.086,vault(z)+.051,z])
    }
  }
}

// A shallow lattice under the crown runs the full length of the hall.
// The much deeper arches meet it at right angles on angled concrete shoes.
function steelwork(g){
  const fine=g.level>1
  for(let i=0;i<=bays;i++){
    const x=i*step-span*.5+(i===0?.79:i===bays?-.79:0)
    const truss=g.batch.facade(g.frame.site,-1)
    for(let j=0;j<joists;j++){
      const u=(2*j/joists-1)*34.12,v=(2*(j+1)/joists-1)*34.12
      const y=chord(u),Y=chord(v),a=rise(u),b=rise(v)
      truss.beam(u,y,v,Y,x,.15,.35,P.truss)
      truss.beam(u,a-.15,v,b-.15,x,.14,.19,P.web)
      if(!fine)continue
      truss.beam(u,y+.067,v,Y+.067,x,.036,.47,P.web)
      truss.box(u,y+.15,x,.081,a-y-.21,.15,P.truss)
      const p=(u+v)*.5,q=chord(p)+.14
      truss.beam(u,a-.25,p,q,x,.107,.097,P.web)
      truss.beam(p,q,v,b-.25,x,.107,.097,P.web)
      truss.box(p,q-.17,x,.34,.2,.22,P.truss)
    }
    for(const side of sides){
      const z=side*33.92
      truss.beam(-z,2.64,-z+side*1.98,4.7,x,1.32,.93,P.plaster)
      g.box(x,4.83,z,.81,1.01,.98,P.steel)
      g.box(x,5.75,z,.9,.24,1.07,P.web)
      if(i===bays||!fine)continue
      for(const k of [1,3,5,7,9,11,13]){
        const v=side*k*(34.12/14),h=rise(v)
        g.box(x+step/2,h-1.162,v,step,.117,.162,P.web)
        for(let t=0;t<6;t++){
          const l=x+step*t/6,r=l+step/6
          const a=h-(t%2?.1:1.16),b=h-(t%2?1.16:.1)
          g.beam(l,a,r,b,v,.089,.096,P.web)
        }
      }
      if(side<0)for(let j=0;j<3;j++){
        const a=x+step*j/3,b=a+step/3
        g.rod([a,19.38,-2.44],[b,19.38,2.44],.056,P.steel,4,.056,false)
        g.rod([a,19.38,2.44],[b,19.38,-2.44],.056,P.steel,4,.056,false)
      }
      g.rod([x,5.5,z],[x+step,rise(z),z],.063,P.steel,4,.063,false)
      g.rod([x,rise(z),z],[x+step,5.5,z],.063,P.steel,4,.063,false)
    }
    if(i%3===1){
      g.box(x,17.14,0,.5,.53,.46,P.steel)
      g.box(x,17.095,0,.408,.056,.376,P.lamp)
    }
  }
}

function clerestories(g){
  for(const side of sides){
    const z=side*34.69
    g.box(0,-3.3,z,span,7.32,.42,P.exterior)
    g.box(0,-.23,z-side*.221,span,4.23,.03,P.plaster)
    g.box(0,3.54,z,span,.57,.82,P.plaster)
    g.box(0,7.24,z,span,.46,1.18,P.concrete)
    if(g.level<0){
      g.box(0,4.01,z,span,3.29,.26,P.glazing)
      continue
    }
    for(let i=0;i<bays;i++){
      const x=(i+.5)*step-span*.5
      g.box(x-step/2,3.94,z,.41,3.66,.55,P.exterior)
      g.box(x,4.07,z,step-.43,3.26,.063,P.glazing)
      if(g.level<1)continue
      const v=z-side*.107
      g.wall(x-step*.5+.22,4.06,x+step*.5-.22,7.33,v,i%5?P.daylight:P.fanlight)
      g.box(x,5.42,z,step,.079,.254,P.steel)
      for(let j=-2;j<=2;j++)g.box(x+j*step/5,4.08,z,.072,3.18,.25,P.steel)
      if(g.level>1){
        for(const h of [4.46,6.62])g.box(x,h,z,step,.028,.264,P.steel)
        g.box(x,2.08,z-side*.246,.56,.73,.15,P.slate)
        g.box(x,2.1,z-side*.332,.485,.66,.066,P.badge)
      }
      g.box(x,3.66,z-side*.6,.34,.22,.58,P.steel)
      g.box(x,3.57,z-side*.76,.248,.106,.28,P.fluorescent)
      g.box(x,.018,z-side*.257,step,.19,.12,P.slate)
    }
  }
}

function gables(batch,site){
  for(const end of sides){
    const g=batch.facade(site,-end)
    const inside=end===1
    const gap=inside?12.5:3.1
    for(const side of sides){
      const w=half-gap
      g.box(side*(gap+w/2),-2,97.04,w,7.34,.42,P.exterior)
      g.wall(side*gap,0,side*half,5.35,96.81,P.plaster)
    }
    if(!inside){
      g.box(0,3.55,97.04,6.2,1.81,.42,P.exterior)
      g.box(0,3.22,96.73,6.26,.34,.46,P.slate)
      g.wall(-.79,3.24,.79,3.49,96.49,inscription('exit',P.white))
    }
    for(let j=0;j<joists;j++){
      const l=half*(j*2/joists-1),r=half*((j+1)*2/joists-1)
      const a=vault(l),b=vault(r)
      g.quad(P.exterior,[l,5.35,97.25],[r,5.35,97.25],[r,b,97.25],[l,a,97.25])
      g.beam(l,a-.46,r,b-.46,97.28,.48,.66,P.concrete)
      if(g.level<0)continue
      if(inside&&l>=-20&&r<=20){
        g.quad(P.glazing,[l,8.4,97.39],[r,8.4,97.39],[r,b-.47,97.39],[l,a-.47,97.39])
        for(let i=0;i<4;i++){
          const y=10.6+i*2.06
          if(y<Math.min(a,b)-.62)g.beam(l,y,r,y,97.48,.139,.163,P.portal)
        }
        if(g.level>0){
          const x=(l+r)*.5
          g.box(x,8.4,97.48,.061,(a+b)*.5-8.89,.071,P.steel)
          g.beam(l,a-.884,r,b-.884,97.43,.374,.104,P.slate)
        }
      }
      if(j%2===0){
        g.box(l,5.29,97.36,.469,a-5.49,.777,P.exterior)
        g.box(l,4.42,96.63,.43,a-4.68,.48,P.plaster)
      }
      if(g.level<1)continue
      if(!inside&&l>=-25&&r<=25){
        g.wall(l+.01,3.86,r-.02,5.94,96.68,P.fanlight)
        g.wall(l+.01,3.86,r-.02,5.94,97.38,P.glazing)
        g.box(l,3.75,97.16,.17,2.25,.93,P.plaster)
      }
      if(inside&&l>=-20&&r<=20){
        g.quad(P.daylight,[l,8.35,96.98],[r,8.35,96.98],[r,b-.47,96.98],[l,a-.47,96.98])
      }
    }
  }
}

function balconyRail(g,x,z,w,y){
  const d=.097
  g.box(x,y+.201,z,w,.55,d,P.slate)
  g.box(x,y+.958,z,w,.069,d+.017,P.white)
  g.box(x,y+.13,z,w,.025,d,P.steel)
  const n=ceil(w/1.59)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    g.box(u,y,z,.054,.969,d+.008,P.plaster)
    if(i<n&&g.level===2)for(let j=1;j<8;j++){
      g.box(u+w*j/(8*n),y+.75,z,.017,.221,.025,P.white)
    }
  }
}

function gallery(batch,site){
  const g=batch.facade(site)
  const east=batch.facade(site,-1)
  const sideStep=29.5
  g.box(-92.625,-6,0,9.25,6,69.8,P.tiles)
  g.box(90.125,-6,0,14.25,6+balcony,48,P.tiles)
  for(const side of sides){
    g.box(-2.5,-6,32.2*side,171,6,5.4,P.tiles)
    g.box(90.125,-6,31.25*side,14.25,6,7.3,P.tiles)
    g.box(-2.5,bed,sideStep*side,171,-bed,.15,P.cut)
  }
  if(g.level<1)return
  for(const side of sides){
    balconyRail(g,-2.5,29.95*side,172,0)
    g.box(83.24,-1.1,side*26.75,.31,1.1,5.5,P.plaster)
    for(const h of [.36,.98]){
      const y=h+balcony
      g.rod([83.44,y,23.95*side],[83.44,h,27.65*side],.054,P.steel,6)
      g.box(83.44,h-.032,28.82*side,.09,.092,2.45,P.steel)
    }
    for(let i=0;i<=4;i++){
      const y=i<3?balcony-i*balcony/3:0
      g.box(83.44,y,side*(24+1.2*i),.092,.98,.092,P.steel)
    }
  }
  balconyRail(east,0,83.44,48,balcony)
  balconyRail(east,0,-88.45,60,0)
  east.wall(-24,-.82,24,balcony-.19,82.985,P.plaster)
  east.box(0,balcony-.31,82.94,48,.29,.48,P.concrete)
  lowerGallery(east)
}

function lowerGallery(east){
  east.box(0,bed,81.29,48,-bed-.68,3.41,P.concrete)
  east.floor(-24,79.58,24,83,-.666,P.walk)
  const y=-.662,v=80.681,d=1.282
  for(let i=-17;i<=17;i++){
    const x=i*d
    east.rod([x,y,v],[x,y+.86,v],.03,P.gold,7)
    east.rod([x,y,v],[x,y+.049,v],.176,P.gold,12,.133)
    east.rod([x,y+.049,v],[x,y+.121,v],.078,P.gold,9,.031)
    east.rod([x,y+.791,v],[x,y+.813,v],.052,P.copper,9)
    east.rod([x,y+.84,v],[x,y+.868,v],.036,P.copper,9,.057)
    east.rod([x,y+.868,v],[x,y+.916,v],.057,P.gold,9,.068)
    east.rod([x,y+.916,v],[x,y+.977,v],.068,P.gold,9,.019)
    if(i===17)continue
    const n=east.level>1?9:4
    const point=t=>[x+t*d,y+.824-.287*sin(t*PI),v]
    for(let j=0;j<n;j++){
      const fitting=j===0||j===n-1
      east.rod(point(j/n),point((j+1)/n),fitting?.029:.023,fitting?P.gold:P.velvet,6,.023,false)
    }
  }
  for(let j=-3;j<3;j++){
    const x=j*6.4+3.2
    const page=(u,v,dy=0)=>[x+u,-.511+v*.703+dy,80.519-v*.932]
    const board=(l,b,r,t,m,h=.012)=>east.quad(m,page(l,b,h),page(r,b,h),page(r,t,h),page(l,t,h))
    board(-.952,0,.952,1,P.chartBack,0)
    board(-.952,0,.952,1,P.label,-.044)
    for(const side of sides){
      const x=side*.952
      east.quad(P.label,page(x,0),page(x,1),page(x,1,-.044),page(x,0,-.044))
    }
    for(const v of [0,1]){
      east.quad(P.chartBack,page(-.952,v),page(.952,v),page(.952,v,-.044),page(-.952,v,-.044))
    }
    board(-.411,.786,.411,.92,inscription(j%2?'plan':'army',P.ink))
    const captions=j%2?['east','excavate','rear']:['north','south','horses']
    for(const [k,label] of captions.entries()){
      const y=.581-k*.171
      board(-.672,y,.596,y+.097,inscription(label,P.caption))
    }
    east.box(x,-.668,80.086,1.672,.119,.91,P.ink)
    for(const k of sides)east.box(x+k*.61,-.57,79.952,.086,.441,.071,P.steel)
    if(east.level>1&&j===-1){
      east.box(x+1.19,-.668,80.172,.362,.537,.088,P.ink)
      east.wall(x+1.026,-.612,x+1.354,-.147,80.222,P.label)
      east.wall(x+1.042,-.481,x+1.338,-.392,80.231,P.badge)
      east.wall(x+1.068,-.341,x+1.312,-.209,80.231,inscription('pitNumber',P.copper))
    }
  }
}

function arrow(g,u,y,x,s,m){
  g.box(u,y,x,.218,.027,.009,m)
  for(const j of sides)g.beam(u+.034*s,y+.067*j,u+.121*s,y,x,.033,.012,m)
}

function wayfinding(g,x){
  g.box(0,5.24,x,25,2.68,.642,P.plaster)
  g.box(0,5.214,x,25,.074,.715,P.concrete)
  if(g.level<1)return
  const at=x+.147
  g.box(0,4.312,at,4.673,.462,.139,P.base)
  g.wall(-.596,4.451,.596,4.623,at+.083,inscription('pit',P.white))
  for(const j of sides){
    const u=j*1.784
    g.box(j*1.361,4.741,at,.043,.478,.079,P.steel)
    g.box(j*1.59,4.312,at+.073,.026,.464,.024,P.slate)
    g.wall(u-.14,4.467,u+.14,4.614,at+.083,inscription('exit',P.white))
    arrow(g,j*2.112,4.517,at+.09,j,P.fluorescent)
    const v=3.853*j
    g.box(v,5.37,x+.332,.903,.534,.036,P.label)
    g.wall(v-.201,5.574,v+.201,5.798,x+.359,inscription('exit',P.ink))
    arrow(g,v+.206*j,5.447,x+.364,j,P.ink)
    g.box(2.619*j,5.079,x+.13,.374,.141,.294,P.base)
    for(const k of sides){
      const z=2.619*j+.118*k
      g.rod([z,5.137,x+.262],[z,5.071,x+.311],.061,P.steel,7)
      g.rod([z,5.071,x+.311],[z,5.063,x+.318],.047,P.fluorescent,7)
    }
  }
}

function portal(g,{x,piers,open}){
  if(open)wayfinding(g,x)
  else for(const z of doors){
    g.wall(z-2.22,balcony+3.79,z+2.22,7.92,x+.27,P.glazing)
    g.wall(z-2.22,balcony+3.79,z+2.22,7.92,x-.24,P.fanlight)
    g.box(z,balcony+3.68,x,4.64,.2,.76,P.varnish)
    g.box(z,6.981,x+.4,4.42,.865,.29,P.plaster)
    g.box(z,6.847,x+.472,4.42,.15,.524,P.concrete)
    if(g.level>0){
      g.box(z,6.739,x+.47,4.463,.102,.334,P.slate)
      g.box(z,5.41,x+.284,.066,1.364,.152,P.varnish)
      g.box(z,5.759,x+.289,4.437,.064,.136,P.varnish)
    }
    for(const side of sides){
      const u=z+side*1.74
      g.box(u,balcony,x,.934,3.69,.211,P.glazing)
      for(const j of [-1,1])g.box(u+j*.465,balcony,x,.117,3.75,.29,P.varnish)
      g.box(u,balcony+.52,x,.9,.274,.25,P.varnish)
      g.box(u,balcony+1.41,x,.9,.111,.238,P.gold)
      if(g.level>1)g.rod([u-side*.29,balcony+.82,x+.18],[u-side*.29,balcony+1.52,x+.18],.031,P.gold,7)
    }
  }
  for(const z of piers){
    g.box(z,-2,x,.683,9.93,.952,P.exterior)
    g.box(z,balcony,x,.784,.67,1.07,P.slate)
    g.box(z,6.93,x,.78,.82,1.08,P.concrete)
  }
}

function vestibule(batch,site){
  const g=batch.facade(site,-1)
  g.box(0,-4,112.5,27.2,4+balcony,30.5,P.tiles)
  for(const s of sides){
    g.box(13.34*s,-3.4,112.5,.52,11.25,30.5,P.exterior)
    g.box(13*s,balcony,112.5,.16,.55,30.5,P.slate)
    if(g.level>=1){
      for(let i=0;i<7;i++){
        const v=99.4+4.38*i
        g.box(12.95*s,1.6,v,.27,5.9,.58,P.plaster)
        g.box(12.98*s,2.63,v+1.61,.096,2.81,2.18,P.slate)
        g.box(12.9*s,2.73,v+1.61,.091,2.56,1.96,P.label)
        const f=batch.facade(site,s>0?0:2)
        const x=s*(v+1.61)
        f.wall(x-.85,2.93,x+.85,4.51,-12.84,P.chart)
        f.wall(x-.731,4.66,x+.731,5.112,-12.84,inscription(i%2?'army':'plan',P.ink))
        const verse=inscription(['east','horses','north','south','rear','excavate','restore'][i],P.ink)
        f.wall(x-.72,2.781,x+.72,2.899,-12.836,verse)
      }
    }
  }
  for(const entry of entrances)portal(g,entry)
  g.box(0,7.84,112.5,28.1,.68,31.7,P.exterior)
  g.box(0,8.06,113.21,30.02,.344,33.17,P.plaster)
  g.box(0,8.45,111.56,29.6,.22,31.38,P.black)
  for(const side of sides){
    const y=8.49
    g.quad(P.eaves,[15.6*side,y,129.64],[11.6*side,y+1.75,125.69],
      [11.6*side,y+1.75,96.94],[15.6*side,y,96.94])
    g.box(side*15.44,8.403,113.35,.32,.21,32.44,P.black)
    g.rod([side*15.56,8.66,129.58],[side*11.65,10.33,125.64],.14,P.eaves,7)
    g.beam(side*15.57,y-.035,side*11.65,y+.167,129.61,.159,.377,P.black)
  }
  g.quad(P.eaves,[-15.6,8.49,129.64],[15.6,8.49,129.64],[11.6,10.24,125.69],[-11.6,10.24,125.69])
  g.box(0,10.176,111.36,23.2,.263,28.76,P.eaves)
  g.box(0,10.289,125.68,23.5,.286,.42,P.black)
  for(const j of sides){
    g.box(j*11.69,10.288,125.68,.48,.594,.576,P.black)
    g.box(j*11.69,10.848,125.68,.513,.08,.632,P.black)
  }
  g.box(0,8.134,129.542,31.283,.269,.416,P.plaster)
  g.box(0,8.409,129.641,31.312,.098,.31,P.black)
  g.box(0,6.86,128.13,6.06,1.11,.228,P.black)
  g.wall(-2.61,7.01,2.61,7.84,128.29,inscription('first'))
  if(g.level<1)return
  for(let j=-3;j<=3;j++){
    for(const x of [100.7,106.1,111.5,116.9,122.3]){
      const u=j*3.7
      g.box(u,7.66,x,3.65,.19,.164,P.slate)
      g.box(u,7.596,x+1.2,2.19,.202,.23,P.lamp)
    }
  }
}

export function vaultHall(batch,site){
  const g=batch.facade(site)
  covering(g,batch.level>=1)
  clerestories(g)
  gables(batch,site)
  vestibule(batch,site)
  gallery(batch,site)
  if(batch.level>=1)steelwork(g)
}
