import {westGallery} from './west-gallery.js'
import {sides} from './resort.js'
import {roof} from './roofs.js'
import {C} from './pigments.js'
import {bracket,pillar,lamp,tablet,lattice,windows,balusters} from './woodwork.js'

const {max,min,abs}=Math
const signs=[-1,1]
const whiteShade=[.661,.672,.84,.713]
const wallShade=[.926,.933,.6,.611]

function panels(g,p,w,d,gap,bays,front){
  const top=p.eave-1.014,z=d/2
  const span=w/bays
  const fine=g.level>=2
  const inside=!!p.doors
  if(!inside&&g.level<1){
    g.wall(-w/2,0,w/2,top,z,C.plaster,undefined,wallShade)
    g.wall(-w/2,top-.21,w/2,p.eave,z,C.teak)
    if(g.level===0)for(let i=0;i<bays;i++){
      const x=span*i-w/2
      g.wall(x,0,x+.162,top,z+.041,C.red)
      if(front)g.wall(x+.23,.399,x+span-.26,top-.327,z+.071,C.shade,[0,0,span*4,3])
    }
    return
  }
  for(let j=0;j<bays;j++){
    const l=span*j-w/2,r=l+span
    const centre=j*2+1===bays
    if(!centre||!gap){
      // Grey masonry at the foot, lime plaster between the posts, dark
      // lattice beneath the deep eaves. Plain rear bays keep the light out.
      g.box((l+r)/2,-(inside?0:1.96),z-.16,span,.48+(inside?0:1.96),.32,C.brick)
      const longyin=p.label==='longyin'&&front
      g.wall(l,.469,r,top+.28,z-.046,longyin?C.railRed:C.plaster,undefined,wallShade)
      if(inside)g.wall(r,.469,l,top+.28,z-.276,C.inside,undefined,whiteShade)
      const side=j===0||j===bays-1
      const blank=side&&!front||!inside&&!front&&!p.label
      if(!blank&&g.level>0){
        if(longyin){
          g.box((l+r)/2,.49,z-.067,span-.14,.443,.156,C.grey)
          g.box((l+r)/2,.932,z-.019,span-.106,.078,.194,C.stone)
          windows(g,l+.239,r-.239,1.261,top-.582,z+.038,C.railRed)
          for(let i=1;i<4;i++)g.box(l+span*i*.25,1.19,z+.131,.089,top-1.691,.099,C.railRed)
          g.box((l+r)/2,1.111,z+.074,span-.109,.158,.17,C.railRed)
        }else if(front&&!inside&&g.level>1)lattice(g,l+.136,r-.136,.113,top-.352,z+.043)
        else if(p.label==='five'||!side)windows(g,l+.31,r-.31,1.068,top-.267,z+.029)
        else g.box((l+r)/2,.63,z+.035,span,.096,.132,C.red)
      }
      if(inside&&g.level>=1){
        g.box(l+.057,.14,z-.284,.161,top-.17,.152,C.teak)
        if(!side)windows(g,l+.4,r-.4,1.19,top-.31,z-.313)
      }
    }else{
      const jamb=gap/2
      for(const s of signs){
        const end=max(0,span*.5-jamb)
        if(end>.13){
          g.box(s*(jamb+end/2),0,z-.136,end,3.23,.215,C.teak)
          if(g.level>=1){
            g.box(s*(jamb+end/2),.254,z-.019,end-.117,2.74,.063,C.door)
            g.box(s*(jamb+end/2),.373,z+.024,end-.211,2.468,.045,C.teak)
          }
        }
        g.box(s*(jamb+.038),0,z-.098,.133,3.21,.246,C.railRed)
        if(fine){
          g.rod([s*(jamb+.19),1.386,z],[s*(jamb+.19),1.386,z+.093],.069,C.brass,8)
          g.box(s*(jamb+.04),.067,z-.14,.22,.307,.38,C.grey)
        }
      }
      g.box(0,3.13,z-.129,span,top-3.11,.43,C.red)
      g.box(0,3.06,z-.088,span+.2,.114,.546,C.umber)
    }
    if(g.level<0)continue
    if(front||inside){
      pillar(g,l,0,z+.021,top+.672,.163)
      if(j===bays-1)pillar(g,r,0,z+.021,top+.672,.163)
    }else g.box((l+r)*.5,.47,z,.169,top,.213,C.red)
    if(g.level>0&&(front||fine)){
      bracket(g,l,top-.132,z,false,fine&&front)
      if(j===bays-1)bracket(g,r,top-.132,z,false,fine&&front)
      if(front&&fine&&span>3.07)bracket(g,(l+r)/2,top-.149,z,false,true)
    }
    if(front&&g.level>=1&&p.label!=='longyin'&&j!==0&&j<bays-1&&abs((r+l)/2)>1.76&&p.storey){
      lamp(g,(l+r)*.5,p.eave-1.689,z+.615,.185)
    }
  }
  g.box(0,top-.08,z-.08,w+.365,.69,.56,C.railRed)
  if(g.level>=0){
    g.box(0,top+.48,z+.293,w+.516,.22,.466,C.umber)
    g.box(0,top+.718,z+.516,w+.75,.13,.532,C.red)
    if(inside)g.box(0,top+.449,z-.249,w+.66,.23,.672,C.umber)
    if(fine&&front){
      const n=bays*7
      for(let i=0;i<=n;i++){
        const x=w*(i/n-.5)
        g.box(x,p.eave-.337,z+.779,.093,.139,.75,C.teak)
        if(fine&&front)g.box(x,p.eave-.307,z+1.156,.078,.081,.039,C.rail)
      }
    }
    if(front&&p.label){
      const scaled=p.label==='longyin'
      tablet(g,p.label,0,p.eave-1.37,z+.52,scaled?2.936:min(3.39,w*.38),scaled?.76:.881)
    }
  }
}

