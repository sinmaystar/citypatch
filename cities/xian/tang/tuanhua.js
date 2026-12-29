import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {inscription,spill,turned} from './carpentry.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const tile=paint(0x293036,.143,2,.41,29)
const eave=paint(0x2e3038,.144,0,.341,19)
const ridge=paint(0x103b63,.957,0,.346,2)
const trim=paint(0x165a82,1.146,0,.461,2)
const gold=paint(0xc49751,.977,0,.564)
const tip=paint(0xf1c478,1.839,0,.417)
const cedar=paint(0xa55345,.76,10,.254)
const beam=paint(0x58302c,.264,10,.174)
const lacquer=paint(0x763735,.584,0,.241)
const turquoise=paint(0x58a3a4,1.114,0,.311,2)
const silk=paint(0xf77e33,1.585,7,.068,21)
const ivory=paint(0xd9d4bd,.736,0,.108,2)
const dark=paint(0x291e23,.134,0,.119)
const carved=paint(0xc5773d,1.124,0,.262,36)
const foliage=paint(0x447556,.591,0,.171,2)
const rose=paint(0xbe4540,.81,0,.231,2)
const vermilion=paint(0xea2231,2.157,0,.149,2)

function crest(g){
  const y=4.37,z=-3.49
  g.rod([0,y,z-.47],[0,y,z+.46],3.86,lacquer,48)
  const pt=(a,r,d)=>[r*cos(a),y+r*sin(a),z+d]
  const n=g.level>0?96:32
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    const ring=(r,t,d,p)=>g.quad(p,pt(a,r,d),pt(b,r,d),pt(b,t,d),pt(a,t,d))
    ring(3.792,3.866,.476,gold)
    ring(3.053,3.147,.501,gold)
    ring(2.991,3.055,.513,vermilion)
    ring(2.742,2.992,.524,dark)
    ring(0,2.743,.532,ivory)
    if(g.level<1)continue
    ring(2.581,2.648,.542,dark)
    ring(2.484,2.531,.545,dark)
    ring(.636,.713,.544,dark)
    ring(.766,.831,.544,dark)
    for(const [r,k,amp] of [[2.088,8,.315],[1.15,12,.223]]){
      const line=(a,d)=>pt(a,r+d+amp*cos(k*a),.553)
      for(const h of [-.154,0,.151])g.quad(dark,line(a,h),line(b,h),line(b,h+.061),line(a,h+.061))
    }
    if(i%6===0){
      for(const j of [-1,0,1]){
        const c=a+.031*j
        g.quad(gold,pt(a,3.28,.489),pt(c-.028,3.489,.5),
          pt(c+.038*j,3.68,.511),pt(c+.028,3.49,.5))
      }
      if(g.level<2)continue
      for(const s of sides){
        const c=a+.078*s
        g.quad(gold,pt(a,3.269,.489),pt(c,3.301,.493),pt(c+s*.028,3.572,.493),pt(c,3.509,.493))
        g.quad(gold,pt(c+s*.046,3.492,.493),pt(c+s*.066,3.324,.493),
          pt(c+s*.083,3.441,.493),pt(c+s*.039,3.569,.493))
      }
      const q=pt(a,3.41,.493)
      g.rod(q,[q[0],q[1],q[2]+.044],.085,gold,6,.042,false)
    }
  }
  turned(g,0,8.123,z,[[0,.25],[.18,.452],[.336,.223],[.543,.292],[.769,.226],[1.033,.03]],gold,12)
  if(g.level<1)return
  for(const s of sides){
    for(let i=0;i<3;i++){
      const a=i*.103
      g.quad(tip,[a*s,8.437,z+.283],[s*(a+.122),8.688,z+.343],
        [s*(a+.11),9.084-a,z+.197],[s*(a-.031),8.781,z+.276])
    }
    const pt=(t,r)=>[s*(.622+(.349-t*.044+r)*cos(t)),8.303+(.214-.031*t+r*.61)*sin(t),z+.177]
    for(let j=0;j<15;j++){
      const t=j*.472
      g.quad(gold,pt(t,0),pt(t+.472,0),pt(t+.472,.095),pt(t,.095))
    }
  }
}

