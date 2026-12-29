import {P,paint} from './material.js'
import {displayLight,tablet,turn} from './architecture.js'
import {photograph,sign} from './artwork.js'

const {ceil,PI}=Math
const ink=paint(0x302d2a,.154,0,.27)
const walnut=paint(0x704637,.183,0,.18,4)
const linen=paint(0xeee2cf,.28)
const shell=paint(0xecebea,.39)
const quartz=paint(0xf4ebe0,.377,0,.27)
const maple=paint(0xb68757,.26,0,.19,4)
const polished=paint(0xaeb2b5,.47,0,.62)
const red=paint(0x762126,.39)
const pine=paint(0x305148,.24)
const brass=paint(0xd2a164,.82,0,.5)
const dark=paint(0x282b2c,.11,0,.16)
const cold=paint(0xf7f8fc,2.73,0,.34,2)
const warm=paint(0xffdbac,2.57,0,.2,2)
const doorGlass=paint(0x77989e,.12,2,.86)
const floors={phone:paint(0xc9c7bf,.21,0,.16,12),camera:paint(0x96806b,.17,0,.118,12),gifts:paint(0xb59e88,.19,0,.143,12)}
const panels=paint(0xeae7db,.291,0,.02,13)
const packages=[paint(0xe8c69e,.43),paint(0x95272a,.46),paint(0x195753,.47),paint(0xd77c28,.32)]
const themes={
  camera:{base:ink,wall:linen,frame:walnut,case:walnut,lamp:warm,ink:0xffeac1,subtitle:'studio',poster:'cityPrint'},
  phone:{base:dark,wall:shell,frame:polished,case:maple,lamp:cold,ink:0xf4fcff,subtitle:'service',poster:'screenPrint'},
  gifts:{base:red,wall:linen,frame:walnut,case:pine,lamp:warm,ink:0xffdf95,subtitle:'souvenir',poster:'giftPrint'}
}

function camera(m,u,v,y){
  m.box(u,y+.01,v,.196,.123,.077,dark)
  m.box(u+.012,y+.115,v,.106,.048,.071,ink)
  m.box(u-.059,y+.133,v,.023,.01,.025,polished)
  m.rod([u,y+.071,v],[u,y+.071,v+.104],.059,P.steel,10,.061,false)
  m.rod([u,y+.071,v+.105],[u,y+.071,v+.112],.062,polished,10,.062,false)
  m.rod([u,y+.071,v+.111],[u,y+.071,v+.119],.055,P.mirrored,10)
  m.rod([u,y+.071,v+.119],[u,y+.071,v+.124],.032,dark,8)
}

function phone(m,u,v,y,index){
  m.box(u,y,v,.144,.029,.104,polished)
  m.wall(u-.032,y,u+.032,y+.147,v,ink)
  const w=.047,b=y+.056,t=y+.231
  m.quad(dark,[u-w,b,v+.043],[u+w,b,v+.043],[u+w,t,v-.023],[u-w,t,v-.023])
  m.quad(index%2?P.ad:P.silk,[u-.043,b+.006,v+.046],[u+.043,b+.006,v+.046],
    [u+.043,t-.006,v-.018],[u-.043,t-.006,v-.018])
  m.wall(u-.063,y+.009,u+.063,y+.061,v+.132,shell)
  m.wall(u-.037,y+.033,u+.029,y+.046,v+.134,ink)
}

function carton(m,u,v,y,index,box=true){
  const w=.107+.016*(index%3),h=.248+.037*(index%2)
  const pigment=packages[index%packages.length]
  if(box)m.box(u,y,v,w*2,h,.162,pigment)
  else m.wall(u-w,y,u+w,y+h,v+.081,pigment)
  m.wall(u-w+.014,y+.021,u+w-.014,y+.038,v+.083,brass)
  m.wall(u-.067,y+.078,u+.067,y+h-.029,v+.084,index%4?linen:pine)
  m.wall(u-.057,y+.09,u+.058,y+.19,v+.086,P.stamp)
}

