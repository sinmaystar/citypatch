import {paint} from '../heritage/finishes.js'
import {board} from './material.js'
import {base} from './pedestal.js'

const {cos,sin,PI}=Math
const sides=[-1,1]
const stone=(color,light)=>paint(color,light,0,.16,37)
const limestone=stone(0xcdbda4,.931)
const plinth=stone(0x998877,.511)
const ochre=stone(0xb3a18c,.711)
const relief=stone(0xb9a388,.752)
const edge=stone(0xd1bda1,.83)
const shade=stone(0x7b6857,.483)
const recess=paint(0x47323a,.216)
const border=stone(0x99836e,.646)

// Carve the robes in shallow folds rising out of the same plane as the
// frieze. The raised edge of one sleeve crosses the other at the wrists.
function envoy(g,x,y,z,h,s,rank){
  const at=(u,v,d)=>[x+s*u*h,y+v*h,z+d*h]
  const skirt=(k,t)=>{
    const u=k*.5,fold=cos(k*PI)
    return at(u*(.201-.106*t)-.032*(1-t),.076+.523*t-.024*u*u,
      .017+.049*(1-u*u)+.009*fold)
  }
  for(let k=-2;k<2;k++){
    g.quad(k%2?ochre:relief,skirt(k,0),skirt(k+1,0),skirt(k+1,1),skirt(k,1))
  }
  g.quad(relief,skirt(-2,1),skirt(2,1),at(.086,.786,.035),at(-.109,.74,.023))
  g.quad(shade,skirt(-2,0),skirt(2,0),at(.16,.046,0),at(-.237,.041,0))
  const skull=at(.046,.834,.037)
  g.rod(skull,at(.053,.84,.103),.081,relief,7,.061)
  if(g.level<2)return
  g.quad(ochre,at(-.109,.75,.014),at(-.18,.467,.049),at(-.031,.423,.076),at(.155,.563,.087))
  g.quad(relief,at(.058,.717,.046),at(-.046,.512,.08),at(.172,.497,.093),at(.132,.617,.113))
  const line=(a,b,r,m)=>g.rod(at(...a),at(...b),h*r,m,3,h*r,false)
  line([-.18,.472,.049],[-.111,.748,.029],.009,shade)
  line([-.097,.747,.047],[.137,.605,.113],.011,edge)
  line([-.037,.51,.086],[.151,.496,.096],.009,shade)
  line([.049,.762,.062],[.092,.706,.081],.024,ochre)
  line([.064,.861,.102],[.11,.852,.096],.007,shade)
  g.quad(edge,at(.082,.849,.096),at(.139,.806,.083),at(.089,.8,.105),at(.076,.81,.121))
  const hem=(t,delta)=>at((t-.5)*.211,.094+(rank%3)*.029+delta-.047*sin(PI*t),.076)
  for(let j=0;j<4;j++)g.quad(border,hem(j/4,0),hem((j+1)/4,0),hem((j+1)/4,.014),hem(j/4,.014))
  if(rank%3===0){
    line([-.058,.877,.057],[.13,.878,.048],.029,shade)
    line([.01,.91,.049],[.047,.989,.043],.046,ochre)
  }else{
    g.rod(at(.019,.866,.046),at(-.017,.959,.046),.087*h,ochre,5,.047*h)
    if(rank%3===1)line([.012,.944,.041],[-.118,.899,.038],.011,shade)
  }
  if(rank%2)line([.162,.572,.116],[.233,.794,.069],.022,edge)
  else line([-.013,.562,.119],[.223,.597,.121],.017,edge)
}

