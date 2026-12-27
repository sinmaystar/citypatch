import * as T from 'three'
import {solar,wrapHour,hhmm,skyMotion} from './solar.js'
const {max,min,abs,PI,sin,cos,exp}=Math
const {smoothstep:step,lerp}=T.MathUtils
const direction=()=>new T.Vector3(-49,75,39).normalize()
const uniform=value=>({value})
const hue=hex=>new T.Color(hex)
function channels(){
 return {
  sgSolar:uniform(direction()),sgLightDir:uniform(direction()),
  sgNight:uniform(0),sgDay:uniform(1),sgDirect:uniform(1),
  sgDusk:uniform(0),sgOvercast:uniform(0),sgRain:uniform(0),sgWet:uniform(0),
  sgHaze:uniform(.00043),sgTime:uniform(0),sgHour:uniform(15),
  sgAir:uniform(hue(0xb9d3e0)),sgSunTint:uniform(hue(0xffefd8)),sgZenith:uniform(hue(0x3e78bb))
 }
}
const fallback=channels()
export const weatherUniforms=sg=>sg?.weather?.uniforms??fallback
const modes=['auto','clear','cloud','squall','damp']
const rates=[0,1,6,24,120]
export const startHour=16.16
export const atmosphereFields=`
uniform vec3 sgSolar,sgLightDir,sgAir,sgSunTint,sgZenith;
uniform float sgNight,sgDay,sgDirect,sgDusk,sgOvercast,sgRain,sgWet,sgTime,sgHour,sgHaze;
`
// Keep atmospheric radiance and the sky colour sampled in the water and
// office windows coherent. Aerial perspective is acquired from the same
// humidity and solar elevation. All values are linear working RGB.
export const skyCurve=`
 vec3 seasonalSky(vec3 d,vec3 plate){
   float h=clamp(d.y,.0,1.);
   float s=max(0.,dot(d,sgSolar));
   float mu=max(0.,dot(d.xz,sgSolar.xz));
   float luma=dot(plate,vec3(.23,.68,.09));
   float density=smoothstep(.03,.52,plate.r+.06*luma-.245*plate.b);
   float loft=smoothstep(.0,.83,h);
   vec3 sky=plate*vec3(.934,.99,.99);
   // Match the midday sky to humid sea-level air. Preserve distinct
   // cumulus borders and their shadowed interiors at low angles.
   float humid=(1.-density)*(1.-smoothstep(.27,1.05,luma));
   sky+=vec3(.054,.087,.097)*humid*(1.64-.86*h);
   sky=mix(sky,sgAir,.179*humid*(1.-smoothstep(.17,.94,h)));
   vec3 sailing=mix(vec3(.126,.19,.282),vec3(.652,.702,.727),smoothstep(.01,1.018,luma));
   vec3 nimbus=sailing*(.73+.27*(1.-h))*(1.-.6*sgRain);
   sky=mix(sky,nimbus,sgOvercast);
   vec3 hue=mix(sgAir,sgZenith,smoothstep(.0,.566,h));
   vec3 rim=mix(vec3(.721,.286,.123),vec3(1.78,.617,.161),mu*mu);
   float facing=exp(-.5*h-5.7*(1.-mu));
   vec3 amber=rim*(.116+.733*facing)*exp(-3.1*h);
   vec3 tint=mix(hue,vec3(.068,.091,.18)+vec3(.392,.168,.123)*luma+amber*(1.16-luma*.49),density);
   tint+=amber*(.219+.59*max(0.,.657-luma));
   vec3 night=hue*(.486+luma*.76)+vec3(.0175,.0121,.0097)*density*(.46+.54*sgOvercast);
   float mask=sgDusk*(1.-.76*sgOvercast);
   sky=mix(night,sky,sgDay);
   sky=mix(sky,tint,mask);
   sky=mix(sgAir,sky,smoothstep(-.012,.19,h));
   sky+=amber*(.87-abs(h)*.43)*mask*exp(-7.7*h);
   // Antisolar blue hour. Humid air retains a narrow, warm belt above
   // the harbour while the zenith continues into the blue shadow of Earth.
   float twilight=smoothstep(-.171,-.079,sgSolar.y)*(1.-smoothstep(-.02,.066,sgSolar.y))*(1.-.92*sgOvercast);
   float lift=smoothstep(.003,.253,h);
   float shadows=mix(.64,1.,smoothstep(.0,.472,luma));
   vec3 cobalt=mix(vec3(.045,.168,.381),vec3(.006,.033,.153),lift);
   vec3 soft=mix(cobalt,cobalt*shadows+vec3(.079,.079,.116)*luma,density*.925);
   float veil=exp(-153.*abs(h-.034)*abs(h-.034));
   soft+=vec3(.814,.248,.047)*veil*(.79+.41*mu)*(.54+.46*luma);
   sky=mix(sky,soft,twilight*smoothstep(-.011,.068,h)*(1.-.714*mu*mu));
   float corona=.113*pow(s,11.)+.31*pow(s,136.)+.937*pow(s,1150.);
   float solarDisc=1.-smoothstep(.0039,.0059,length(sgSolar-d));
   sky+=sgSunTint*(corona+solarDisc*22.)*(1.-density*.75)*sgDirect;
   return max(sky,vec3(0.));
 }
`
export function weather(scene,hemi,sun,sg){
 const u=channels(),solarDir=u.sgSolar.value,light=u.sgLightDir.value
 const air=u.sgAir.value,tint=u.sgSunTint.value,zenith=u.sgZenith.value
 const moon=hue(0xcedfff),deep=hue(0x546c9c),dawn=hue(0xefa079),warm=hue(0xfff0dc)
 const sand=hue(0xe0c9ae),mist=hue(0xc1d2db),cloud=hue(0xb9c2ce),storm=hue(0x7d8c96)
 const dusk=hue(0xdb9890),zen=hue(0x3577b4),over=hue(0x9ca9b7),bruise=hue(0x394e89)
 const indigo=hue(0x09122c),haze=hue(0x20263a),fogBlue=hue(0x667e9b)
 const sky=hue(0xe6edfa),blue=hue(0x90afe7),bounce=hue(0xc3b6a4),fill=hue(0x96a5b7)
 const soil=hue(0xb2a997),pale=hue(0xedd1c2),civil=hue(0xbdcfff)
 const lightWarm=hue(0xff8844),ambient=hue(0xbecef3)
 let previous=-1,manual=false
 const state={
   uniforms:u,hour:sg?startHour:15.35,rate:sg?6:0,mode:sg?'auto':'clear',
   night:0,rain:0,wet:0,cover:0,enabled:false,day:1,altitude:0,revision:0,
   get local(){return hhmm(state.hour)},
   read(){
    const {hour,rate,mode,local,altitude}=state
    const sky=mode==='auto'?state.rain>.25?'squall':state.wet>.37?'damp':state.cover>.6?'cloud':'clear':mode
    const bearing=(Math.atan2(solarDir.x,-solarDir.z)*180/Math.PI+360)%360
    const twilight=solarDir.y<0&&hour>12&&hour<19.49
    return {hour,rate,mode,local,altitude,sky,bearing,twilight,rates,modes}
   },
   set(data,instant=true){
    if(Number.isFinite(data?.hour)){state.hour=wrapHour(data.hour);manual=true}
    if(rates.includes(data?.rate))state.rate=data.rate
    if(modes.includes(data?.mode))state.mode=data.mode
    if(instant)manual=true
    state.enabled=true;state.revision++
   },
   update(t,focus){
    const delta=previous<0||manual?0:max(0,min(t-previous,15))
    previous=t
    if(sg&&!state.enabled)state.enabled=true
    if(state.enabled)state.hour=wrapHour(state.hour+delta*state.rate/3600)
    const hour=state.hour
    solar(hour,solarDir)
    const height=solarDir.y
    state.altitude=Math.asin(height)*180/PI
    const [cl,shower,puddle]=skyMotion(hour*60,state.mode)
    const follow=manual?1:1-exp(-delta*1.86)
    const layer=state.cover=lerp(state.cover,cl,follow)
    const rain=state.rain=lerp(state.rain,shower,follow)
    const wet=state.wet=lerp(state.wet,puddle,manual?1:1-exp(-delta*(puddle>state.wet?.48:.058)))
    manual=false
    const night=state.night=1-step(height,-.091,.068)
    const day=state.day=step(height,-.116,.18)
    const sunset=step(height,-.119,-.018)*(1-step(height,.014,.324))
    const dark=1-step(height,-.217,-.029)
    const hard=(1-layer*.964)*(1-rain*.92)
    const direct=hard*step(height,-.037,.114)
    const beam=step(height,.014,.287)
    const moonlight=(1-step(height,-.163,-.018))*(1-.63*layer)
    light.copy(solarDir)
    if(height<-.036)light.negate()
    light.y=max(.092,light.y);light.normalize()
    // The key can become the moon only with both energies at zero.
    // No bright shadows spin across the scene as the sun sets.
    const moonKey=height<-.036
    const fillEnergy=(.514+.486*step(height,.021,.56))*day
    const mixAmt=layer*.65
    tint.copy(lightWarm).lerp(warm,step(height,-.036,.413)).lerp(ambient,mixAmt)
    sun.color.copy(moonKey?moon:tint)
    sun.intensity=moonKey?.125*moonlight:direct*(1.47+1.57*beam)
    hemi.color.copy(blue).lerp(sky,step(height,-.048,.531)).lerp(civil,layer*.31)
    hemi.groundColor.copy(fill).lerp(bounce,step(height,-.046,.287)).lerp(soil,layer*.42)
    hemi.intensity=.161+fillEnergy*(1.326+.39*layer-.724*rain)+.26*sunset*(1-.65*layer)
    scene.environmentIntensity=.027+fillEnergy*(.346+.074*layer-.131*rain)+.097*sunset
    zenith.copy(zen).lerp(over,layer).lerp(storm,rain*.57)
    zenith.lerp(bruise,1-step(height,-.093,.23)).lerp(indigo,dark)
    air.copy(mist).lerp(sand,.387*(1-step(height,.146,.52)))
    air.lerp(cloud,layer).lerp(storm,rain*.786)
    air.lerp(dusk,sunset*.791*(1-.884*layer))
    air.lerp(fogBlue,1-step(height,-.128,.011)).lerp(haze,dark).lerp(deep,.074*rain*night)
    const twilight=step(height,-.19,-.068)*(1-step(height,-.024,.067))*(1-.92*layer)
    air.r*=1-.315*twilight;air.g*=1-.194*twilight;air.b*=1+.21*twilight
    scene.fog.color.copy(air)
    scene.fog.density=(.000392+.000132*night+.000196*layer+.000862*rain)*(1-.512*step(focus.y,31,1157))
    u.sgTime.value=t;u.sgHour.value=hour
    u.sgDay.value=day;u.sgDusk.value=sunset;u.sgNight.value=night
    u.sgOvercast.value=layer;u.sgRain.value=rain;u.sgWet.value=wet
    u.sgHaze.value=scene.fog.density;u.sgDirect.value=direct
   }
 }
 if(sg)sg.weather=state
 return state
}
