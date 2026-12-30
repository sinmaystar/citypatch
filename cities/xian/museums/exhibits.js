import {P,lettering} from './finishes.js'
import {horse,cavalry,warrior,stele,pagoda} from './figures.js'
import {turned} from '../tang/carpentry.js'
import {carve,lobe} from '../render/carve.js'

const {sin,cos,PI}=Math
const tau=PI*2
const signs=[-1,1]

function circle(n,visit){
  for(let i=0;i<n;i++)visit(cos(i*tau/n),sin(i*tau/n),i)
}

function stroke(g,points,r,p,n=6){
  for(let i=1;i<points.length;i++)g.rod(points[i-1],points[i],r,p,n,r,false)
}

function tripod(g){
  const p=P.verdigris
  turned(g,0,0,0,[[.36,0],[.39,.193],[.48,.31],[.66,.39],[.865,.409],[.89,.43],
    [.92,.43],[.93,.38],[.84,.36],[.61,.328],[.51,.28],[.39,0]],p,28)
  for(const y of [.58,.645,.782,.84]){
    const r=.387+.113*(y-.58)
    turned(g,0,0,0,[[y,r-.02],[y+.009,r+.015],[y+.019,r+.004]],P.relief,26)
  }
  circle(19,(x,z)=>{
    const center=[x*.4,.703,z*.4]
    for(const s of signs){
      stroke(g,[center,[x*.411-z*.059*s,.75,z*.411+x*.059*s],
        [x*.407-z*.059*s,.697,z*.407+x*.059*s]],.012,P.relief,5)
    }
  })
  circle(3,(x,z)=>{
    g.rod([x*.33,0,z*.33],[x*.269,.506,z*.269],.068,p,10,.096)
    g.rod([x*.31,.193,z*.31],[x*.306,.231,z*.306],.087,P.relief,10,.091)
  })
  for(const s of signs){
    for(const x of [.21,.36])g.rod([s*x,.876,0],[s*(x+.058),1.116,0],.048,p,8)
    g.rod([s*.231,1.119,0],[s*.459,1.119,0],.047,p,8)
  }
}

function chimes(g,{w}){
  const r=w*.433,span=(2*r-.74)/8
  for(const s of signs){
    const x=s*r
    g.box(x,0,0,.42,.11,1.04,P.verdigris)
    g.box(x,.1,0,.186,1.83,.18,P.lacquer)
    g.box(x,.15,0,.23,.252,.23,P.brass)
    for(const y of [1.1,1.72,1.91])g.box(x,y,0,.222,.1,.24,P.relief)
    for(const k of signs)g.rod([x,.11,k*.41],[x,.531,0],.062,P.verdigris,6)
  }
  g.box(0,1.648,0,w-.18,.228,.168,P.lacquer)
  g.box(0,1.805,0,w-.147,.031,.185,P.brass)
  for(let i=0;i<9;i++){
    const x=span*(i-4),h=.511+i*.076,r=.119+i*.014
    g.box(x,1.531,0,.06,.19,.048,P.brass)
    g.rod([x,1.58,0],[x,1.322,0],.042,P.verdigris,7)
    turned(g,x,1.49,0,[[0,0],[-.11*h,r*.68],[-.2*h,r*.79],[-.61*h,r*.92],
      [-.83*h,r*.984],[-h,r*1.13],[-h,r*.99],[-.79*h,r*.892]],P.verdigris,13)
    for(const [v,width] of [[.211,.84],[.612,.967],[.846,1.072],[.984,1.15]]){
      const y=1.49-v*h
      turned(g,x,y,0,[[.017,r*width*.923],[0,r*width],[-.02,r*width*.933]],P.relief,12)
    }
    for(let j=-1;j<=1;j++)for(const v of [.31,.435,.557]){
      const c=.705*j
      const start=r*(.734+.297*v),end=start+.049,y=1.49-h*v
      g.rod([x+sin(c)*start,y,cos(c)*start],[x+sin(c)*end,y,cos(c)*end],.021,P.brass,5,.009)
    }
  }
}

function tree(g){
  turned(g,0,0,0,[[0,.103],[.022,.101],[.061,.049],[.07,.03],[.432,.017],
    [.445,.034],[.451,.061],[.467,.089],[.52,.109],[.552,.099],
    [.58,.076],[.597,.082],[.612,.047],[.648,.016],[.681,.001]],P.brass,18)
  for(let i=0;i<5;i++)g.rod([0,.084+i*.067,0],[0,.099+i*.067,0],.028,P.verdigris,9)
  for(const r of [.09,.068])circle(11,(x,z)=>{
    const y=.582-.76*(r-.087)
    stroke(g,[[x*r,y,z*r],[x*r*.974,y+.024,z*r*.97],[x*r*.694,y+.017,z*r*.694]],.009,P.silver,5)
  })
  for(const s of signs){
    stroke(g,[[0,.37,0],[s*.034,.413,0],[s*.085,.422,0],[s*.087,.473,0]],.011,P.brass)
  }
}

