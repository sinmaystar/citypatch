import {PerspectiveCamera,Scene,Vector3} from 'three'
import {channels} from '../../../src/engine/plugin-events.js'
import {create} from '../index.js'

export function trackingField({x=18,z=-34,yaw=.27,terrain={land:()=>3,surface:()=>3,cover:()=>4,inside:()=>null},
  roads={nearest:()=>null},water={level:()=>0},physics={trace:(_from,_direction,limit)=>limit},layer,config={},sites,
  saved={},touch=false,cameraEnabled=true}={}){
 const player={x,y:terrain.surface(x,z),z,yaw,velocity:{x:0,y:0,z:0},grounded:true}
 const camera=new PerspectiveCamera(23,16/9,.06,1400)
 const scene=new Scene(),disposers=[],messages=[],audio=[]
 const events=channels()(callback=>disposers.push(callback))
 const cameraMode={active:false,shutter:0,zoom:4}
 if(cameraEnabled){
    events.on('camera.active',()=>cameraMode.active)
    events.on('camera.viewfinder',()=>cameraMode)
 }
 let time=0,coins=0,data=structuredClone(saved)
 const ctx={player,touch,terrain,roads,water,physics,config,sites:sites??[{id:'test-site',x,z,yaw}],
    layers:layer?{habitat:layer}:undefined,
    get time(){return time},
    get available(){return !cameraMode.active},
    camera:{view:camera},events,
    sound:cue=>audio.push(cue),notify:message=>messages.push(message),
    stage:{add:object=>scene.add(object),remove:object=>scene.remove(object)},
    save:{read:()=>structuredClone(data),write(value){data=structuredClone(value);return true},
      award(amount,value){coins+=amount;return this.write(value)}}
 }
 function look(from,target){
    camera.position.copy(from)
    camera.lookAt(target)
    camera.updateMatrixWorld()
 }
 const origin=new Vector3(x,player.y+1.64,z)
 look(origin,origin.clone().add(new Vector3(Math.sin(yaw),.061,-Math.cos(yaw))))
 const plugin=create(ctx)
 function move(x,z,y=terrain.surface(x,z)){
    Object.assign(player,{x,y,z})
 }
 return {
    plugin,player,camera,cameraMode,look,scene,events,messages,audio,move,
    tick(dt=1/60){time+=dt;plugin.idle(dt)},
    photo:()=>events.query('wildlife.photo'),
    trace(range,target,direction=new Vector3().copy(target.focus).sub(camera.position).normalize()){
       const {position:origin}=camera
       return events.query('targets.trace',{origin:{x:origin.x,y:origin.y,z:origin.z},
          direction:{x:direction.x,y:direction.y,z:direction.z},range})
    },
    hit:hit=>events.query('targets.hit',hit),
    get data(){return structuredClone(data)},
    get coins(){return coins},
    close(){plugin.dispose();for(const dispose of disposers)dispose()}
 }
}

export function frameAnimal(field,animal,distance=4){
 const focus=new Vector3().copy(animal.focus)
 field.player.yaw=animal.yaw+Math.PI/2
 const yaw=field.player.yaw
 field.look(focus.clone().add(new Vector3(-Math.sin(yaw)*distance,.31,Math.cos(yaw)*distance)),focus)
}
