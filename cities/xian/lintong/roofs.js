import {C} from './pigments.js'
import {lathe,pillar,bracket,balusters,lamp,windows} from './woodwork.js'

const {PI,cos,sin,max,min}=Math

function ridgeEnd(g,x,y,r,side){
  const p=(t,h)=>[x+t*r*side,y+h*r,0]
  const profile=[[-.79,.05,.27],[-.33,.42,.324],[.16,.59,.281],[.351,1.04,.16],[.229,1.37,.048]]
  for(let i=1;i<profile.length;i++){
    const [a,h,m]=profile[i-1],[b,k,n]=profile[i]
    g.rod(p(a,h),p(b,k),m*r,C.tile,6,n*r,false)
  }
  if(g.level<2)return
  g.rod([x,y+.516*r,-.295*r],[x,y+.516*r,.295*r],.138*r,C.rim,8)
  g.rod([x+.324*side*r,y+r*1.09,-.13*r],[x+.324*side*r,y+r*1.09,.13*r],.067*r,C.rim,6)
}

// Shared edge rule for all four sweeps. A gable is a shortened hip with
// a triangular plaster field above it. Lower storeys end in a level band.
function sweep(batch,p,w,d,y,rise,kick,hip,shoulder){
  const level=p.label||p.storey?batch.level:min(1,batch.level)
  const lower=!!shoulder
  const end=hip||lower?1:.43
  const l=level<0?1:level===0?2:level===2?6:3
  const rows=hip||lower?Array.from({length:l+1},(_,i)=>i/l):
    level>0?[0,.173,.31,.43,.71,1]:[0,.43,1]
  const dx=lower?w-shoulder[0]:min(d,w*.781)
  const dz=lower?d-shoulder[1]:d
  const edge=w+d>18?.249:.184
  const tile=lower&&p.label==='longyin'?C.silver:p.storey?C.charcoal:C.roof
  const h=t=>y+rise*t*(.462+.538*t)
  const detail=level===2&&!!(p.label||p.bath)
  const roof=(a,b,width,side)=>(u,t,s=0)=>{
    const extent=a-(side?b*t:b*min(t,end))
    const v=width-(side?dx:dz)*t
    const tip=kick*u**6*max(0,1-t/.61)**2
    return [extent*u,h(t)+tip+s,v]
  }
  for(let side=0;side<4;side++){
    const g=batch.facade(p,side)
    const across=side%2!==0
    const width=across?d:w
    const pt=across?roof(d,dz,w,true):roof(w,dx,d,false)
    const n=level<0?4:level===0?6:detail?14:9
    for(let j=0;j<n;j++){
      const a=j*2/n-1,b=(j+1)*2/n-1
      const u=pt(a,0),v=pt(b,0)
      for(let k=1;k<rows.length;k++){
        const t=rows[k-1],r=rows[k]
        if(across&&r>end)break
        const p1=pt(a,t),p2=pt(b,t),p3=pt(b,r),p4=pt(a,r)
        const uv=[p1[0]*5.36,t*dz*3.39,p2[0]*5.36,t*dz*3.39,p3[0]*5.36,r*dz*3.39,p4[0]*5.36,r*dz*3.39]
        g.quad(tile,p1,p2,p3,p4,uv)
        if(level>0&&t*dz<2.83)g.quad(C.umber,pt(a,t,-edge),pt(b,t,-edge),pt(b,r,-edge),pt(a,r,-edge),
          undefined,[1-t*.59,1-t*.59,1-r*.59,1-r*.59])
      }
      if(level>=0){
        g.quad(C.teak,pt(a,0,-edge),pt(b,0,-edge),v,u)
        g.quad(C.drip,pt(a,0,-.084),pt(b,0,-.084),pt(b,0,.036),pt(a,0,.036))
        if(detail&&(!across||p.bath))for(let k=0;k<4;k++){
          const s=a+(b-a)*(k+.5)/4
          const [x,h,z]=pt(s,0)
          const e=min(.078,width*.008)
          g.wall(x-e,h-edge-.024,x+e,h-edge+.093,z-.031,C.teak)
          g.wall(x-.054,h-.098,x+.054,h+.026,z+.056,C.tile)
          g.wall(x-.042,h-.077,x+.042,h+.011,z+.067,C.drip)
        }
      }
    }
    if(level<0)continue
    // Each eave owns one hip roll. Keep the mortar crest clear of the
    // tiled slope even at the lifted point of the corner.
    for(let i=1;i<rows.length&&rows[i]<=end;i++){
      const a=rows[i-1],b=rows[i]
      const r=lower?.137:.168
      g.rod(pt(1,a,r*.59),pt(1,b,r*.59),r,C.hip,level>0?7:4,r,false)
      if(level>=1)g.rod(pt(1,a,1.53*r),pt(1,b,1.53*r),.042,C.rim,5,.042,false)
    }
    if(level>0){
      const [x,h,z]=pt(1,0)
      lathe(g,x,h+.13,z,[[0,.154],[.092,.18],[.153,.104],[.239,.079],[.42,.022]],C.tile,6)
      if(detail)for(const t of [.064,.116,.168]){
        const [u,v,w]=pt(1,t,.166)
        g.rod([u,v,w],[u+.071,v+.187,w+.087],.114,C.drip,5,.046)
      }
    }
    if(across&&end<1){
      const a=pt(-1,end),b=pt(1,end),peak=pt(0,1)
      const z=w-dx*end-.045
      const top=[0,peak[1]-.17,z]
      g.quad(C.peach,[a[0],a[1]-.087,z],[b[0],b[1]-.087,z],top,top)
      g.box(0,a[1]-.056,z,b[0]*1.96,.16,.09,C.plaster)
      for(const direction of [-1,1]){
        let last=a[1]
        for(const t of [.71,1]){
          const from=t===1?.71:end
          const x=(1-from)*d*direction,r=(1-t)*d*direction
          const high=h(t)
          g.beam(x,last-.17,r,high-.17,z+.056,.25,.28,C.hip)
          last=high
        }
      }
    }
  }
  if(lower)return
  const g=batch.facade(p)
  const span=w-dx*end,r=y+rise
  g.box(0,r-.15,0,span*2+.29,.329,.428,C.tile)
  if(level>=0){
    g.box(0,r+.168,0,span*2+.16,.057,.48,C.rim)
    for(const j of [-1,1])ridgeEnd(g,j*span,r,.499+rise*.051,j)
  }
}

