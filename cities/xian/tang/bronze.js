import {cast,metal as M,advance,between} from './cast.js'
import {reliefFigure,reliefHorse} from './distant.js'
import {palm,fan} from './guardian.js'
import {mount,reinGrip} from './horse.js'
import {portrait} from './portrait.js'
import {dress,gown,sleeve,hand} from './costume.js'

const {cos,sin}=Math
const sides=[-1,1]

function trumpet(m,face,z,phase){
  const {shell,fine,close}=m
  const origin=[0,face-.064,z+.117]
  const axis=[.124*sin(phase),.69+.067*cos(phase),.703]
  const at=(d,r,k=1)=>[...advance(origin,axis,d),r,r,k]
  const n=close?13:fine?7:5
  if(!fine){
    shell([at(0,.025),at(.41,.043),at(.891,.062),at(1.271,.124)],M.coat,n)
    return d=>advance(origin,axis,d)
  }
  shell([
    at(0,.016),at(.012,.032),at(.025,.034),at(.056,.026),at(.21,.029),at(.51,.035),at(.71,.046),
    at(.871,.064),at(1.03,.081),at(1.196,.101),at(1.237,.119),
    at(1.249,.127),at(1.277,.124),at(1.28,.118)
  ],M.bronze,n)
  // The rolled bell has a dark throat, and casts a narrow shadow inside.
  shell([at(1.28,.117,.84),at(1.232,.104,.55),at(1.146,.081,.19),
    at(.988,.058,.13),at(.981,0,.07)],M.old,n)
  for(const t of [.257,.748,1.175,1.248]){
    const r=t<.3?.032:t<.81?.051:t<1.21?.102:.128
    shell([at(t-.013,r),at(t,r+.006),at(t+.017,r+.004)],M.edge,n)
  }
  return d=>advance(origin,axis,d)
}

function manuscript(m,y,open){
  const {line,fine}=m
  const pt=(x,t)=>[x,y+.44-.175*t,.314+.211*t]
  if(open){
    m.g.quad(M.bronze,...[pt(-.192,0),pt(.192,0),pt(.192,1),pt(-.192,1)].map(a=>m.point(...a)))
    if(fine)for(let k=0;k<9;k++){
      const x=.044*(k-4)
      line([pt(x,.018),pt(x,.986)],.013,M.edge)
    }
    for(const s of sides)line([pt(.192*s,0),pt(.192*s,1)],.027,M.trim)
  }else line([[-.207,y+.517,.31],[.21,y+.517,.31]],.044,M.edge,.045,8)
}

// Model the trailing sleeve as two folded surfaces meeting along a seam.
// The sleeve tapers in the air while the dancer's raised hand stays visible.
function silk(m,at,direction,high){
  const {point,g}=m
  const n=m.close?14:9
  function edge(f,u){
    const t=high?.41:.61
    const x=direction*(f*.51+.203*sin(f*3.951)+u*.039)
    const y=-f*t-.219*sin(f*3.594)+u*(.16-.101*f)
    const z=-.67*f*f+.074*cos(f*9)+.058*sin(f*7)*u
    return point(at[0]+x,at[1]+y,at[2]+z)
  }
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    for(const s of sides){
      g.quad(s>0?M.bronze:M.coat,edge(a,s),edge(b,s),edge(b,0),edge(a,0),
        undefined,[.66,.84,1,.91])
    }
  }
}

export function figure(batch,site,x,y,z,scale,angle,role='official'){
  const dance=role==='dance',bearer=role==='bearer',lady=role==='lady'||dance||bearer
  const king=role==='emperor',horn=role==='horn'
  const text=role==='poet'||role==='book'
  const phase=.871*x+1.831*z+role.length
  const m=cast(batch,site,x,y,z,scale,angle,king)
  const attire=dance||bearer?'lady':role
  const turn=x>0?1:-1
  const waist=horn?.567:.844
  const shift=horn?-.139:bearer?.105:dance?.043+.069*sin(phase):lady?.137+.069*sin(phase):king?.041:text?.093:.04
  const face=waist+.71
  const cloth=horn?M.bronze:king?M.green:lady?M.coat:M.green
  if(bearer)fan(m,phase)
  if(!m.fine)return reliefFigure(m,waist,role,cloth,shift)
  gown(m,waist,attire,cloth,phase)
  dress(m,waist,shift,attire,cloth)
  const zFace=shift+.031
  portrait(m,0,face,zFace,horn?0:dance?turn*.52:sin(phase)*(lady?.32:.21),attire)
  const mouth=horn?trumpet(m,face,zFace,phase):null
  if(text)manuscript(m,waist,role==='poet')
  for(const s of sides){
    const high=horn&&s===1
    const a=[s*(king?.275:lady?.181:.188),waist+.478,shift-.026]
    let elbow=[s*(king?.413:.229),waist+.193,shift+.038]
    let grip=[s*.073,waist+.331,shift+.232]
    if(horn){
      elbow=[s*(high?.269:.23),waist+(high?.544:.411),shift+(high?.239:.141)]
      grip=mouth(high?.598:.292)
      grip[0]+=s*.037
    }else if(bearer){
      grip=palm(s)
      elbow=[s*.236,.967+s*.074,.156]
    }else if(text){
      grip=[s*.163,waist+(role==='poet'?.327:.509),role==='poet'?.443:.307]
      elbow=[s*.251,waist+.223,shift+.116]
    }else if(dance){
      const raised=s===turn
      elbow=[s*.343,waist+(raised?.582:.321),shift+.098]
      grip=[s*(raised?.461:.617),waist+(raised?.673:.261),shift+.131]
      silk(m,grip,s,raised)
    }else if(lady){
      elbow=[s*.209,waist+.263,shift+.124]
      grip=[s*.047,waist+.32+.026*sin(phase)+s*.041,shift+.269]
    }else if(king){
      elbow=[s*.297,waist+.251,.044]
      grip=[s*.173,waist+.157,.181]
    }
    sleeve(m,a,elbow,grip,cloth,attire)
    hand(m,grip,s,horn||bearer)
  }
}

