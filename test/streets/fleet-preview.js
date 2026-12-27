import {Group,Vector3} from 'three'
import {inflate} from '../../src/engine/archive.js'
import {garage,readCars} from '../../src/models/vehicles/fleet/cars.js'
import {stageBranch,registerRenderer} from '../../src/models/stage-material.js'
import {lighting} from '../../cities/singapore/driving/auto-finish.js'
import {weatherUniforms} from '../../cities/singapore/render/weather.js'
import {models,roadCommercial} from '../../cities/singapore/driving/street-props.js'
import {trafficModels} from '../../plugins/traffic/models.js'

// This is an art fixture. Render a posed subject with the live traffic
// renderer and the actual city materials. Never change a live traffic actor.
export async function mount(game,sample,{id,kind,doors,brake,reverse}){
  const {sg,scene}=game
  const plugin=game.pack.plugins.find(({id})=>id==='traffic')
  const model=[...models,...garage].find(model=>model.id===id)
  if(!model)throw Error('Unknown fleet model '+id)
  kind??=model.kind
  const meshAssets=readCars(await inflate(plugin.assets.fleet))
  const stock=scene.getObjectByName('plugin/traffic')
  const stage=new Group()
  stage.quality=game.save.quality
  registerRenderer(game.renderer)
  stageBranch(stage)
  scene.add(stage)
  const weather=()=>({night:sg.weather.night})
  const network={
    assets:{geometry:roadCommercial,lighting:lighting(sg),weatherUniforms:weatherUniforms(sg)},
    roadY:(way,x,z)=>sg.roadY(way,x,z)
  }
  const draw=trafficModels({stage,weather,terrain:{land:(x,z)=>sg.land(x,z)},config:plugin.config},
    network,meshAssets,1,plugin.config.title)
  const p=new Vector3().copy(sample.position)
  const yaw=sample.yaw
  const service=kind==='bus'&&sample.service?{line:{ref:sample.service,display:sample.nextStop??sample.road}}:undefined
  const f=sg.ways[sample.wayKey]
  if(!f)throw Error('Missing surveyed street for '+sample.road)
  const vehicle={
    p,yaw,f,service,model,kind,brake,doors,backing:reverse?1:0,seed:sample.id,
    pitch:sample.pitch,roll:sample.roll,rx:Math.cos(yaw),rz:Math.sin(yaw),spin:0,steer:0,signal:0
  }
  const wasVisible=stock?.visible
  if(stock)stock.visible=false
  return {
    model,
    draw(from){
      const [x,y,z]=from
      draw.draw([vehicle],{x,y,z,yaw},game.t)
      let observation
      stage.traverse(mesh=>{
        if(!mesh.isInstancedMesh||!mesh.count)return
        const {drive,treatment,springLoad}=mesh.geometry.attributes
        if(!drive||!treatment||!springLoad)return
        let reverseVertices=0
        for(let n=0;n<treatment.count;n++)if(treatment.getX(n)===12)reverseVertices++
        observation={drive:drive.getZ(0),reverseVertices,attributes:4+Object.keys(mesh.geometry.attributes).length}
      })
      if(!observation)throw Error('Fleet renderer did not submit '+model.id)
      return observation
    },
    dispose(){
      draw.dispose()
      scene.remove(stage)
      if(stock)stock.visible=wasVisible
    }
  }
}
