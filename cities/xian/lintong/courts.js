import {coping,landing,lights,stage} from './lakefront.js'
import {stoneDragon} from './west-gallery.js'
import {random} from '../../../src/engine/sampling.js'
import {C} from './pigments.js'
import {bounds,edge,terraces} from './spring.js'
import {balusters,lathe,tablet,railing} from './woodwork.js'

const {min,cos,sin,PI,ceil}=Math
const {left,right,front,back}=edge

// Patch boundaries are also the survey frames of the stair openings,
// the pool and the four imperial baths. Do not tessellate across a cut.
function partition(values,step){
  const line=[...new Set(values)].sort((a,b)=>a-b)
  const axis=[]
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    const n=ceil((b-a)/step)
    for(let j=0;j<n;j++)axis.push(a+j*(b-a)/n)
  }
  axis.push(line.at(-1))
  return axis
}

function ground(u,v){
  if(v>116||u< -33||v< -52||u>154)return C.garden
  if(v< -40)return u> -31&&u<38?C.paving:C.garden
  if(u>59&&v<8&&u<111)return C.garden
  if(u>31&&u<54&&v<12&&v> -29)return C.garden
  if(u>61&&u<69&&v<41&&v>11)return C.garden
  if(u> -24&&u<13&&v>61&&v<113)return C.garden
  if(u>96&&u<149&&v>62&&v<88&&u>128)return C.garden
  if(u>86&&u<104&&v>10&&v<41)return C.garden
  if(v<back&&u> -33&&u<33)return C.promenade
  if(u>45.7&&u<52.3&&v>76.38&&v<84.71)return C.fan
  if(v>84&&v<92)return C.lane
  if(v>33&&v<61)return C.lane
  return C.paving
}

export function paving(batch,p){
  const s=p.terrain,g=batch.facade(p)
  const grate=coping.drain-coping.slotLength/2
  const xs=[bounds.left,left,right,bounds.right,-33,-24,13,31,45.7,52.3,54,68,151]
  const zs=[bounds.back,grate,grate+coping.slotLength,back,front,bounds.front,-50,-38,9,37,46,48,53,62,76.38,84.71,86,92,114]
  for(const c of s.cuts){
    xs.push(c.u-c.w*.5,c.u+c.w*.5)
    zs.push(c.v-c.d*.5,c.v+c.d*.5)
  }
  const step=batch.level>=2?3.61:batch.level>=0?6.72:13.19
  const x=partition(xs,step),z=partition(zs,step)
  const at=(u,v)=>[u,s.height(u,v)-p.y,v]
  let prior
  for(let j=0;j<z.length;j++){
    const v=z[j],row=x.map(u=>at(u,v))
    if(prior)for(let i=1;i<x.length;i++){
      const u=(x[i-1]+x[i])*.5,b=(v+z[j-1])*.5
      if(!s.open(u,b))continue
      if(batch.level>0&&u>left&&u<right&&Math.abs(b-coping.drain)<coping.slotLength/2)continue
      g.quad(ground(u,b),prior[i-1],prior[i],row[i],row[i-1])
    }
    prior=row
  }
  for(const v of [bounds.back,bounds.front])for(let i=1;i<x.length;i++){
    const a=at(x[i-1],v),b=at(x[i],v)
    g.quad(C.brick,a,b,[b[0],b[1]-1.53,v],[a[0],a[1]-1.53,v])
  }
  for(const u of [bounds.left,bounds.right])for(let i=1;i<z.length;i++){
    const a=at(u,z[i-1]),b=at(u,z[i])
    g.quad(C.brick,a,b,[u,b[1]-1.53,b[2]],[u,a[1]-1.53,a[2]])
  }
}

function drainage(g){
  const {pitch,drain,slotLength}=coping
  const a=drain-slotLength/2,b=drain+slotLength/2
  g.box((left+right)/2,-.124,drain,right-left,.047,slotLength,C.well)
  for(let i=Math.floor((left-stage.mid)/pitch);;i++){
    const x=stage.mid+i*pitch
    if(x>=right)break
    const u=Math.max(left,x+.029),v=min(right,x+pitch-.029)
    if(x>left)for(const z of [a,b])g.wall(x-.029,-.079,x+.029,0,z,C.dark)
    g.floor(u,a-.006,v,b+.006,0,C.promenade)
    for(const t of [u,v])g.quad(C.grey,[t,0,a],[t,0,b],[t,-.081,b],[t,-.081,a])
  }
}

