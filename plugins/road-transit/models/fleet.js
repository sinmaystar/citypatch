import * as T from 'three'
import {wear} from '../../../src/gameplay/driving/damage.js'
import {stalled} from '../vehicles.js'
import {finish} from '../../../src/models/vehicles/fleet/finish.js'
import {roadContacts} from '../../../src/models/vehicles/fleet/contacts.js'
import {rgb} from '../../../src/models/structures/kit.js'
import {distance2} from '../lanes.js'
import {coach,distantCar,distantCoach,electricScooter,taxi} from './coach.js'
import {display} from './display.js'
import {fleetView} from './visibility.js'
import {lowBeams} from './low-beams.js'
import {lenses} from './lenses.js'

function printSheet({prefix,name},lines){
  const sheet=document.createElement('canvas')
  sheet.width=384;sheet.height=64*40
  const c=sheet.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  function row(i,text,bg,fg,size){
    const y=sheet.height-64*(i+1)
    if(bg){c.fillStyle=bg;c.fillRect(0,y,sheet.width,64)}
    c.font='bold '+size+'px sans-serif'
    c.fillStyle=fg;c.fillText(text,192,y+33,367)
    return y
  }
  row(2,/* on sign */'出 租  TAXI','#f0fbea','#097451',54)
  row(3,/* on sign */'出租汽车','#eef5e7','#006d55',54)
  row(4,name,null,'#fcfff3',51)
  for(let i=0;i<11;i++){
    const plate=prefix+'·'+(46102+i*2727)
    for(const r of [9,20]){
      if(i<5)row(r+i,prefix+'·D'+(29630+i*8971),'#85e79d','#0e211b',55)
      else row(r+i,plate,'#185daf','#ffffff',55)
    }
  }
  for(const [i,line] of lines.entries()){
    const y=row(31+i,line.number+'   '+line.stops.at(-1).site.label,'#101517','#ffad2e',51)
    c.fillStyle='rgba(0, 0, 0, .44)'
    for(let u=0;u<384;u+=4)c.fillRect(u,y,1,64)
    for(let w=0;w<64;w+=4)c.fillRect(0,y+w,384,1)
  }
  // The last slot is reserved for through buses without a boarding stop.
  row(38,name,'#101517','#ffad2e',51)
  const atlas=new T.CanvasTexture(sheet)
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
  return atlas
}

const fragment=`
  varying vec3 worldBlock;
  varying float facadeShade;
  uniform float sgDay,sgNight,sgWet,sgRain;
  uniform vec3 sgSolar;
  uniform vec3 sgSunTint;
  uniform float sgDirect,cloud;
  vec3 reflectedGlazing(vec3 ray,vec3 point,float dist,float gloss){
    float h=smoothstep(.01,.87,ray.y);
    vec3 sky=mix(vec3(.72,.76,.81),vec3(.21,.47,.86),h)*sgDay;
    vec3 city=vec3(.11,.15,.18)*sgDay+vec3(.038,.028,.023)*sgNight;
    sky=mix(sky,vec3(.57,.62,.68)*sgDay,cloud);
    sky+=sgDay*(1.-cloud)*vec3(.26,.11,.017)*pow(max(dot(ray,sgSolar),0.),7.);
    return mix(city,sky,smoothstep(.014,.32,ray.y));
  }
  vec3 deckReflection(vec3 env,vec3 point,vec3 ray,float roughness,out float indoor){
    indoor=0.;
    return env;
  }`

// The shared finish reads tyre, glass and fire state from paint.w. Keep
// distance and retirement fades independent of those bits, including glass.
function fade(s){
  s.vertexShader='attribute float coverage; varying float opacityMask;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\n opacityMask=coverage;')
  s.fragmentShader='varying float opacityMask;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(opacityMask<1.){
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      if(opacityMask<noise)discard;
    }
  `)
}

function paintwork(lighting,atlas){
  const m=finish(lighting,atlas),setup=m.onBeforeCompile
  m.customProgramCacheKey=()=>'street-enamel'
  m.onBeforeCompile=s=>{
    setup(s)
    fade(s)
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(trim.x>.5&&trim.x<1.5&&trim.y<-.5){
        bool sedan=trim.z>0.;
        float height=cabinPoint.y*abs(trim.z);
        float end=smoothstep(1.23,1.73,abs(cabinPoint.z*trim.y));
        float stripe=sedan?smoothstep(.384,.399,height+end*.25)
                       *(1.-smoothstep(.753,.766,height)):smoothstep(.814,.83,height);
        vec3 paint=sedan?vec3(.921,.331,.016):vec3(.83,.896,.858);
        diffuseColor.rgb*=mix(vec3(1.),paint/max(vc.rgb,vec3(.001)),stripe);
      }
    `)
  }
  return m
}

