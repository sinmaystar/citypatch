import {spill} from '../tang/carpentry.js'
import {P,lettering} from './finishes.js'

const sides=[-1,1]

// The central opening has no panel. The two sliding leaves stack behind
// their sidelights on either side of the clear opening.
function portal(batch,site){
  const {w,gap,building,front}=site,a=gap*.5
  const city=building==='rotunda',entry=building==='entry'
  const g=batch.facade(site),glass=batch.glass.facade(site)
  const metal=city?P.steel:P.copper
  const depth=city?2.72:entry?5.02:6.39
  glass.floor(-w*.5,.046,w*.5,depth,.011,P.overhang,[0,.045,1,.944])
  glass.floor(-w*.5,-2.84,w*.5,-.046,.012,P.overhang,[0,.883,1,.08])
  for(const s of sides){
    const x=s*a,d=s*(a+.57)
    g.box(x,0,.174,.182,3.32,.233,metal)
    g.box(x,0,-.178,.164,3.32,.287,P.bronze)
    g.box(x,0,.307,.078,.281,.05,P.steel)
    g.box(x,2.34,.296,.074,.724,.032,P.light)
    g.box(x+s*.169,0,-.16,.072,3.21,.173,P.bronze)
    g.box(x+s*.678,.024,-.153,1.177,.119,.12,metal)
    g.box(d,.021,-1.34,.398,.962,.637,P.bronze)
    g.box(d,.066,-1.34,.326,.803,.654,P.joint)
    g.box(d,.963,-1.34,.389,.074,.643,P.ink)
    g.box(d,1.036,-1.249,.22,.026,.213,P.turquoise)
    g.box(d,.897,-1.015,.27,.024,.012,P.light)
    spill(g,s*(a+.32),.3,7.5,.78)
  }
  g.box(0,.009,0,gap,.017,.377,P.steel)
  for(const v of [-.129,.15])g.box(0,.025,v,gap,.005,.023,P.ink)
  g.box(0,3.336,-.243,gap+.36,.26,.89,P.bronze)
  g.box(0,3.281,-.34,gap-.25,.037,.098,P.light)
  g.box(0,3.418,.285,gap+.08,.514,.123,P.bronze)
  g.box(0,3.465,.346,gap-.051,.415,.047,P.panel)
  lettering(g,front?'entrance':'leave',0,3.487,.378,1.16,.372,P.light)
  for(const s of sides){
    const x=s*(a-.47)
    g.wall(x-.18,3.632,x+.18,3.667,.381,P.fleck)
    g.beam(x-.099,3.772,x,3.664,.38,.036,.01,P.fleck)
    g.beam(x+.099,3.772,x,3.664,.38,.036,.01,P.fleck)
  }
  const inside=city?6.08:entry?6.49:5.93
  for(const v of [-2.6,1.04]){
    g.box(0,inside,v,w*.811,.135,.419,P.bronze)
    g.floor(-w*.393,v+.096,w*.393,v-.096,inside-.008,P.light)
  }
}

function cityBanner(g,h){
  const width=16.65
  g.box(0,4.18,.486,width,.941,.12,P.red)
  lettering(g,'city',0,4.237,.567,width-.32,.822,P.foil)
  g.box(0,4.12,.486,width+.03,.051,.119,P.copper)
  for(const s of sides){
    g.box(4.85*s,.14,.17,.27,h-.2,.48,P.turquoise)
    if(g.level<2)continue
    g.wall(s*2.867,4.628,s*7.86,4.656,.558,P.foil)
    for(const x of [3.28,6.47,9.58]){
      g.box(x*s,.856,.197,.034,1.17,.102,P.steel)
      g.box(x*s,.914,.23,.137,.063,.081,P.steel)
      g.box(x*s,1.93,.23,.137,.063,.081,P.steel)
    }
  }
}

export function gate(batch,site){
  const {w,h,gap,building}=site,g=batch.facade(site)
  const r=w*.5,a=gap*.5,city=building==='rotunda'
  const panes=city?P.turquoise:P.windows
  const frame=city?P.steel:P.bronze
  const bays=Math.round((r-a)/(w>30?2.25:1.19))
  const clear=batch.level===2?Math.min(bays-1,city?4:3):0
  const edge=a+(r-a)*clear/bays
  if(clear)portal(batch,site)
  for(const s of sides){
    const p=s*a,q=s*r
    if(clear){
      const glass=batch.glass.facade(site)
      glass.wall(p,0,s*edge,3.32,.016,panes,[0,0,clear,1])
      glass.wall(s*edge,0,p,3.32,-.016,panes,[0,0,clear,1])
    }
    g.wall(s*edge,0,q,3.32,.01,panes,[0,0,bays-clear,1])
    if(batch.level<0)continue
    for(let i=0;i<=bays;i++){
      const x=p+(q-p)*i/bays
      g.box(x,0,0,i?.075:.18,3.32,.28,frame)
    }
    g.box(p,0,0,.24,3.42,.38,frame)
    if(batch.level===2)g.box((p+q)*.5,1.28,.12,r-a,.067,.045,P.foil)
  }
  if(w>30)for(const s of sides)g.wall(s*a,1.27,s*r,1.415,.15,P.red)
  g.wall(-r,3.32,r,h,0,panes,[0,0,bays*2+3,city?2:1])
  g.box(0,3.28,0,w,.19,.31,frame)
  g.box(0,h-.34,0,w,.35,.61,P.plinth)
  if(batch.level<0)return
  for(let i=0;i<=2*bays+3;i++){
    const x=-r+i*w/(2*bays+3)
    g.box(x,3.32,0,.081,h-3.32,.24,frame)
  }
  if(building==='entry'){
    g.wall(-r,5.1,r,h-.32,.158,P.grille,[0,0,w*6,7])
    for(const s of sides){
      g.box(s*2.715,.1,0,.32,h-.15,.65,P.stone)
      g.box(s*6.92,.1,0,.32,h-.15,.65,P.stone)
    }
  }
  if(city)cityBanner(g,h)
}
