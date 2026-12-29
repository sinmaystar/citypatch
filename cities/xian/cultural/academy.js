import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L,plaque,columnText} from './prints.js'
import {sides,lantern,band,baluster} from './timber.js'
import {carvingRings} from './stone.js'

const {cos,sin,abs,round}=Math
const slate=paint(0x837969,.43,L.mottle,.096)
const pale=paint(0xc5bfb1,.478,L.mottle,.122)
const robe=paint(0x9b897b,.472,L.mottle,.094)

export function upperRoom(batch,s){
  const {w,d,h}=s
  const g=batch.facade(s)
  g.box(0,3.061,0,w*2,.376,d*2+.162,M.deep)
  const n=round(w*1.6)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    f.wall(-w+.156,3.395,w-.156,h-.426,d-.846,M.window,[0,0,n,1],[.46,.47,.33,.38])
    f.box(0,3.291,d-.073,w*2,.318,.528,M.beam)
    f.wall(-w+.121,3.596,w-.124,4.429,d+.036,M.fret,[0,0,n*.5,1])
    f.box(0,4.411,d+.066,w*2,.111,.124,M.wood)
    f.box(0,3.617,d+.075,w*2,.103,.128,M.wood)
    for(const a of sides){
      baluster(f,w*.307*a,d+.239,6.78,.173,slate)
      lantern(f,(w-.731)*a,5.724,d+.065,.291)
      lantern(f,w*.212*a,5.724,d+.065,.282)
    }
  }
  g.box(0,1.582,-d+1.251,3.039,1.234,.107,M.wood)
  g.wall(-1.482,1.614,1.482,2.792,-d+1.314,paint(0xfceacc,.714,L.ink+1,.104))
  for(const a of sides){
    const x=(w-1.351)*a
    g.box(x,.026,-d+1.321,2.166,2.631,.464,M.brown)
    g.wall(x-1.028,.082,x+1.028,2.607,-d+1.562,paint(0xffffff,.81,L.books,.184))
  }
}

export function academyGate(batch,s){
  const g=batch.facade(s)
  for(const x of s.posts){
    const center=abs(x)<4,h=center?6.081:4.731
    g.box(x,-.127,0,.414,h+.126,.435,slate)
    g.box(x,-.069,0,.539,.657,.679,M.stone)
    g.box(x,h-.136,0,.467,.171,.487,pale)
    if(batch.level<0)continue
    band(g,x,0,h,[.217,.117,.174,.113,.204,.182,.127,.146,.032],slate,7)
    for(const a of sides){
      g.rod([x,.326,a*.549],[x,1.247,a*.155],.143,pale,6,.068,false)
    }
  }
  for(const x of [-3.951,0,3.951]){
    const y=x?3.145:3.915,w=x?1.453:2.487
    const height=x?.834:1.151
    g.box(x,y,0,w*2-.208,height,.346,M.slab)
    g.box(x,y-.057,0,w*2+.548,.157,.542,M.stone)
    g.box(x,y+height-.087,0,w*2+.664,.192,.562,M.stone)
    if(batch.level<0)continue
    for(const i of [0,2]){
      const f=batch.facade(s,i)
      const span=w+.297,z=.347
      const v=y+height+.151
      f.wall(x-span,v-.204,x+span,v,z,M.drip,[0,0,span*2,1])
      f.quad(M.roof,[x-span,v,z],[x+span,v,z],[x+span,v+.325,0],[x-span,v+.325,0],[0,0,w*1.062,.272])
      if(!x){
        plaque(f,'academy',0,y+.121,.211,4.442,.907,1.214)
        for(const a of sides){
          columnText(f,a>0?6:7,a*w,.829,.232,.301,2.716,.819)
          if(!i&&batch.level>=1)lantern(f,a*1.109,y-.463,0,.27)
        }
      }else{
        const u=x*(i?-1:1)
        f.wall(u-w+.231,y+.141,u+w-.231,y+.734,.185,M.relief,[0,0,3,1])
      }
    }
    if(batch.level>0){
      const top=y+height+.489
      for(let j=-2;j<=2;j++)g.rod([x+w*.296*j,top-.099,0],[x+w*.296*j,top+.213,0],.121,slate,6,.051,false)
      g.box(x,top-.046,0,w*2,.141,.197,M.cap)
      if(!x)for(const a of sides){
        g.beam(1.823*a,y,a*w,y-.572,0,.141,.184,M.stone)
      }
    }
  }
}

