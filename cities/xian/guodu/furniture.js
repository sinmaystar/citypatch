import {paint} from '../heritage/finishes.js'
import {P,letters} from './material.js'

const {sin,cos,floor,PI}=Math
const sides=[-1,1]
const bindings=[0x9d3430,0x884832,0x245079,0x2e4d65,0x565965,0xc1913e,0xb5955f,0x214448,0xe0c691,
  0x83495c,0x1a6053,0x69818a,0x638261,0x403750,0x423b34,0xc1b29c].map(c=>paint(c,.87,14,.16))

export function shade(g,x,z,w,d,floor=P.marble){
  const r=w/2,b=d/2
  const side=(u,v,fade)=>[x+u*(r+fade),.012,z+v*(b+fade)]
  const points=[[1,1],[1,-1],[-1,-1],[-1,1]]
  g.floor(x-r,z-b,x+r,z+b,.012,floor,undefined,[.54,.54,.54,.54])
  for(let j=0;j<4;j++){
    const a=points[j],b=points[(j+1)%4]
    g.quad(floor,side(...a,0),side(...b,0),side(...b,.281),side(...a,.281),undefined,[.54,.54,1,1])
  }
}

export function shelf(g,s){
  const {x,z,w,d,subject}=s
  shade(g,x,z,w,d)
  g.box(x,.02,z,w,.135,d,P.walnut)
  g.box(x,.15,z,w,1.92,d-.17,P.oak)
  g.box(x,2.04,z,w+.056,.315,d+.034,P.walnut)
  for(const sign of sides){
    const u=sign*x,v=sign*z
    const side=g.batch.facade(g.frame.site,sign===1?0:2)
    const front=v+d/2
    letters(side,subject,u,2.068,front+.027,1.34,.245,P.paper)
    side.wall(u-w/2,2.324,u+w/2,2.349,front+.033,P.brass)
    if(g.level<2){
      side.wall(u-w/2,.17,u+w/2,2.038,front,P.ink,[0,0,4,5])
      continue
    }
    for(let j=0;j<6;j++){
      const y=.144+.315*j
      side.box(u,y,front-.045,w,.035,.098,P.beech)
      for(let b=0;b<7;b++){
        const left=u-w/2+w*b/7+.032
        const span=w/7-.048
        const count=14+((b+j)%3)
        const groups=(j+2*b)%5+1
        const scale=span/count
        const seed=floor(811+u+v+j*17+b*33)
        for(let k=0;k<count;k++){
          const series=floor(k/groups),idx=seed+series*13
          const c=bindings[idx%bindings.length]
          const h=.216+.034*cos(idx*73.2)+.014*sin(k+idx)
          const p=left+scale*k
          side.wall(p,y+.036,p+scale-.003,y+h+.038,front-.014-.023*sin(idx),c)
        }
      }
    }
    for(let i=0;i<=7;i++)side.box(u+w*(i/7-.5),.16,front-.045,.047,1.88,.16,P.beech)
  }
}

function chair(g,x,z,sign){
  const skew=.033*sin(z*17.23+x)-.026
  z+=skew*sign
  g.box(x,.408,z,.455,.056,.424,P.beech)
  g.box(x,.653,z+sign*.208,.462,.194,.039,P.beech)
  if(g.level<2)return
  for(const side of sides){
    const u=x+side*.189
    g.rod([u,.009,z-sign*.19],[u,.424,z-sign*.146],.021,P.iron,4,.019,false)
    g.rod([u,.009,z+sign*.216],[u,.42,z+sign*.146],.021,P.iron,4,.019,false)
    g.rod([u,.42,z+sign*.146],[u,.731,z+sign*.241],.019,P.iron,4,.02,false)
  }
}

function notebook(g,x,z){
  g.box(x,.761,z,.385,.014,.261,P.jade)
  for(const sign of sides){
    g.box(x+sign*.092,.775,z,.181,.023,.242,P.ivory)
    const y=t=>.804+.024*sin(PI*t)-.005*t
    for(let i=0;i<5;i++){
      const page=(p,v,dy=0)=>[x+.186*p*sign,y(p)+dy,z+v]
      const a=i/5,b=a+.2
      g.quad(P.paper,page(a,-.119),page(b,-.119),page(b,.119),page(a,.119))
      for(let j=0;j<7;j++){
        const v=-.081+.027*j
        const end=i===4?b-.083*(j%3):b
        g.quad(j===0?P.red:P.steel,page(a,v,.001),page(end,v,.001),page(end,v+.003,.001),page(a,v+.003,.001))
      }
    }
  }
  g.rod([x+.229,.767,z+.083],[x+.269,.767,z-.091],.006,P.iron,6,.006,false)
}

function laptop(g,x,z){
  g.box(x,.76,z,.338,.019,.224,P.silver)
  for(let i=0;i<4;i++)g.floor(x-.154,z-.092+i*.026,x+.154,z-.07+i*.026,.781,P.iron)
  const panel=(u,v,w,h,p,delta)=>{
    const at=(a,b)=>[x+a,.778+b,z-.101-.196*b+delta]
    g.quad(p,at(u,v),at(u+w,v),at(u+w,v+h),at(u,v+h))
  }
  panel(-.169,0,.338,.216,P.black,0)
  panel(-.159,.013,.318,.193,P.screen,.002)
  panel(-.124,.028,.248,.165,P.white,.004)
  for(let i=0;i<5;i++)panel(-.11,.049+.019*i,.14+.038*cos(i),.006,P.steel,.006)
  panel(-.11,.151,.17,.02,P.ink,.006)
}

function bottle(g,x,z){
  g.rod([x,.763,z],[x,.966,z],.043,P.silver,8,.038)
  g.rod([x,.967,z],[x,.994,z],.041,P.jade,8)
}

export function desk(g,s,study=true){
  const {x,z,w,d}=s
  shade(g,x,z,w,d)
  g.box(x,.686,z,w,.074,d,P.beech)
  g.box(x,.53,z,w-.18,.161,.129,P.oak)
  for(const sign of sides){
    const u=x+sign*(w/2-.15)
    for(const v of sides)g.box(u,.01,z+(d/2-.096)*v,.079,.679,.078,P.iron)
    if(study)for(let i=0;i<4;i++)chair(g,x+(i-1.5)*1.18,z+sign*.95,sign)
    if(!study&&sign===1)for(const i of [-1,0,1])chair(g,x+i,z+.52,1)
  }
  if(g.level<2)return
  if(study){
    g.box(x,.765,z,w-.31,.29,.027,P.steel)
    for(const sign of sides){
      const u=x+sign*1.79
      g.rod([u,.76,z],[u,1.29,z],.024,P.iron,6)
      g.box(x+sign*.925,1.28,z,1.866,.074,.157,P.iron)
      g.box(x+sign*.925,1.246,z,1.79,.036,.114,P.light)
    }
    laptop(g,x+.57,z+.42)
    notebook(g,x-1.79,z+.4)
    bottle(g,x+.99,z+.185)
    for(let i=0;i<4;i++)g.box(x-.55-.012*i,.76+.036*i,z-.31,.26,.035,.196,bindings[i+4])
  }else{
    if(x+z<0)notebook(g,x+.72,z+.012)
    if(cos(z)>0)bottle(g,x-1.18,z+.021)
  }
}
