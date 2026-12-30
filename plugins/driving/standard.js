import * as T from 'three'

// Match the plate UV rows on both versions of the body. These are fictional
// fleet numbers. A city can supply its own atlas and reflection functions.
function plates(prefix,registrations){
  const sheet=document.createElement('canvas')
  sheet.width=384
  sheet.height=64*64
  const c=sheet.getContext('2d')
  c.font='bold 57px Arial, sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  for(let row=9;row<31;row++){
    const y=sheet.height-64*(row+1)
    if(registrations?.print){
      registrations.print(c,(row-9)%11,y)
      continue
    }
    c.fillStyle=row<20?'#eeeede':'#ffca37'
    c.fillRect(0,y,384,64)
    c.fillStyle='#0d151a'
    c.fillText(registrations?.[(row-9)%11]??prefix+'   '+(2057+(row-9)%11*439),192,y+34)
  }
  const atlas=new T.CanvasTexture(sheet)
  atlas.colorSpace=T.SRGBColorSpace
  atlas.anisotropy=4
  return atlas
}

export function streetFinish(prefix,weather,registrations){
  const night={value:0},wet={value:0},rain={value:0},day={value:1}
  const fragment=`
    varying vec3 worldBlock;
    varying float facadeShade;
    const vec3 sgSolar=vec3(.49,.78,.38);
    uniform float sgDay,sgNight,sgRain,sgWet;
    const float sgDirect=1.;
    const vec3 sgSunTint=vec3(1.,.92,.78);

    vec3 reflectedGlazing(vec3 ray, vec3 point, float distanceToEye, float gloss){
      vec3 sky=mix(vec3(.024,.034,.056),vec3(.53,.68,.86),sgDay);
      return mix(vec3(.17,.208,.24)*(.19+.81*sgDay),sky,smoothstep(.04,.51,ray.y));
    }
    vec3 deckReflection(vec3 env,vec3 point,vec3 ray,float roughness,out float indoor){
      indoor=0.;
      return env;
    }
  `
  function bind(shader){
    Object.assign(shader.uniforms,{sgNight:night,sgDay:day,sgWet:wet,sgRain:rain})
  }
  function update(){
    const current=weather()
    night.value=current.night
    day.value=current.day??1-current.night
    wet.value=current.wet
    rain.value=current.rain
  }
  return {lighting:{fragment,bind},signs:plates(prefix,registrations),update,
    registration:registrations?.number??((spec,serial)=>serial%11)}
}
