import {P} from './finish.js'
import {position} from '../heritage/layout.js'

const {sin,cos,PI}=Math
const linens=[P.white,P.textile,P.oxide,P.verdigris,P.tan]
const enamel=[P.steel,P.paint,P.white,P.ochre,P.patina]

export function drying(g,x,y,z,t){
  g.wall(x-1.24,y-.024,x+1.24,y+.024,z,P.steel)
  for(const dir of [-1,1]){
    const c=x+dir*1.14
    g.quad(P.steel,[c,y-.019,z],[c,y-.019,z-.71],[c,y+.019,z-.71],[c,y+.019,z])
  }
  const n=t>.71?3:2
  for(let i=0;i<n;i++){
    const cloth=linens[(Math.floor(t*79)+i)%linens.length]
    const a=x+(i-(n-1)*.5)*.769
    const h=.981+.234*sin(i*3.62+x)
    const p=(j,edge)=>[a-.342+j*.137,y-edge*(h+.037*cos(j)),z+.013+.043*sin(j*4.71)+edge*.044]
    for(let j=0;j<5;j++)g.quad(cloth,p(j,0),p(j,1),p(j+1,1),p(j+1,0),[j*.2,0,(j+1)*.2,1])
    for(const k of [-1,1])g.wall(a+k*.234-.017,y-.05,a+k*.234+.017,y+.045,z+.042,P.tan)
  }
}

function moped(g,tone){
  for(const x of [-.507,.507]){
    g.rod([x,.228,-.057],[x,.228,.057],.227,P.ink,10)
    for(const k of [-1,1]){
      const p=j=>[x+.152*cos(j*PI/4),.228+.152*sin(j*PI/4),k*.06]
      const centre=[x,.228,k*.06]
      for(let j=0;j<8;j++)g.quad(P.steel,centre,p(j),p(j+1),centre)
    }
  }
  g.box(.058,.154,0,.71,.111,.364,P.iron)
  g.box(-.312,.299,0,.572,.313,.412,tone)
  g.box(-.274,.611,0,.559,.097,.386,P.ink)
  g.box(-.626,.488,0,.076,.093,.243,P.paint)
  g.box(.293,.794,0,.06,.037,.703,P.ink)
  for(const k of [-1,1]){
    const z=k*.084
    g.rod([.506,.229,z],[.293,.799,z],.029,P.steel,5,.031,false)
    g.rod([-.513,.216,z],[.021,.281,z],.052,P.iron,5,.059,false)
  }
  g.box(.376,.547,0,.194,.287,.321,tone)
  g.box(.488,.628,0,.064,.086,.235,P.white)
}

export function parking(batch,s){
  const g=batch.facade(s)
  const {w,n}=s
  if(s.roof){
    for(const sign of [-1,1]){
      const x=(w*.5-.202)*sign
      g.box(x,-.28,-.669,.101,2.66,.116,P.iron)
      g.box(x,2.31,.06,.134,.108,2.17,P.steel)
      g.rod([x,1.45,-.669],[x,2.34,.759],.038,P.steel,5)
    }
    g.quad(P.verdigris,[-w/2,2.47,1.245],[w/2,2.47,1.245],[w/2,2.389,-1.12],[-w/2,2.389,-1.12])
    g.box(0,2.314,1.22,w,.168,.062,P.patina)
    g.box(0,2.28,-1.12,w,.13,.094,P.patina)
  }
  if(g.level<2){
    g.box(0,-.171,0,w-.47,.893,1.133,P.steel)
    return
  }
  for(let j=0;j<n;j++){
    const [x,z]=position(g.frame,(j-(n-1)*.5)*.822,.136*cos(j*4.73))
    const a=s.angle+PI/2+.172*sin(j+x)
    const bike=batch.facade({x,z,y:s.height(x,z),angle:a})
    moped(bike,enamel[Math.abs(Math.round(z)+2*j)%enamel.length])
  }
}
