import {yunfan} from './grade.js'
import {sportsHall} from './hall.js'
import {offset} from './campus.js'

const {PI,sqrt,max,abs}=Math

export function vaultHeight(r,h,x){
  return h*sqrt(max(0,1-x*x/(r*r)))
}

function arch(q,x,w,h,primary){
  const r=w/2,d=85.39,edge=r*.87,back=d/2-2.67
  const at={x,z:yunfan.z,angle:PI}
  if(primary)at.y=yunfan.y-.752
  const s=q.place('gym',at,w,d,{r,h,edge,back,primary})
  const curve=x=>s.y+vaultHeight(r,h,x-s.x)
  if(primary)sportsHall(q,s,curve)
  else q.block(s,0,0,2*edge,2*back,h,-1.33).roofY=curve
  for(const sign of [-1,1]){
    for(let i=-6;i<=6;i++){
      const z=i*7
      q.block(s,sign*(r-.49),z,1.14,1.68,4.19)
      q.block(s,sign*(r+edge)/2,z,r-edge,1.68,h*.53,4.19)
    }
    const u=sign*(edge-2.65)
    q.solid(s,u,-1,back-.36,5.31,h*.598,3.04,'redBrick')
  }
  if(!primary)return
  q.plot(offset(s,0,65.14),78.66,35.29)
  q.pad(offset(s,0,65.6525),52.46,29.205,'brickPaving')
  for(const sign of [-1,1]){
    for(const v of [57.12,66.54,74.71]){
      const patch=offset(s,sign*22.06,v)
      q.hedge(patch,4.12,5.24,.62)
      q.plant(patch,10.82,'plane')
    }
    q.plant(offset(s,sign<0?-10.73:13.83,74.75),sign<0?13.1:10.47,'scholar')
  }
  const y=yunfan.y
  q.deck(offset(s,0,42.72),54.41,5.39,y)
  q.flight(offset(s,0,46.52),37.14,2.21,y,1,5)
  q.pad(offset(s,0,48.66),60.91,4.78,'brickPaving')
  for(const sign of [-1,1]){
    for(const u of [3.97,11.89])q.solid(s,sign*u,.61,41.27,.67,4.42,.69,'cream')
    q.solid(s,sign*21.67,.67,41.15,11.48,7.19,2.46,'redBrick')
    q.flight(offset(s,sign*22.015,43.875,sign*PI/2),1.85,6.55,y+3.98,3,8,.319,()=>y)
    q.deck(offset(s,sign*26.19,43.875),1.8,2.91,y+3.98)
    q.block(s,sign*26.19,45.15,1.8,.1,5.84,4.69)
    q.block(s,sign*27,43.88,.1,2.68,5.84,4.69)
    for(const u of [6.57,19.71]){
      const b=q.place('bollard',offset(s,sign*u,49.38),.59,.59)
      q.block(b,0,0,.59,.59,.68)
    }
  }
  q.solid(s,0,4.91,41.13,34.14,2.37,2.49,'redBrick')
  q.path(q.point(s,-25.44,48.42),q.point(s,25.61,48.42),8.23).social=true
}

export function field(q,x,z,y){
  const s=q.place('volleyball',{x,z,angle:0},18,28,y?{y}:{})
  for(const sign of [-1,1]){
    q.block(s,sign*5.46,0,.152,.152,2.64,y?.01:0)
  }
  q.block(s,0,0,10.92,.071,2.46,1.46)
  return s
}

export function fencing(q,x,z,w,angle=0){
  const s=q.place('wire',{x,z,angle},w,.096,{height:q.grade})
  q.block(s,0,0,w,.096,3.88,-.89)
}

function playingSurface(q){
  const west=-6998.91,east=-6903.92,north=13505.7,south=13625.1
  const cols=[west,-6973.3,-6950.65,-6927.95,east]
  const rows=[north,13546.08,13584.27,south]
  // The northwest court has its own fixed floor at grade + 47 mm.
  // Taper the rubber surface to meet that floor along all four edges.
  const height=(x,z)=>{
    const edge=max(abs(x+6984.5)-9.5,abs(z-13528)-16,0)
    return q.grade(x,z)-.081*max(0,1-edge/1.5)
  }
  function patch(a,b,c,d,u,v){
    const x=(a+c)/2,z=(b+d)/2,w=c-a,l=d-b
    const s=q.add('acrylic',x,z,{w,d:l,height,centre:u?[x-u,z-v]:null})
    q.plot(s,w,l,height)
  }
  patch(west,north,cols[1],13512)
  patch(west,13544,cols[1],rows[1])
  patch(west,13512,-6994,13544)
  patch(-6975,13512,cols[1],13544)
  for(let i=0;i<4;i++){
    const a=cols[i],b=cols[i+1]
    const x=[-6984.5,-6962.1,-6939.2,-6916.7][i]
    for(let j=0;j<3;j++){
      if(!i&&!j)continue
      // A low building in the secondary survey uses the southeast corner.
      if(i===3&&j===2){
        patch(a,rows[j],b,rows[j+1])
        continue
      }
      const z=[13526.71,13565.44,13603.11][j]
      patch(a,rows[j],b,rows[j+1],x,z)
      field(q,x,z)
    }
    if(i)q.path([a,13510.6],[a,13620.12],17.91)
  }
}

function playground(q){
  q.plot({x:-6950.4,z:13565.75,angle:0},116,124)
  playingSurface(q)
  q.pad({x:-6983.84,z:13499.41,angle:0},8.11,12.56)
  for(const z of [13505.7,13625.1]){
    fencing(q,-6993.46,z,10.89)
    if(z===13505.7)fencing(q,-6941.82,z,75.8)
    else{
      fencing(q,-6966.15,z,27.14)
      fencing(q,-6924.25,z,40.66)
    }
  }
  for(const x of [-6998.91,-6903.92]){
    fencing(q,x,13524.22,37.1,PI/2)
    fencing(q,x,13565.19,32.02,PI/2)
    fencing(q,x,13606.36,37.47,PI/2)
  }
  for(const z of [13545.8,13584.07]){
    q.path([-7007,z],[-6897,z],12.44).social=true
  }
  q.pad({x:-6901.38,z:13565.19,angle:0},4.98,119.26)
  for(const z of [13512.81,13524.32,13535.46,13553.81,13564.78,13575.56,13593.22,13606.7,13617.81]){
    q.plant({x:-6901.81,z},8.49+Math.sin(z)*1.23,'scholar')
  }
  for(const z of [13521.77,13566.37,13604.91]){
    for(const [x,angle] of [[-6997.8,-PI/2],[-6904.9,PI/2]]){
      const seat=q.place('bench',{x,z,angle},2.48,.68)
      q.block(seat,0,0,2.48,.78,.89)
      const s=q.place('flood',{x,z:z+3.39,angle},.39,.39)
      q.block(s,0,0,.39,.39,10.13)
    }
  }
}

export function sports(q){
  arch(q,yunfan.x,108.5,24.18,true)
  arch(q,-7039.79,63.44,21.75,false)
  playground(q)
}