function terrace(g,p){
  const {w,d}=p
  const z=-d/2
  g.box(0,-.718,z,w+.531,.209,1.18,C.ash)
  g.box(0,-.541,z,w+.696,.525,1.49,C.brick)
  g.box(0,-.161,z,w+.813,.161,1.59,C.rail)
  balusters(g,-w*.5-.316,w*.5+.316,z-.612,0)
  const n=Math.ceil(w/4.04),dx=w/n
  for(let j=0;j<=n;j++){
    const x=w*(j/n-.5)
    g.box(x,-9.02,z,.427,8.38,.69,C.ash)
    g.box(x,-1.342,z,.56,.716,.91,C.stone)
    if(g.level&&j<n){
      const a=x+.741,b=x+dx-.741
      g.wall(a,-4.11,b,-1.401,z-.038,C.grey)
      if(g.level>1){
        g.wall(a+.186,-3.812,b-.186,-1.66,z-.061,C.umber)
        for(let i=1;i<6;i++)g.box(a+(b-a)*i/6,-3.82,z-.097,.058,2.18,.081,C.teak)
        g.box((a+b)/2,-4.134,z-.166,b-a+.31,.226,.387,C.stone)
      }
    }
  }
}

function floor(g,p){
  const x=p.w/2,z=p.d/2
  const hole=p.excavation
  if(!hole){
    g.floor(-x,-z,x,z,0,C.floor)
    return
  }
  const a=hole.w/2,b=hole.d/2
  g.floor(-x,-z,-a,z,0,C.floor)
  g.floor(a,-z,x,z,0,C.floor)
  g.floor(-a,b,a,z,0,C.floor)
  g.floor(-a,-z,a,-b,0,C.floor)
}