export function roof(batch,p){
  const {w,d,eave,ridge,storey}=p
  const over=d<6?1.19:p.bath?1.43:1.76
  if(!storey){
    sweep(batch,p,w/2+over,d/2+over,eave,ridge-eave,.53,p.hip)
    return
  }
  const a=w*.391,b=d*.349
  const ceiling=eave+1.294
  const high=eave+2.79
  sweep(batch,p,w/2+1.83,d/2+1.69,eave,1.294,.577,true,[a,b])
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i),x=i%2?b:a,z=i%2?a:b
    g.wall(-x,ceiling-.21,x,high,z,C.plaster)
    const n=2*Math.ceil(x/3)+1
    for(let j=0;j<=n;j++)g.box(x*(j*2/n-1),ceiling,z+.09,.177,high-ceiling,.193,C.railRed)
    g.box(0,ceiling,z,2*x,.146,.194,C.red)
    if(batch.level>=1)windows(g,-x+.28,x-.28,ceiling+.24,high-.56,z+.076)
    g.box(0,high-.52,z,2*x,.41,.59,C.red)
    g.box(0,high-.61,z+.091,2*x,.093,.247,C.rail)
  }
  sweep(batch,p,a+1.66,b+1.69,high,ridge-high,.698,true)
}

function canopy(batch,p,r,h,rise,closed){
  const n=p.sides
  const a=PI/n
  const w=r*sin(a),d=r*cos(a)
  const divisions=batch.level<0?2:batch.level>1?12:6
  const rows=batch.level>1?7:3
  for(let i=0;i<n;i++){
    const g=batch.facade({...p,angle:p.angle-(i+1)*2*a})
    const pt=(u,t,z=0)=>{
      const shrink=1-t*(closed?1:.547)
      return [u*w*shrink,h+rise*t*(.18+.82*t)+r*.189*u**4*(1-t)**2+z,d*shrink]
    }
    for(let j=0;j<divisions;j++){
      const u=2*j/divisions-1,v=2*(j+1)/divisions-1
      for(let k=0;k<rows;k++){
        const t=k/rows,b=(k+1)/rows
        g.quad(C.leaf,pt(u,t),pt(v,t),pt(v,b),pt(u,b),[u*w*4.9,t*r*4,v*w*4.9,b*r*4])
        if(batch.level>1)g.quad(C.red,pt(u,t,-.153),pt(v,t,-.153),pt(v,b,-.153),pt(u,b,-.153))
      }
      g.quad(C.drip,pt(u,0,-.154),pt(v,0,-.154),pt(v,0),pt(u,0))
      if(batch.level>1){
        g.quad(C.rim,pt(u,0,-.035),pt(v,0,-.035),pt(v,0,.039),pt(u,0,.039))
        const [x,y,z]=pt((u+v)*.5,0,-.092)
        g.rod([x,y,z-.051],[x,y,z+.057],.066,C.green,6)
      }
    }
    if(batch.level<0)continue
    for(let j=0;j<rows;j++){
      const a=j/rows,b=(j+1)/rows
      g.rod(pt(1,a,.113),pt(1,b,.113),.137,C.green,7,.127,false)
      if(batch.level>=1)g.rod(pt(1,a,.224),pt(1,b,.224),.049,C.rim,6,.049,false)
    }
    const [x,y,z]=pt(1,0,.053)
    g.rod([x,y,z],[x+.056,y+.55,z+.113],.144,C.green,7,.022)
    if(batch.level>0){
      g.rod([x,y-.178,z],[x,y-.38,z],.014,C.iron,4)
      g.rod([x,y-.39,z],[x,y-.509,z],.057,C.gold,6,.099)
    }
  }
}