function kerb(g){
  const {depth,height}=coping
  const n=22,span=(right-left)/n
  const a=back-depth,c=(left+right)/2
  g.box(c,0,a+depth*.54,right-left,.069,depth*.893,C.dark)
  for(let j=0;j<n;j++){
    const l=left+j*span+.005,r=l+span-.009
    g.box((l+r)/2,.06,a+depth/2,r-l,height-.077,depth,C.coping)
    g.floor(l,a+.024,r,back,height,C.coping)
    g.quad(C.coping,[l,height-.017,a],[r,height-.017,a],[r,height,a+.024],[l,height,a+.024])
    for(const x of [l,r])g.quad(C.coping,[x,height-.017,a],[x,height-.017,back],[x,height,back],[x,height,a+.024])
    g.wall(l,height-.017,r,height,back,C.coping)
  }
  if(g.level>0)drainage(g)
}

function stageLights(g){
  // Low, hooded stage lights on short legs embedded in the pool.
  for(const j of [-1,1]){
    for(const [offset,z] of lights){
      const x=stage.mid+j*offset
      g.rod([x,-.41,z],[x,.058,z],.037,C.iron,5)
      g.box(x,-.11,z,.237,.19,.229,C.dark)
      g.rod([x,-.054,z-.043],[x,.102,z+.011],.168,C.dark,8,.345)
      g.rod([x,.097,z+.011],[x,.127,z+.019],.359,C.iron,10)
      for(const k of [-1,1]){
        g.rod([x+.16*k,.04,z],[x+.16*k,-.178,z],.014,C.iron,4)
        g.rod([x+.16*k,-.178,z],[x,-.178,z],.014,C.iron,4)
      }
    }
  }
}

export function quay(batch,p){
  const g=batch.facade(p)
  const at=(u,v,w,d)=>{
    g.box(u,-2.16,v,w,2.121,d,C.brick)
    g.box(u,-.203,v,w+.082,.295,d+.082,C.white)
  }
  at((left+right)/2,back-.218,right-left,.383)
  kerb(g)
  at((left+right)/2,front+.218,right-left,.383)
  for(const u of [left-.194,right+.194])at(u,.3,.367,front-back+.81)
  const {start,mid,half,carpet,end,aprons}=stage
  const a=mid-half,b=mid+half
  const v=(start+end)/2
  g.box(mid,-.481,v,half*2-.282,.412,end-start,C.well)
  g.box(mid,-.074,v,half*2,.066,end-start,C.dark)
  g.floor(mid-carpet,start,mid+carpet,end,0,C.runway,[0,0,1,(end-start)/2.68])
  for(const side of [-1,1]){
    const x=mid+side*(half+carpet)*.5
    g.box(x,-.027,v,half-carpet,.027,end-start,C.skirt)
  }
  for(const [v,d] of aprons){
    const z=v-d*.5
    for(const [l,r] of [[left,a],[b,right]]){
      const u=(l+r)/2
      g.box(u,-.088,v,r-l,.084,d,C.dark)
      g.box(u,-.41,v,r-l,.324,d-.568,C.well)
      g.quad(C.apron,[l,0,z],[l,0,z+d],[r,0,z+d],[r,0,z],[0,0,1,(r-l)/3.72])
    }
  }
  if(batch.level>=1){
    if(batch.level>1)stageLights(g)
    for(const x of [left-.214,right+.214]){
      for(let i=-7;i<8;i++)g.box(x,.09,i*4,.233,.078,.435,C.dark)
    }
  }
  revetment(g,terraces[1]-p.y)
  stoneDragon(g)
}