function agate(g){
  // The horn curls down towards a gold-capped snout at the narrow end.
  carve(g,[[.012,.046,0,.013,.018],[.032,.027,0,.038,.024],[.051,-.016,0,.038,.025],
    [.079,-.042,0,.034,.029],[.111,-.058,0,.034,.034],[.119,-.058,0,.026,.026],
    [.072,-.04,0,.021,.02],[.044,-.004,0,.001,.001]],P.ochre,20)
  g.rod([.011,.035,0],[.065,.062,0],.024,P.lacquer,11,.014)
  g.rod([.056,.057,0],[.071,.067,0],.016,P.brass,12,.012)
  for(const s of signs){
    const v=s*.014
    lobe(g,.043,.049,v,.006,.005,.005,P.ink)
    stroke(g,[[.033,.031,v],[.015,.012,v*1.43],[-.012,.019,v*1.52],[-.004,.041,v*1.6]],
      .005,P.lacquer,7)
    g.rod([.042,.018,v],[.056,.003,v],.008,P.ochre,7,.002)
    stroke(g,[[.025,.038,v],[-.021,.049,v*1.79],[-.041,.082,v*2.12],[-.051,.108,v*2.4]],
      .002,P.slip)
  }
  g.rod([-.038,0,0],[-.038,.049,0],.0018,P.brass,6)
}

function tiger(g){
  const p=P.verdigris
  lobe(g,0,.017,0,.032,.009,.007,p,12)
  lobe(g,-.028,.021,0,.009,.009,.008,p,12)
  lobe(g,-.035,.017,0,.006,.005,.006,p)
  for(const s of signs){
    g.rod([-.029,.023,.004*s],[-.027,.031,.008*s],.003,p,6,.001)
    for(const x of [-.018,.017]){
      const k=x+s*.003
      g.rod([k,.019,s*.004],[k+.004,.002,s*.004],.004,p,7,.003)
      lobe(g,k+.001,.002,s*.004,.006,.002,.003,p)
    }
    for(let i=0;i<10;i++)stroke(g,[[(i-5)*.004,.02,s*.006],[(i-5)*.004+.001,.014,s*.0068]],.0007,P.brass,4)
  }
  stroke(g,[[.018,.019,0],[.031,.019,0],[.036,.009,0],[.043,.005,0],[.052,.013,0]],.002,p)
}

function flask(g){
  carve(g,[[0,0,0,.053,.022],[.009,0,0,.058,.023],[.038,0,0,.068,.032],
    [.109,.001,0,.076,.037],[.145,.004,0,.052,.027],[.167,.041,0,.017,.014]],P.silver,24)
  g.rod([.033,.15,0],[.055,.181,0],.017,P.brass,11,.012)
  lobe(g,.055,.181,0,.015,.007,.014,P.brass)
  stroke(g,[[-.053,.133,0],[-.025,.177,0],[.029,.164,0]],.006,P.silver,10)
  for(const k of signs){
    const z=k*.037
    lobe(g,-.003,.083,z,.028,.012,.003,P.brass)
    stroke(g,[[-.024,.083,z],[-.033,.113,z],[-.018,.101,z]],.006,P.brass)
    stroke(g,[[.016,.083,z],[.038,.079,z],[.046,.091,z]],.003,P.brass)
    for(const s of signs){
      stroke(g,[[.016*s,.08,z],[.025*s,.064,z],[.009*s,.053,z]],.004,P.brass)
    }
  }
}

function plate(g){
  g.rod([0,.165,-.021],[0,.165,0],.152,P.silver,28,.163)
  g.rod([0,.165,0],[0,.165,.003],.128,P.brass,28)
  circle(10,(x,z)=>{
    lobe(g,x*.084,.165+z*.084,.003,.028,.026,.006,P.silver,7)
  })
  g.rod([0,0,-.034],[0,.196,-.033],.012,P.ink,6)
}

function cup(g){
  turned(g,0,0,0,[[0,.044],[.007,.045],[.016,.014],[.047,.011],[.056,.047],[.067,.052],
    [.103,.056],[.11,.059],[.11,.054],[.065,.043],[.056,0]],P.silver,20)
  circle(8,(x,z)=>lobe(g,x*.052,.081,z*.052,.012,.013,.009,P.brass,7))
  stroke(g,[[.054,.102,0],[.075,.095,0],[.075,.062,0],[.048,.071,0]],.005,P.brass,9)
}

