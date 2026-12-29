import {advance,between,sub,metal as M} from './cast.js'

const {sin,cos,PI}=Math
const sides=[-1,1]

// The torso is separate from the full robe so a kneeling musician and
// a mounted figure can use the same scale as the standing attendants.
export function dress(m,y,shift,role,tint){
  const {upright,fine,close,line,oval}=m
  const lady=role==='lady',rider=role==='ride',king=role==='emperor'
  const bust=king?.302:rider?.243:lady?.185:.218
  const full=king?.078:0
  upright([
    [0,y-.047,0,.163+full,.119,.68],[0,y+.072,.016,.176+full,.124],
    [0,y+.158,.036,.154+full,.118,.67],[0,y+.248,.46*shift,.167+full,.142],
    [0,y+.391,.76*shift,.197+full,.146],[0,y+.488,shift,bust,.139],
    [0,y+.532,shift,bust*.927,.114],[0,y+.562,shift,.139,.094,.75],
    [0,y+.591,shift,.067,.076,.51]
  ],tint,m.cuts,close?.031:.012,5)
  upright([[0,y+.51,shift,.086,.082,.39],[0,y+.63,shift+.009,.07,.074],
    [0,y+.713,shift+.017,.082,.084,.51]],M.skin,close?9:5)
  if(!fine)return
  // Crossed collar, narrow inner edge and belt buckles.
  for(const s of sides){
    const path=[[s*.086,y+.576,shift+.039],[s*.096,y+.51,shift+.122],
      [s*.021,y+.414,.86*shift+.141],[-s*.066,y+.312,.589*shift+.126]]
    line(path,lady?.014:.018,M.old,.013)
    if(close)line(path.map(([a,b,c])=>[a-s*.017,b,c+.011]),.009,M.edge,.004)
  }
  const hem=lady?.309:.146
  upright([[0,y+hem-.03,shift*hem+.011,.177+full,.148],
    [0,y+hem+.029,shift*hem+.011,.173+full,.139]],rider?M.old:M.edge,close?14:8)
  if(close){
    for(let k=-3;k<=3;k++){
      const a=k*.367
      oval((.18+full)*sin(a),y+hem,shift*hem+.019+.14*cos(a),.014,.021,.014,M.trim,5)
    }
    if(lady){
      for(const s of sides){
        line([[s*.17,y+.49,shift],[s*.19,y+.38,shift+.057],
          [s*.18,y+.22,.046],[s*.207,y-.29,.104]],.023,M.edge,.039)
      }
    }
  }
  if(!rider)return
  for(const s of sides){
    oval(s*.11,y+.393,shift+.067,.119,.122,.081,M.coat,close?11:6)
    if(close){
      m.loop([s*.112,y+.392,shift+.121],[.083,0,-.026*s],[0,.086,0],.009,M.edge)
      oval(.113*s,y+.392,shift+.149,.031,.033,.016,M.edge,6)
    }
  }
}

