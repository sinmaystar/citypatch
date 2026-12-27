import {gait} from '../../../src/models/actors/rig-gait.js'
import {shopWorkers} from '../places/heritage/market-clients.js'
import {produceClothes,produceLook,produceStall} from '../places/heritage/market-produce.js'
// Pagoda Street uses the same local survey axes as sg-pagoda.js.
// Keep staff clear of high shelving, signs and the 2.1 m central aisle.
// All offsets are measured on the market deck, not on the terrain raster.
const angle=.52328,x0=-4218,z0=-945,deck=2.106
const {sin,cos,hypot,abs,PI,min,max}=Math,dx=cos(angle),dz=sin(angle)
const dusk=x=>{const u=min(1,max(0,(x+.043)/.086));return 1-u*u*(3-2*u)}
const along=(x,z)=>(x-x0)*dx+(z-z0)*dz
const across=(x,z)=>(z-z0)*dx-(x-x0)*dz
const face=(u,v)=>angle+Math.atan2(u,-v)
const position=(w,u,v)=>{
  w.u=u;w.v=v
  w.x=x0+dx*u-dz*v;w.z=z0+dz*u+dx*v
}
const left=[7.61,13.1,19.57,25.058,31.477,produceStall.u,47,52.47,60.47,65.79,74.67,81.731,87.09,93.97,99.47]
const right=[48.3,53.077,64.112,80.35,87.24,96.3]
export function marketFloor(x,z){
  if(x< -4284||x> -4055||z< -989||z> -844)return false
  const u=along(x,z),v=across(x,z)
  return u>-69.84&&u<181.94&&v> -5.45&&v<5.89
}
export function marketBlocked(sg,x,z){
  const a=sg.marketActors
  if(!a||x< -4284||x> -4055||z< -989||z> -844)return false
  const u=along(x,z),v=across(x,z)
  if(v< -5||v>32.48||u< -26||u>107)return false
  if(v>12.181&&sg.pagodaHouse&&u>14.34&&u<36.336)return true
  // Furniture and occupied dining bays are not through-routes.
  if(v>5.422&&u>14.6&&u<34.9)return true
  if(sg.pagodaHouse&&u>41.044&&u<65.82&&v>3.34&&v<19.12)return true
  if(v>13)return false
  if(v< -1.053&&u>4.71&&u<102.26||v>1.016&&u>45.85&&u<100.12)return true
  for(const p of a)if((u-p.u)**2+(v-p.v)**2<.549**2)return true
  return false
}
export function marketActors(g,sg,citizen,random){
  const wip=[],visible=sg.marketActors=[]
  const rand=random(92743084)
  function add(style,role,u,v,yaw){
    const w=citizen(style,rand)
    w.role=role;w.identity=rand()*8388608|0;w.u0=u;w.v0=v
    w.y=deck+.009;w.yaw=w.heading=yaw;w.speed=0;w.check=0;w.variation=rand()
    position(w,u,v)
    wip.push(w)
    return w
  }
  // Front fixtures occupy the full depth of the gift displays. A staff
  // member works from the end; at fruit counters there is room behind.
  for(const [i,u] of left.entries()){
    if(i===0||i===6||i===9||i===12)continue
    const behind=i%6===5,hand=i%3===2?1:-1
    const x=behind?u-.69:hand<0?u-1.848:u+1.796
    const z=behind?-3.977:-1.921
    const w=add(7+i%2,'vendor',x,z,behind?face(.286,1):face(-hand,.071+rand()*.379))
    w.sorting=behind
    if(!behind&&i%2===0)w.heading+=.159
    if(u===produceStall.u){
      w.produce=true
      position(w,produceStall.workerU,produceStall.workerV)
      w.u0=w.u;w.v0=w.v;w.yaw=w.heading=face(.064,1)
      produceClothes(w)
    }
  }
  for(const [i,u] of right.entries()){
    if(i===2||i===5||i===0&&sg.pagodaHouse)continue
    const behind=i===1
    const w=add(7+(i+1)%2,'vendor',u+(behind?.767:-1.554),behind?3.679:1.646,behind?face(-.1,-1):face(.995,-.237))
    w.sorting=behind
  }
  // Linger at different distances from the display so each little group
  // has a different silhouette. A close pair can face one another.
  for(const [k,u,v,a] of [
    [11,7.36,-1.742,-.395],[12,13.47,-1.669,-.258],[11,18.343,-1.737,.315],
    [11,24.04,-1.655,.681],[12,24.87,-1.283,-.934],[11,31.847,-1.678,-.281],
    [12,33.791,-1.726,.376],[11,39.731,-1.669,-.579],[11,46.86,-1.734,.046],
    [12,52.177,-1.596,.183],[11,61.271,-1.647,-.29],[12,73.74,-1.842,-.071],
    [11,82.225,-1.741,.62],[12,85.942,-1.684,.307],[11,93.653,-1.71,.397],
    [11,51.842,1.495,.357],[12,53.141,1.576,-.313],[11,54.492,1.399,-.058],
    [11,64.226,1.571,.228],[12,80.782,1.427,.083],[12,95.713,1.517,-.695]
  ])add(k,'buyer',u,v,face(a,v>0?1:-1))
  // The individual chairs are 0.6595 m either side of each table.
  // Leave gaps between groups and open seats for the viewer.
  for(let i=0;i<4;i++)for(const row of [0,1])for(const side of [-1,1]){
    if((i+row*3+side*2)%5===0)continue
    const centre=17.346+i*4.956+side*1.069
    for(const chair of [-1,1]){
       if(chair>0&&rand()<.28)continue
       const w=add([9,10,13,14][Math.floor(rand()*4)],'diner',centre+chair*.6595,row?9.583:6.993,face(-chair,0))
       w.y=deck+.083
       w.chair=chair
       w.height=.962+.051*rand()
    }
  }
  add(8,'host',22.28,5.063,face(.636,-1))
  add(7,'host',32.73,8.264,face(-.93,-.27))
  // Short, carefully delimited walking routes use the open annex side
  // of the street. Through traffic uses the regular OSM footway graph.
  for(const [style,u,v,len,rate] of [
    [1,2.39,2.337,12.61,.897],[4,2.53,3.169,12.55,.897],
    [3,19.91,3.084,12.314,1.067],[0,21.06,2.271,9.82,1.228],
    [4,31.799,3.964,7.251,1.13],[1,30.476,4.718,7.45,1.124],
    [3,-8.53,-2.1,8.654,1.283],[0,-10.25,1.519,9.914,1.228]
  ]){
    const w=add(style,'walker',u,v,face(1,0))
    w.len=len;w.rate=rate;w.clock=rand()*len
    w.pace=rate;w.speed=w.pace;w.sign=1;w.pause=0
    position(w,w.u0+w.clock,w.v0+.09*sin(w.clock*.71+w.rhythm))
  }
  const workers=shopWorkers(sg,g,citizen,random(134567))
  let open=false
  function update(dt){
     const {x,z,y}=g.p
     if(abs(y-deck)>37||x< -4338||x> -4001||z< -1061||z> -793){
        if(open){visible.length=0;open=false}
        return
     }
     const u=along(x,z),v=across(x,z)
     visible.length=0;open=true
     for(const w of wip){
       const dist=hypot(w.u-u,w.v-v)
       if(dist>108)continue
       const night=sg.weather?.night||0
       // Hawkers finish later than the travelling groups. Keep current
       // conversations and food orders alive through the lighting change.
       const closing=w.role==='host'?0:w.role==='vendor'?.378:w.role==='diner'?.423:.742
       w.occupancy=w.produce&&dist<6?1:night&&closing&&!w.chat?dusk(night*closing-(w.identity%839)/839):1
       if(w.occupancy<.001)continue
       const yaw=face(u-w.u,v-w.v)
       const relative=Math.atan2(sin(yaw-w.yaw),cos(yaw-w.yaw))
       if(w.produce)produceLook(w,yaw,v>produceStall.v+.61,dist,y,g.t,dt,night)
       else{
          const alert=abs(w.y-y)<2.13&&(w.chat||dist<2.794&&abs(relative)<1.313)
          w.attention+=(+!!alert-w.attention)*(1-Math.exp(-4*dt))
          w.glance+=(-max(-1.11,min(1.11,relative))-w.glance)*(1-Math.exp(-7*dt))
          w.chat=max(0,w.chat-dt)
       }
       if(w.role==='walker'){
          w.pause=max(0,w.pause-dt)
          const wait=w.pause||w.chat||dist<1.289&&abs(relative)<1.329
          w.speed+=((wait?0:w.rate)-w.speed)*(1-Math.exp(-7*dt))
          const delta=Math.atan2(sin(w.heading-w.yaw),cos(w.heading-w.yaw))
          w.yaw+=max(-dt*3.86,min(dt*3.86,delta))
          w.clock+=dt*w.speed*w.sign
          if(!w.pause&&(w.clock>=w.len||w.clock<0)){
            w.sign*=-1;w.heading=face(w.sign,0);w.pause=1.51+rand()*1.416
            w.clock=max(.01,min(w.len-.01,w.clock))
          }
          w.locked=true
          w.cadence=gait(w.gait??={},w.speed,0,.5*(w.width+w.height),true).hz
          w.phase=(w.phase+dt*w.cadence)%1
          position(w,w.u0+w.clock,w.v0+.09*sin(w.clock*.71+w.rhythm))
       }else if(w.role==='buyer'||w.role==='host'){
          const escape=dist<1.156&&abs(w.y-y)<2.13?max(-.716,min(.716,(w.u-u)*2.37)):0
          w.avoid+=(escape-w.avoid)*(1-Math.exp(-5*dt))
          position(w,w.u0+w.avoid,w.v0)
       }
       visible.push(w)
     }
     workers(dt,visible)
  }
  return {update,visible}
}
