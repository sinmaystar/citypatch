import {Vector3} from 'three'
import {local,X,Z} from '../places/bay/spectra-plan.js'
import {lightShow} from '../places/bay/spectra-show.js'
import {outdoorStage} from '../places/bay/durians-show.js'
import {mountProjection} from '../places/resort/rain-projection.js'
import {plazaWatch} from '../people/people-spectra.js'

export function layer(scene,{onDispose}){
  return Object.freeze({attach:settings=>attach(scene,settings,onDispose)})
}

function attach(scene,{rigs,desk:withDesk},onDispose){
  const known=new Set(['rain-vortex','event-plaza'])
  for(const rig of rigs)if(!known.has(rig))throw Error('Unrecognized show-rigs receiver '+rig)
  const plaza=rigs.includes('event-plaza')?scene.eventPlaza:null
  const durians=withDesk?scene.durians:null
  const light=Object.create(null)
  scene.subjectLighting=light
  onDispose(()=>{delete scene.subjectLighting})

  const rain=rigs.includes('rain-vortex')?mountProjection(scene,onDispose):null
  let show,plazaFrame,watch
  const people=scene.extras
  if(people&&plaza){
    watch=plazaWatch(scene,people.actor,plaza.preview)
    const remove=people.register((dt,visible,player,t)=>{
      if(plazaFrame)watch.update(dt,visible,{player,t,frame:plazaFrame,light:show?.uniforms,deck:plaza.deck})
    })
    onDispose(()=>{
      remove()
      for(const visitor of watch.audience)people.remove(visitor)
      plaza.preview.fill(0)
    })
  }
  const diagnostics={
    deck:plaza?.deck,audience:watch?.audience,seen:watch?.seen,active:false,strength:0,time:-1
  }
  if(plaza)scene.spectra=diagnostics
  onDispose(()=>{
    show?.dispose()
    delete scene.spectra
  })

  const eye=new Vector3()
  const desk=durians&&outdoorStage(scene,durians.site,durians.cue)
  if(desk){
    durians.lighting=desk
    if(durians.material)durians.material.needsUpdate=true
    const row=durians.patrons.find(p=>p[5]==='rehearsal')
    const artist=people&&row&&people.actor(
      row[0]+durians.site.position.x,row[2]+durians.site.position.z,row[3],row[4],row[5],
      {y:row[1]+durians.site.position.y,evening:true,height:1.001,width:1.023,top:0xdcd6c5,
        pants:0x303344,day:.965,performance:desk,bias:1})
    onDispose(()=>{
      if(artist)people.remove(artist)
      desk.dispose()
      delete durians.lighting
      if(durians.material)durians.material.needsUpdate=true
    })
  }

  const visual={
    'rain-vortex'(effect){
      rain(effect.strength)
    },
    'event-plaza'(effect,player){
      plazaFrame=effect
      diagnostics.active=effect.active
      diagnostics.strength=effect.strength
      diagnostics.time=effect.elapsed
      if(effect.active&&!show&&plaza&&Math.hypot(player.x-X,player.z-Z,player.y*.611)<3044){
        show=lightShow(plaza,scene)
        diagnostics.lights=show.uniforms
      }
      show?.update(effect,effect.motion,player)
    }
  }
  return Object.freeze({
    quay(name){
      if(name==='event-plaza'&&plaza)return Object.freeze({local,water:plaza.deck.water,bank:plaza.deck.bank})
    },
    lights:desk&&Object.freeze({setCue:desk.setCue}),
    frame(effects,player,time){
      for(const [name,effect] of Object.entries(effects)){
        light[name]=effect.exposure
        visual[name]?.(effect,player)
      }
      if(desk)desk.update(time,eye.set(player.x,player.y,player.z).sub(durians.site.position))
    }
  })
}
