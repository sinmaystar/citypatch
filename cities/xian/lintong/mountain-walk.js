import {C} from './pigments.js'

const {cos,sin,ceil,PI}=Math

function post(g,a,b,c){
  g.box(a,b,c,.129,.978,.129,C.ash)
  if(g.level<2)return
  g.box(a,b,c,.201,.214,.201,C.stone)
  g.box(a,b+.891,c,.174,.102,.174,C.rail)
  g.rod([a,b+.993,c],[a,b+1.092,c],.088,C.stone,6,.035,false)
}

function rail(g,a,b){
  g.rod([a[0],a[1]+.837,a[2]],[b[0],b[1]+.837,b[2]],.061,C.stone,5,.061,false)
  if(g.level<2)return
  for(const y of [.221,.546]){
    g.rod([a[0],a[1]+y,a[2]],[b[0],b[1]+y,b[2]],.031,C.iron,4,.031,false)
  }
}

export function landing(batch,p){
  const g=batch.facade(p)
  const n=batch.level<1?8:24
  const pt=(a,h=0)=>[p.r*sin(a),h,p.r*cos(a)]
  for(let i=0;i<n;i++){
    const a=PI*2*i/n,b=PI*2*(i+1)/n
    g.quad(C.paving,[0,0,0],pt(a),pt(b),[0,0,0])
    g.quad(C.brick,pt(a,-12),pt(b,-12),pt(b,g.level>0?-.179:0),pt(a,g.level>0?-.179:0))
    if(g.level>0)g.quad(C.stone,pt(a,-.179),pt(b,-.179),pt(b),pt(a))
  }
  for(const {angle,width,v} of p.arms){
    const f=batch.facade({...p,angle})
    const len=p.r-v
    f.box(0,-8.002,(p.r+v)*.5,width,8,len,C.brick)
    f.floor(-width*.5,v,width*.5,p.r,.003,C.paving)
    if(g.level>=1&&!p.open){
      for(const j of [-1,1]){
        const x=j*(width*.5-.039)
        rail(f,[x,0,v],[x,0,p.r])
      }
    }
  }
  if(!p.arcs||batch.level<1)return
  for(const {start,end,n} of p.arcs){
    let a=pt(start)
    post(g,...a)
    for(let i=1;i<=n;i++){
      const b=pt(start+(end-start)*i/n)
      post(g,...b)
      rail(g,a,b)
      a=b
    }
  }
}

export function approach(batch,p){
  const g=batch.facade(p)
  const {w,d,n,rise,run}=p,h=rise*n,b=d*.5
  if(batch.level>0){
    for(let i=0;i<n;i++){
      const a=i*run-b,y=-i*rise
      g.floor(-w*.5,a,w*.5,a+run,y,C.paving,undefined,[.913,.931,.764,.779])
      g.wall(-w*.5,y-rise,w*.5,y,a+run,C.jamb)
      if(batch.level===2)g.wall(-w*.5,y-.04,w*.5,y,a+run+.009,C.rail)
      for(const j of [-1,1]){
        const x=w*.5*j
        g.quad(C.stone,[x,y-rise-.014,a+run],[x,y-.016,a],[x,y,a],[x,y,a+run])
      }
    }
  }else{
    const x=w*.5
    g.quad(C.lane,[-x,0,-b],[x,0,-b],[x,-h,b],[-x,-h,b])
  }
  for(const j of [-1,1]){
    const x=w*.5*j
    g.quad(C.brick,[x,-10.6,-b],[x,-10.6-h,b],[x,-h,b],[x,0,-b],undefined,[.48,.48,.77,.82])
    if(batch.level<1)continue
    const a=x-j*.039
    const high=[a,0,-b],low=[a,-h,b]
    g.rod(high,low,.127,C.stone,6,.127,false)
    rail(g,high,low)
    const m=ceil(d/1.671)
    for(let i=0;i<=m;i++)post(g,a,-i*h/m,-b+i*d/m)
    if(batch.level>1&&j===1&&n>=38)g.box(a,.164,-b,.184,.173,.193,C.lamp)
  }
}

export function lookout(batch,p){
  const g=batch.facade(p),x=p.w*.5,z=p.d*.5
  g.box(0,-17,0,p.w,16.76,p.d,C.brick)
  g.box(0,-.413,0,p.w+.112,.394,p.d+.114,C.stone)
  g.floor(-x,-z,x,z,0,C.paving)
}