// The smaller stage roofs have blue bargeboards. The upper gable ends
// before the eave so the skirt below it can wrap round all four posts.
function canopy(g,x){
  const n=g.level===2?12:6
  const shoulder=.31
  const depth=t=>3.97-.584*Math.min(1,t/shoulder)
  const height=(t,u)=>4.581+1.468*t*(.31+.69*t)+.52*u**6*(1-t)**2
  const pitch=g.level<1?[0,shoulder,1]:[0,shoulder,.571,.803,1]
  const flank=(s,t,u)=>[x+s*2.41*(1-t),height(t,u),-.42+u*depth(t)]
  const skirt=(s,t,u)=>[x+u*2.41*(1-t),height(t,u),-.42+s*depth(t)]
  const down=([a,b,c],h)=>[a,b-h,c]
  function tiles(f,s,u,v,j){
    const a=pitch[j],b=pitch[j+1]
    const p=f(s,a,u),q=f(s,a,v),r=f(s,b,v),t=f(s,b,u)
    const span=f===flank?17:10
    g.quad(tile,p,q,r,t,[u*span,a*10,v*span,b*10])
    if(g.level<0)return
    g.quad(beam,down(p,.197),down(q,.197),down(r,.197),down(t,.197))
    if(j)return
    g.quad(eave,down(p,.213),down(q,.213),q,p,[u*span,0,v*span,1])
    if(g.level<2)return
    const ends=f===flank?3:2
    for(let k=0;k<ends;k++){
      const l=u+(k+.217)*(v-u)/ends,h=u+(k+.738)*(v-u)/ends
      const left=f(s,0,l),right=f(s,0,h)
      g.quad(tip,down(left,.298),down(right,.298),down(right,.211),down(left,.211))
      g.quad(cedar,down(left,.298),down(right,.298),down(f(s,shoulder,h),.26),down(f(s,shoulder,l),.26))
    }
  }
  for(const s of sides){
    for(let i=0;i<n;i++){
      const u=i*2/n-1,v=(i+1)*2/n-1
      for(let j=0;j<pitch.length-1;j++)tiles(flank,s,u,v,j)
      tiles(skirt,s,u,v,0)
      if(g.level<0)continue
      const pt=(a,h,d)=>{
        const t=1-(1-shoulder)*Math.abs(a)
        return [x+a*2.41*(1-shoulder),height(t,1)+h,-.42+s*(depth(t)+d)]
      }
      g.quad(beam,skirt(s,shoulder,u),skirt(s,shoulder,v),pt(v,.01,0),pt(u,.01,0))
      g.quad(ridge,pt(u,-.174,.039),pt(v,-.174,.039),pt(v,.057,.039),pt(u,.057,.039))
      g.quad(trim,pt(u,.057,.039),pt(v,.057,.039),pt(v,.138,.041),pt(u,.138,.041))
      g.quad(ridge,pt(u,.138,.041),pt(v,.138,.041),pt(v,.017,-.138),pt(u,.017,-.138))
    }
    if(g.level<0)continue
    const z=-.42+s*depth(1)
    g.box(x,6.04,z,.224,.301,.238,gold)
    for(const j of sides){
      g.rod(flank(j,0,s),flank(j,shoulder,s),.064,tile,5,.064,false)
      g.beam(x,5.396,x+.29*j,5.281,z+.086*s,.079,.067,gold)
      g.quad(gold,[x,5.286,z+.09*s],[x+.118*j,5.41,z+.101*s],
        [x,5.534,z+.09*s],[x-.039*j,5.411,z+.09*s])
    }
  }
  g.box(x,6.013,-.42,.137,.164,depth(1)*2,ridge)
}

function post(g,x,z,lit){
  g.box(x,1.176,z,.129,.693,.129,turquoise)
  g.box(x,1.804,z,.184,.082,.181,gold)
  if(!lit){
    g.rod([x,1.86,z],[x,2.043,z],.076,gold,6)
    return
  }
  turned(g,x,2.134,z,[[-.267,.142],[-.162,.279],[.136,.291],[.261,.157]],silk,10)
  g.rod([x,2.368,z],[x,2.417,z],.142,gold,6)
}

