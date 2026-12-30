const {abs,atan2,ceil,floor,hypot,max,min}=Math
const vertex=(x,z)=>x+1048576*z
const count=f=>f.oneWay?f.usable??f.lanes:f.lanes/2
export const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2

// Rank zero is the lane against the right kerb in either direction.
export function laneOffset(f,rank){
  return f.width*(.5-(min(rank,count(f)-1)+.5)/f.lanes)
}

// Service roads sometimes run underneath a protruding facade. Leave a
// shoulder only on those ways and carry it through the junction taper.
const shoulder=new WeakMap()
function kerb(map,f){
  if(!map.obstructed||f.bridge||!f.oneWay||f.lanes<2)return 0
  if(shoulder.has(f))return shoulder.get(f)
  const probe=laneOffset(f,0)+1.49
  let margin=0
  for(let i=2;i<f.points.length&&!margin;i+=2){
    const e=segment(f,i-2,i)
    for(let d=0;d<e.length;d+=4){
      if(map.obstructed(e.x+e.fx*d-e.fz*probe,e.z+e.fz*d+e.fx*probe,3.25)){
        margin=.72
        break
      }
    }
  }
  shoulder.set(f,margin)
  return margin
}

function segment(f,i,j){
  const p=f.points,x=p[i],z=p[i+1],X=p[j],Z=p[j+1]
  const length=hypot(X-x,Z-z)
  return {f,x,z,X,Z,length,fx:(X-x)/length,fz:(Z-z)/length}
}