export function gown(m,y,role,tint,phase){
  const {fine,close,line,upright,oval,far}=m
  const horn=role==='horn',lady=role==='lady',king=role==='emperor'
  const sway=.031*sin(phase),hip=king?.237:lady?.163:.182
  const hem=king?.424:lady?.382:.299
  const n=close?21:fine?13:far?5:7
  if(horn){
    upright([
      [0,.01,-.176,.302,.421,.37,0],[0,.094,-.133,.322,.396,.78,0],
      [sway,.17,-.083,.268,.299,1,.42],[sway,.264,-.067,.235,.237,1,1.31],
      [sway,.391,.033,.215,.246,.78,1.62],[0,y,.028,.174,.137,.71,2.43]
    ],tint,n,.091)
    m.shell([[.057,y-.023,.023,.127],[.153,y-.11,.185,.132,.179],
      [.176,y-.19,.339,.106,.134],[.187,.156,.236,.096,.122],
      [.193,.062,.219,.073]],tint,close?11:7)
    if(fine){
      oval(.192,.061,.279,.09,.061,.154,M.old,6,.039)
      line([[.193,.382,.41],[.212,.269,.388],[.229,.168,.328]],.018,M.edge,.009)
    }
    return
  }
  upright([
    [sway,.063,-.069,hem*.94,.234,.61,.12],[sway,.127,-.073,hem,.23,.99,.2],
    [-sway,.284,-.021,hem*.87,.202,1,.63],
    [-sway,.467,.019,hem*.794,.187,.93,.912],
    [sway,.641,.003,hip*1.14,.14,.84,1.21],
    [0,y-.026,0,hip,.144,.71,1.89],[0,y+.076,.007,hip*.929,.119,.46,2.17]
  ],tint,n,.109,close?8:5)
  if(far)return
  for(const s of sides){
    const toe=.053*s+.1
    oval(s*.106,.059,toe,.068,.064,.126,M.old,close?8:5,.03)
  }
  if(!close)return
  for(let i=-3;i<=3;i++){
    const t=i*.407
    line([[.158*sin(t),y-.026,.135*cos(t)],
      [sway+.213*sin(t-.032),.584,.159*cos(t-.032)],
      [-sway+hem*.819*sin(t-.109),.312,.209*cos(t-.109)-.014],
      [sway+hem*.917*sin(t-.156),.111,.22*cos(t-.156)-.073]],.009,M.coat,.021)
  }
  if(!king)return
  const at=(u,t)=>[.374*u*(.43+.57*t),y+.13-.797*t,.111+.046*t+.026*cos(u*PI*.72)]
  for(let i=-3;i<3;i++){
    const a=i/6,b=(i+1)/6
    m.g.quad(M.old,...[at(a,0),at(b,0),at(b,1),at(a,1)].map(q=>m.point(...q)))
    line([at(a,1),at(b,1)],.011,M.trim)
  }
}

// A broad sleeve hangs below the arm. The arm's path continues through the
// cuff to the hand. Thin ridges pick up the fall of the folded lower edge.
export function sleeve(m,shoulder,elbow,hand,tint,role){
  const {shell,oval,fine,close,line}=m
  const wide=role==='lady'||role==='emperor'||role==='book'
  const armoured=role==='ride'
  const cuff=advance(hand,sub(elbow,hand),.19)
  const arm=between(shoulder,elbow,.58)
  const mid=between(elbow,cuff,.5)
  const drop=wide?.141:armoured?.026:.06
  const lower=(p,t,r)=>[p[0],p[1]-drop*t,p[2],r,r+.63*drop*t,.903]
  const n=close?11:fine?7:4
  shell([
    [...between(shoulder,[0,shoulder[1],shoulder[2]],.46),.067,.091,.7],
    [...shoulder,armoured?.134:.091,.107],
    lower(arm,.31,armoured?.084:.108),lower(elbow,.89,.091),
    lower(mid,.854,armoured?.079:.081),lower(cuff,.72,armoured?.052:.076),
    lower(between(cuff,hand,.17),.53,.064),[...between(cuff,hand,.47),.041,.046,.53]
  ],tint,n,false,close?.04:.027,4)
  if(!fine)return
  if(armoured){
    oval(shoulder[0],shoulder[1]-.025,shoulder[2],.119,.124,.144,M.green,close?10:5)
  }else{
    const a=between(mid,cuff,.77),b=between(mid,cuff,.959)
    shell([lower(a,.764,.079),lower(b,.733,.079)],M.edge,n)
  }
  if(close&&!armoured){
    for(const s of sides){
      const ridge=(p,t)=>[p[0]+s*.076,p[1]-drop*t,p[2]-.009]
      line([ridge(arm,.27),ridge(elbow,1.61),ridge(mid,1.78),ridge(cuff,1.47)],.011,M.coat,.007)
    }
  }
  shell([[...cuff,.039],[...between(cuff,hand,.742),.046],[...hand,.037]],M.skin,close?7:4)
}

export function hand(m,at,s,grip=false){
  if(m.far)return
  m.oval(...at,.054,.046,.058,M.skin,m.close?8:5)
  if(!m.close&&!grip)return
  for(let i=0;i<(m.close?4:2);i++){
    const y=at[1]+(i-1.5)*.016,z=at[2]+.031-i*.006
    m.line([[at[0]+s*.026,y,z],[at[0]-s*.004,y+.008,z+.026],
      [at[0]-s*.041,y+.002,z+.016]],.011,M.skin,.008,3)
  }
  m.line([[at[0]-s*.029,at[1]-.024,at[2]-.031],
    [at[0]-s*.047,at[1]+.028,at[2]+.012]],.016,M.skin,.014)
}