function wares(m,id,c,d,height,w,theme){
  const count=Math.max(3,Math.floor(w/(id==='camera'?.537:id==='phone'?.569:.34)))
  for(let j=0;j<count;j++){
    const u=c+(j+.5-count*.5)*w/count
    if(id==='camera')camera(m,u,d,height)
    else if(id==='phone')phone(m,u,d,height,j)
    else carton(m,u,d,height,j)
  }
  m.wall(c-w*.435,height-.32,c+w*.435,height-.29,d+.411,theme.lamp)
}

function wallDisplay(m,p,w,theme,id,offset){
  m.box(0,p.base,0,w-.021,2.36,.54,theme.case)
  const n=ceil(w/1.4)
  const width=w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*width-w/2
    m.wall(u-width*.44,p.base+.62,u+width*.44,p.base+2.22,.284,theme.wall)
    if(id==='camera'){
      m.box(u,p.base+.726,.289,width*.87,1.35,.025,dark)
      m.wall(u-width*.408,p.base+.754,u+width*.408,p.base+2.04,.309,linen)
      m.wall(u-width*.369,p.base+1.041,u+width*.369,p.base+1.799,.318,photograph(i+offset))
      m.box(u,p.base+1.991,.322,width*.6,.032,.098,brass)
      m.floor(u-width*.27,.357,u+width*.27,.392,p.base+1.989,warm)
    }else if(m.level>=2){
      for(let j=0;j<3;j++){
        const y=p.base+.66+j*.496
        m.floor(u-width*.47,.26,u+width*.47,.419,y,polished)
        m.wall(u-width*.47,y-.023,u+width*.47,y,.423,theme.lamp)
        for(let k=0;k<4;k++){
          const x=u+width*(k-1.5)*.213
          if(id==='gifts')carton(m,x,.269,y,(i+3*j+k)%7,false)
          else{
            m.wall(x-.082,y,x+.082,y+.249,.364,shell)
            m.wall(x-.052,y+.032,x+.052,y+.221,.371,k%2?P.ad:P.silk)
          }
        }
      }
    }
    m.wall(u-width*.46,p.base+2.212,u+width*.46,p.base+2.236,.301,theme.lamp)
  }
}

function merchandise(m,g,p,retail,theme){
  const {id,l,r,mid,base:y,ceil:h}=p
  const w=r-l
  const print=sign(theme.poster,0xffffff,1.14)
  const pane=m.level>0
  const back=retail.back+.023
  const center=y+1.97
  m.wall(l,y,r,y+h,back,theme.wall)
  m.wall(l+.23,y+.53,r-.23,y+h-.264,back+.04,theme.case)
  const span=Math.min(w*.47,5.61)
  m.wall(mid-span/2,center-.834,mid+span/2,center+.834,back+.053,print)
  for(const dir of [-1,1]){
    const x=mid+dir*(w+span)*.249
    const a=x-(w-span)*.185,b=2*x-a
    m.wall(a,center-.839,b,center+.836,back+.051,theme.base)
    tablet(m,dir===1?id:theme.subtitle,x,center-.238,back+.071,b-a-.104,.48,theme.ink,1.69)
  }
  for(const fixture of p.fixtures){
    const {kind,c,d,w,depth,height}=fixture
    if(kind==='side'&&pane){
      const face=turn(m,c,d,c>mid?PI/2:-PI/2)
      wallDisplay(face,p,depth,theme,id,c>mid?4:0)
      continue
    }
    m.box(c,y,d,w,height-.061,depth-.048,theme.case)
    m.box(c,y+height-.061,d,w+.021,.061,depth,quartz)
    if(!pane)continue
    m.wall(c-w*.5,y,c+w*.5,y+.098,d+depth*.5-.015,ink)
    if(kind==='rear'){
      for(const side of [-1,1]){
        const u=c+w*.26*side
        m.box(u,y+height,d,.115,.18,.14,ink)
        m.box(u,y+height+.139,d,.41,.278,.054,P.steel)
        m.wall(u-.17,y+height+.167,u+.17,y+height+.388,d+.034,dark)
      }
    }else if(m.level===2){
      wares(m,id,c,d,y+height,w,theme)
      if(g&&id==='camera'){
        g.box(c,y+height,d,w,.36,depth,doorGlass)
        for(const a of [c-w*.5,c+w*.5])m.box(a,y+height,d+.42,.023,.37,.024,theme.frame)
      }
    }
  }
}