function revetment(g,step){
  const {left:l,right:r,front:f,back,h,centre:c,rail}=landing
  const depth=back-f
  g.box(c,-1.31,f+depth/2,r-l,h+1.17,depth,C.bank)
  g.box(c,h-.214,f+depth/2,r-l+.04,.214,depth,C.stone)
  g.box(c,-.93,f,r-l,.167,.178,C.grey)
  if(g.level>=0){
    balusters(g,l,r,rail,h)
    if(g.level>0){
      g.box(c,h-.243,f,r-l+.156,.123,.299,C.rail)
      g.box(c,h-.126,f,r-l+.156,.126,.406,C.white)
      for(let i=-12;i<=12;i++){
        const u=c+i*1.75
        g.box(u,h,rail,.279,.161,.271,C.white)
        g.box(u,h+.847,rail,.251,.076,.23,C.stone)
      }
    }
  }
  for(const j of [-1,1]){
    const u=c+landing.lion*j,x=j<0?l:r
    for(const [a,b] of [[f,32.05],[34.93,back]]){
      g.box(x,h,(a+b)/2,.162,.82,b-a,C.rail)
      g.box(x,h+.79,(a+b)/2,.196,.1,b-a,C.white)
    }
    g.box(u,h-.12,33.21,2.066,.416,1.929,C.brick)
    g.box(u,h+.28,33.21,2.163,.113,2.08,C.stone)
    if(g.level>=0)lion(g,u,h+.396,33.21,j)
    if(g.level>0)standard(g,c+landing.standard*j,step+.18,44.96,j)
  }
  if(g.level<0)return
  g.box(c,-.77,f-.053,1.92,1.94,.206,C.rail)
  g.box(c,-.68,f-.168,1.63,1.74,.071,C.dragon)
  for(let i=-4;i<=4;i++){
    if(i===0)continue
    const x=c+i*2.76
    g.box(x,-.19,f-.044,.519,.873,.23,C.grey)
    spout(g,x,.58,f-.153,1.02)
    g.box(x,-.112,f-.097,.613,.118,.461,C.stone)
  }
}

// Water spouts and the relief carvings of the stone revetments. A
// tapered neck, raised brows, flaring snout and recessed dark mouth.
function spout(g,x,y,z,h){
  const at=(u,v,w)=>[x+u*h,y+v*h,z+w*h]
  g.rod(at(0,.02,0),at(0,.06,-.397),.224*h,C.dragon,7,.246*h)
  g.rod(at(0,.036,-.347),at(0,-.079,-.769),.224*h,C.stone,7,.168*h)
  g.rod(at(0,-.119,-.798),at(0,-.119,-.818),.099*h,C.grey,7,.093*h)
  if(g.level<2)return
  for(const j of [-1,1]){
    g.rod(at(.14*j,.193,-.242),at(.366*j,.483,.068),.071*h,C.dragon,6,.018*h)
    g.rod(at(.139*j,.137,-.346),at(.206*j,.126,-.583),.082*h,C.rail,6,.05*h)
    g.rod(at(.163*j,.134,-.526),at(.174*j,.137,-.583),.047*h,C.grey,6)
    g.rod(at(.113*j,-.007,-.733),at(.212*j,.043,-.751),.057*h,C.dragon,6,.072*h)
    g.rod(at(.149*j,-.149,-.652),at(.391*j,-.233,-.446),.026*h,C.dragon,5,.043*h)
  }
}

function lion(g,x,y,z,side){
  const at=(u,v,w)=>[x+u*side,y+v,z+w]
  const rod=(a,b,r,end=r,m=C.gold)=>g.rod(at(...a),at(...b),r,m,7,end)
  rod([.92,.49,.05],[-.45,.8,0],.291,.473)
  rod([-.41,.672,0],[-.542,1.301,-.041],.472,.407)
  lathe(g,x-.544*side,y,z-.046,[[1.03,.28],[1.22,.464],[1.499,.451],[1.692,.233],[1.713,.04]],C.gold,9)
  for(const k of [-1,1]){
    rod([.599,.742,.186*k],[.651,.212,.252*k],.242,.133)
    rod([-.358,.636,.213*k],[-.476,.103,.262*k],.182,.127)
    for(const u of [-.52,.584])rod([u,.241,.254*k],[u-.034,.006,.242*k],.128,.192)
  }
  if(g.level<1)return
  rod([-.723,1.26,-.17],[-.939,1.249,-.292],.244,.219)
  rod([-.948,1.211,-.296],[-.965,1.222,-.306],.187,.143,C.umber)
  rod([-.811,1.18,-.201],[-.951,1.112,-.228],.192,.151)
  rod([-.863,1.33,-.224],[-1.018,1.348,-.314],.101,.066,C.copper)
  rod([.79,.535,0],[.936,.907,.034],.089,.056)
  rod([.936,.907,.034],[.736,.967,.074],.064,.133)
  for(const k of [-1,1]){
    rod([-.618,1.497,.213*k],[-.586,1.703,.376*k],.149,.036)
    const pupil=[-.887+.081*k,1.419,.249*k-.134]
    rod([-.792,1.42,.196*k-.109],pupil,.089,.046,C.umber)
    g.rod(at(...pupil),at(pupil[0]-.018,pupil[1],pupil[2]),.041,C.iron,6)
    rod([-.824,1.454,-.176],[-.881+.081*k,1.512,.279*k-.149],.064,.106)
  }
  if(g.level<2)return
  for(let i=0;i<11;i++){
    const a=i*PI*.146+.956
    const u=-.418+.44*cos(a),v=1.218+.444*sin(a)
    g.rod(at(u,v,-.278),at(u+.067,v,-.433),.121,C.copper,7,.112)
    g.rod(at(u+.067,v,-.426),at(u+.056,v+.018,-.476),.092,C.gold,7,.057)
  }
}

