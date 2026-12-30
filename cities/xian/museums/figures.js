import {P} from './finishes.js'
import {turned} from '../tang/carpentry.js'
import {carve,lobe} from '../render/carve.js'

const signs=[-1,1]

function head(g,x,y,z,p,hair){
  lobe(g,x,y,z,.112,.151,.119,p,12)
  g.rod([x,y-.023,z+.121],[x,y+.064,z+.109],.024,p,6,.012)
  for(const s of signs){
    lobe(g,x+s*.105,y-.003,z,.024,.042,.021,p)
    g.rod([x+s*.028,y+.032,z+.119],[x+s*.076,y+.024,z+.09],.008,hair,5)
    g.rod([x+s*.022,y+.021,z+.116],[x+s*.067,y+.019,z+.101],.006,P.ink,5)
  }
  g.rod([x-.028,y-.064,z+.11],[x+.028,y-.064,z+.11],.008,p,6)
  lobe(g,x,y+.095,z-.017,.121,.081,.13,hair,10)
  lobe(g,x-.034,y+.172,z-.043,.06,.053,.063,hair)
}

export function warrior(g,{name}){
  const archer=name==='archer',y=archer?-.522:0
  const p=P.clay,q=P.stoneLion
  g.box(0,0,0,.623,.057,archer?.956:.579,p)
  for(const s of signs){
    const x=.142*s
    const foot=archer?s>0?-.432:.29:.074*s
    const knee=archer?s>0?.029:.37:.047*s
    const k=archer&&s>0?.169:.562
    lobe(g,x,.088,foot+.047,.085,.064,.146,q)
    g.rod([x,.111,foot],[x,k,knee],.062,p,8,.094)
    g.rod([x,k,knee],[x,1.024+y,-.016],.108,p,8,.128)
    for(let i=0;i<3;i++){
      const t=.113+i*.205
      const at=u=>[x,.11+(k-.11)*u,foot+(knee-foot)*u]
      g.rod(at(t),at(t+.059),.073+.035*t,q,8,.076+.035*t)
    }
    lobe(g,x,k,knee,.112,.113,.11,p)
  }
  carve(g,[[.69+y,0,.026,.294,.261],[1.027+y,0,0,.222,.16],
    [1.127+y,0,0,.219,.174],[1.399+y,0,0,.253,.177],
    [1.494+y,0,0,.218,.115],[1.56+y,0,0,.085,.081]],p,12)
  for(const s of signs){
    for(let j=0;j<9;j++){
      const v=y+.804+j*.071
      const d=j<3?.22-.019*j:.149
      for(let i=-3;i<=3;i++){
        const z=(d-.007*i*i)*s
        g.box(i*.061,v,z,.058,.067,.055,q)
        if(s>0)g.box(i*.061,v+.044,z+.028,.01,.011,.004,p)
      }
    }
    const x=.292*s,k=archer?.07:s>0?.02:-.037
    const wrist=archer?.07*s+.062:.15*s
    const arm=1.03+y+.11*s
    g.rod([x*.72,1.394+y,0],[x,1.099+y,-.026],.116,p,8,.085)
    g.rod([x,1.12+y,-.026],[wrist,arm,.247+k],.08,p,8,.099)
    lobe(g,wrist,arm,.308+k,.07,.06,.086,p)
    g.rod([s*.129,1.514+y,0],[s*.035,1.401+y,.174],.035,q,7)
    g.rod([s*.054,1.615+y,.106],[s*.019,1.627+y,.118],.011,q,6)
  }
  turned(g,0,y,0,[[1.02,.209],[1.026,.237],[1.094,.237],[1.105,.204]],q,15)
  g.box(0,1.018+y,.237,.104,.072,.011,p)
  g.rod([0,1.482+y,0],[0,1.718+y,0],.08,p,9)
  head(g,0,1.684+y,0,p,q)
}

function mount(g,x,y,z,p,camel,rider){
  const n=rider?6:10
  lobe(g,x,y+.329,z,.241,.112,.123,p,n)
  for(const s of signs){
    for(const t of signs){
      const u=x+t*.152,v=z+s*.049
      lobe(g,u,y+.32,v,.079,.11,.058,p,n)
      const foot=u+t*.054+s*.037
      const joint=u-t*.028+s*.02
      g.rod([u,y+.273,v],[joint,y+.157,v],.044,p,n,.02,false)
      g.rod([joint,y+.167,v],[foot,y+.032,v],.021,p,n,.012,false)
      g.rod([foot,y,v],[foot+.005,y+.039,v],.031,P.ink,n,.016)
    }
  }
  g.rod([x-.219,y+.391,z],[x-.255,y+.157,z],.026,P.ink,n,.015)
  if(camel){
    for(const s of signs)lobe(g,x+.081*s,y+.42,z,.066,.113,.078,p,10)
    carve(g,[[.221+y,x+.21,z,.049,.052],[.29+y,x+.242,z,.096,.076],[.432+y,x+.286,z,.069,.064],
      [.608+y,x+.249,z,.051,.049],[.629+y,x+.246,z,.042,.049]],p,10)
    for(const s of signs){
      const u=x+.077*s
      g.rod([u,y+.481,z],[u+.023*s,y+.561,z],.047,p,8,.023)
      g.box(x,y+.223,z+s*.11,.254,.16,.072,P.jade)
      g.box(x,y+.261,z+s*.148,.218,.08,.023,P.ochre)
      for(const k of signs)g.box(x+k*.074,y+.224,z+s*.161,.016,.166,.014,P.slip)
    }
  }else{
    carve(g,[[.258+y,x+.164,z,.066,.094],[.431+y,x+.178,z,.096,.079],
      [.526+y,x+.226,z,.072,.048],[.548+y,x+.266,z,.03,.039]],p,n)
    g.rod([x+.093,y+.369,z],[x+.201,y+.568,z],.049,P.ink,n,.026)
    g.box(x,y+.274,z,.206,.106,.258,P.jade)
    for(const s of signs){
      g.box(x,y+.267,z+s*.126,.204,.02,.017,P.slip)
      lobe(g,x,y+.347,z+s*.125,.066,.05,.017,P.ochre,6)
    }
    lobe(g,x,y+.427,z,.099,.041,.103,P.ink,n)
  }
  const h=y+(camel?.632:.535),v=h+(camel?.026:-.068)
  lobe(g,x+.26,h,z,.081,.059,.066,p,n)
  g.rod([x+.293,h,z],[x+.377,v,z],.048,p,n,.037)
  for(const s of signs){
    g.rod([x+.227,h+.018,z+.022*s],[x+.202,h+.087,z+.04*s],.021,p,n,.004)
    lobe(g,x+.293,h+.016,z+.055*s,.01,.011,.009,P.ink,6)
    if(!rider)g.rod([x+.334,(v+h)*.5-.03,z+.041*s],[x+.235,h+.031,z+.06*s],.009,P.jade,7)
  }
}