function chamber(g,p){
  const x=p.w/2,z=p.d/2,y=p.eave-1.011
  floor(g,p)
  g.floor(-x,z,x,-z,y,C.umber)
  if(g.level<1)return
  for(let i=0;i<p.bays;i++){
    const u=p.w*(i/p.bays-.5)
    g.box(u,y-.22,0,.241,.23,p.d,C.teak)
    for(let j=-1;j<=1;j++){
      const b=j*p.d*.26
      g.box(u+p.w/p.bays*.5,y-.163,b,p.w/p.bays,.17,.153,C.red)
      if(!j&&i%2!==0)lamp(g,u+p.w/p.bays*.5,y-.694,0,.247)
    }
  }
  for(const s of signs){
    const gap=p.doors.includes(s>0?0:2)?p.gap:0
    for(const k of signs)g.box(k*(x+gap/2)*.5,.038,s*(z-.31),x-gap/2,.113,.114,C.grey)
    g.box(0,y-.41,s*(z-.397),p.w,.391,.31,C.teak)
  }
}

function overlook(g){
  g.box(0,0,.29,6.61,.532,.56,C.walnut)
  g.box(0,.53,.29,6.15,1.694,.33,C.plaque)
  g.box(0,.728,.29,5.86,1.371,.387,C.railRed)
  for(const i of [-3,-1,1,3])g.box(i,.378,.29,.103,1.946,.534,C.gold)
  g.box(0,2.26,.29,6.84,.186,.747,C.umber)
  g.box(0,2.44,.29,6.87,.057,.741,C.coral)
  const f=g.batch.facade(g.frame.site,2)
  tablet(f,'jiulong',0,.97,.037,2.67,.932)
}

function writingRoom(g){
  for(const s of signs){
    const x=s*7.38
    g.box(x,0,1.27,7.48,.123,3.6,C.umber)
    balusters(g,x-3.74,x+3.74,-.514,.16,false,true)
    g.box(s*8.16,0,-2.47,5.9,.926,1.15,C.door)
    g.box(s*8.16,.925,-2.47,5.98,.08,1.22,C.teak)
    for(let i=-3;i<=3;i++){
      g.box(s*8.16+i*.773,1.016,-2.51,.614,.023,.79,C.white)
      g.box(s*8.16+i*.773,1.043,-2.84,.337,.014,.079,C.iron)
    }
  }
  g.box(-7.43,.123,1.224,3.164,.77,1.348,C.door)
  g.box(-7.43,.882,1.224,3.296,.14,1.431,C.teak)
  g.box(-7.17,1.022,1.224,1.678,.032,.86,C.green)
  for(const i of [-1,1])g.box(-8.48,1.012,1.224+i*.29,.481,.121,.437,C.white)
  g.box(-7.17,.36,2.19,.751,.37,.711,C.walnut)
  g.box(-7.17,.69,2.46,.736,.824,.213,C.teak)
  g.box(7.61,.18,1.57,3.47,.506,1.624,C.door)
  g.box(7.61,.671,1.57,3.39,.073,1.61,C.stone)
  g.box(8.86,.74,1.57,.508,.133,1.219,C.white)
  g.box(6.91,.734,1.57,1.86,.167,1.603,C.rail)
}

export function hall(batch,p){
  const g=batch.facade(p)
  if(p.doors&&batch.level>=0){
    chamber(g,p)
    if(p.label==='longyin')overlook(g)
    if(p.label==='five')writingRoom(g)
  }else{
    g.box(0,-16,0,p.w,16,p.d,C.brick)
    g.box(0,-.294,0,p.w+.371,.275,p.d+.311,C.stone)
    if(p.terrace&&batch.level>=0)terrace(g,p)
    if(batch.level<0)g.box(0,0,0,p.w,p.eave,p.d,C.red)
  }
  if(batch.level>=0)sides(p,(i,w,d,gap,n)=>{
    const front=p.doors?!!gap:i===2||i===0&&p.storey
    const g=batch.facade(p,i)
    if(!p.doors&&!p.label&&!p.storey)g.level=min(g.level,front&&p.u> -40?1:0)
    if(!front&&!p.doors)g.level=min(g.level,1)
    panels(g,p,w,d,gap,n,front)
  })
  if(p.gallery)westGallery(g,p)
  roof(batch,p)
}