function standard(g,x,y,z,side){
  lathe(g,x,y,z,[[0,.376],[.076,.409],[.19,.258],[.49,.171],[.67,.396],
    [.72,.364],[.79,.129]],C.gold,9)
  const at=(a,h,d=0)=>[x+side*a,y+h,z+d]
  g.rod(at(0,.635),at(0,2.614),.074,C.gold,6,.024)
  for(const k of [-1,1])for(let i=0;i<3;i++){
    const a=(1.097-.168*i)*k,h=1.142+i*.63,d=.164*cos(i*7+k)
    g.rod(at(0,.648+i*.32),at(a*.774,h-.21,d),.044,C.gold,5,.026)
    g.rod(at(a*.774,h-.21,d),at(a,h,d),.029,C.gold,5,.018)
    g.rod(at(a,h-.08,d),at(a+.052*k,h+.124,d),.039,C.gold,7,.144)
    g.rod(at(a+.052*k,h+.124,d),at(a+.083*k,h+.306,d),.144,C.gold,7,.019)
  }
}

export function royalSteps(batch,p){
  const g=batch.facade(p)
  for(let i=0;i<p.n;i++){
    const z=(i+.5)*p.run-p.d*.5,y=-i*p.rise
    g.box(0,y-p.rise-.02,z,p.w,p.rise+.02,p.run,C.paving)
    if(batch.level>=1)g.box(0,y-.037,z+p.run*.5,p.w,.039,.043,C.stone)
  }
}

export function wall(batch,p){
  const g=batch.facade(p)
  const h=p.v===41.5?4.3:p.v===57.5?3.52:2.48
  g.box(0,-h-.27,0,p.w,h+.14,p.d,C.brick)
  g.box(0,-.181,0,p.w+.047,.181,p.d+.094,C.stone)
  if(batch.level<0)return
  g.box(0,-h+.132,-p.d*.5,p.w,.233,.109,C.grey)
  g.box(0,-.622,-p.d*.5,p.w,.194,.111,C.stone)
  if(p.w>2.4){
    balusters(g,-p.w*.5,p.w*.5,-p.d*.5+.17,0)
    const width=p.w-1.043,base=-h*.748,z=-p.d*.5
    g.floor(-width/2,z+.804,width/2,p.d*.5-.69,.016,C.garden)
    g.box(0,base,z-.033,width+.457,.175,.179,C.stone)
    const n=ceil(width/2.96)
    for(let i=0;i<=n;i++){
      const x=width*(i/n-.5)
      g.box(x,base,z-.076,.228,-base-.571,.295,C.stone)
      g.box(x,base,z-.072,.314,.278,.366,C.rail)
      g.box(x,-.687,z-.094,.348,.193,.389,C.rail)
      if(i&&g.level>=1){
        const u=x-.5*width/n,y=base*.5-.282
        g.box(u,base+.336,z-.037,width/n-.428,-base-.967,.071,C.ash)
        if(p.v===41.5)spout(g,u,y,z-.094,1.024)
        else{
          g.rod([u,y,z-.088],[u,y,z-.173],.344,C.stone,9)
          if(g.level>1)g.rod([u,y,z-.17],[u,y,z-.219],.253,C.rail,8)
        }
      }
    }
  }
  for(const sign of [-1,1]){
    const x=sign*(p.w/2-.064)
    const top=[x,.032,p.d*.5],foot=[x,-h+.031,-p.d*.5]
    g.rod(top,foot,.137,C.rail,6)
    if(batch.level>=2){
      for(let j=0;j<5;j++){
        const z=p.d*(j/4-.5),y=h*(j/4-1)
        g.box(x,y,z,.073,.813,.075,C.iron)
      }
      g.rod([x,.816,p.d*.5],[x,-h+.816,-p.d*.5],.049,C.gold,6)
    }
  }
}