function ewer(g){
  turned(g,0,0,0,[[0,.065],[.01,.071],[.02,.061],[.063,.104],[.097,.111],
    [.145,.09],[.156,.055],[.173,.047],[.184,.052],[.194,.019],[.205,0]],P.jade,22)
  circle(15,(x,z)=>{
    stroke(g,[[x*.071,.03,z*.071],[x*.11,.082,z*.11],[x*.096,.136,z*.096],
      [x*.043,.16,z*.043]],.006,P.jade)
  })
  stroke(g,[[-.081,.13,0],[-.072,.21,0],[-.031,.249,0],[.037,.25,0],[.078,.213,0],
    [.078,.146,0]],.015,P.jade,11)
  g.rod([.075,.091,0],[.145,.181,0],.036,P.jade,11,.015)
  lobe(g,.114,.153,0,.023,.021,.024,P.jade,9)
}

function lotus(g){
  turned(g,0,0,0,[[0,.11],[.03,.12],[.137,.093],[.174,.206],[.25,.256],[.323,.25],
    [.331,.237],[.231,.201],[.183,0]],P.jade,22)
  for(const r of [.186,.219]){
    const y=r===.186?.181:.25
    circle(14,(x,z)=>{
      g.rod([x*r*.847,y-.051,z*r*.847],[x*(r+.051),y+.073,z*(r+.051)],.054,P.jade,7,.01)
    })
  }
}

function bottles(g,{w}){
  for(let i=-2;i<=2;i++){
    const r=.131+.013*cos(i*3),h=.453-.113*cos(i*4)
    const p=[P.slip,P.jade,P.ochre,P.silver,P.jade][i+2]
    const x=i*w*.161,z=sin(i*2)*.062
    turned(g,x,0,z,[[0,.68*r],[.042,.75*r],[.302*h,r],[.517*h,r*1.06],[.692*h,.91*r],
      [.782*h,r*.314],[.919*h,r*.323],[h,r*.57],[h,r*.425],[.862*h,r*.261]],p,16)
    for(const y of [.47,.678])turned(g,x,y*h,z,[[-.011,r*1.016],[0,r*1.072],[.011,r*.907]],P.brass,16)
  }
}

function tiles(g,{w}){
  for(let i=-2;i<=2;i++){
    const x=i*w*.16,y=.17+.131*cos(i*2.15)
    const a=.098
    g.rod([x,0,-.031],[x,y+a,-.031],.009,P.ink,6)
    g.rod([x,y+a,-.025],[x,y+a,0],a,P.stoneLion,20)
    g.rod([x,y+a,0],[x,y+a,.012],a*.896,P.clay,20)
    circle(8+i,(u,v)=>lobe(g,x+u*.061,y+a+v*.061,.011,.016,.017,.007,P.stoneLion,6))
    g.rod([x,y+a,.01],[x,y+a,.017],.03,P.stoneLion,12)
  }
}

const artifacts={
  tripod,chimes,tree,agate,tiger,flask,plate,cup,ewer,lotus,bottles,tiles,
  horse,camel:horse,cavalry,warrior,archer:warrior,pagoda,stele
}
const miniature=new Set(['agate','tiger','flask','cup','ewer','plate'])

export function display(batch,site){
  const {w,d,h,name,angle}=site
  const g=batch.facade(site)
  const base=h>2.4?.43:.829
  g.box(0,.012,0,w-.148,base-.087,d-.148,P.ink)
  g.box(0,.109,0,w-.045,base-.156,d-.045,P.panel)
  g.box(0,base-.047,0,w,.044,d,P.brass)
  g.box(0,base-.003,0,w-.073,.024,d-.073,P.velvet)
  g.box(0,h-.091,0,w,.091,d,P.ink)
  for(const s of signs)for(const t of signs)g.box((w*.5-.014)*s,base,(d*.5-.014)*t,.028,h-base-.09,.028,P.indigo)
  if(batch.level<2)return
  batch.glass.facade(site).box(0,base,0,w-.016,h-base-.087,d-.016,P.silver)
  for(const s of signs){
    g.box(0,h-.102,s*(d*.5-.205),w-.332,.011,.052,P.light)
    const k=batch.facade(site,s<0?2:0)
    k.box(0,base-.326,d*.5-.016,Math.min(w-.21,1.356),.241,.014,P.indigo)
    lettering(k,name,0,base-.274,d*.5-.006,w-.36,.139,P.fleck)
  }
  const small=miniature.has(name),tall=h>2.4
  const z=small?d*.5-.192:tall?0:d*.22
  const y=small?1.286:tall?base+.04:1.027
  if(!tall){
    const width=small?.398:w*.843,depth=small?.33:d*.461
    g.box(0,base+.02,z,width,y-base-.033,depth,P.velvet)
    g.box(0,y-.013,z,width+.016,.013,depth+.016,small?P.indigo:P.slate)
  }else g.box(0,base+.02,0,w-.329,.02,d-.322,P.slate)
  const center={x:site.x-z*sin(angle),y:site.y+y,z:site.z+z*cos(angle),angle}
  artifacts[name](batch.facade(center),site)
}
