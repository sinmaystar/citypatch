import {P} from './material.js'

// Cut the running surface at every court boundary. All ten rectangles
// and the apron share the same elevation, even in a distant aerial view.
export function oval(g,s){
  const boxes=s.pitches.map(p=>({
    x:p.x-s.x,z:p.z-s.z,u:p.w/2,v:p.d/2,
    finish:p.kind==='tennis'?P.tennis:P.playField
  }))
  function limits(half,axis,span){
    const cuts=new Set([-half,half])
    for(const p of boxes){
      cuts.add(p[axis]-p[span])
      cuts.add(p[axis]+p[span])
    }
    return [...cuts].sort((a,b)=>a-b)
  }
  const xs=limits(s.w/2,'x','u'),zs=limits(s.d/2,'z','v')
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const a=xs[i-1],b=xs[i],c=zs[j-1],d=zs[j]
    const p=boxes.find(p=>Math.abs((a+b)/2-p.x)<p.u&&Math.abs((c+d)/2-p.z)<p.v)
    const x=p?.x??0,z=p?.z??0
    g.floor(a,c,b,d,0,p?.finish??P.running,[a-x,d-z,b-x,d-z,b-x,c-z,a-x,c-z])
  }
}

export function tennis(g,s,net){
  for(const sign of [-1,1]){
    const x=6.399*sign
    g.rod([x,.016,0],[x,1.108,0],.046,P.jade,7)
    g.box(x,.025,0,.17,.045,.179,P.steel)
  }
  const n=g.level>=1?16:4
  const tape=x=>.943+.156*(x/6.399)**2
  for(let i=0;i<n;i++){
    const a=12.798*(i/n-.5),b=a+12.798/n
    g.beam(a,tape(a),b,tape(b),0,.045,.038,P.white)
    net?.quad(P.iron,[a,.037,0],[b,.037,0],[b,tape(b),0],[a,tape(a),0],
      [a*19.5,0,b*19.5,0,b*19.5,tape(b)*19.5,a*19.5,tape(a)*19.5])
  }
  g.box(0,.031,0,.058,.932,.021,P.paper)
}

export function storage(g,s){
  const {w,d}=s
  g.box(0,3.12,0,w+.57,.17,d+.57,P.frame)
  if(g.level<0)return
  g.wall(-1.29,.04,1.28,2.38,d/2+.051,P.slate,[0,0,2,1])
  g.box(0,2.49,d/2+.32,3.34,.134,.89,P.frame)
  for(const side of [-1,1]){
    g.box(side*.16,1.04,d/2+.097,.037,.412,.054,P.silver)
    g.box(side*(w/2+.042),1.7,0,.092,.93,7.76,P.slate)
    for(let i=0;i<5;i++)g.box(side*(w/2+.12),1.73+i*.187,0,.23,.043,7.88,P.steel)
  }
}
