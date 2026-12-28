import * as T from 'three'
import {cabinShader} from './cars-cabin.js'
import {wiperShader} from './wiper-geometry.js'

// All cars see the same sun, street and windows as the foreground glass.
// Windshield, paint and brightwork each keep their own Fresnel response.
export function finish({fragment,bind},signs,driver=null,pane=false){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.name='Fleet • baked enamel / solar film / brightwork'
 if(pane){
   m.transparent=true;m.depthWrite=false
   m.forceSinglePass=true
   m.name='Fleet • laminated safety glass'
 }
 if(driver){m.defaultAttributeValues={door:[0]};m.defines={...m.defines,PLAYER_CAR:1}}
 m.customProgramCacheKey=()=>driver?pane?'car-window': 'car-rig':'car-traffic'
 m.onBeforeCompile=shader=>{
   if(driver)Object.assign(shader.uniforms,driver)
   bind(shader)
   shader.uniforms.registration={value:signs}
   shader.uniforms.signPitch={value:64/signs.image.height}
   shader.vertexShader=`
      varying vec3 worldBlock;
      varying float facadeShade;
      attribute vec4 pivot;
      attribute vec3 treatment;
      #ifdef USE_INSTANCING
        attribute vec4 paint;
        attribute vec4 drive,springLoad;
        attribute vec2 fleet;
      #else
        attribute float door;
        uniform vec4 hinge;
        uniform vec4 paint,drive,springLoad;
        uniform vec2 fleet,steering;
        uniform float wheelTurn,axleSpan;
        ${wiperShader}
      #endif
      varying vec4 vc;
      varying float brokenPane;
      varying vec3 cabinPoint;
      varying vec4 trim;
      varying vec2 lamps;
      mat2 axleRotation(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      vec3 turnAxle(vec3 p,bool normalOnly){
        if(pivot.w>3.5){
          #ifdef PLAYER_CAR
            return wiper(p,normalOnly);
          #else
            return p;
          #endif
        }
        #ifdef PLAYER_CAR
          if(pivot.w>2.5){
            // Rotation about the tilted steering column. The skeleton
            // receives this same angle and tilt through driverRig.
            vec3 axis=vec3(0.,steering);
            float c=cos(wheelTurn),s=sin(wheelTurn);
            return c*p+(1.-c)*axis*dot(axis,p)+s*cross(axis,p);
          }
        #endif
        if(pivot.w>.5){
           if(pivot.w<1.||fract(pivot.w)<.2)p.yz=axleRotation(-drive.x)*p.yz;
           if(pivot.w>1.5){
             float a=drive.y;
             #ifdef PLAYER_CAR
               float k=tan(a);
               a=atan(k,1.-k*pivot.x/axleSpan);
             #endif
             p.xz=axleRotation(a)*p.xz;
           }
        }
        return p;
      }
    `+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       objectNormal=turnAxle(objectNormal,true);
       #ifdef PLAYER_CAR
         if(door*hinge.w>0.)objectNormal.xz=axleRotation(-hinge.w)*objectNormal.xz;
       #endif
     `)
    .replace('#include <begin_vertex>',`
       #include <begin_vertex>
       if(pivot.w>.5)transformed=turnAxle(position-pivot.xyz,false)+pivot.xyz;
       #ifdef PLAYER_CAR
         if(door*hinge.w>0.){
           vec2 pivotXZ=vec2(door*hinge.x,hinge.z);
           transformed.xz=pivotXZ+axleRotation(-hinge.w)*(transformed.xz-pivotXZ);
         }
       #endif
       #if defined(USE_INSTANCING) || defined(PLAYER_CAR)
         if(pivot.w>.5&&pivot.w<2.5){
           vec2 load=pivot.x<0.?springLoad.xy:springLoad.zw;
           transformed.y+=pivot.w>1.5?load.x:load.y;
         }
       #endif
       if(pivot.w<-.5){
         transformed.z+=pivot.z*fleet.y*.524;
         transformed.x-=fleet.y*.069;
       }
       vc=paint;cabinPoint=position;
       brokenPane=0.;
       if(paint.w>1.){
         float stage=floor(paint.w/1024.);
         if(pivot.w>.5&&pivot.w<2.5){
           // Middle pivots use .75, rear pivots 1 and steering pivots 2.
           float tyre=(pivot.x<0.?1.:2.)*(pivot.w<1.?16.:pivot.w>1.5?1.:4.);
           if(mod(floor(paint.w/tyre),2.)>.5){
             transformed.y*=.72;
             transformed.z=pivot.z+(transformed.z-pivot.z)*.89;
           }
         }
         if(treatment.x>1.5&&treatment.x<2.5){
           float pane=abs(normal.x)>abs(normal.z)?(position.x<0.?2.:4.):(position.z<0.?1.:8.);
           brokenPane=mod(floor(paint.w/(64.*pane)),2.);
         }
         if(stage>1.5&&pivot.w<.5){
           float nose=smoothstep(.8,2.1,-position.z);
           transformed.y-=nose*(stage-1.)*.042*min(1.,position.y);
           transformed.z+=nose*(stage-1.)*.037;
         }
         if(stage>3.5)transformed.y*=.83;
       }
       vec4 carPosition=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         carPosition=instanceMatrix*carPosition;
       #endif
       worldBlock=(modelMatrix*carPosition).xyz;
       facadeShade=-8.;
       trim=vec4(treatment,fleet.x);
       lamps=vec2(drive.z,max(0.,sign(position.x)*drive.w));
     `)
   shader.fragmentShader=fragment+`
      uniform sampler2D registration;
      uniform float signPitch;
      #ifdef PLAYER_CAR
        uniform sampler2D dashboard,rearFeed;
        uniform vec4 reverseLens,drive;
        uniform float mirrorLive,reverseMode;
        // Intersect the reversing lens ray with the car's contact plane.
        // Signed offset from the circle through the rear axle, evaluated
        // without 1/curvature so a centred steering wheel is well-defined.
        vec3 bumperCamera(vec2 uv){
          vec3 rear=texture2D(rearFeed,vec2(.5*(1.-uv.x),(168.+288.*uv.y)/456.)).rgb;
          rear*=1.035+sgNight*.77;
          vec2 ndc=uv*2.-1.;
          float py=ndc.y*(2./3.);
          float h=reverseLens.y/max(.035,.5-py);
          vec2 pos=vec2(h*ndc.x*1.32507732,h*(1.+.5*py));
          float depth=pos.y;
          pos.y+=reverseLens.w;
          float k=tan(drive.y)/reverseLens.z;
          float side=(2.*pos.x-k*dot(pos,pos))/(1.+length(vec2(1.-k*pos.x,k*pos.y)));
          float edge=abs(side)-reverseLens.x;
          float strip=abs(edge);
          float bands=min(min(abs(depth-.55),abs(depth-1.14)),abs(depth-2.09));
          float line=min(strip,max(bands,abs(edge+.132)-.139));
          float aa=clamp(fwidth(line)*.58,.009,.103);
          float nearBar=1.-smoothstep(.022,.058,abs(depth-.55));
          float mask=smoothstep(.17,.32,depth)*(1.-smoothstep(2.94,3.06,depth));
          float alpha=mask*max(nearBar*(1.-smoothstep(-.02,.04,edge)),1.-smoothstep(.012,.037+aa,line));
          vec3 ink=depth<.796?vec3(1.35,.041,.026):depth<1.62?vec3(1.23,.724,.061):vec3(.039,.995,.416);
          return mix(rear,ink,.818*alpha);
        }
        uniform float driverEye;
      #endif
      varying vec4 vc;
      varying float brokenPane;
      varying vec3 cabinPoint;
      varying vec4 trim;
      varying vec2 lamps;
    `+shader.fragmentShader
    .replace('#include <color_fragment>',`
       #include <color_fragment>
       float part=trim.x;
       if(brokenPane>.5)discard;
       if(part>.5&&part<1.5)diffuseColor.rgb*=vc.rgb;
       if(part>6.5&&part<7.5){
         float row=floor(trim.z);
         float plate=floor(trim.w+.001),u=trim.y;
         if(row<1.5){
           if(plate>10.5){u=u*.5+.5*row;row=43.+plate;}
           else row=9.+row*11.+plate;
         }
         else if(row==31.)row+=floor(fract(trim.w)*8.+.05);
         vec4 label=texture2D(registration,vec2(u,(row+fract(trim.z))*signPitch));
         if(label.a<.231)discard;
         diffuseColor.rgb=label.rgb;
       }
     `)
    .replace('#include <opaque_fragment>',`
       if(part>.5&&part<3.5){
         vec3 V=normalize(vViewPosition);
         vec3 ray=inverseTransformDirection(reflect(-V,normal),viewMatrix);
         vec3 n=inverseTransformDirection(normal,viewMatrix);
         float grazing=1.-clamp(dot(V,normal),.0,1.);
         float fresnel=pow(grazing,4.5);
         float d=length(vViewPosition);
         float footprint=length(fwidth(ray));
         float surfaceRoughness=part>2.5?trim.y:part>1.5?.075:.145;
         float rough=min(.85,surfaceRoughness+footprint*1.24);
         float lum=clamp(dot(reflectedLight.directDiffuse,vec3(.21,.715,.075))
           /max(.003,dot(diffuseColor.rgb,vec3(.21,.715,.075))),.0,1.);
         float top=smoothstep(.13,1.,n.y),wet=sgWet*(.46+.54*top);
         vec3 street=reflectedGlazing(ray,worldBlock,d,.5);
         float altitude=smoothstep(-.38,.0,ray.y);
         vec3 asphalt=vec3(.047,.052,.053)*(.116+.884*sgDay);
         float indoor;
         vec3 env=deckReflection(mix(asphalt,street,altitude),worldBlock,ray,rough,indoor);
         env*=1.-.27*(1.-smoothstep(.17,.78,cabinPoint.y))*(1.-altitude);
         float hs=clamp(dot(sgSolar,ray),.0,1.);
         float sharp=mix(582.+67.*wet,45.,rough);
         vec3 sun=sgSunTint*sgDirect*(pow(hs,sharp)*min(1.53,sharp*.004)
                    +pow(hs,27.)*.092)*smoothstep(.021,.344,lum)*(1.-indoor);
         if(part<1.5){
           float sheen=.042+.044*wet+.49*fresnel+.027*indoor;
           float pigment=.035+.052*min(1.,vc.a);
           vec3 baseReflection=vc.rgb*pigment*(.73+.27*top);
           float belt=smoothstep(.19,.92,cabinPoint.y);
           outgoingLight=outgoingLight*(1.-sheen)*mix(.82,1.,belt)
             +env*(sheen+baseReflection)*mix(.75,1.,belt)+sun*(.59+vc.rgb*.18);
         }else if(part<2.5){
           // Slightly cooler solar film. Keep the base luminance to let
           // inset frames, pillars and cabin shading read through the sky.
           float band=smoothstep(.86,1.5,cabinPoint.y);
           float sheen=.088+.072*band+.58*fresnel+.074*wet;
           vec3 interior=outgoingLight*vec3(.487,.634,.721);
           interior+=vec3(.003,.004,.006)*(.22+.78*sgDay);
           outgoingLight=interior*(1.-sheen)+env*vec3(.85,.981,1.044)*sheen+sun*.193;
           #ifdef PLAYER_CAR
             float inside=driverEye;
             float dark=1.-smoothstep(-.027,.243,cabinPoint.z);
             float coat=.632-.137*dark+.32*fresnel;
             diffuseColor.a=mix(coat,.056+fresnel*.252,inside);
             outgoingLight=mix(interior*.49+env*vec3(.78,.91,.98)*sheen+sun*.35,
               vec3(.012,.024,.037)*sgDay+interior*.3,inside);
           #endif
         }else {
           vec3 metal=vec3(.058)+sqrt(diffuseColor.rgb)*.73;
           float gain=mix(1.,.68,rough);
           outgoingLight=outgoingLight*.29+(env*gain+sun)*mix(metal,vec3(.94),fresnel*.71);
         }
       }
       if(lamps.x>=-.05){
         // Bus and truck meshes leave U unassigned on their simple lamps.
         if(part>3.5&&part<4.5)outgoingLight+=trim.y>0.
           ? vec3(.53,.011,.004)*trim.y*(.035+.47*sgNight+lamps.x*2.75)
           : vec3(.241,.007,.003)*(.447+lamps.x*5.137);
         if(part>4.5&&part<5.5)outgoingLight+=trim.y>0.
           ? vec3(.66,.77,.87)*trim.y*(.52+2.66*sgNight+.98*sgRain)
           : vec3(.515,.572,.658)*(.839+4.266*sgNight+1.65*sgRain);
       }
       if(lamps.x>=-.05&&part>5.5&&part<6.5)outgoingLight+=vec3(1.791,.452,.013)*lamps.y;
       #ifndef PLAYER_CAR
         if(lamps.x>1.09&&part>11.5&&part<12.5)outgoingLight+=vec3(1.51,1.496,1.37);
       #endif
       if(part>6.5&&part<7.5&&((trim.z>=2.&&trim.z<4.)||(trim.z>=31.&&trim.z<38.)))outgoingLight+=diffuseColor.rgb*.728;
       // The vestibule lights are live while the sliding doors open.
       // Use local coordinates so the wash stays on the internal steps.
       if(part>13.5&&part<14.5)outgoingLight+=diffuseColor.rgb*vec3(.88,.953,1.)*(.16+.612*sgNight)*(1.-.397*smoothstep(-.97,.883,cabinPoint.x));
       if(part>14.5&&part<15.5)outgoingLight+=diffuseColor.rgb*(.872+.161*sgNight);
       if(part>8.5&&part<11.5){
         vec3 V=normalize(vViewPosition);
         vec3 ray=inverseTransformDirection(reflect(-V,normal),viewMatrix);
         vec3 sky=reflectedGlazing(ray,worldBlock,length(vViewPosition),.43);
         outgoingLight=sky*vec3(.624,.706,.766)+outgoingLight*.11;
         #ifdef PLAYER_CAR
           if(mirrorLive>.5){
             vec2 uv=clamp(trim.yz,.004,.996);
             uv.x=(1.-uv.x)*(part<9.5?.5:.25)+(part<9.5?.0:part<10.5?.5:.75);
             uv.y*=168./456.;
             vec3 reflection=texture2D(rearFeed,uv).rgb;
             outgoingLight=reflection*vec3(.77,.855,.902)*(1.+sgNight*.78)+vec3(.004,.006,.009);
           }
         #endif
       }
       #ifdef PLAYER_CAR
         if(part>11.5&&part<12.5)outgoingLight+=reverseMode*vec3(1.51,1.496,1.37);
         if(part>7.5&&part<8.5){
            vec3 screen=texture2D(dashboard,vec2(trim.y,trim.z*.5)).rgb;
            outgoingLight=screen*(.49+.624*sgDay)+outgoingLight*.105;
            if(trim.z>1.&&reverseMode>.5&&mirrorLive>.5)outgoingLight=bumperCamera(clamp(vec2(trim.y,trim.z-1.),.005,.995));
         }
       #endif
       ${cabinShader}
       if(vc.a>1.){
         float stage=floor(vc.a/1024.);
         float ash=.5+.5*sin(dot(cabinPoint,vec3(8.3,11.7,7.4))+sin(cabinPoint.z*17.));
         if(stage>3.5){
           outgoingLight=vec3(.049,.041,.037)*(.42+.58*ash)*(.2+sgDay*.8)+outgoingLight*.046;
         }else if(part>.5&&part<1.5){
           outgoingLight*=1.-(.035+.064*ash)*stage;
         }
       }
       #include <opaque_fragment>
    `)
 }
 return m
}
