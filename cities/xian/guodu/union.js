import {position} from '../heritage/layout.js'
import {P,letters} from './material.js'

const {ceil}=Math

export function accessSlope(g,s){
  const h=(x,z)=>s.height(...position(g.frame,x,z))-s.y
  const end=s.d/2,r=s.w/2
  const p=(x,z,dy=0)=>[x,h(x,z)+dy,z]
  g.quad(P.granite,p(-r,end),p(r,end),p(r,-end),p(-r,-end))
  for(const i of [-1,1]){
    const x=i*1.04
    g.quad(P.granite,p(i*r,end),p(i*r,-end),p(i*r,-end,-1.57),p(i*r,end,-1.57))
    if(g.level<0)continue
    for(const rise of [.45,.729,1.074]){
      g.rod(p(x,-end,rise),p(x,end,rise),rise>1?.046:.027,P.silver,6)
    }
    for(let j=0;j<=8;j++){
      const z=end*(j/4-1)
      g.rod(p(x,z),p(x,z,1.074),.038,P.silver,6)
      g.rod(p(x,z),p(x,z,.069),.091,P.steel,7)
    }
  }
}

function guard(g,l,r,y,z){
  for(const rise of [.37,.838,.99])g.box((l+r)/2,y+rise,z,r-l,.043,.045,P.steel)
  const n=ceil((r-l)/.282)
  for(let i=0;i<=n;i++)g.box(l+(r-l)*i/n,y,z,.021,1,.024,P.steel)
}

// The shallow glass roof is carried on a two-layer space frame.
// One column bay contains eight short panes along the north edge.
function lattice(g){
  const {level}=g
  const n=level>0?10:5
  for(let i=-6;i<=6;i++){
    const x=-4.67+i*6.96
    for(const z of [-.45,-17.85]){
      g.rod([x,11.89,z],[x,14.476,z],.211,P.limestone,n,.211,false)
    }
  }
  for(const z of [-17.85,-.45])g.box(-3.12,14.466,z,91.12,.111,.126,P.steel)
  if(level>0){
    const pane=20.32/12
    for(let i=0;i<6;i++){
      const z=2.03-(i*2+1)*pane
      g.box(-3.12,14.226,z,91.12,.078,.081,P.silver)
      for(let j=0;j<52;j++){
        const x=-47.3+1.74*j
        if(i>0&&j%2)continue
        const pin=[x,14.263,z]
        for(const side of [-1,1]){
          const u=x+side*.87
          g.rod(pin,[u,14.93,z+pane],.028,P.silver,4,.028,false)
          if(i===0||j%4===0)g.rod(pin,[u,14.93,z-pane],.029,P.steel,4,.029,false)
        }
      }
    }
  }
  const step=level>0?1:level===0?2:4
  for(let i=0;i<=104;i+=step){
    const x=-48.17+i*.87
    g.box(x,14.92,-8.13,.049,.066,20.32,P.silver)
    if(level>0&&i%8===2)g.box(x,14.25,-8.13,.091,.107,20.32,P.steel)
  }
  for(let i=0;i<=12;i+=step)g.box(-3.12,14.898,-18.29+20.32*i/12,91.12,.082,.067,P.silver)
  if(level>=1)guard(g,-11.86,11.28,11.89,.181)
}

export function latticeGlass(g){
  g.floor(-48.68,-18.29,42.44,2.03,14.987,P.daylight)
}

function marble(g,x){
  const sides=g.level<1?8:18
  const post=(a,b,r,p)=>g.rod([x,a,0],[x,b,0],r,p,sides,r,false)
  post(0,10.83,.352,P.shell)
  if(g.level<0)return
  post(0,.55,.383,P.iron)
  for(const a of [0,.177,.493])post(a,a+.083,.41,P.frame)
  if(g.level<1)return
  for(let i=1;i<=14;i++)post(i*.702,i*.702+.014,.356,P.reveal)
}