// A cell is read once while the player stays in a neighbourhood. At a
// junction use shared survey vertices, not nearest roads on other decks.
export function roadGraph(map){
  const cells=new Map(),segments=new Map()
  function legs(f){
    if(segments.has(f))return segments.get(f)
    const list=[]
    if(f.oneWay||f.width>=5.1){
      for(let n=2;n<f.points.length;n+=2){
        const e=segment(f,n-2,n)
        if(!e.length)continue
        list.push(e)
        if(!f.oneWay)list.push(segment(f,n,n-2))
      }
    }
    if(segments.size>4096)segments.clear()
    segments.set(f,list)
    return list
  }

  function branches(last){
    const {X,Z}=last,i=floor(X/64),j=floor(Z/64)
    const key=i+4096*j
    let nodes=cells.get(key)
    if(!nodes){
      nodes=new Map()
      for(const f of map.cell(i,j))for(const e of legs(f)){
        const k=vertex(e.x,e.z)
        if(!nodes.has(k))nodes.set(k,[])
        nodes.get(k).push(e)
      }
      if(cells.size>900)cells.clear()
      cells.set(key,nodes)
    }
    const edges=nodes.get(vertex(X,Z))??[]
    return edges.filter(e=>last.fx*e.fx+last.fz*e.fz>-.42)
  }

  // Avoid sending a queue down a street with no legal onward turn. Keep
  // the search local even on long, sparsely connected mountain roads.
  function through(e,distance=0,depth=0){
    if(e.through!==undefined)return e.through
    if(distance>=550||depth>=32)return true
    const options=branches(e)
    if(options.length>1)return e.through=true
    if(!options.length)return e.through=false
    const open=through(options[0],distance+e.length,depth+1)
    if(!open||!depth)e.through=open
    return open
  }

  function surfaceTurn(last,e){
    const align=last.fx*e.fx+last.fz*e.fz
    const turn=last.fx*e.fz-last.fz*e.fx
    return e.f.type===17&&!e.f.bridge&&!e.f.ring&&(align>.75||turn>.68&&align>-.18)
  }

  // The next flyover can be several blocks past the last safe right
  // turn. Check for a continuous surface route before entering a block.
  function connected(first){
    if(first.rider!==undefined)return first.rider
    const path=new Set(),seen=new Set()
    function walk(e){
      if(e.rider!==undefined)return e.rider
      if(path.has(e))return true
      // Bound each search. Try right turns first to close a local loop.
      if(seen.has(e)||seen.size>=64)return false
      path.add(e)
      seen.add(e)
      const exits=branches(e).filter(q=>surfaceTurn(e,q))
      exits.sort((a,b)=>e.fx*(b.fz-a.fz)-e.fz*(b.fx-a.fx))
      if(exits.some(walk))return e.rider=true
      path.delete(e)
      return false
    }
    return first.rider=walk(first)
  }

  function next(last,rank,rng,kind){
    const {f}=last
    const junction=branches(last)
    let choice,weight=0
    for(const e of junction){
      const align=last.fx*e.fx+last.fz*e.fz
      if(kind==='scooter'&&(!surfaceTurn(last,e)||!connected(e)))continue
      if(kind==='bus'&&(e.f.type!==17||count(e.f)<2||align<.75))continue
      if(!through(e))continue
      const turn=last.fx*e.fz-last.fz*e.fx
      if(f.ring&&!e.f.ring&&rank>=count(e.f))continue
      let score=1+max(0,align)*2
      if(f===e.f||f.name&&f.name===e.f.name)score*=3
      if(align<-.33)score*=.04
      if(f.type<18&&e.f.type===18)score*=.14
      if(f.ring&&!e.f.ring)score=11
      if(abs(turn)>.6&&(turn>0?rank!==0:rank!==count(f)-1))score*=.0001
      weight+=score
      if(rng()*weight<score)choice=e
    }
    return choice
  }

  function seeds(p,radius,rng,altitude=0,demand){
    const candidates=[],seen=new Set()
    // Streets that pass the observer stay visible for several blocks.
    // A wide divided junction also exposes the opposite approach.
    // At altitude the surrounding street grid comes into view too.
    const weight=(map.junction?.(p.x,p.z,80)?1:3)/(1+max(0,altitude-30)/120)
    for(let i=floor((p.x-radius)/64);i<=floor((p.x+radius)/64);i++)
    for(let j=floor((p.z-radius)/64);j<=floor((p.z+radius)/64);j++){
      for(const f of map.cell(i,j)){
        if(seen.has(f))continue
        seen.add(f)
        const rate=demand?.road(f)
        const spacing=(rate?.spacing??1)*(f.ring?42:f.type===18?114:37)
        for(const leg of legs(f)){
          const across=abs((leg.x-p.x)*leg.fz-(leg.z-p.z)*leg.fx)
          for(let rank=0;rank<count(f);rank++){
            for(let s=spacing*rng();s<leg.length;s+=spacing){
              const x=leg.x+leg.fx*s,z=leg.z+leg.fz*s
              const d=hypot(x-p.x,z-p.z)
              if(d>=radius)continue
              const inbound=demand&&(p.x-x)*leg.fx+(p.z-z)*leg.fz>0
              const score=(d+weight*across)*(rate?.priority??1)*(.42+.94*rng())*(inbound?rate?.incoming??demand.incoming:1)
              candidates.push({leg,s,rank,d,score,rate})
            }
          }
        }
      }
    }
    return candidates.sort((a,b)=>a.score-b.score)
  }

  function extend(v,rng,look=132){
    const path=v.path
    if(v.i>60){path.splice(0,v.i-4);v.i=4}
    while(!v.end&&path.at(-1).s<v.s+look){
      const e=next(v.leg,v.rank,rng,v.kind)
      if(!e){
        // A service lane with no onward connection can end in the
        // middle of another carriageway. Park before the junction.
        v.end=max(v.s,path.at(-1).s-15)
        break
      }
      if(v.leg.f.ring&&e.f.ring&&v.rank>0&&rng()<.026)v.rank--
      v.rank=min(v.rank,count(e.f)-1)
      appendLeg(map,path,e,v.rank,v.kind)
      v.leg=e
    }
  }

  function start(v,seed,rng){
    if(v.kind==='scooter'&&!connected(seed.leg))return false
    v.s=seed.s;v.leg=seed.leg;v.rank=seed.rank
    appendLeg(map,v.path,v.leg,v.rank,v.kind)
    extend(v,rng,v.kind==='bus'?530:v.kind==='scooter'?350:132)
    return through(seed.leg)
  }
  return {seeds,extend,start}
}