function fascia(m,g,p,theme,head){
  const {l,r,mid,base:y,opening}=p,w=r-l
  const top=4.56,beam=y+2.59,frame=theme.frame
  m.box(mid,beam,.152,w-.006,top-beam,.522,theme.base)
  m.wall(l+.06,beam+.037,r-.06,beam+.078,.417,theme.lamp)
  const y0=(beam+top)*.5
  tablet(m,p.id,mid,y0-.395,.425,w*.556,.803,theme.ink,1.84)
  if(w>13)tablet(m,theme.subtitle,r-2.48,y0-.14,.423,3.97,.29,theme.ink,1.27)
  m.box(mid,beam-.084,.387,w+.09,.083,.723,frame)
  for(const dir of [-1,1]){
    const post=dir>0?r:l
    const a=Math.min(post,mid+dir*opening),b=Math.max(post,mid+dir*opening)
    m.box(post,y-.27,0,.324,top-y+.27,.352,frame)
    m.box((a+b)/2,y-.23,.04,b-a,.39,.278,frame)
    if(g)g.wall(a,y+.16,b,beam,.053,doorGlass)
    else m.wall(a,y+.16,b,beam,.053,P.glass)
    if(m.level<1)continue
    const n=ceil((b-a)/1.81)
    for(let i=0;i<=n;i++){
      const x=a+i*(b-a)/n
      m.box(x,y+.12,.05,.053,beam-y-.12,.133,frame)
    }
    m.wall(a,y+1.023,b,y+1.076,.079,theme.wall)
    m.wall(a,y+2.25,b,y+2.289,.081,frame)
    const stowed=mid+dir*(opening+.577)
    m.box(stowed,beam-.085,.213,1.24,.078,.139,frame)
    m.box(stowed-.493*dir,y+.798,.194,.035,.611,.035,polished)
    m.box(stowed-.493*dir,y+.809,.145,.023,.029,.123,polished)
    m.box(stowed-.493*dir,y+1.371,.145,.023,.029,.123,polished)
    if(p.id==='gifts'){
      m.wall(a+.23,beam+.29,b-.23,top-.184,.42,P.lattice)
    }
  }
  m.wall(l,head-.06,r,head,.076,frame)
  m.floor(mid-opening,.064,mid+opening,.2,y,quartz)
  m.wall(mid-opening,y-.227,mid+opening,y,.2,quartz)
  m.floor(mid-opening,-.51,mid+opening,.059,y+.007,theme.base)
}

export function boutiques(batch,glass,retail){
  if(batch.level<0)return
  const m=batch.facade(retail.row.site),g=glass?.facade(retail.row.site)
  for(const p of retail.stores){
    const {l,r,mid,base:y,id,ceil:h}=p
    const width=r-l,{head,back}=retail
    const theme=themes[id]
    displayLight(m,mid,0,width,y,id)
    m.floor(l,back,r,.078,y,floors[id])
    m.floor(l,.092,r,back,head,panels)
    for(const end of [l+.08,r-.08])m.box(end,y-.221,back/2,.16,h+.226,-back,theme.wall)
    for(const d of [-1.26,-4.31]){
      m.floor(l+.336,d-.079,r-.336,d+.079,head-.028,theme.lamp)
      if(m.level>0)for(let i=1;i<width/1.437;i++){
        const u=l+.267+i*1.416
        m.box(u,head-.087,d-.21,.134,.084,.134,dark)
        m.floor(u-.055,d-.273,u+.066,d-.158,head-.09,theme.lamp)
      }
    }
    m.wall(l,y-.291,r,y,.01,P.dark)
    m.wall(l,y+2.56,r,head,-.13,theme.base)
    if(m.level===2)tablet(turn(m,mid,-.142,PI),id,0,head-.61,.023,4.6,.481,theme.ink,1.23)
    merchandise(m,g,p,retail,theme)
    fascia(m,g,p,theme,head)
  }
}