function skirt(m,s){
  const {shell,close,line}=m
  shell([
    [s*.136,1.589,.021,.084,.135],
    [s*.239,1.471,.127,.124,.177],
    [s*.316,1.302,.171,.124,.165],
    [s*.347,1.228,.173,.106,.119],
    [s*.351,1.164,.102,.087,.11]
  ],M.green,close?10:5)
  shell([
    [s*.358,1.227,.157,.081],[s*.364,1.117,.077,.081],
    [s*.356,.972,-.018,.058],[s*.359,.881,.006,.054],
    [s*.377,.851,.091,.061],[s*.39,.865,.166,.043],
    [s*.388,.89,.196,.009]
  ],M.old,close?9:5)
  if(!m.fine)return
  line([[s*.314,1.372,-.016],[s*.382,1.286,.04],
    [s*.412,.883,.077],[s*.39,.791,.071],[s*.329,.79,.06]],.016,M.edge)
  if(!close)return
  for(let i=0;i<4;i++){
    const x=.379-.009*i
    line([[s*(x-.031),1.27+.046*i,-.071],[s*x,1.228+.054*i,.105],
      [s*(x-.024),1.229+.047*i,.288]],.012,M.edge,.007)
  }
  for(const v of [1.051,1.076])line([[s*.397,v,-.034],[s*.425,v,.037],
    [s*.397,v,.112]],.009,M.edge)
}

// Broad folds taper back over the haunches. The cloth falls to a different
// height on either side of the saddle. A narrow rolled hem catches light.
function mantle(m){
  const {point,g,close,line}=m
  const bands=close?15:7,steps=close?6:3
  function pt(u,v){
    const fall=v*(.247+.61*u*u)
    const flare=.124+.287*v
    const y=2.102-.479*v-.61*fall+.026*cos(17*u+v)
    const z=-.099-v*.839+.491*u*u*v+.053*sin(14*u+v*1.79)
    return [u*flare,y,z]
  }
  for(let j=1;j<=bands;j++){
    const u=j*2/bands-1,v=u-2/bands
    for(let i=0;i<steps;i++){
      const a=i/steps,b=(i+1)/steps
      g.quad(M.green,point(...pt(u,a)),point(...pt(v,a)),point(...pt(v,b)),point(...pt(u,b)),
        undefined,[.91,.93,.71,.73])
    }
    line([pt(u,1),pt(v,1)],.012,M.edge,.012,3)
  }
}

function mounted(m,pose){
  const royal=m.hero,y=1.524
  const shift=royal?.061:.109
  dress(m,y,shift,'ride',M.green)
  portrait(m,0,y+.71,shift+.018,royal?-.17:.296*pose,'ride')
  if(m.fine)mantle(m)
  for(const s of sides){
    skirt(m,s)
    const a=[s*.204,y+.465,shift]
    const elbow=[s*.266,y+.237,.147]
    const grip=reinGrip(royal,s)
    if(royal&&s<0){
      elbow[0]=-.31
      elbow[1]=y+.282
      grip[0]=-.231
      grip[1]=y+.521
      grip[2]=.288
      if(m.close)m.line([[-.306,y+.344,.203],between(grip,elbow,.27),grip],.017,M.trim,.011)
    }
    sleeve(m,a,elbow,grip,M.bronze,'ride')
    hand(m,grip,s)
  }
}

export function horse(batch,site,x,y,z,scale,angle,royal=false,glaze){
  const m=cast(batch,site,x,y,z,scale,angle,royal)
  const pose=royal?1:cos(.914*z+x*.3)>.12?-1:1
  if(!m.fine){
    reliefHorse(m,glaze)
    if(!glaze)reliefFigure(m,1.524,'ride',M.green,.067)
    return
  }
  mount(m,glaze,pose)
  if(!glaze)mounted(m,pose)
}
