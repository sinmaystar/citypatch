import {slope} from '../mall/layout.js'

const {abs,PI,floor,min,max}=Math
const bank={x:69.5,z:3973.9,yaw:PI*.5}

function ribbon(f,x,time){
  const u=x-f.start,length=f.end-f.start
  const tooth=length/f.count
  const travel=time*f.speed
  return {
    u,length,speed:f.speed,dx:1,dz:0,
    height:d=>slope(f,f.start+d),
    centre:d=>min(length,max(0,travel+(floor((d-travel)/tooth+.5))*tooth))
  }
}

export function layer({data},{onDispose}){
  const {mall,joy}=data
  const {floors}=mall.tiles.values().next().value
  const landings=floors.slice(0,9).map(({y,i})=>({...bank,y,level:i<2?i-2:i-1}))
  let last
  mall.powered=joy.powered=true
  onDispose(()=>{
    mall.powered=joy.powered=false
    delete mall.carY
  })
  function sample(p,time){
    if(p.x>1264){
      const run=joy.runAt(p)
      if(run?.speed&&p.x>=run.start&&p.x<=run.end)return ribbon(run,p.x,time)
      return
    }
    if(p.x<8||p.x>132||p.z<3965||p.z>4002)return
    if(abs(p.x-bank.x)<9&&abs(p.z-bank.z)<8){
      const near=landings.find(f=>abs(f.y-p.y)<.45)
      if(near){
        mall.carY=near.y
        last=time
      }
    }else if(mall.carY!=null&&time-last>3.2)delete mall.carY
    const run=mall.runAt(p)
    if(!run?.speed||p.x<run.start||p.x>run.end)return
    return ribbon(run,p.x,time)
  }
  return {banks:[{name:'SAGA',landings}],sample}
}