export function pavilion(batch,p){
  const {eave,rise,r,sides:n}=p
  const half=PI/n,z=r*cos(half),x=r*sin(half)
  const g=batch.facade(p)
  if(p.double){
    canopy(batch,p,r+1.041,eave,1.22,false)
    g.rod([0,eave+.86,0],[0,eave+1.58,0],r*.689,C.red,12)
    canopy(batch,p,r+.17,eave+1.54,rise-1.54,true)
  }else canopy(batch,p,r+.98,eave,rise,true)
  lathe(g,0,eave+rise-.123,0,[[0,.25],[.16,.295],[.23,.136],[.38,.196],[.71,.134],[.94,.021]],C.gold,9)
  if(batch.level<0){
    g.rod([0,0,0],[0,eave,0],r*.716,C.red,6)
    return
  }
  for(let i=0;i<n;i++){
    const f=batch.facade({...p,angle:p.angle-(i+1)*2*half})
    pillar(f,x,0,z,eave-.329,.158)
    f.box(0,eave-.597,z,2*x,.446,.354,C.blue)
    if(i%3!==2)balusters(f,-x,x,z,0,false)
    if(batch.level<1)continue
    f.box(0,eave-.562,z+.179,x*1.83,.062,.049,C.rim)
    f.box(0,eave-.203,z,2*x,.127,.452,C.red)
    bracket(f,x,eave-.96,z,true,batch.level>1)
    if(batch.level>1)for(let j=0;j<5;j++){
      const a=x*(j-2)*.354
      f.box(a,eave-.462,z+.181,.215,.192,.085,C.sea)
      f.rod([a,eave-.362,z+.222],[a,eave-.362,z+.251],.047,C.gold,6)
      if(j!==2)f.box(a,eave-.957,z,.044,.39,.066,C.umber)
      f.box(a,eave-.812,z,.33,.041,.059,C.umber)
    }
  }
  g.rod([0,eave-.237,0],[0,eave,0],r+.016,C.teak,6)
  if(batch.level>0)lamp(g,0,eave-1.01,0,.29)
}
