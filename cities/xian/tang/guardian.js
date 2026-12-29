import {paint} from '../heritage/finishes.js'
import {cast} from './cast.js'
import {P} from './material.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const basalt=paint(0x44484c,.318,9,.29,23)
const graphite=paint(0x323638,.26,9,.17,23)
const polish=paint(0x525357,.461,9,.37,23)
const shadow=paint(0x201f21,.21,9,.21,23)
const limestone=paint(0xb1a191,.44,9,.146)

// Paired stone guardians on the steps. The haunch is folded and the forepaws
// are braced to either side of a plump ruff. Shallow curls follow the collar.
function beast(batch,site,x,z,yaw){
  const m=cast(batch,site,x,1.014,z,1.09,yaw,true)
  const {g,shell,upright,oval,line,fine}=m
  g.box(0,-.191,0,.93,.192,1.21,graphite)
  upright([[0,.012,-.136,.311,.311,.38],[0,.147,-.161,.327,.332,.49],
    [0,.349,-.21,.334,.326,.62],
    [0,.54,-.16,.332,.427,.84],[0,.642,.083,.291,.412],
    [0,.743,.159,.319,.376],[0,.849,.185,.326,.346],[0,.939,.212,.304,.298],
    [0,1.043,.226,.25,.238],
    [0,1.211,.196,.207,.187],[0,1.296,.206,.152,.131]],basalt,fine?17:8,.054)
  oval(0,1.364,.232,.267,.243,.255,basalt)
  oval(0,1.305,.453,.131,.111,.154,polish)
  for(const s of sides){
    oval(s*.189,.314,-.249,.198,.295,.24,basalt,fine?11:6,.059)
    shell([[s*.213,.824,.211,.14],[s*.221,.582,.247,.096],
      [s*.205,.42,.303,.089],[s*.21,.145,.383,.061],[s*.21,.09,.381,.086]],basalt,fine?10:5)
    oval(s*.21,.066,.396,.098,.066,.123,graphite,6)
    if(!fine)continue
    for(const j of [-1,0,1]){
      oval(s*.21+j*.054,.044,.484,.03,.039,.061,basalt,5)
      oval(s*.231+j*.051,.056,-.021,.036,.051,.079,graphite,5)
    }
    line([[s*.134,1.519,.24],[s*.164,1.61,.191],[s*.198,1.677,.086]],.057,graphite,.005,5)
    shell([[s*.204,1.392,.216,.066],[s*.267,1.52,.164,.068],[s*.31,1.583,.107,.003]],polish)
    oval(s*.114,1.411,.456,.053,.048,.044,shadow,7)
    oval(s*.115,1.413,.484,.038,.034,.024,basalt,7)
    line([[s*.035,1.415,.493],[s*.104,1.457,.489],[s*.192,1.482,.412],
      [s*.251,1.445,.351]],.031,polish,.016)
    line([[s*.034,1.236,.571],[s*.089,1.219,.578],[s*.227,1.179,.439],
      [s*.269,1.083,.281]],.019,graphite,.004)
    for(let i=0;i<4;i++){
      const curve=[]
      for(let k=0;k<11;k++){
        const t=k*.683,d=.068-.0048*k
        const y=1.401-.106*i,z=.112-.034*i
        curve.push([s*(.242-.011*i),y+cos(t)*d,z+sin(t)*d])
      }
      line(curve,.023,polish,.012)
    }
    const point=(u,v)=>[s*(.245+.142*sin(PI*u)+.031*v),.633+.387*u+.095*v*sin(PI*u),.16-.715*u]
    for(let j=0;j<8;j++){
      const a=j/8,b=a+.125
      g.quad(basalt,point(a,-1),point(b,-1),point(b,0),point(a,0))
      g.quad(graphite,point(a,0),point(b,0),point(b,1),point(a,1))
      g.rod(point(a,1),point(b,1),.014,polish,4,.015,false)
    }
  }
  if(!fine)return
  oval(0,1.306,.592,.094,.052,.05,graphite)
  oval(0,1.229,.476,.118,.043,.12,shadow)
  oval(0,1.199,.442,.108,.043,.136,basalt)
  line([[0,.317,-.31],[.151,.212,-.579],[.347,.38,-.612],
    [.423,.523,-.563],[.423,.657,-.478],[.401,.593,-.433]],.058,graphite,.01)
}

