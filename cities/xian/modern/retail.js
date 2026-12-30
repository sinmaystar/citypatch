import {front,at,rectangle} from './plan.js'
import {WARM,COOL,METAL} from './finishes.js'
import copy from './shops.json' with {type:'json'}

// Plate colour, lettering colour and interior finish.
const tenants={
  branch:[0x594065,0xffe9d3,7],hotpot:[0xae2522,0xfff3cf,4],kiosk:[0x9d1e22,0xfffefd,3],
  dealer:[0x302829,0xffd698,7],cafe:[0x3f3239,0xcddfff,0],bank:[0x303540,0xfffcf0,7],
  kafelaku:[0x482732,0xd5eaff,0],mobile:[0x383238,0xffebdb,2],burger:[0x723426,0xffbf6b,4],movie:[0x242638,0xffd182,7],
  tea:[0xf4efd8,0x2b322c,1],food:[0x852e22,0xffdb62,4],grocer:[0xf9eddc,0x25523a,6],
  gold:[0x98202a,0xffd280,5],jeweller:[0x713a25,0xffdba3,5],device:[0x191b1e,0xffffff,2],
  sport:[0x28292d,0xffffff,7],phone:[0x393539,0xfff6ec,2],salad:[0x104b34,0xffdb65,3],
  beauty:[0x167876,0xf3f8f4,6],mall:[0x333538,0xfff2c0,7],holiday:[0x113428,0xf8fbeb,7],
  cinema:[0x373041,0xe4e4ff,7],thai:[0xd3b487,0x292119,3],local:[0x793129,0xffdfa6,4],
  pear:[0x435555,0xffeda4,0],pot:[0x9d2d1b,0xffefcc,4],market:[0x254d7a,0xfffef8,6],
  dessert:[0x803238,0xfff0ef,1],fresh:[0x234348,0xddeeb2,1],dining:[0x70241b,0xffdeab,3],
  elevators:[0x344049,0xf0f9ff,7],coffee:[0x1c2926,0xfff7d2,0]
}

const promotions={
  hotpot:0,pot:0,dessert:1,gold:2,jeweller:2,cafe:4,kafelaku:4,movie:5,cinema:5,tea:4,fresh:4,salad:7,burger:7
}

const {atan2,hypot,round,max,min}=Math
const trim=0x292f35,steel=0xb5a89a

export function stores(site,a,b,names,awning=0,top=5.45){
  const edge=front(a,b,0),angle=atan2(edge.s,edge.c)
  const length=hypot(a[0]-b[0],a[1]-b[1]),bay=length/names.length
  const shops=names.map((name,i)=>{
    const u=(i+.5)*bay-length/2
    const atShop=at(edge,u,0),grade=site.data.land(...atShop)+.1
    const [paint,ink,kind]=tenants[name]
    const [x,z]=at(edge,u,.93),radius=min(13,bay*1.02)
    site.pool(x,z,radius,.58,.32)
    return {name,u,grade,paint,ink,kind,light:{x,z,y:grade,r:radius,k:2,gain:.51}}
  })
  if(awning){
    const hood=rectangle(...at(edge,0,awning/2),length,awning,angle)
    site.solid(hood,top-1.54,top-1.29,METAL,trim)
  }
  return (p,displays)=>{
    if(p.level<0)return
    const y=site.y+top
    for(const {name,u,grade,paint,ink,kind,light} of shops){
      displays.lights.push(light)
      const left=u-bay*.5+.04,end=u+bay*.5-.04
      const bright=name==='tea'||name==='grocer'
      const sign=awning||.33
      const size=min(bay*.71,copy.shops[name].length*.88)
      const rise=bright&&awning?.55:0
      p.band(edge,left,end,y-1.32,y-.26+rise,.01,sign,paint,true,bright?WARM:METAL)
      // The tea shop has an opaque luminous return behind the umbrellas.
      const right=name==='tea'?u:end
      if(name==='tea'){
        p.band(edge,right,end,grade-.24,y-1.52,.015,.186,paint,true,WARM)
        const center=(right+end)*.5
        displays.label(edge,name,center,grade+2.12,.208,1.22,1.22,ink)
        for(const d of [-.73,.73]){
          p.panel(edge,center+d-.018,center+d+.018,grade+1.37,grade+2.87,.209,METAL,ink)
          p.panel(edge,center-.75,center+.75,grade+2.1+d,grade+2.14+d,.209,METAL,ink)
        }
      }else displays.label(edge,name,u,y-.793+rise*.5,sign+.023,size,.783,ink)
      if(name==='phone'){
        const plaque=u-size*.5-.76
        p.panel(edge,plaque-.43,plaque+.43,y-1.22,y-.36,sign+.024,WARM,0xd34418)
        p.panel(edge,left,end,y-.37,y-.28,sign+.026,WARM,0xffebce)
      }
      if(p.level<1)continue
      const span=right-left,panes=max(4,round(span/3.1)*2)
      displays.store(edge,left,right,grade,y-1.44,.057,kind,max(1,round(span/8.4)))
      p.panel(edge,left,right,y-1.45,y-1.306,.15,WARM,bright?0xffe9b5:0xd29e66)
      if(name==='phone')for(const x of [left+.294,right-.294]){
        p.panel(edge,x-.141,x+.141,grade,y-1.45,.096,WARM,0xffefdf)
      }
      if(p.level<2)continue
      p.band(edge,left,right,grade-.36,grade+.13,0,.157,trim,true)
      p.panel(edge,left,right,grade+1,grade+1.048,.091,METAL,steel)
      p.band(edge,left,right,grade+2.58,grade+2.68,.04,.126,trim)
      for(let i=0;i<=panes;i++){
        const x=left+span*i/panes
        const w=(i===0||i===panes)?.101:.036
        p.band(edge,x-w,x+w,grade-.18,y-1.32,.016,.164,trim,true)
        if(i===panes/2)for(const s of [-1,1]){
          const handle=x+s*.118
          p.box(edge,handle-.024,handle+.024,grade+.71,grade+1.71,.181,.23,steel)
          for(const h of [.81,1.61])p.box(edge,handle-.022,handle+.022,grade+h,grade+h+.038,.057,.182,steel)
        }
        if(!awning||i===panes)continue
        p.band(edge,x-.04,x+.04,y-1.581,y-1.537,.02,awning,steel)
        const lamp=x+span/2/panes
        const fitting=rectangle(...at(edge,lamp,awning*.7),.271,.149,angle)
        p.cap(fitting,top-1.548,0xffe6b7,true,WARM)
      }
      if(bay>8&&name in promotions){
        p.panel(edge,left+.33,left+1.02,grade+.73,grade+1.884,.094,METAL,trim)
        displays.poster(edge,promotions[name],left+.674,grade+1.31,.104,.613,1.079)
      }
    }
    if(!awning||p.level<2)return
    for(let i=0;i<length/4;i++){
      const u=-length/2+1.03+4*i
      if(u<length/2)p.link(at(edge,u,0),top+.82,at(edge,u,awning*.9),top-1.28,.056,steel)
    }
  }
}