function lion(g,s){
  const p=pale
  g.box(0,.013,0,1.218,.971,1.373,slate)
  for(const h of [.07,.216,.79,.903])g.box(0,h,0,1.268,.096,1.417,p)
  g.wall(-.393,.322,.393,.737,.698,M.relief)
  carvingRings(g,p,[
    [.963,0,-.156,.467,.473],[1.166,0,-.183,.496,.53],[1.388,0,-.143,.462,.512],
    [1.647,0,-.043,.387,.416],[1.959,0,.043,.316,.292],
    [2.074,0,.099,.227,.192]
  ])
  carvingRings(g,p,[
    [1.743,0,.137,.221,.271],[1.904,0,.228,.329,.336],[2.106,0,.217,.376,.353],
    [2.349,0,.156,.438,.399],[2.512,0,.114,.273,.271],[2.567,0,.111,0,0]
  ],12)
  for(const a of sides){
    const x=a*.257
    g.rod([x,1.06,.381],[x,1.658,.167],.116,slate,7,.162,false)
    g.rod([x,1.654,.162],[x*.604,1.817,.052],.162,slate,7,.146,false)
    band(g,x,.403,.977,[.192,.105,.176,.085,.106],p,7)
    band(g,a*.281,-.284,1.041,[.086,.163,.276,.216,.231,.13,.064],p,7)
    g.rod([a*.139,2.202,.505],[a*.156,2.197,.569],.064,slate,7,.047)
    g.rod([a*.071,2.276,.561],[a*.247,2.318,.473],.079,p,7,.037,false)
    g.rod([a*.297,2.339,.323],[a*.387,2.489,.215],.113,slate,6,.034,false)
    for(let j=0;j<5;j++){
      const v=sin(j*.69),u=cos(j*.69)
      const y=2.108+.389*u,z=.089+.312*v
      band(g,a*(.346+.048*u),z,y-.116,[.059,.087,.129,.098,.054,.023,.008],p,7)
    }
  }
  band(g,0,.513,1.921,[.098,.07,.178,.079,.103],slate,7)
  band(g,0,.547,2.048,[.108,.071,.197,.081,.129,.024,.052],p,8)
  band(g,-.263*s.side,.58,.957,[.063,.123,.167,.117,.092,.027,.056],slate)
}

function founder(g){
  g.box(0,.001,0,.879,.61,1.221,slate)
  carvingRings(g,robe,[
    [.589,0,0,.368,.314],[.903,0,-.023,.342,.286],[1.284,0,0,.293,.207],
    [1.612,0,0,.243,.161],[1.946,0,0,.331,.212],[2.081,0,0,.266,.186],
    [2.146,0,0,.101,.092]
  ],12)
  carvingRings(g,robe,[
    [2.077,0,0,.086,.066],[2.162,0,.022,.126,.139],[2.321,0,.012,.154,.153],[2.487,0,.013,.123,.112]
  ])
  band(g,0,.012,2.431,[.157,.113,.172,.056,.122,.151,.098,.037,0],slate,10)
  g.rod([0,2.197,.141],[0,1.92,.224],.099,slate,6,.019,false)
  for(const a of sides){
    g.rod([.231*a,1.96,0],[.281*a,1.517,.159],.122,robe,7,.117,false)
    g.rod([.281*a,1.517,.159],[.042*a,1.778,.319],.148,robe,7,.109,false)
    g.rod([.044*a,2.338,.162],[.091*a,2.351,.118],.022,slate,5,.012,false)
    g.rod([.128*a,2.08,.131],[0,1.796,.212],.029,pale,5,.022,false)
  }
}

export function academyArt(batch,s){
  const g=batch.facade(s)
  switch(s.kind){
    case 'lion':return lion(g,s)
    case 'founder':return founder(g)
    case 'bollard':
      band(g,0,0,.003,[.111,.076,.083,.076,.063,.524,.063,.059,.021],M.pale,7)
      for(const y of [.093,.397,.623])band(g,0,0,y,[.066,.096,.067],M.cedar,7)
      break
    case 'marker':
      g.box(0,.008,0,2.519,1.659,.374,M.stone)
      g.wall(-1.169,.211,1.169,1.562,.203,paint(0xf2f0e2,.72,L.verse+11,.264))
      g.box(0,1.654,0,2.658,.133,.468,M.cap)
      break
  }
}
