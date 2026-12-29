const {abs,atan2,ceil,hypot,max,min}=Math

// Each joint is the bisector of the incoming and outgoing runs. Express
// its offset along a run per metre of width in the local cross section.
function run([x,z],[u,v]){
  const d=hypot(u-x,v-z)
  return {dx:(u-x)/d,dz:(v-z)/d,d}
}
function join({dx,dz},next){
  return next?(dx*next.dz-dz*next.dx)/(1+dx*next.dx+dz*next.dz):0
}

function deck(t,p){
  const {x,z,d,w,start,end,rise}=p
  const half=d*.5,r=w*.5
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  // Use the same diagonal as Masonry.quad. The width of a cut changes at
  // a turn, so height varies between two triangle planes in a sloped bay.
  function height(xx,zz){
    const u=c*(xx-x)+s*(zz-z),v=c*(zz-z)-s*(xx-x)
    const a=v+half-start*u,b=half+end*u-v
    if(a<-.0001||b<-.0001)return -Infinity
    const k=(end-start)*r
    const lower=a/(d+k)
    return p.y+rise*(lower<.5+u/w?lower:1-b/(d-k))
  }
  const depth=d+w*max(abs(start),abs(end))
  t.plot(p,w,depth,height)
  t.plot(p,w+.91,depth+.84)
  function ring(lo,hi){
    return [
      ...t.point(p,lo,-half+lo*start),...t.point(p,hi,-half+hi*start),
      ...t.point(p,hi,half+hi*end),...t.point(p,lo,half+lo*end)
    ]
  }
  const low=min(0,rise),high=max(0,rise)
  if(p.raised){
    const floor=t.data.obstacle(ring(-r,r),p.y-1,1+high,.67+low)
    floor.roofY=height
    floor.platform=true
  }
  if(p.roof)t.shelter(t.data.obstacle(ring(-r-.4,r+.4),p.y,high+5.12,low+3.34))
  for(const side of [-1,1]){
    const u=(r-.12)*side
    if(p.railing)t.data.obstacle(ring(u-.084,u+.084),p.y,high+1.07)
    if(p.roof){
      t.block(p,u,-half+u*start,.285,.285,3.56)
      if(p.last)t.block(p,u,half+u*end,.285,.285,3.56+rise)
    }
  }
}

// Keep a raised crossing above the water but let both landings meet the
// existing path. Endpoints with specified heights join other platforms.
export function walkline(t,points,w,options={}){
  const {step=4.9,lift=1.35,paving=.105,slope=.118,raised=true,railing=raised,roof=false,spacing=0}=options
  const spans=points.slice(1).map((p,i)=>run(points[i],p))
  const nodes=[]
  function add(x,z,start,floor){
    const y=floor??max(t.data.surface(x,z)+paving,raised?t.data.shore.level(x,z)+lift:-Infinity)
    nodes.push({x,z,start,y,fixed:floor!=null})
  }
  for(let i=0;i<spans.length;i++){
    const a=points[i],b=points[i+1]
    const leg=spans[i]
    const start=join(leg,spans[i-1]),end=join(leg,spans[i+1])
    const shortest=max(abs(start),abs(end))*(w/2+.84)+.35
    const n=min(ceil(leg.d/step),max(1,Math.floor(leg.d/shortest)))
    for(let j=0;j<n;j++){
      const u=j/n
      const y=j===0?a[2]:a[2]!=null&&b[2]!=null?a[2]+u*(b[2]-a[2]):undefined
      add(a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),j===0?start:0,y)
    }
    if(i===spans.length-1)add(b[0],b[1],0,b[2])
  }
  for(const dir of [-1,1]){
    const a=dir<0?nodes.length-1:0
    for(let i=a;i+dir>=0&&i+dir<nodes.length;i+=dir){
      const p=nodes[i],q=nodes[i+dir]
      if(!q.fixed)q.y=max(q.y,p.y-slope*hypot(q.x-p.x,q.z-p.z))
    }
  }
  let first=nodes[0]
  for(let i=0;i<nodes.length-1;i++){
    const a=nodes[i],b=nodes[i+1]
    const d=hypot(b.x-a.x,b.z-a.z)
    const angle=atan2(a.x-b.x,b.z-a.z)
    const site=t.add('walkway',(a.x+b.x)/2,(a.z+b.z)/2,
      {y:a.y,w,d,angle,start:a.start,end:-b.start,rise:b.y-a.y,
        raised,railing,roof,arch:options.arch,postLight:options.postLight,stone:options.stone,bay:i,last:i===nodes.length-2})
    deck(t,site)
    if(spacing){
      const len=hypot(b.x-first.x,b.z-first.z)
      if(len>9||abs(b.y-first.y)>.29||abs(b.start)>.19){
        if(len>=6&&abs(b.y-first.y)<.28){
          t.walk([first.x,first.z],[b.x,b.z],()=>.5*(first.y+b.y),spacing,'park')
        }
        first=b
      }
    }
  }
  return nodes
}
