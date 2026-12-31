const sides=[-1,1]
const {abs,min,max}=Math

function floor(p,x,z,w,d){
  let y=-Infinity
  for(const i of sides)for(const j of sides)y=max(y,p.data.land(x+w*i/2,z+d*j/2))
  return y+.08
}

// The 2004 west gallery is partly buried. Its level roof continues the
// terrace, leaving the north elevation and the entrance open. The public
// room is just under 470 m². The service strip and ends are closed.
function study(p){
  const x=1470,z=-3175,w=48.8,d=21.2,y=floor(p,x,z,w,d)
  const s=p.site('study',x,z,w,d,{y,boxes:[]})
  p.study=s
  p.slab(x,z,w,d,y,1.5,'museum')
  p.roof(s,0,0,w,d,4.41,3.77)
  p.plot(s,w,d,()=>y+4.41)
  for(const k of sides){
    p.block(s,k*19.825,0,9.15,d,3.77)
    p.block(s,k*8.825,-10.39,12.85,.42,3.77)
    p.rail(x+k*24.23,z+10.54,x+k*24.23,z-10.42,y+4.41,'stone',0,4.41)
  }
  p.block(s,0,7.8,30.5,5.6,3.77)
  p.rail(x-24.23,z-10.42,x+24.23,z-10.42,y+4.41,'stone',0,4.41)
  p.flight(x,z-13.87,z-10.6,4.71,p.data.land(x,z-13.87)+.12,y,'stone')
  function exhibit(work,u,v,width,depth,height){
    s.boxes.push({work,u,v,width,depth,height})
    p.block(s,u,v,width,depth,height)
  }
  // Continuous wall cases, seven of each island size, and the single
  // 3.3 m square reconstruction table follow JICA table 2.8.
  for(const k of sides){
    exhibit('long',k*7.59,4.39,13.25,1.16,2.46)
    exhibit('long',k*14.66,-1,1.16,7.75,2.46)
  }
  for(const u of [-10.8,-7.7,-4.7,-1.8,2.9,6.5,10.1])exhibit('small',u,-7.63,.5,.5,1.3)
  for(const u of [-5.6,-3.9,-2.2,1.2,2.95,4.7,6.45])exhibit('large',u,-3.65,1,1,1.3)
  exhibit('reconstruction',-9,-3.12,3.3,3.3,2.04)
  exhibit('section',9.84,-3.03,3.31,5.39,1.93)
  const deck=y+.68
  p.slab(x+9.84,z+.58,3.47,1.83,deck,.68,'museum')
  p.flight(x+9.84,z+2.94,z+1.495,3.46,y,deck,'stone')
  p.rail(x+8.13,z-.29,x+11.55,z-.29,deck,'iron')
  for(const k of sides)p.rail(x+9.84+k*1.71,z-.29,x+9.84+k*1.71,z+1.49,deck,'iron')
  p.paths.push({from:[x,z-11.8],to:[x,z+3],spacing:5.4,kind:'temple',open:8,close:19,height:()=>y})
  return s
}

function shelter(p){
  const x=1585.5,z=-3192,w=13.6,d=33.5,y=floor(p,x,z,w,d)
  const g=p.site('gallery',x,z,w,d,{y,skylight:w/2-2.1})
  p.slab(x,z,w,d,y,1.25,'plank')
  p.roof(g,0,0,w,d,4.41,3.77)
  for(const k of sides){
    p.block(g,k*(g.w-.18),0,.36,d,4)
    for(const j of sides)p.block(g,k*(g.w*.5+1.2),j*(g.d-.21),g.w-2.4,.42,4)
    const v=z-1.86+k*12.86
    p.rail(x+1.01,v,x+5.7,v,y,'display')
  }
  p.flight(x,z-g.d-2.61,z-g.d,4.74,p.data.land(x,z-g.d-2.61)+.105,y,'stone')
  p.block(g,3.6,-1.86,4.98,25.72,2.6)
  p.rail(x+1.01,z-14.72,x+1.01,z+11,y,'display')
  p.rail(x+5.7,z-14.72,x+5.7,z+11,y,'display')
  p.visitors([x,z+g.d-1],[x,z-g.d+1],7.8)
  return g
}

export function conservation(p){
  const room=study(p),kiln=shelter(p),top=room.y+4.41
  // The upper walk behind Hanyuan follows the east-west survey path.
  // From it a six-metre ramp descends beside the west gallery. At the
  // east shelter the shorter four-metre path is a flight of stairs.
  const crest=-3164.4,clamp=t=>min(1,max(0,t))
  function height(x,z){
    const base=p.data.land(x,z)+.134
    const edge=clamp(min((x-1388)/51,(1620-x)/27))
    const byKiln=clamp(1-max(0,abs(x-kiln.x)-2.7)/14.5)
    const run=27.1-16.25*byKiln
    const north=clamp(1+(z-crest)/run)
    const south=clamp((-z-3114)/29)
    const apron=base+byKiln*clamp((crest-z)/10.85)*(kiln.y-base)
    return base+edge*(apron-base+(top-apron)*north*south)
  }
  function surface(a,b,v,t,stone=false){
    const x=(a+b)/2,z=(v+t)/2,w=b-a,d=t-v
    if(!stone)return p.bank(x,z,w,d,height,2.7)
    const h=(u,v)=>height(u,v)+.021
    const s=p.site('paving',x,z,w,d,{height:h,step:2.7,finish:'stone'})
    p.plot(s,w,d,h)
  }
  surface(1388,1620,crest,-3114)
  surface(1388,1445.6,-3191.5,crest)
  surface(1494.4,1583.5,-3175.25,crest)
  surface(1587.5,1620,-3175.25,crest)
  surface(1494.4,1578.7,-3191.5,-3175.25)
  surface(1592.3,1620,-3191.5,-3175.25)
  surface(1388,1620,-3162.93,-3158.93,true)
  // Match the break in slope of the underlying grass. A single quad
  // from the ramp to the level walk would cut below the crest.
  for(const [a,b] of [[1438,1444],[1510,1520]]){
    surface(a,b,-3191.5,crest,true)
    surface(a,b,crest,-3162.93,true)
  }
  p.flight(kiln.x,-3175.25,crest,4,kiln.y,top,'stone')
  for(const k of sides)p.rail(kiln.x+1.93*k,-3175.25,kiln.x+1.93*k,crest,kiln.y,'stone',top-kiln.y)
  p.pave(1470,-3190.15,48.8,2.7,'stone')
  p.pave(1478,-3193.6,84,4.2,'stone')
  p.pave(1515,-3266.3,10,145.4,'stone')
  return top
}
