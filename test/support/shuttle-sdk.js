import {Group,PerspectiveCamera,Vector3} from 'three'

const copy=value=>JSON.parse(JSON.stringify(value))

export function shuttleSDK({layer,config,clock=0,touch=false,scene=new Group(),camera=new PerspectiveCamera(62,16/9,.1,3000),position=new Vector3(),record={},observe=()=>{}}){
 let ride,owns=false
 const state={position,camera,time:clock,yaw:0,pitch:0,face:0,visible:true,velocity:new Vector3()}
 const events=[],sounds=[],prints=[],mounted=[]
 const input={keys:new Set(),taps:new Set(),mx:0,mz:0}
 const ctx={
   config,touch,layers:layer,
   get available(){return !owns},
   get time(){return state.time},
   get player(){
     return Object.freeze({...state.position,yaw:state.yaw,pitch:state.pitch,face:state.face,
       hp:100,maxHp:100,down:false,velocity:{...state.velocity}})
   },
   focus:{
     get owns(){return owns},
     start(payload){
       if(owns)return false
       owns=true
       if(ride.enter(payload)!==false)return true
       owns=false
       return false
     },
     end(reason){
       if(!owns||ride.exit(reason)===false)return false
       owns=false
       state.visible=true
       return true
     }
   },
   avatar:{
     settle(){state.velocity.set(0,0,0)},
     pose({position,visible,yaw,pitch,face}){
       if(!owns)throw Error('Only the active ride can pose the avatar')
       if(position)state.position.copy(position)
       if(visible!==undefined)state.visible=visible
       if(yaw!==undefined)state.yaw=yaw
       if(pitch!==undefined)state.pitch=pitch
       if(face!==undefined)state.face=face
     }
   },
   camera:{get view(){return camera.clone()}},
   stage:{add:object=>scene.add(object),remove:object=>scene.remove(object)},
   sound:cue=>sounds.push(cue),
   save:{read:()=>copy(record),write(value){record=copy(value);return true}},
   media:{
     capture(key,done){
       const src=key+'-'+(prints.length+1)
       prints.push({key,src})
       done(src)
     },
     mount(parent,key,title,print){mounted.push({parent,key,title,print})}
   },
   events:{
     emit(topic,payload){
       if(topic!=='travel.distance')events.push({topic,payload})
       observe(topic,payload)
     },
     query:observe
   }
 }
 return {
   ctx,state,input,events,sounds,prints,mounted,
   get record(){return copy(record)},
   use(create){ride=create(ctx);return ride},
   step(dt=1/60,eye=true){
     state.time+=dt
     if(owns){
       ride.update(dt,input)
       if(eye&&owns)ride.eye(camera,dt)
     }
     ride.beforeRender?.()
     input.taps.clear()
     return owns
   }
 }
}
