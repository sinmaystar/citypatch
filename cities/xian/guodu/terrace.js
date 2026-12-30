import {P,letters} from './material.js'
import {shade} from './furniture.js'

const signs=[-1,1]

function seat(g,x,y,z,w,p){
  const a=x-w/2,b=x+w/2
  g.quad(p,[a,y,z+.219],[b,y,z+.219],[b,y-.028,z-.124],[a,y-.028,z-.124])
  const l=[a+.021,y+.338,z-.204],r=[b-.021,y+.338,z-.204]
  g.quad(p,[a,y-.028,z-.124],[b,y-.028,z-.124],r,l,undefined,[.64,.64,1,1])
  if(g.level===2)g.quad(p,l,r,[b-.037,y+.326,z-.252],[a+.037,y+.326,z-.252])
  g.wall(a,y-.067,b,y,z+.219,p)
}

export function bleachers(g,s){
  const {w,d,rise}=s
  const step=d/9
  for(let i=0;i<9;i++){
    const y=(i+1)*rise/9,z=d/2-step*(i+.5)
    g.box(0,-.02,z,w,y+.02,step,P.cement)
    g.box(0,y-.052,z+step/2,w,.067,.042,P.ochre)
    const p=i===4?P.cream:P.standBlue
    if(g.level<2){
      seat(g,0,y+.402,z,w,p)
      continue
    }
    g.box(0,y+.294,z,w-.09,.084,.332,P.frame)
    for(let j=-6;j<=6;j++)g.box(j*1.67,y,z,.103,.351,.184,P.steel)
    for(let j=0;j<41;j++){
      const x=(j-20)*.531
      seat(g,x,y+.402,z,.497,p===P.cream||j%13!==4?p:P.indigo)
    }
  }
  for(const side of signs){
    const v=-d/2-1.235
    if(side*s.end<0)continue
    g.box(side*10.89,rise+1.017,v,.08,.063,2.47,P.steel)
    for(const t of [-1.2,0,1.2])g.box(side*10.89,rise,v+t,.068,1.07,.068,P.silver)
    for(const h of [.327,.691])g.box(side*10.89,rise+h,v,.034,.046,2.47,P.silver)
  }
}

export function kitRoom(g,s){
  const {w,d}=s,front=d/2
  g.wall(-w/2,.063,w/2,1.172,front+.014,P.padding)
  g.wall(-w/2,3.04,w/2,4.204,front+.02,P.glass,[0,0,11,1])
  g.box(0,-.017,front+.069,2.91,2.769,.125,P.frame)
  g.wall(-1.34,0,1.34,2.688,front+.147,P.curtain,[0,0,2,1])
  letters(g,s.end===1?'changing':'equipment',0,4.398,4.119,1.71,.516,P.light)
  if(g.level<2)return
  for(const sign of signs){
    g.box(sign*.118,.89,front+.241,.053,.784,.071,P.silver)
    g.box(sign*3.817,.97,front+.092,.87,1.09,.081,P.oak)
    g.wall(sign*3.44,1.026,sign*4.19,1.994,front+.143,P.white)
    for(let i=0;i<7;i++)g.box(sign*3.813,1.281+i*.079,front+.15,.595,.022,.013,P.iron)
  }
}

export function teamBench(g,s){
  shade(g,0,0,3.46,.64,P.beech)
  for(let i=-1;i<=1;i++)g.box(i*1.411,0,-.079,.127,.414,.479,P.frame)
  g.box(0,.319,-.068,3.412,.086,.291,P.steel)
  for(let i=-3;i<=3;i++)seat(g,i*.494,.456,.012,.458,P.standBlue)
  if(g.level<2)return
  if(s.bag){
    g.box(-1.158,.471,.081,.773,.268,.267,P.vermilion)
    g.box(-1.158,.563,.212,.726,.054,.021,P.cream)
    for(const sign of signs)g.box(-1.16+sign*.179,.479,.225,.04,.314,.036,P.ink)
    g.box(-1.16,.77,.226,.374,.031,.032,P.ink)
  }
  for(const x of [.983,1.142]){
    g.rod([x,.447,.128],[x,.67,.128],.045,P.white,7)
    g.rod([x,.514,.128],[x,.568,.128],.047,P.jade,7)
    g.rod([x,.66,.128],[x,.723,.128],.046,P.ivory,7,.019)
    g.rod([x,.721,.128],[x,.743,.128],.021,P.cyan,7)
  }
}