// A signal belongs to the approaching road. On a divided avenue the
// second crossing is inside the same junction, past its stop line.
function signal(map,e,path){
  const {f,X,Z,fx,fz}=e
  if(f.bridge||f.ring||!map.signalPhase)return
  const junction=map.junction?.(X,Z)
  if(junction){
    const arm=junction.arms.find(a=>a.x===X&&a.z===Z&&fx*Math.sin(a.yaw)-fz*Math.cos(a.yaw)>.99)
    if(arm)path.at(-1).signal={...arm,junction}
    return
  }
  let stop=map.signal(X,Z)?4:0
  if(f.type<=18){
    for(const street of map.cell(floor(X/64),floor(Z/64))){
      if(street===f||street.ring||street.type>18||street.type===18&&f.type===18||street.bridge)continue
      const p=street.points
      for(let i=0;i<p.length;i+=2){
        if(p[i]!==X||p[i+1]!==Z)continue
        const cross=segment(street,i,i?i-2:2)
        if(abs(cross.fx*fz-cross.fz*fx)>.74)stop=max(stop,street.width/2+2.4)
      }
    }
  }
  if(!stop)return
  const last=path.at(-1)
  for(let i=path.length-2;i>=0&&path[i].s>last.s-31;i--){
    if(path[i].signal)return
  }
  last.signal={x:X,z:Z,yaw:atan2(fx,-fz),stop}
}

