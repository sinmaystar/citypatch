import {guidebooks} from './guidebooks.js'

const {sin,cos,PI,max,abs}=Math
const seated=(x,z,fitted)=>({x,z,a:z>0?0:PI,style:fitted?1:0,seat:true})

function holding(sign,style){
 const a=.1178*sign
 return {x:sign*1.88-.245*cos(a)-.37*sin(a),z:-.973-.245*sin(a)+.37*cos(a),a,style,bar:true}
}
function occupied(line,k){
 const h=k<0?-1:1
 const places=[seated(4.317*h,.804,line===0),seated(-4.317*h,.804,line>0)]
 places.push(holding(line===0?h:-h,(line+k+4)%2?4:1))
 if(k===0||line===1){
   places.push(seated(4.296,-.797,false),seated(-4.296,-.792,true))
   places.push({x:-.115,z:-.537,a:PI-.209,style:0,bag:true})
 }
 return places
}
export function trainCrowd(stage,{line,world,yaw,carriage},{guest,cast}){
 const {rail,spacing}=line
 const cars=[]
 const guides=guidebooks(stage)
 for(const route of [0,1])for(const car of [-1,0,1]){
   const group=occupied(route,car).map((place,i)=>{
     const actor=guest(place.style,74242+route*71+car*11+i,place.seat?'seated':'commuter')
     actor.lookSide=0
     if(place.seat)actor.seatHeight=.466
     const reading=place.seat&&place.z>0&&place.style===1
     if(reading)actor.variation=.23+.32*(actor.variation??.5)
     if(place.bar){actor.grip=true;actor.check=.683}
     if(place.bag)actor.bag={x:.348,y:.925,z:.118,shade:route?1:0}
     return {place,actor,reading}
   })
   cars.push({route,car,group})
 }
 function draw(player,runs,mainSign,time){
   guides.reset()
   if(player.y>74||player.y< -18){guides.draw();return}
   for(const {route,car,group} of cars){
     const q=runs[route],body=carriage(q.distance+spacing*car,route===0?rail:-rail)
     const point=world(body.x,body.y,body.z)
     if(abs(point.x-player.x)>115||abs(point.z-player.z)>115)continue
     const sign=route===0&&mainSign?mainSign:q.sign
     const dir=yaw+body.a+(sign<0?-PI:0),c=cos(dir),s=sin(dir)
     const pace=q.speed*.031
     for(const {place:{x,z,a,bar,seat},actor,reading} of group){
       actor.x=point.x+x*c-z*s
       actor.z=point.z+x*s+z*c
       actor.y=point.y+.936
       actor.yaw=dir+a
       if(seat){
         actor.bank=.024*sin(q.distance*.097)*pace
         actor.pitch=.026*sin(q.distance*.143+actor.rhythm)*pace
       }else if(bar){
         const t=time*.941+actor.rhythm
         actor.check=max(0,sin(t*.701)*.629+.26)
         actor.react=.014*sin(t*2.119)+.015*pace*cos(q.distance*.241)
       }
       cast(actor)
       if(reading)guides.hold(actor,player,time)
     }
   }
   guides.draw()
 }
 return {draw,dispose:guides.dispose}
}
