// Contract double. Ticks and state probes here are simulation evidence only.
export function rideRig(road,terrain,config,{x=0,y=2,z=0,yaw=0,saved={},damage}={}){
  const player={x,y,z,yaw,pitch:0,grounded:true,visible:true,velocity:{x:0,y:0,z:0}}
  const sounds=[],messages=[],events=[],bodies=[],pedestrians=[]
  const context={
    config,layers:{'street-network':road},navigation:{waypoint:null},time:0,
    get player(){return Object.freeze({...player,velocity:Object.freeze({...player.velocity})})},
    get available(){return !active},
    terrain,
    weather:()=>({night:0,hour:16.16}),
    vehicles:{nearby:()=>bodies},
    physics:{damage,bystanders:()=>pedestrians,hullBlocked:body=>terrain.inside(body.position.x,body.position.z)},
    camera:{cut(){}},
    avatar:{
      settle(){player.velocity={x:0,y:0,z:0}},
      pose({position,...fields}){
        Object.assign(player,position&&{x:position.x,y:position.y,z:position.z},fields)
      }
    },
    stage:{quality:true,burst(){},plume(){},particle(){}},
    notify:message=>messages.push(message),
    sound:(...args)=>sounds.push(args),
    events:{emit:(name,payload)=>events.push({name,...payload})},
    save:{
      read:()=>structuredClone(saved),
      write(value){saved=structuredClone(value);return true}
    },
    focus:{
      get owns(){return active},
      get active(){return active},
      start(payload){
        if(active)return false
        active=true
        if(plugin.enter(payload)===false){active=false;return false}
        return true
      },
      end(reason='leave'){
        if(!active)return false
        if(plugin.exit(reason)===false)return false
        active=false
        player.visible=true
        return true
      }
    }
  }
  context.sound.pulse=(...args)=>sounds.push(args)
  let plugin,active=false
  function mount(instance){plugin=instance;return instance}
  function step(tap,dt=1/60){
    context.time+=dt
    if(active)plugin.update(dt,{taps:new Set(tap?[tap]:[])})
    else plugin.idle(dt)
  }
  return {context,player,mount,step,messages,sounds,events,bodies,pedestrians}
}

export function roadFixture(create,saved,damage){
  const way={type:17,name:'West Avenue',flags:4,h:7.4,left:0,right:0,top:-350,bottom:350,
    pts:[0,350,0,-350]}
  const start={x:0,z:350,next:[]},end={x:0,z:-350,next:[]}
  const edge={f:way,start,end,first:0,last:2,step:2,length:700}
  start.next=[edge]
  const graph={spans:f=>f===way?[{forward:edge}]:undefined,outgoing:e=>e.end.next,
    route:()=>null,marked:()=>false,linked:()=>false,restricted:()=>false}
  const road={assets:{models:[],cast(){},guest:()=>({})},services:[],way:()=>way,stop:()=>null,
    topology:()=>graph,waysInCell:(i,j)=>!i&&j>=-6&&j<=5?[way]:[],
    street:()=>null,roadY:()=>2,signals:()=>[],stopPoints:()=>[],platforms:()=>[],
    treesNear:()=>false,kerb:()=>null,directionCount:()=>2,laneCount:()=>2,postedSpeed:()=>10,
    busLane:()=>0,turnLanes:()=>[],expressway:()=>false}
  const rig=rideRig(road,{land:()=>2,surface:()=>2,inside:()=>false},
    {title:'Street',platePrefix:'Q'},{x:-6,z:0,yaw:0,saved,damage})
  const traffic=rig.mount(create(rig.context))
  rig.step(undefined,0)
  return {...rig,traffic}
}