export function steps(batch,site){
  const g=batch.facade(site,2)
  const front=site.d*.5
  const back=front-2.67
  const height=2.237
  for(const s of sides){
    const x=s*4.728
    g.box(x,.09,front-.817,1.041,.746,1.46,limestone)
    g.box(x,.806,front-.817,1.07,.051,1.506,P.dark)
    if(g.level>0)beast(batch,site,-x,-front+.817,PI+s*.093)
    g.box(s*5.87,.187,front-2.21,.816,.57,1.944,limestone)
    const border=s*2.71
    for(let j=0;j<10;j++){
      const y=.079+(height-.079)*j/10
      const z=front-(front-back)*j/10
      g.box(s*3.473,y,z-.136,1.593,.217,.286,j%2?P.stone:limestone)
    }
    g.quad(limestone,[border,.051,front],[border,height,back],[border,height,front-5],[border,.08,front-5])
  }
  const at=(x,v,d=0)=>[x,.082+(height-.082)*v+d,front-v*(front-back)+d]
  g.quad(P.stone,at(-2.7,0),at(2.7,0),at(2.7,1),at(-2.7,1))
  if(g.level<1)return
  for(const s of sides){
    g.quad(limestone,at(s*2.61,0,.057),at(s*2.71,0,.057),at(s*2.71,1,.057),at(s*2.61,1,.057))
    for(const j of [0,1]){
      const r=.764-j*.163
      const edge=(u,v)=>{
        const t=u*8.1-.34
        const q=r*(1-u*.836)+.094*v
        return at(s*(.81+j*.88+q*cos(t)),.366+.23*j+q*sin(t)*.346,v===0?.086:.013)
      }
      for(let i=0;i<22;i++){
        const a=i/22,b=(i+1)/22
        g.quad(limestone,edge(a,-1),edge(b,-1),edge(b,0),edge(a,0))
        g.quad(P.glow,edge(a,0),edge(b,0),edge(b,1),edge(a,1))
      }
    }
  }
}

export function palm(s){
  return [.036*s,1.178+.123*s,.379]
}

// Feathered processional fans. The grip shared with the sleeve keeps both
// hands on the pole even for the smaller, simplified street models.
export function fan(m,phase){
  const {g,point,line,fine}=m
  const tilt=.114*sin(phase)
  const stem=h=>[tilt*Math.max(0,h-1.31),h,.379+.09*Math.max(0,h-1.31)]
  line([stem(.52),stem(1.31),stem(2.49)],.028,P.bronze,.023,5)
  const stemPoint=stem(2.516)
  const n=fine?54:18
  const at=(k,t,f=0)=>{
    const a=k*PI*2/n
    const l=sin(a),u=cos(a)
    const r=t*(.419+.046*cos(9*a))
    const h=1.36*u*r
    return point(stemPoint[0]+l*r+h*tilt,stemPoint[1]+h,stemPoint[2]+.129*t*t+.057*h+f)
  }
  for(let k=0;k<n;k++){
    g.quad(P.patina,at(k,0),at(k+1,0),at(k+1,1),at(k,1))
    g.quad(P.bronze,at(k,.889,.009),at(k+1,.889,.009),at(k+1,.997,.007),at(k,.997,.007))
    if(!fine)continue
    if(k%3===0){
      g.rod(at(k,.229,.032),at(k,.891,.027),.019,P.bronze,4,.013,false)
      g.rod(at(k,.19,.027),at(k,.947,-.014),.013,P.gilding,3,.017,false)
    }
    g.rod(at(k,.684,.039),at(k+1,.684,.039),.023,P.bronze,4,.024,false)
    if(k%6===0)g.rod(at(k,.912,.014),at(k,.92,.031),.045,P.gilding,5,.051)
  }
  if(fine)m.oval(...stemPoint,.109,.126,.071,P.bronze,8)
}