export function horse(g,{name}){
  const camel=name==='camel'
  g.box(0,0,0,.588,.041,.235,P.clay)
  mount(g,-.054,.04,0,camel?P.ochre:P.slip,camel)
}

export function cavalry(g,{w}){
  for(let i=-2;i<=2;i++){
    const x=i*w*.156,z=.126*Math.cos(i*2.11)
    const coat=i%2?P.velvet:P.indigo
    g.box(x,0,z,.574,.031,.251,P.clay)
    mount(g,x-.049,.029,z,i%2?P.ochre:P.clay,false,true)
    for(const s of signs){
      g.rod([x-.04,.468,z],[x+.033,.388,z+s*.143],.053,coat,6,.04)
      g.rod([x+.033,.39,z+s*.143],[x-.016,.259,z+s*.161],.038,P.ink,6,.023)
      g.rod([x-.029,.581,z+s*.056],[x+.068,.51,z+s*.068],.036,coat,6,.018)
    }
    g.rod([x-.04,.437,z],[x-.04,.602,z],.091,coat,7,.072)
    lobe(g,x-.029,.65,z,.044,.065,.044,P.clay,6)
    lobe(g,x-.044,.694,z,.049,.033,.049,P.ink,6)
  }
}

export function stele(g){
  const p=P.sandstone
  g.box(0,0,0,1.156,.147,.587,p)
  g.box(0,.147,0,1.013,.062,.503,P.stoneLion)
  carve(g,[[.204,0,-.181,.47,.088],[1.181,0,-.181,.496,.127],
    [1.621,0,-.181,.42,.134],[1.971,0,-.181,.21,.07],[2.193,0,-.181,0,0]],p,10)
  g.rod([0,1.531,-.141],[0,1.531,.018],.314,P.relief,24,.329)
  g.rod([0,1.531,.018],[0,1.531,.031],.291,p,24)
  turned(g,0,0,.019,[[.188,.19],[.203,.28],[.256,.315],[.341,.233]],p,19)
  for(let i=0;i<10;i++){
    const x=.24*Math.cos(i*.6283),z=.24*Math.sin(i*.6283)
    g.rod([x,.225,z],[x*.905,.369,z*.839],.051,p,6,.016)
  }
  carve(g,[[.32,0,0,.206,.164],[.774,0,.021,.185,.123],[1.204,0,.021,.209,.141],
    [1.316,0,.032,.179,.131],[1.421,0,.074,.07,.071],[1.577,0,.074,.072,.076]],p,14)
  head(g,0,1.521,.083,p,P.stoneLion)
  for(const s of signs){
    g.rod([s*.179,1.296,.016],[s*.224,.979,.063],.084,p,8,.057)
    g.rod([s*.224,.98,.063],[s*.154,1+s*.116,.211],.062,p,8,.044)
    lobe(g,s*.141,1+s*.162,.216,.04,.061,.026,p,7)
    for(let i=0;i<4;i++){
      const y=1.304-i*.074
      g.rod([s*.124,y,.117],[0,y-.129,.158],.022,p,7)
      g.rod([s*(.117-i*.024),.826,.103],[s*(.173-i*.047),.351,.133],.018,p,7)
    }
  }
}

export function pagoda(g){
  g.box(0,0,0,1.04,.071,1.04,P.stoneLion)
  g.box(0,.071,0,.823,.027,.823,P.clay)
  let y=.097
  for(let i=0;i<13;i++){
    const w=.629-i**1.52*.00935,h=i===0?.442:.177-.0048*i
    g.box(0,y,0,w,h,w,P.clay)
    for(const s of signs){
      g.box(0,y+.006,s*w*.5,w*.126,h*.708,.012,P.ink)
      g.rod([0,y+h*.714,s*w*.5],[0,y+h*.714,s*(w*.5+.006)],w*.063,P.ink,9)
    }
    g.box(0,y+h-.026,0,w+.072,.018,w+.072,P.stoneLion)
    g.box(0,y+h-.008,0,w+.108,.012,w+.108,P.clay)
    g.box(0,y+h+.004,0,w+.027,.019,w+.027,P.stoneLion)
    y+=h+.015
  }
}