function colonnade(g){
  g.box(0,11.183,.228,23.521,.707,.456,P.limestone)
  g.floor(-8.24,-7.46,8.24,-.076,10.687,P.worn,[-8.24,-.076,8.24,-7.46])
  g.box(0,10.638,-.042,16.49,.069,.182,P.buff)
  for(const z of [-4.18,-7.17])g.box(0,10.338,z,16.48,.371,.293,P.ivory)
  for(const x of [-4.67,2.29]){
    marble(g,x)
    g.box(x,10.439,-3.75,.258,.268,7.26,P.ivory)
    g.box(x,3.642,-7.426,.554,7.06,.276,P.warmMarble)
  }
  g.wall(-8.24,4.321,8.24,7.102,-7.454,P.pineGlass,[0,0,14,4])
  g.wall(-8.24,7.842,8.24,10.448,-7.454,P.pineGlass,[0,0,14,4])
  g.wall(8.24,4.321,-8.24,10.914,-36.26,P.cobalt,[0,0,14,8])
  if(g.level<0)return
  for(let i=0;i<5;i++){
    const z=-7.95-i*6.96
    g.box(0,3.337,z,16.48,.312,.546,P.ivory)
    if(i===4)break
    g.box(-1.19,3.561,z-3.48,2.14,.088,.663,P.steel)
    g.box(-1.19,3.542,z-3.48,2.02,.025,.576,P.light)
  }
  for(const x of [-4.67,2.29]){
    g.box(x,3.406,-21.855,.494,.243,28.71,P.ivory)
    g.box(x,0,-7.95,.549,.186,.583,P.iron)
    g.box(x,3.007,-7.504,.103,.298,.157,P.light)
  }
  letters(g,'directionCard',-3.37,.247,-3.868,2.709,.284,P.paper)
  for(const y of [4.33,7.85]){
    for(let j=0;j<14;j++){
      const l=-8.24+j*16.48/14
      if(y<7&&j>1&&j<13){
        g.wall(l,y,l+1.173,y+2.733,-7.403,P.skyGlass,[0,0,1,4])
        if([4,6,7,9,11].includes(j))g.wall(l,y+.688,l+1.173,y+1.354,-7.374,P.pineGlass)
        if(j>3&&j<12){
          g.wall(l,y,l+1.173,y+.679,-7.374,P.pineGlass)
          g.wall(l,y+1.456,l+1.173,y+2.426,-7.374,P.transom)
          g.box(l+.59,y+1.879,-7.338,1.173,.044,.098,P.silver)
        }
      }
      if(y>7&&j>2&&j<13)g.wall(l,y,l+1.173,y+.666,-7.403,P.skyGlass)
      g.box(l,y,-7.355,.048,2.765,.05,P.frame)
    }
    for(let j=0;j<=4;j++)g.box(0,y+j*.681,-7.347,16.48,.046,.042,P.iron)
  }
}

function bulletins(g){
  g.box(-1.273,1.919,-8.109,2.16,1.463,.111,P.black)
  g.box(-1.273,1.984,-8.038,2.083,1.329,.039,P.slate)
  for(let i=0;i<2;i++){
    const x=-2.76-i*.91
    const c=i?P.jade:P.indigo
    g.box(x,.616,-8.089,.835,1.161,.132,P.cream)
    g.box(x,1.551,-8.016,.834,.226,.031,c)
    g.box(x,.616,-8.016,.834,.137,.031,c)
    for(let j=0;j<6;j++)g.box(x-.052,.841+.113*j,-8.016,.631,.035,.033,P.steel)
  }
}

function balconies(g,s){
  for(const side of [1,3]){
    const h=g.batch.facade(s,side)
    const l=side===1?-7.46:.286,r=side===1?-.286:7.46
    if(side===1)h.wall(-36.18,.032,-7.82,3.319,-8.13,P.pineGlass,[0,0,19,3])
    else h.wall(7.82,.032,36.18,3.319,-8.13,P.pineGlass,[0,0,19,3])
    h.wall(l,.08,r,3.41,-8.132,P.pineGlass,[0,0,6,2])
    for(let i=0;i<=6;i++){
      const u=l+(r-l)*i/6
      h.box(u,.061,-8.099,.068,3.39,.141,P.frame)
    }
    h.box((l+r)/2,2.411,-8.094,r-l,.061,.16,P.silver)
    h.box((l+r)/2,3.36,-8.067,r-l,.274,.19,P.lime)
    for(const y of [3.68,7.13]){
      h.wall(l,y+.131,r,y+3.22,-8.131,P.pineGlass,[0,0,6,3])
      h.box((l+r)/2,y,-7.76,r-l,.346,.961,P.ivory)
      guard(h,l,r,y+.336,-7.306)
    }
    h.box((l+r)/2,3.994,-7.777,3.452,6.681,1.011,P.lime)
    for(const u of [l+.071,r-.071])h.box(u,3.52,-7.852,.179,7.168,.686,P.lime)
    if(side===1){
      bulletins(h)
      for(let i=0;i<2;i++){
        const y=4.872+i*.687,x=l+1.038
        h.box(x,y,-7.729,1.286,.629,.715,P.sage)
        h.rod([x-.144,y+.318,-7.363],[x-.144,y+.318,-7.31],.263,P.frame,16)
        h.rod([x-.144,y+.318,-7.306],[x-.144,y+.318,-7.269],.085,P.silver,12)
        for(let j=-4;j<=4;j++)h.box(x-.144,y+.316+j*.049,-7.296,.513,.014,.029,P.silver)
        for(let j=0;j<6;j++)h.box(x+.223+j*.048,y+.063,-7.351,.029,.49,.044,P.iron)
        h.box(x,y-.043,-7.724,1.338,.048,.816,P.steel)
      }
      h.box(-3.622,4.527,-7.241,1.57,1.27,.078,P.indigo)
      h.box(-3.622,4.702,-7.192,1.528,.938,.043,P.paper)
      letters(h,'notice',-3.622,5.238,-7.156,1.341,.323)
    }
  }
}

export function studentCentre(g,s){
  lattice(g)
  colonnade(g)
  if(g.level<0)return
  const script=['xue','sheng','huo','dong','zhong','xin']
  for(let i=0;i<script.length;i++)letters(g,script[i],-9.744,9.28-1.246*i,.082,1.037,1.109,P.lacquer)
  letters(g,'studentCentre',-10.886,2.883,.076,.568,5.785,P.enamel,true)
  if(g.level>0)balconies(g,s)
}