function film(lighting,atlas,inside){
  const m=finish(lighting,atlas,null,true)
  const setup=m.onBeforeCompile
  m.customProgramCacheKey=()=>'city-bus-glazing'
  m.onBeforeCompile=s=>{
    setup(s)
    fade(s)
    s.uniforms.inside=inside
    s.fragmentShader='uniform float inside;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float angle=1.-abs(dot(normalize(vViewPosition),normal));
      float shade=smoothstep(2.09,2.27,cabinPoint.y);
      float outsideAlpha=.33+.52*pow(angle,2.7)+.11*shade;
      outgoingLight*=mix(vec3(1.),vec3(.42,.68,.65),shade);
      diffuseColor.a=mix(outsideAlpha,.047,inside*(1.-smoothstep(9.,12.,length(vViewPosition))));
      #include <opaque_fragment>
    `)
  }
  return m
}

export function fleet(ctx,map,lines,models,capacity){
  const uniforms={sgSolar:{value:new T.Vector3()},sgSunTint:{value:new T.Vector3()}}
  for(const key of ['sgNight','sgDay','sgRain','sgWet','sgDirect','cloud'])uniforms[key]={value:0}
  const lighting=map.lighting?.()??{fragment,bind:s=>Object.assign(s.uniforms,uniforms)}
  const atlas=printSheet(ctx.config,lines)
  const routes=new Map()
  for(const {number} of lines){
    if(!routes.has(number))routes.set(number,routes.size%2?0xd52f41:0x00a0a1)
  }
  const enamel=paintwork(lighting,atlas),inside={value:0},glass=film(lighting,atlas,inside)
  const contacts=roadContacts(ctx.stage,capacity+8,{roadY:map.roadY,land:ctx.terrain.land,weather:ctx.weather,uniforms})
  const view=fleetView(),board=display(ctx),lamps=lowBeams(ctx.stage,map,capacity+8)
  const halos=lenses(ctx.stage,capacity+8)
  const batches=new Map(),frame=new T.Object3D()
  function batch(v,lod,distant){
    if(v.kind==='scooter'){
      const key=lod?'rider':'distant rider'
      return batches.get(key)??instances(key,{solid:electricScooter(lod>0)},lod>0)
    }
    const cab=v.kind==='taxi'
    const wagon=v.model.kind==='estate'
    if(distant){
      const key=v.kind==='bus'?'distant bus':'distant '+(wagon?'estate':'saloon')+(cab?' cab':'')
      if(batches.has(key))return batches.get(key)
      return instances(key,v.kind==='bus'?distantCoach():{solid:distantCar(wagon,cab?v.model:null)},false)
    }
    const key=(v.kind==='taxi'?(v.yellow?'yellow-cab':'taxi'):v.model.id)+lod
    if(batches.has(key))return batches.get(key)
    const body=v.kind==='bus'?coach(lod):{solid:models.roadCar(v.model.id,lod).clone()}
    if(v.kind==='taxi')body.solid=taxi(body.solid,v.model,v.yellow)
    return instances(key,body,lod>0)
  }

  function instances(key,body,cast){
    const objects=[]
    for(const [part,g] of Object.entries(body)){
      if(!g)continue
      const mesh=new T.InstancedMesh(g,part==='glass'?glass:enamel,capacity+8)
      mesh.castShadow=part==='solid'&&cast;mesh.receiveShadow=true
      mesh.name='Street '+key+' '+part;mesh.count=0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      for(const [name,n] of [['paint',4],['drive',4],['springLoad',4],['fleet',2],['coverage',1]]){
        const attr=new T.InstancedBufferAttribute(new Float32Array((capacity+8)*n),n)
        g.setAttribute(name,attr.setUsage(T.DynamicDrawUsage))
      }
      ctx.stage.add(mesh);objects.push(mesh)
    }
    batches.set(key,objects)
    return objects
  }
  function draw(vehicles,observer,rider){
    const w=ctx.weather()
    view.begin(ctx,observer,rider,w.night)
    uniforms.sgNight.value=w.night;uniforms.sgDay.value=w.day
    uniforms.sgRain.value=w.rain;uniforms.sgWet.value=w.wet
    const hour=(w.hour-12)*Math.PI/12
    const altitude=(w.altitude??45)*Math.PI/180
    const warm=1-T.MathUtils.smoothstep(altitude,.02,.52)
    uniforms.sgSolar.value.set(-Math.sin(hour),0,.56*Math.cos(hour)).normalize()
      .multiplyScalar(Math.cos(altitude)).setY(Math.sin(altitude))
    uniforms.sgSunTint.value.set(1,.926-.19*warm,.858-.52*warm)
    uniforms.sgDirect.value=w.day*(1-w.cover)*.96
    uniforms.cloud.value=w.cover
    for(const group of batches.values())for(const mesh of group)mesh.count=0
    inside.value=rider?1:0
    if(!rider)board.draw(null)
    for(const v of vehicles){
      const range=distance2(v.p,observer),d=range+(v.p.y-observer.y)**2
      const level=view.level(v,d)
      if(level<0)continue
      const alpha=view.coverage(v,range,d,ctx.time)
      if(!alpha)continue
      const colour=rgb(v.line?routes.get(v.line.number):v.paint)
      const coach=v.kind==='bus'
      const distant=view.distant(coach?d*.25:d)
      if(distant&&!coach&&v.kind!=='scooter')frame.scale.set(v.width,v.model.height,v.length)
      else frame.scale.setScalar(1)
      frame.position.copy(v.p)
      const lean=v.kind==='scooter'?T.MathUtils.clamp(v.bend*v.speed*.054,-.23,.23):0
      frame.rotation.set(v.pitch,-v.yaw,v.roll-lean,'YXZ')
      frame.updateMatrix()
      if(rider?.v===v)board.draw(stalled(v)?null:rider,frame)
      const turn=Math.abs(v.bend)>.31?Math.sign(v.bend):0
      const phase=ctx.time*(1.31+v.plate*.013)+v.plate*.17
      const blink=phase%1<.5?turn:0
      const plate=v.model.ev||coach?v.plate%5:5+v.plate%6
      // The sign shares the plate attribute. Use the middle of its
      // fractional slot so interpolation never crosses a row boundary.
      const row=coach?((v.line?lines.indexOf(v.line):7)+.5)/8:0
      for(const mesh of batch(v,level,distant)){
        const index=mesh.count++
        mesh.setMatrixAt(index,frame.matrix)
        const {paint,drive,fleet,coverage}=mesh.geometry.attributes
        paint.setXYZW(index,colour.r,colour.g,colour.b,v.damage?wear(v):.91)
        coverage.setX(index,alpha)
        drive.setXYZW(index,v.spin,v.steer,v.reverse>0?1.15:+v.brake,blink)
        fleet.setXY(index,plate+row,v.doors)
      }
      if(view.contact(d))contacts.put(v,d)
      if(stalled(v))continue
      if(w.night>.025)lamps.put(v,d)
      halos.put(v,alpha*(w.night+.31*w.rain))
    }
    for(const group of batches.values())for(const mesh of group){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.computeBoundingSphere()
      mesh.boundingSphere.radius+=.24
      const {paint,drive,fleet,coverage}=mesh.geometry.attributes
      for(const attr of [mesh.instanceMatrix,paint,drive,fleet,coverage]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize)
        attr.needsUpdate=true
      }
    }
    contacts.finish()
    lamps.finish(w.night,w.wet)
    halos.finish()
  }
  function dispose(){
    for(const group of batches.values())for(const mesh of group){
      ctx.stage.remove(mesh);mesh.dispose();mesh.geometry.dispose()
    }
    board.dispose();lamps.dispose();halos.dispose();contacts.dispose();enamel.dispose();glass.dispose();atlas.dispose()
  }
  const skin=model=>batch({model,kind:model.kind},1,false)[0].geometry
  return {draw,dispose,skin}
}