function appendLeg(map,path,e,rank,kind){
  const coach=kind==='bus'
  const {x,z,X,Z,fx,fz,length,f}=e
  const outside=laneOffset(f,rank)-(rank?0:kerb(map,f))+(kind==='scooter'?.63:0)
  function offset(d){
    // A long right turn exits in the second lane. Return to the kerb
    // over the next block after the rear axle has cleared the corner.
    if(e.fromTurn!==undefined){
      const t=min(1,max(0,(d+e.fromTurn-18)/62))
      return outside+(laneOffset(f,1)-outside)*(1-t*t*(3-2*t))
    }
    if(e.turnAt===undefined)return outside
    const t=min(1,max(0,(d+218-e.turnAt)/165))
    return outside+(laneOffset(f,count(f)-1)-outside)*t*t*(3-2*t)
  }
  const k=offset(0),u=-fz*k,w=fx*k
  let last=path.at(-1)
  function put(x,z){
    const s=last?last.s+hypot(x-last.x,z-last.z):0
    last={x,z,s,f}
    path.push(last)
  }
  let skip=0,turn
  // Across a narrow divider two successive bends may have no straight
  // lane between their tangent points. Span the pair with one S curve.
  if(last?.turn&&!last.signal&&length>4){
    const {entry,ax,az}=last.turn
    const start=path.indexOf(entry)
    const d=min(9.5,length-.81)
    const bx=x+u+fx*d,bz=z+w+fz*d
    const dx=bx-entry.x,dz=bz-entry.z
    const span=hypot(dx,dz)
    if(start>=0&&span>3&&span<30&&ax*fx+az*fz>.28&&
      dx*ax+dz*az>span*.42&&dx*fx+dz*fz>span*.42){
      const reach=span*.43
      path.length=start+1
      last=entry
      const steps=max(7,ceil(span/1.42))
      for(let i=1;i<=steps;i++){
        const t=i/steps,r=1-t
        const a=t*t*(3-2*t),b=3*r*t*reach
        put(entry.x+dx*a+b*(r*ax-t*fx),entry.z+dz*a+b*(r*az-t*fz))
      }
      skip=d+1
    }
  }
  if(last&&!skip){
    const prev=path.at(-2)
    const distance=hypot(last.x-prev.x,last.z-prev.z)||1
    const ax=(last.x-prev.x)/distance,az=(last.z-prev.z)/distance
    const cross=ax*fz-az*fx
    // Turn at the intersection of the two shifted lane lines. Averaging
    // the ends on a right turn would first swing the bus to its left.
    if(abs(cross)>.48&&ax*fx+az*fz>-.72){
      const t=((x+u-last.x)*fz-(z+w-last.z)*fx)/cross
      // Swing a long wheelbase clear of the inside kerb at a square
      // turn between avenues, keeping within the width of the lane.
      const wide=coach&&map.junction?.(x,z)
      const swing=coach&&cross>.91&&last.f.width>9&&f.width>9?(wide?.93:.48):0
      const side=e.fromTurn===0?-.17:swing
      const ix=last.x+ax*(t+swing)-fx*side,iz=last.z+az*(t+swing)-fz*side
      const start=(ix-x-u)*fx+(iz-z-w)*fz
      const lead=wide?(cross>0?8.2:13.5):swing?5.1:cross>0?4.65:7.1
      const trim=min(lead,distance+t-.2,length-start-.2)
      if(trim>1.5&&abs(start)<12&&abs(t)<12){
        last.x=ix-ax*trim;last.z=iz-az*trim
        last.s=prev.s+hypot(last.x-prev.x,last.z-prev.z)
        if(last.signal)last.signal.stop=max(.83,last.signal.stop+t-trim+swing)
        if(length<=14)turn={entry:last,ax,az}
        const steps=wide?10:5
        for(let j=1;j<=steps;j++){
          const a=(1-j/steps)**2,b=(j/steps)**2
          put(ix+trim*(fx*b-ax*a),iz+trim*(fz*b-az*a))
        }
        skip=max(.01,start+trim+1)
      }
    }
    if(!skip){
      const dx=x+u-last.x,dz=z+w-last.z
      // Hold the approach a little longer if crossing to a separate
      // service road. This clears the end of the traffic island.
      const blend=coach&&hypot(dx,dz)>6?.27:.5
      last.x+=dx*blend
      last.z+=dz*blend
      last.s=prev.s+max(.01,hypot(last.x-prev.x,last.z-prev.z))
      last.f=f
    }
  }else if(!last)put(x+u,z+w)
  const parts=ceil(length/14)
  for(let j=1;j<parts;j++){
    const d=length*j/parts
    if(d>skip){
      const side=offset(d)
      put(x-fz*side+fx*d,z+fx*side+fz*d)
    }
  }
  const side=offset(length)
  put(X-fz*side,Z+fx*side)
  if(turn)last.turn=turn
  signal(map,e,path)
}

export function nearest(path,p){
  let best=Infinity,s=0
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z
    const t=min(1,max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)))
    const d=(p.x-a.x-x*t)**2+(p.z-a.z-z*t)**2
    if(d<best){best=d;s=a.s+(b.s-a.s)*t}
  }
  return {s,d:Math.sqrt(best)}
}

