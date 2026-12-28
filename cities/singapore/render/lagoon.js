import {cutAtrium} from '../world/basement.js'
import {reservoirWater} from '../streets/lakes-view.js'
import {oceanGrid,windSpectrum,swellVertex,lightField} from './waves.js'
import {atmosphereFields,skyCurve,weatherUniforms} from './weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {shoreSoundings,waterDetail,tideClock,runUp} from './coast.js'
import {rasterWindow} from '../../../src/engine/survey/raster-window.js'
import {X,Z,W,H} from '../map/data.js'
import {merlionContact} from '../places/landmarks/merlion-water.js'

// Continue the ocean behind the camera far plane on the sky dome. Looking
// down from the cockpit, the geometric clip mustn't become a false horizon.
export const openWater=`
 vec3 openWater(vec3 dir){
   float sun=max(0.,dot(dir.xz,sgSolar.xz));
   float sky=smoothstep(-.126,.0,dir.y);
   return sgAir*(.766+sky*.217)+sgSunTint*.047*sgDirect*sun;
 }
`

// The topographic lookup also stores the dry sand edge. Refraction of the
// submerged shelf is derived from depth, independent of where the camera is.
export function lagoon(scene,sg){
 const shore=shoreSoundings((x,z)=>sg.land(x,z))
 const sea=new Reflector(oceanGrid(sg.software||sg.compact),{textureWidth:sg.compact?512:1024,textureHeight:sg.compact?288:576,clipBias:.00005,multisample:0,shader:{
 name:'Lagoon',
 uniforms:{
   ...Reflector.ReflectorShader.uniforms,surfaceOrigin:{value:new T.Vector3()},windField:{value:null},
   daylight:{value:null},detail:{value:null},chart:{value:null},chartArea:{value:new T.Vector4()},shoreChart:{value:shore.map},
   shoreOrigin:{value:shore.origin},shoreEnabled:{value:0},isCity:{value:1},time:{value:0},mirror:{value:1},
   landing:{value:new T.Vector4()},merlion:merlionContact(sg)
 },
 vertexShader:`
   varying vec3 world;varying vec4 uvMirror;varying float coastWater;
   uniform mat4 textureMatrix;
   uniform vec3 surfaceOrigin;
   ${swellVertex}
   void main(){
    #ifdef USE_INSTANCING
    coastWater=0.;
    world=(instanceMatrix*vec4(position,1.)).xyz;
    #else
    coastWater=1.;
    world=(modelMatrix*vec4(position,1.)).xyz;
    world.y-=surfaceOrigin.y;
    #endif
    seaSlope=seaState(world.xz);
    world.y+=seaSlope.z;
    vec3 delta=world-surfaceOrigin;
    uvMirror=textureMatrix*vec4(delta.x,-delta.z,delta.y,1.);
    #ifdef USE_INSTANCING
    vec4 rel=viewMatrix*vec4(world,1.);
    #else
    vec4 rel=modelViewMatrix*vec4(position.xy,seaSlope.z-surfaceOrigin.y,1.);
    #endif
    gl_Position=projectionMatrix*rel;
   }`,
 fragmentShader:`
   varying vec3 world; varying vec4 uvMirror;varying float coastWater;
   uniform float time,mirror; uniform vec4 landing,merlion; uniform vec3 surfaceOrigin;
   uniform sampler2D tDiffuse,detail,chart,shoreChart;
   uniform vec2 shoreOrigin;
   uniform vec4 chartArea;
   uniform float shoreEnabled;
   ${atmosphereFields}
   ${skyCurve}
   ${runUp}
   ${openWater}
   ${lightField}
   float depthAt(vec2 p,float range){
     float blend=1.;
     float local=0.;
     if(coastWater>.5&&shoreEnabled>.5&&range<47.){
       local=texture2D(shoreChart,(p-shoreOrigin)/${shore.size}.).r*${shore.depthRange}.+(${shore.minDepth}.);
       if(range<29.)return local;
       blend=smoothstep(29.,47.,range);
     }
     vec2 st=(p-chartArea.xy)/chartArea.zw;
     float depth=texture2D(chart,st).r*25.5+.86;
     return mix(local,depth,blend);
   }
   ${cutAtrium}
   void main(){
     if(underJewel(world.xz)||underT4(world.xz))discard;
     vec3 ray=world-cameraPosition;
     float d=length(ray);
     vec3 view=ray/max(.001,d);
     vec2 p=world.xz;
     float t=time;
     float pixel=length(fwidth(p));
     float incidence=clamp(-view.y,0.,1.);
     float nearby=1.-smoothstep(9.,120.,d);
     float detailFade=1.-smoothstep(.11,1.15,pixel);
     float exposed=max(smoothstep(-230.,1358.,p.y),smoothstep(220.,3750.,p.x));
     float palawan=1.-smoothstep(39.,83.,length((p-vec2(-6712.,2948.))*vec2(.774,.955)));
     float wavePeak;
     vec2 windSlope=slopes(p,t,wavePeak);
     vec4 crest=texture2D(detail,p*vec2(.24,.36)+vec2(.016,-.068)*t);
     vec4 chop=texture2D(detail,mat2(.38,.19,-.19,.38)*p+vec2(-.036,.052)*t);
     vec2 capillary=mix(crest.gb,chop.gb,.36)-.5;
     vec2 ripples=capillary*detailFade;
     float depth=depthAt(p,length(ray.xz));
     float edge=smoothstep(.08,1.8,depth);
     float tide=runUp(p,t);
     float bank=1.-smoothstep(.08,.85,abs(depth+tide*.62));
     vec2 direction=normalize(view.xz+vec2(.0001));
     vec2 sl=seaSlope.xy+windSlope*(.35+.19*exposed+.23*sgRain)+
             ripples*(.19+.10*exposed);
     float filtered=1.-.49*smoothstep(.28,1.44,pixel);
     sl*=mix(.54,1.,edge)*(1.-palawan*.596)*filtered;
     float splash=bank*(.12+.24*exposed)*smoothstep(.29,.66,crest.a*.52+chop.a*.48)*detailFade;
     // Two trains of short waves follow the hoop up and back down.
     float occlusion=0.;
     if(landing.z>.0){
        vec2 center=p-landing.xy;
        float range=length(center),unit=landing.z;
        float press=range/unit;
        float life=landing.w;
        occlusion=exp(-1.92*press*press)*(1.-smoothstep(.714,.861,life));
        float rad=range-.995*unit;
        float age=life<.587?life-.033:life-.609;
        float ring=rad-age*3.1;
        float tail=rad-age*1.86;
        float envelope=smoothstep(-.031,.042,age)*(1.-smoothstep(.19,.557,age));
        vec2 ripple=center/max(range,.035)*envelope*smoothstep(.01,.19,press);
        float front=cos(ring*43.)*exp(-23.*ring*ring);
        float spray=sin(tail*79.)*exp(-13.*tail*tail);
        sl+=ripple*(.079*front+.047*spray);
        // Capillary waves are otherwise below the water grid resolution
        // under the macro lens. Their phases advance out of each drip.
        float wetPrint=1.-smoothstep(1.47,2.61,press);
        vec2 q=center+unit*vec2(.612,-.169);
        vec2 w=center-unit*vec2(.284,.591);
        vec2 fine=normalize(q+vec2(.0002))*sin(length(q)*92.-time*19.1);
        fine+=normalize(w+vec2(.0002))*cos(length(w)*104.-time*17.6);
        sl+=wetPrint*(fine*.036+capillary.xy*.017);
     }
     float fountainFoam=0.,fountainChurn=0.;
     vec2 jetOffset=p-merlion.xy;
     if(coastWater>.5&&abs(world.y)<.35&&dot(merlion.zw,merlion.zw)>.1&&dot(jetOffset,jetOffset)<36.){
       vec2 thrust=merlion.zw,right=vec2(-thrust.y,thrust.x);
       vec2 drift=vec2(dot(jetOffset,thrust),dot(jetOffset,right));
       vec2 pool=drift*vec2(mix(1.17,.59,smoothstep(-.3,1.9,drift.x)),1.15);
       float range=length(pool);
       float damping=(1.-smoothstep(1.25,4.7,range))*edge;
       float bubble=texture2D(detail,drift*vec2(1.14,1.49)-vec2(.278,-.017)*t).a;
       float threads=texture2D(detail,drift*vec2(.31,.71)-vec2(.096,.021)*t).r;
       float broken=smoothstep(.34,.72,bubble*.71+threads*.38);
       float front=range*11.7-t*5.1+.66*threads;
       float crestBand=.5+.5*cos(front);
       float rip=cos(front)*(1.-smoothstep(.12,.64,pixel));
       vec2 radial=normalize(jetOffset+vec2(.001));
       sl+=damping*(radial*(.057*rip+.104*bubble-.069)+.122*ripples);
       fountainChurn=damping*(.87-.34*smoothstep(.4,2.2,range));
       fountainFoam=damping*(broken*.56*(1.-smoothstep(.54,2.9,range))
                        +.55*exp(-2.65*range*range)+.19*crestBand*broken);
     }
     vec3 n=normalize(vec3(-sl.x,1.,-sl.y));
     vec3 r=reflect(view,n);
     float facing=clamp(dot(-view,n),.02,1.);
     float fresnel=.026+.85*pow(1.-facing,4.7);
     float undulate=-dot(sl,direction);
     float crossSlope=dot(sl,vec2(-direction.y,direction.x));
     float gradR=1.-smoothstep(7.,160.,d);
     vec2 puv=uvMirror.xy/uvMirror.w;
     vec2 bend=vec2(crossSlope,-undulate)*vec2(.097,.282)*(.63+.37*nearby)*(1.-palawan*.5);
     vec2 projected=puv+bend;
     vec2 limitUV=clamp(projected,.003,.997);
     float radius=mix(.00135,.0032,nearby)+.0017*sgRain;
     vec2 spread=vec2(.33,1.)*radius;
     float rim=max(abs(projected.x-.5),abs(projected.y-.5));
     float valid=mirror*(1.-step(.42,abs(world.y-surfaceOrigin.y)))*(1.-smoothstep(.45,.5,rim))*
                 (1.-smoothstep(490.,1100.,d));
     valid*=1.-fountainChurn*.61;
     if(landing.z>.0)valid*=.263+.737*smoothstep(.21,1.76,length(p-landing.xy));
     vec3 incident=seaSky(r);
     if(valid>.001){
       vec3 mirrorCol=(texture2D(tDiffuse,clamp(limitUV+spread,.003,.997)).rgb+
                       texture2D(tDiffuse,clamp(limitUV-spread,.003,.997)).rgb)*.5;
       incident=mix(incident,mirrorCol,valid);
     }
     vec3 l=sgSolar;
     float direct=max(0.,dot(n,l));
     float whiteLight=max(0.,dot(r,l));
     float broadL=pow(whiteLight,24.)*.32;
     float sharp=pow(whiteLight,174.)*2.7;
     float highlight=(broadL+sharp)*(1.-smoothstep(.16,1.62,pixel));
     float silt=.89+.14*crest.a+.18*wavePeak;
     vec3 basin=vec3(.031,.085,.069);
     vec3 strait=vec3(.029,.124,.121);
     vec3 scatter=mix(basin,strait,exposed)*silt;
     float lake=smoothstep(.5,2.,world.y);
     scatter=mix(scatter,vec3(.038,.083,.062)*silt,lake);
     scatter=mix(scatter,vec3(.078,.217,.175),palawan*.7);
     // Absorption along the view ray hides the silty bed at grazing angles.
     // At the bank the shorter path reveals green-brown suspended sediment.
     float clear=exp(-max(0.,depth)*(.66+.53*exposed)/(.36+.64*incidence));
     vec3 bed=vec3(.116,.124,.076)*(.84+.3*crest.a);
     vec3 body=mix(scatter,bed,clear*.78*coastWater);
     body*=.78+.24*direct+.15*wavePeak+undulate*.52;
     body*=1.-bank*.18;
     body*=(.064+.936*sgDay)*(1.-sgRain*.33);
     body=mix(body,vec3(.036,.027,.03),sgDusk*.42);
     float reflectance=(.14+fresnel*.77)*mix(.56,1.,edge);
     vec3 reflectionTint=mix(vec3(.89,.94,.94),vec3(.77,.83,.79),sgDay*(1.-sgDusk));
     vec3 col=mix(body,incident*reflectionTint,reflectance);
     col+=vec3(.072,.126,.118)*dot(ripples,direction)*sgDay*(.48+.52*edge);
     // Long reflected lamps at grazing angles, limited to pixels where
     // the reflected camera sees actual light in the opposite bank.
     if(sgNight>.01&&valid>.01){
       vec3 band=vec3(.0);
       float foot=.00186+.0091*gradR;
       for(int i=-3;i<=3;i++){
         float k=float(i);
         vec2 tap=limitUV+vec2(.00022*k,foot*k);
         vec3 beam=texture2D(tDiffuse,clamp(tap,.001,.999)).rgb;
         float gain=smoothstep(.046,.254,dot(beam,vec3(.24,.64,.12)));
         band+=min(beam,vec3(2.8))*gain*exp(-.195*k*k);
       }
       col+=band*valid*sgNight*.064*(.791+.196*capillary.r);
     }
     col*=1.-occlusion*.43;
     col+=sgSunTint*sgDirect*highlight*(.16+.64*fresnel);
     float track=clamp(dot(l.xz,direction),0.,1.);
     float sunset=smoothstep(.16,.61,wavePeak*1.76+.24*undulate)*sgDusk*sgDirect;
     col+=sgSunTint*(.43+1.22*sunset)*pow(track,68.)*(.031+.212*sunset)*sgDirect;
     float white=smoothstep(.48,.86,wavePeak*1.61+seaSlope.z)*smoothstep(.40,.91,crest.a);
     float foam=clamp(splash+white*exposed*.13*detailFade,0.,.84);
     col=mix(col,vec3(.60,.728,.695)*(.082+.918*sgDay),foam);
     col=mix(col,vec3(.83,.90,.85)*(.092+.908*sgDay),min(.83,fountainFoam));
     float mist=.00000035*d*d/(1.+.015*max(0.,d-83.));
     col=mix(col,sgAir,1.-exp(-mist-sgHaze*sgHaze*d*d));
     col=mix(col,openWater(view),smoothstep(2700.,7950.,d));
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`
 }})
 // At least 7 km in every direction, beyond the visible water detail.
 // Keep the full survey in CPU memory for collisions and land queries.
 const chart=rasterWindow(sg.dem,W,H,sg.compact||sg.software?2048:Infinity)
 const depth=new T.DataTexture(chart.data,chart.width,chart.height,T.RedFormat)
 const area=sea.material.uniforms.chartArea.value
 area.set(X-4,Z-4,chart.width*8,chart.height*8)
 depth.magFilter=depth.minFilter=T.LinearFilter;depth.needsUpdate=true
 sg.landing=sea.material.uniforms.landing.value
 sea.material.uniforms.chart.value=depth
 Object.assign(sea.material.uniforms,weatherUniforms(sg))
 sea.material.uniforms.daylight.value=plate('sky')
 sea.material.uniforms.windField.value=windSpectrum()
 sea.material.uniforms.time=tideClock
 sea.material.uniforms.detail.value=waterDetail()
 sea.rotation.x=-Math.PI/2;sea.renderOrder=1;sea.name='Sea • tidal shelf'
 const raised=sg.lakes?reservoirWater(scene,sg,sea.material):null
 const reflect=sea.onBeforeRender
 sea.onBeforeRender=function(renderer,...args){
   // Lite mode keeps the same shallows and waves without a second scene pass.
   const cam=args[1].position
   if(!this.tideFocus||this.tideFocus.distanceToSquared(cam)>169){
    this.tideFocus=cam.clone()
    this.coastal=Math.hypot(cam.x,cam.z)<340
    for(let i=0;!this.coastal&&i<6;i++)for(let j=0;j<16;j++){
     const r=6+i*i*5.8
     if(sg.land(cam.x+Math.sin(j*.393)*r,cam.z+Math.cos(j*.393)*r)<0){this.coastal=true;break}
    }
   }
   const shoreline=this.coastal&&cam.y<80&&cam.y>-.2
   this.material.uniforms.shoreEnabled.value=+shoreline
   if(shoreline)shore.update(cam.x,cam.z)
   const high=!sg.poolProbe&&renderer.shadowMap.enabled&&cam.y<280&&(this.coastal||this.position.y>0)
   this.material.uniforms.mirror.value=high?1.-T.MathUtils.smoothstep(cam.y,154,279):0
   if(high){
    if(raised)raised.root.visible=false
    try{reflect.call(this,renderer,...args)}finally{if(raised)raised.root.visible=true}
   }
 }
 scene.add(sea)
 return (t,camera)=>{
  if(camera){
    const {x,z}=camera.position
    if(chart.move((x-X)/8,(z-Z)/8)){
      area.x=X-4+chart.x*8
      area.y=Z-4+chart.y*8
      depth.needsUpdate=true
    }
    const stage=raised?.update(camera.position)??0
    sea.position.set(Math.round(camera.position.x*4)/4,stage,Math.round(camera.position.z*4)/4)
    sea.material.uniforms.surfaceOrigin.value.copy(sea.position)
  }
  sea.material.uniforms.time.value=t
 }
}