// Each arched head has three recessed concentric bands, radial joints,
// and a narrower audience beneath the central canopy.
function head(g,x,z){
  const n=g.level<1?12:28,y=4.499
  const pt=(t,r,d)=>[x+r*cos(t),y+1.12*r*sin(t),z+d]
  for(let i=0;i<n;i++){
    const a=PI*i/n,b=PI*(i+1)/n
    const shell=(r,u,t,v,p)=>g.quad(p,pt(a,r,u),pt(b,r,u),pt(b,t,v),pt(a,t,v))
    shell(2.793,-3.66,2.793,.005,limestone)
    shell(2.793,-3.66,0,-3.66,plinth)
    shell(0,-.192,2.791,-.192,ochre)
    for(const r of [1.94,2.34,2.725]){
      shell(r,-.192,r,.003,shade)
      shell(r,.003,r+.068,.005,relief)
      shell(r+.068,.005,r+.068,-.192,shade)
    }
    if(g.level>=1&&i%2===0){
      g.quad(shade,pt(a,2.01,-.177),pt(a,2.73,-.177),pt(a+.008,2.73,-.177),pt(a+.008,2.01,-.177))
    }
  }
  if(g.level<1)return
  for(const s of sides){
    g.beam(x+s*1.98,y+.041,x+s*2.946,y+.464,z-.131,.421,.418,relief)
    g.beam(x+s*2.946,y+.463,x+s*2.725,y+1.014,z-.131,.317,.401,ochre)
    const curl=(a,d)=>[x+s*(2.331+(.433-a*.047+d)*cos(a)),
      y+.371+(.464-a*.049+d)*sin(a),z+.112]
    for(let i=0;i<19;i++){
      const a=.447*i,b=.447*(i+1)
      g.quad(shade,curl(a,0),curl(a,.066),curl(b,.066),curl(b,0))
    }
    for(let i=1;i<=3;i++)envoy(g,x+s*.492*i,y+.067,z-.19,1.346-i*.129,-s,i)
    const u=x+s*.836
    g.box(u,y+.84,z-.152,.065,.711,.112,relief)
    g.box(u,y+1.41,z-.161,.426,.684,.116,ochre)
    g.box(u,y+1.978,z-.101,.458,.074,.055,relief)
  }
  g.box(x,y+.073,z-.192,.975,1.736,.082,relief)
  g.box(x,y+1.785,z-.16,1.089,.091,.199,edge)
  envoy(g,x,y,z-.093,1.773,1,3)
  const fold=(j,h,k)=>{
    const u=(j-5)/5
    return [x+u*.671,y+h+.221*u*u,z+.067+k]
  }
  for(let j=0;j<10;j++){
    for(const h of [.13,.276,.374]){
      g.quad(relief,fold(j,h,0),fold(j+1,h,0),fold(j+1,h+.048,.034),fold(j,h+.048,.034))
      g.quad(shade,fold(j,h,0),fold(j+1,h,0),fold(j+1,h-.017,0),fold(j,h-.017,0))
    }
  }
}

function frieze(g,w,z){
  const short=g.frame.i%2===0
  const n=short?17:30
  const r=w*.5-.257
  const face=z-.073
  if(short){
    g.box((.851-r)/2,2.473,face-.128,r+.851,1.817,.254,ochre)
    g.box((1.532+r)/2,2.473,face-.128,r-1.532,1.817,.254,ochre)
    g.wall(.82,2.47,1.56,4.307,face-.104,recess)
    for(const x of [.846,1.531])g.box(x,2.477,face-.047,.061,1.838,.189,border)
    g.box(0,4.295,face+.021,2*r,.218,.129,limestone)
    g.box(0,2.333,face+.021,2*r,.161,.129,limestone)
  }else g.box(0,2.473,face-.128,2*r,1.817,.254,ochre)
  if(g.level<1)return
  for(let i=0;i<n;i++){
    const x=(2*(i+.5)/n-1)*r
    if(short&&x>-.706&&x<1.524)continue
    if(g.level===1&&i%2===0)continue
    const h=1.34+.223*sin(2.318*i)
    const y=2.583+.161*cos(i*1.47)+.114*sin(i*.684)
    envoy(g,x,y,face,h,x<0?1:-1,i)
  }
  if(!short)return
  g.box(0,2.671,z-.087,1.257,1.596,.273,border)
  g.box(0,3.14,z+.062,.887,1.053,.103,relief)
  g.rod([0,3.783,z+.113],[0,3.783,z+.128],.301,border,18)
  g.rod([0,3.783,z+.128],[0,3.783,z+.137],.276,ochre,18)
  g.wall(-.259,3.532,.259,4.034,z+.147,board('tangDynasty',.769,34))
  for(const x of [-.55,.55])for(let i=0;i<6;i++)g.box(x,2.809+i*.075,z+.053,.181,.043,.075,relief)
  for(const s of sides)g.box(.492*s,2.96,z+.074,.061,1.253,.156,edge)
  for(let i=-4;i<=4;i++)g.box(i*.094,2.903,z+.077,.05,.22,.081,relief)
}

export function tribute(batch,p){
  base(batch,p,1.17)
  const g=batch.facade(p),w=p.w*.74,d=p.d*.79
  g.box(0,1.17,0,w-.976,1.149,d-.872,plinth)
  g.box(0,2.004,0,w-.698,.278,d-.523,limestone)
  g.box(0,2.282,0,w-.377,.05,d-.362,border)
  g.box(0,2.316,0,w,.168,d,limestone)
  g.box(0,2.481,0,w-.43,1.807,d-.43,plinth)
  g.box(0,4.287,0,w+.066,.215,d+.071,limestone)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const a=i%2?d:w,b=i%2?w:d
    if(batch.level>=0)frieze(f,a,b*.5)
    if(i%2===0)head(f,-1.427,b*.5-.173)
    else if(batch.level>=0)f.wall(-1.628,.574,1.628,1.099,p.w*.5-.298,board('tribute',1.48))
  }
}
