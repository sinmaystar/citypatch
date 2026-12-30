import {P,letters} from './material.js'

const sides=[-1,1]
const name=['timeXi','timeWai','timeShi','timeGuang','timeJie']

function fascia(g){
  for(let j=0;j<name.length;j++){
    const x=(j-2)*1.924
    for(const sign of sides){
      const a=x+sign*.363
      g.box(a,2.54,2.893,.058,2.149,.058,P.frame)
      g.box(a,2.781,2.893,.23,.093,.227,P.iron)
      g.rod([a,2.541,1.91],[a,4.412,2.893],.029,P.iron,4)
      g.box(x,4.237+sign*.347,2.9,.759,.047,.057,P.iron)
    }
    for(const z of [2.942,2.998,3.057]){
      letters(g,name[j],x,3.54,z,1.323,1.297,P.maroon)
    }
    letters(g,name[j],x,3.54,3.099,1.323,1.297,P.diodes)
  }
  for(const [x,w,title,p] of [[-2.219,7.78,'noodleHouse',P.jade],[3.06,2.78,'baker',P.paper],
    [5.32,1.72,'print',P.ochre]]){
    g.box(x,2.38,1.741,w,.997,.08,p)
    letters(g,title,x,2.584,1.833,w*.88,.672,p===P.paper?P.ink:P.white)
  }
}

export function arcadeGate(g,s){
  const {w,main}=s
  const n=main?9:7
  if(g.level<0)return
  g.box(0,2.39,.17,w+.26,.205,.229,P.frame)
  g.box(0,2.826,3.651,w+.712,.062,.049,P.steel)
  for(const sign of sides)g.box(sign*(w/2+.329),2.813,1.812,.042,.071,3.666,P.silver)
  for(const sign of sides){
    const x=sign*w/2
    g.box(x,2.387,1.681,.226,.21,3.24,P.frame)
    g.box(x,0,1.53,.067,.24,3.13,P.iron)
    g.box(x,.87,1.537,.046,.057,3.09,P.steel)
    g.box(x,1.87,1.537,.046,.057,3.09,P.steel)
  }
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    g.box(x,2.471,1.666,.098,.124,3.039,P.iron)
    g.box(x,2.814,1.816,.027,.047,3.641,P.steel)
    if(i%3===1)g.box(x,2.417,1.816,.139,.069,1.931,P.light)
    if(g.level<1)continue
    for(const z of [.28,1.61,3.041]){
      g.box(x,2.59,z,.036,.211,.036,P.steel)
      g.box(x,2.774,z,.414,.037,.05,P.steel)
      for(const sign of sides){
        const a=x+sign*.178
        g.rod([a,2.809,z],[a,2.86,z],.045,P.silver,6)
      }
    }
  }
  if(main)fascia(g)
  else{
    g.box(0,2.836,.103,7.82,.813,.28,P.ink)
    letters(g,'shiguang',0,2.922,.286,4.41,.655,P.light)
  }
}

export function canopy(g,s){
  const {w}=s
  g.floor(-w/2-.32,-.03,w/2+.32,3.652,2.852,P.clear)
  for(const sign of sides){
    const x=sign*w/2
    g.quad(P.clear,[x,.19,.27],[x,.19,3.02],[x,2.474,3.02],[x,2.474,.27])
  }
}

export function slab(g,s){
  const {w,d,h,covered}=s
  const u=w/2,v=d/2
  g.floor(-u,-v,u,v,h-.51,P.cement)
  if(!covered)g.floor(-u,-v,u,v,h,P.trim)
  for(const sign of sides){
    g.box(0,h-.51,sign*v,w+.158,.51,.146,P.frame)
    g.box(sign*u,h-.51,0,.154,.51,d,P.frame)
  }
  if(g.level<0)return
  if(!covered){
    const c=-6957.2-s.x
    for(const sign of sides){
      g.box(c+sign*3.24,4.208,0,.143,.078,d-.47,P.light)
    }
  }
}

export function support(g,s){
  if(g.level<0)return
  for(const i of s.faces??[]){
    const f=g.batch.facade(s,i)
    const {w,d}=f.frame,z=d/2,n=Math.ceil(w/7.4)
    f.box(0,-.25,z,w,.61,.21,P.trim)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5),r=w/n*.34
      f.wall(x-r,2.787,x+r,3.69,z+.037,P.slot,[0,0,13,1])
      f.box(x,2.679,z+.122,r*2+.27,.136,.291,P.buff)
    }
  }
}