// Return the rails up to the central flight. The stage itself remains
// reachable from the 5.6 m gap between the two inner lanterns.
function front(g,s){
  const z=3.824,x=4.88*s
  g.box(x,.56,z,4.21,.641,.166,lacquer)
  g.wall(2.79*s,.571,6.985*s,1.147,z+.089,carved,[0,0,5,1])
  g.wall(2.79*s,.571,6.985*s,.613,z+.094,tip)
  g.box(x,1.16,z,4.21,.073,.23,beam)
  g.box(s*4.466,1.73,z,3.315,.081,.077,cedar)
  g.box(s*4.466,1.406,z,3.315,.049,.061,beam)
  for(let i=0;i<3;i++)post(g,s*(2.826+i*1.087),z,i===0)
  if(g.level<2)return
  for(let i=0;i<6;i++)g.box(s*(2.804+i*.831),.562,z+.101,.046,.59,.044,cedar)
  const u=3.684*s
  const pt=(a,r,k)=>[u+r*cos(a),.803+.85*r*sin(a),z+.113+k]
  for(let i=0;i<10;i++){
    const a=i*PI*.2
    g.quad(rose,pt(a,0,.1),pt(a-.465,.416,.166),pt(a,.668,.084),pt(a+.416,.405,.147))
  }
  for(const k of sides){
    const c=u+k*.481
    g.quad(foliage,[u,.731,z+.281],[c,.472,z+.294],
      [c+.633*k,1.09,z+.216],[c+.08*k,.914,z+.305])
    g.quad(foliage,[u,.776,z+.311],[c,1.171,z+.263],
      [c+.486*k,.968,z+.267],[c,.776,z+.337])
  }
  g.rod([u,.834,z+.267],[u,.834,z+.389],.218,gold,9,.161)
}

function fascia(g,s){
  const side=g.batch.facade(g.frame.site,s>0?1:3)
  side.wall(-3.884,.587,3.884,1.153,6.982,carved,[0,0,9,1])
  side.wall(-3.874,.552,3.874,.612,6.991,tip)
  g.wall(s*5.55,.083,s*6.986,.481,4.813,carved,[0,0,2,1])
  g.wall(s*5.774,.586,s*6.971,1.119,3.923,carved)
  if(g.level<2)return
  for(let i=-4;i<=4;i++)side.box(i*.865,.562,6.981,.047,.587,.068,cedar)
  for(const j of sides){
    const x=j*2.41
    const pt=(a,r,v)=>[x+r*cos(a),.483+.849*r*sin(a),v]
    for(let i=0;i<8;i++){
      const a=i*PI/4
      side.quad(rose,pt(a,0,7.049),pt(a-.43,.311,7.126),pt(a,.533,7.077),pt(a+.439,.383,7.117))
    }
    side.rod([x,.483,7.064],[x,.483,7.142],.153,gold,9,.137)
    for(const k of sides){
      side.quad(foliage,[x+.239*k,.48,7.036],[x+.651*k,.299,7.071],
        [x+1.154*k,.881,7.028],[x+.699*k,.681,7.119])
    }
  }
}

export function stage(batch,site){
  const g=batch.facade(site,2)
  g.box(0,-.28,0,14,.84,9.6,P.ink)
  g.box(0,.53,0,14.1,.03,9.64,beam)
  g.box(0,.56,-3.52,14,1.05,2.33,lacquer)
  crest(g)
  inscription(g,'stage',0,.947,-2.19,3.21,.49)
  for(const s of sides){
    const x=s*4.8
    canopy(g,x)
    g.box(x,4.39,-.42,3.47,.23,6.19,beam)
    g.box(s*6.37,.56,0,1.21,.63,7.8,beam)
    for(const dx of [-1.5,1.5]){
      for(const z of [-3.18,2.34])g.rod([x+dx,.56,z],[x+dx,4.41,z],.166,cedar,10,.154,false)
    }
    if(batch.level<0)continue
    fascia(g,s)
    front(g,s)
    g.box(x,4.16,2.33,3.8,.22,.35,cedar)
    g.box(s*6.12,1.76,0,.086,.079,7.916,beam)
    g.box(s*6.12,1.342,0,.063,.064,7.916,cedar)
    g.box(s*6.334,1.146,0,1.147,.134,7.916,gold)
    for(let k=0;k<5;k++){
      const v=-3.86+1.93*k
      post(g,s*6.12,v,k%2===0)
    }
    if(batch.level>0)for(const dx of [-1.5,1.5]){
      g.box(x+dx,3.974,2.34,.469,.14,.493,cedar)
      g.box(x+dx,4.109,2.34,.66,.092,.789,cedar)
      g.box(x+dx,4.209,2.34,.888,.151,.856,beam)
    }
    spill(g,s*3.17,3.22,10.6,.974,1)
    turned(g,x,.56,-.69,[[0,.55],[.17,.55],[.25,.31],[.78,.46],[.84,.63]],P.black)
    turned(g,x,1.4,-.69,[[0,.61],[.38,.75],[.74,.61]],lacquer)
    g.rod([x,2.12,-.69],[x,2.18,-.69],.64,ivory,14)
  }
}