export function busRoute(map,line,sites){
  const path=[],legs=[]
  let fromTurn=Infinity
  for(const [index,first=0,last] of line.ways){
    const f=map.way(index)
    if(!f)throw Error('Missing bus way '+index)
    const end=last??f.points.length/2-1
    if(first>=end||2*end>=f.points.length)throw Error('Invalid bus way span '+index)
    for(let i=first*2;i<2*end;i+=2){
      const e=segment(f,i,i+2)
      const previous=legs.at(-1)
      e.index=index
      // A short connector through a divider would otherwise force a
      // full-size coach to finish its turn in less than a wheelbase.
      if(previous&&previous.f===f&&previous.length<11&&map.junction?.(e.x,e.z)&&!map.signal(e.x,e.z)&&
        previous.fx*e.fx+previous.fz*e.fz>.999){
        previous.X=e.X;previous.Z=e.Z
        previous.length=hypot(e.X-previous.x,e.Z-previous.z)
        previous.fx=(e.X-previous.x)/previous.length
        previous.fz=(e.Z-previous.z)/previous.length
        continue
      }
      // Change lanes on the approach. A coach turning from the kerb
      // across several live lanes can trap its own through traffic.
      if(previous&&map.junction?.(e.x,e.z)&&previous.fx*e.fz-previous.fz*e.fx<-.65){
        let distance=0
        for(let j=legs.length-1;j>=0&&distance<218;j--){
          const b=legs[j]
          if(previous.fx*b.fx+previous.fz*b.fz<.96)break
          distance+=b.length
          b.turnAt=distance
        }
      }
      // The rear corner of a right-turning coach can otherwise sweep
      // through a neighbouring queue when both lanes get green.
      if(previous&&map.junction?.(e.x,e.z)&&previous.fx*e.fz-previous.fz*e.fx>.91&&count(f)>=3){
        fromTurn=0
      }
      if(fromTurn<80){
        e.fromTurn=fromTurn
        fromTurn+=e.length
      }
      legs.push(e)
    }
  }
  for(const e of legs){
    if(!e.length||path.length&&distance2(path.at(-1),e)>14**2)throw Error('Disconnected bus way '+e.index)
    appendLeg(map,path,e,0,'bus')
  }
  const stops=line.stops.map(id=>{
    const site=sites.find(site=>site.id===id)
    const {s,d}=nearest(path,site)
    const a=sample(path,s),b=sample(path,s+1)
    const right=(b.x-a.x)*(site.z-a.z)-(b.z-a.z)*(site.x-a.x)
    if(d>10||right<1.5||s<6)throw Error('Bus stop must be on the right kerb '+id)
    return {site,s:s-3.7}
  })
  if(stops.some((q,i)=>i&&q.s<=stops[i-1].s+24))throw Error('Bus stops out of sequence')
  return {...line,path,stops}
}

export function sample(path,s,i=0,out={}){
  while(i>0&&path[i].s>s)i--
  while(i<path.length-2&&path[i+1].s<s)i++
  const a=path[i],b=path[i+1],t=(s-a.s)/(b.s-a.s||1)
  out.x=a.x+(b.x-a.x)*t
  out.z=a.z+(b.z-a.z)*t
  out.f=a.f
  out.i=i
  return out
}

export function locate(map,v,distant=false){
  const {path,s,p,model}=v
  const {frontZ,rearZ,track}=model
  const centre=sample(path,s,v.i,p)
  const a=sample(path,s-frontZ,centre.i,v.front)
  const b=sample(path,s-rearZ,centre.i,v.rear)
  const dx=a.x-b.x,dz=a.z-b.z,length=hypot(dx,dz)||1
  v.fx=v.rz=dx/length
  v.fz=dz/length;v.rx=-v.fz
  v.yaw=atan2(dx,-dz)
  v.i=centre.i;v.f=centre.f;v.frontWay=a.f;v.rearWay=b.f
  // The front and rear axles on the coach sit at different distances
  // from its centre. Keep the bumper at the measured stop line.
  const front=.5*rearZ/(rearZ-frontZ)
  p.x=p.x*.5+a.x*front+b.x*(.5-front)
  p.z=p.z*.5+a.z*front+b.z*(.5-front)
  if(distant&&!centre.f.bridge&&!a.f.bridge&&!b.f.bridge){
    p.y=map.roadY(v.f,p.x,p.z)+.009
    v.roll=v.pitch=0
    return
  }
  const u=v.rx*track*.5,w=v.rz*track*.5
  const fl=map.roadY(a.f,a.x-u,a.z-w),fr=map.roadY(a.f,a.x+u,a.z+w)
  const bl=map.roadY(b.f,b.x-u,b.z-w),br=map.roadY(b.f,b.x+u,b.z+w)
  v.roll=track?atan2(fr+br-fl-bl,2*track):0
  v.pitch=atan2(fl+fr-bl-br,2*(rearZ-frontZ))
  p.y=max(map.roadY(v.f,p.x,p.z)-.065,((fl+fr)*rearZ-(bl+br)*frontZ)*.5/(rearZ-frontZ))+.009
}
