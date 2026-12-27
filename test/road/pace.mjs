// Runs in the browser and in the deterministic road replay.
export function trafficPilot(){
 const {sin,cos,abs,min,max,sqrt}=Math
 let passing
 return function pace(v,vehicles,still){
    const {x,y,z}=v.position,fx=sin(v.yaw),fz=-cos(v.yaw)
    let limit=13.2,beside
    for(const q of vehicles){
       const {position:p,yaw}=q,qx=sin(yaw),qz=-cos(yaw)
       const rx=p.x-x,rz=p.z-z,forward=rx*fx+rz*fz
       const parallel=fx*qx+fz*qz
       if(forward>35||abs(p.y-y)>2.36)continue
       const side=fx*rz-fz*rx,cross=abs(qx*fz-qz*fx)
       const width=1.1+q.width*.5+cross*q.length*.5
       // The conservative following envelope can cover the next lane when
       // a merging car stops alongside to yield. After waiting one second,
       // check the real projected corners. A straight pass preserves this
       // lateral gap until our rear bumper has cleared the other car.
       const alongside=forward>-(v.length+q.length*parallel+q.width*cross)*.5-.25
       const waiting=still>=60&&forward>0&&forward<v.length*.5&&abs(side)<=width
       if(q.id!=null&&parallel>.8&&alongside&&(q.id===passing||waiting&&q.speed===0)){
          const clearance=abs(side)-(v.width+q.width*parallel+q.length*cross)*.5
          if(clearance>.08){
             beside=q.id
             limit=min(limit,1.25)
             // If it sets off again ahead of us, also apply the usual brake.
             if(q.speed===0)continue
          }
       }
       if(forward<=0)continue
       // A stopped driver needs to leave room for the adjacent queue
       // to finish turning. Look at the closing lateral speed too.
       const inward=(fx*qz-fz*qx)*Math.sign(side)
       if(abs(side)>width&&!(inward<-.17&&abs(side)+inward*min(q.speed*1.55,10)<width))continue
       const gap=forward-3.45-q.length*.5
       const following=parallel>.86&&abs(inward)<.246
       limit=min(limit,sqrt(max(0,13.5*(gap-.74)+(following?max(0,q.speed*parallel)**2:0))))
    }
    passing=beside
    return {limit,straight:beside!=null}
 }
}