export function poolWall(batch,p){
  const g=batch.facade({...p,x:p.x-40.22*cos(p.angle),z:p.z-40.22*sin(p.angle)})
  railing(g,15.15,65.29,0,0,p.gaps)
}

export function screen(batch,p){
  const g=batch.facade(p)
  g.box(0,-5,0,p.w,6,p.d+.34,C.brick)
  g.box(0,.893,0,p.w+.17,.234,p.d+.54,C.stone)
  g.box(0,1.11,0,p.w,3.171,p.d,C.railRed)
  g.box(0,4.28,0,p.w+.81,.269,p.d+1.16,C.umber)
  const x=p.w/2
  for(const side of [0,2]){
    const f=batch.facade(p,side)
    f.quad(C.roof,[-x-.61,4.55,1.49],[x+.61,4.55,1.49],[x,5.56,0],[-x,5.56,0],[0,0,p.w*4,6])
    f.box(0,1.32,.653,p.w-1.1,2.74,.148,C.plaster)
    tablet(f,'huaqing',0,1.583,.794,min(6.75,p.w*.43),2.31)
  }
}

export function planter(batch,p){
  const g=batch.facade(p)
  g.box(0,-1.82,0,p.w,1.732,p.d,C.grey)
  g.box(0,-.129,0,p.w+.074,.117,p.d+.071,C.stone)
  g.floor(-p.w*.5+.114,-p.d*.5+.114,p.w*.5-.114,p.d*.5-.114,0,C.garden)
}

export function rockery(batch,p){
  const g=batch.facade(p),rng=random(6991)
  const n=g.level<1?5:9
  for(const {u,v,y,r,h} of p.points){
    const top=[u-.134*r,y+h,v+.272*r]
    let start,prev
    for(let j=0;j<=n;j++){
      const a=2*PI*j/n
      const x=sin(a)*r,z=cos(a)*r
      const row=j===n?start:[
        [u+.83*x,y-.68,v+.989*z],
        [u+x,y+h*(.25+.38*rng()),v+z],
        [u+x*.681,y+h*(.57+.385*rng()),v+z*.823],
        top
      ]
      if(!j)start=row
      else for(let i=0;i<3;i++){
        const shade=.56+.17*i
        g.quad(i===2?C.chalk:C.rock,row[i],prev[i],prev[i+1],row[i+1],undefined,
          [shade,shade,shade+.093,shade+.093])
      }
      prev=row
    }
  }
}

// Groups of hand-clipped boxwood are contiguous masses. Separate tree
// models for every twig would cost more than the surrounding landmark.
export function hedges(batch,p){
  const g=batch.facade(p)
  const n=batch.level>1?7:4
  const rng=random(391)
  for(const {u,v,h,y} of p.points){
    const r=.738*h
    const m=rng()>.43?C.topiary:C.boxwood
    let prev
    for(let i=0;i<=n;i++){
      const t=i*PI*2/n,a=r*cos(t),b=r*sin(t)
      const now=[
        [u+.75*a,y-.071,v+.73*b],
        [u+a,y+h*.56,v+b],
        [u+.646*a,y+h*(.84+.094*sin(3*t)),v+.651*b],
        [u,y+h,v]
      ]
      if(i)for(let j=1;j<4;j++){
        const c=.27+.19*j
        g.quad(m,prev[j-1],now[j-1],now[j],prev[j],undefined,[c-.211,c-.209,c+.101,c+.134])
      }
      prev=now
    }
  }
}
