// Detailed civic monuments are modelled in Blender. The game reads the
// actual triangle stream, retaining the authored silhouettes, flutes,
// window rebates, letters and mouldings. No facade photographs are used.
import * as T from 'three'
import {burnish,gilding} from './gelam-light.js'
import {surveyBounds} from '../../../../src/models/structures/buffer.js'
import {roomLight,unitCoordinates} from '../../world/room.js'
import {stoneTextures,finishVertex,finishFragment,finishesReady} from '../../render/finishes.js'
import {campbell} from './little-india.js'
import {laneGlazing} from './baoli-glass.js'
import {victoriaClock} from './victoria.js'
import {monumentSites,fullertonName} from '../bay/monuments.js'
import {oldMarket} from './pagoda.js'
import {canopyShading} from './raffles-planters.js'
import {shophouses} from '../../world/shops.js'
import {inflate} from '../../../../src/engine/archive.js'
import {monumentAssets} from './monument-assets.js'
import fullerton from '../../art/sg-heritage/fullerton.gz'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from '../buildings/glass.js'
import {t} from '../messages.js'

export function conservation(sg){
 const scans=stoneTextures()
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:0})
 material.defaultAttributeValues={sgPanel:[0,0,0,0],sgCentre:[0,0]}
 material.name='Heritage • granite, glass, teak, bronze'
 material.onBeforeCompile=s=>{
  blockUniforms(s,sg);Object.assign(s.uniforms,scans)
  s.vertexShader=blockVertex+'\nuniform float sgTime;attribute float finish;attribute vec4 sgPanel;attribute vec2 sgCentre;varying vec2 panelOrigin;varying vec4 framed;varying float finishId;varying vec3 sitePosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinishId=finish;framed=sgPanel;panelOrigin=sgCentre;'+blockWorld+finishVertex+`
    // Only the suspended web moves. Anchor blocks, piers and the two
    // observation towers belong to the same asset but remain stationary.
    if(worldBlock.x< -6671.&&worldBlock.z>2909.&&worldBlock.z<2979.){
      vec2 local=worldBlock.xz-vec2(-6673.625,2913.125);
      float b=dot(local,vec2(-.720268,.693696));
      float u=dot(local,vec2(.693696,.720268));
      if(b>.01&&b<89.376&&abs(u)<1.657){
         float tension=sin(b*.035151)*(1.-smoothstep(.897,1.048,abs(u)));
         float roll=.029*sin(1.134*sgTime+.079*b)+.016*sin(1.761*sgTime-.11*b);
         float dy=.017*sin(1.621*sgTime-.042*b)+.009*sin(.883*sgTime+.079*b);
         vec3 shift=vec3(.693696*roll,dy,.720268*roll)*tension;
         transformed+=shift/length(modelMatrix[0].xyz);worldBlock+=shift;
      }
    }
    if(abs(finish-18.)<.4){
      float t=sgTime;
      vec2 st=sitePosition.xz-vec2(40.4144,27.10335);
      float freeEdge=clamp(dot(st,vec2(.4311,-.90229))*.469,.0,1.);
      float phase=freeEdge*7.13-3.043*t+.478*sitePosition.y;
      float billow=(.144*sin(phase)+.077*sin(phase*1.53-1.71*t)+.043*sin(phase*2.331-1.91*t))*freeEdge;
      transformed+=vec3(.901*billow,.044*freeEdge*sin(phase*1.211),.432*billow)/length(modelMatrix[0].xyz);
    }
  `)
  s.fragmentShader=blockFragment+roomLight+'\nvarying vec4 framed;varying vec2 panelOrigin;uniform sampler2D tile,relief,ashlar,joints,sgLawn;varying vec3 sitePosition; varying float finishId;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    bool enamel=abs(finishId-12.)<.4;
    bool epoxy=abs(finishId-11.)<.4;
    bool ribbed=abs(finishId-10.)<.4;
    bool coating=abs(finishId-9.)<.4;
    bool glazing=coating||abs(finishId-1.)<.4||abs(finishId-6.)<.4;
    bool gilded=abs(finishId-24.)<.4;
    bool copper=abs(finishId-2.)<.4||ribbed||gilded;
    bool marble=abs(finishId-15.)<.4;
    bool shrubs=abs(finishId-17.)<.4;
    bool ravenala=abs(finishId-19.)<.4;
    roughnessFactor=enamel?.177:glazing?.159:copper?.336:finishId>2.5?.61:.813;
    vec3 globalNormal=normalize(inverseTransformDirection(normalize(vNormal),viewMatrix));
    float fleck=surfaceFleck(worldBlock,globalNormal);
    float ambience=exposureAbove(worldBlock);
    // Short AO is embedded in the stone mesh. Deep architectural shade
    // uses a pale indirect bounce from the opposing painted walls.
    float bounce=1.34-.32*max(0.,dot(globalNormal,sgLightDir));
    diffuseColor.rgb*=mix(.98,1.,smoothstep(.5,7.5,worldBlock.y))*mix(1.,ambience,.32);
    if(!glazing)diffuseColor.rgb*=vec3(1.04,1.012,.974)*bounce;
    if(!glazing&&!copper){
      float grain=texture2D(sgGrain,vec2(dot(worldBlock.xz,vec2(.92,.74)),worldBlock.y)*vec2(.43,.755)).x;
      diffuseColor.rgb*=clamp(fleck*.61+.39+.151*(grain-.48),.685,1.24);
    }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    metalnessFactor=coating?.414:glazing?.19:ribbed?.418:copper?.68:finishId>2.5?.047:.003;
    if(abs(finishId-20.)<.4){
      vec2 sward=worldBlock.xz;
      vec2 rot=mat2(.819,-.574,.574,.819)*sward;
      vec3 grain=texture2D(sgLawn,rot*.426).rgb;
      vec3 irregular=texture2D(sgLawn,sward*.252).rgb;
      float tuft=dot(mix(grain,irregular,.243),vec3(.24,.67,.09));
      float dry=texture2D(sgGrain,rot*.045).r;
      float stripe=dot(sward,vec2(.985,-.1737));
      float patches=texture2D(sgLawn,rot*.0181).g;
      float mow=1.-.083*smoothstep(-.79,.83,sin(stripe*2.08+.128*sin(rot.y*.74)));
      vec3 field=mix(vec3(.021,.047,.009),vec3(.134,.224,.058),smoothstep(.023,.416,tuft));
      diffuseColor.rgb=mix(diffuseColor.rgb,field*mow*(.599+.669*dry+.567*patches)*vec3(.987+patches*.429,1.014+.149*patches,1.157),.938);
      roughnessFactor=.813;
    }
    if(abs(finishId-21.)<.4&&abs(globalNormal.y)<.2){
      // Recessed limestone registers, resolved only when the pitch of
      // individual incisions covers several pixels.
      vec2 p=vec2(dot(sitePosition.xz,vec2(-.1227,-.99244)),sitePosition.y);
      vec2 uv=p*vec2(6.93,16.702);
      float x=uv.x+lot(vec2(floor(uv.y),.23))*.371;
      float cw=fwidth(uv.y);
      float range=1.-smoothstep(.16,.593,cw);
      float line=1.-smoothstep(.043,.137+cw,abs(fract(uv.y)-.5));
      float block=smoothstep(.043,.119,fract(x))*(1.-smoothstep(.734,.99,fract(x)));
      float tooth=lot(floor(vec2(x*11.,uv.y)));
      diffuseColor.rgb*=.963+range*(.031-.482*line*block*(.336+.827*tooth));
      roughnessFactor=.689;
    }
    if(marble){
      vec2 q=vec2(dot(sitePosition.xz,vec2(.56034,-.828263)),dot(sitePosition.xz,vec2(.828263,.56034)));
      float bend=texture2D(sgGrain,q*.128).g;
      float veins=texture2D(sgGrain,(q+bend*.216)*vec2(.537,.168)).r;
      diffuseColor.rgb*=.977+.368*(veins-.5)+.247*(bend-.5);
      roughnessFactor=.163+.12*(veins-.5);
    }
    if(shrubs||ravenala){
      float nearDetail=1.-smoothstep(24.,121.,length(cameraPosition-worldBlock));
      vec2 seed=vec2(dot(worldBlock.xz,vec2(.71,.27)),dot(worldBlock.yz,vec2(1.32,1.18)));
      if(globalNormal.y>.796)seed=worldBlock.xz;
      float tuft=texture2D(sgGrain,seed*.236).g;
      float tips=texture2D(sgGrain,seed*1.063).g;
      float plant=texture2D(sgGrain,seed*.0494).g-.5;
      diffuseColor.rgb*=clamp(1.+1.867*plant+(.5+.48*nearDetail)*(1.376*(tuft-.5)+1.35*(tips-.5))*(ravenala?.167:1.),.432,1.531);
      diffuseColor.rgb*=vec3(1.018+plant*.431,1.09+plant*.614,1.021);
      roughnessFactor=ravenala?.398:.761;
    }
    if(epoxy){
      // Trowel marks and broad tyre wear seen in the parking aisle.
      vec2 st=vec2(dot(sitePosition.xz,vec2(.529318,-.848424)),dot(sitePosition.xz,vec2(.848424,.529318)));
      vec2 grit=texture2D(sgGrain,st*.176).rb;
      float mottling=texture2D(sgGrain,st*.076+.341).b;
      float bend=length((st-vec2(5.338,36.)));
      float tracks=(1.-smoothstep(.094,.42,abs(abs(bend-6.848)-.858))) * smoothstep(34.,39.,st.y);
      float wheelMark=1.-smoothstep(.088,.461,abs(abs(abs(st.x-5.348)-6.75)-.868));
      tracks=max(tracks,wheelMark*(1.-smoothstep(36.,40.,st.y)));
      diffuseColor.rgb*=clamp(.97+.37*(mottling-.5)+.38*(grit.y-.5)-tracks*(.087+.145*grit.x),.59,1.32);
      roughnessFactor=.412+.28*(grit.y-.5)+.073*tracks;
    }
    if(ribbed){
      // Integrate a rolled edge plus the shallow shadow in each groove.
      // Once the pitch falls below two pixels resolve the average finish.
      float u=worldBlock.y*11.1111111;
      float coverage=1.-smoothstep(.155,.512,fwidth(u));
      float groove=cos(6.2831853*u);
      diffuseColor.rgb*=.966+(.116*groove-.088*smoothstep(.582,.912,-groove))*coverage;
      roughnessFactor=.465;
    }`)
    .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 fw=globalNormal*globalNormal;fw*=fw;
    fw/=max(.001,fw.x+fw.y+fw.z);
    vec3 stoneP=worldBlock*(abs(finishId-3.)<.4?vec3(.87,.151,.87):vec3(.652));
    vec3 av=texture2D(sgGrain,stoneP.zy).rgb-.502;
    vec3 bv=texture2D(sgGrain,stoneP.xz).rgb-.502;
    vec3 cv=texture2D(sgGrain,stoneP.xy).rgb-.502;
    vec3 ripple=fw.x*vec3(0.,av.y,av.x)+fw.y*vec3(bv.x,0.,bv.y)+fw.z*vec3(cv.x,cv.y,0.);
    ripple-=globalNormal*dot(ripple,globalNormal);
    float grit=gilded?.024:glazing?.009:copper?.094:marble?.034:shrubs?.726:ravenala?.167:finishId>4.5?.316:.647;
    float hill=dot(fw,vec3(av.z,bv.z,cv.z));
    diffuseColor.rgb*=1.+hill*grit*1.563;
    normal=normalize(normal+mat3(viewMatrix)*ripple*grit);
    roughnessFactor=clamp(roughnessFactor+hill*.761*grit,.11,.948);${finishFragment}`)
    .replace('#include <opaque_fragment>',`
    vec2 hDelta=worldBlock.xz+vec2(3040.49942,2174.80863);
    vec2 loc=vec2(dot(hDelta,vec2(.56034,-.828263)),dot(hDelta,vec2(.828263,.56034)));
    bool hotel=abs(loc.x)<16.64&&loc.y< -4.266&&loc.y> -34.816&&worldBlock.y<18.32;
    if(abs(loc.x+.427)<4.37&&abs(loc.y+85.795)<10.13&&worldBlock.y>11.67&&worldBlock.y<12.978){
       vec2 pool=loc+vec2(.427,85.795);
       pool=vec2(pool.x*.999902+pool.y*.014,-pool.x*.014+pool.y*.999902);
       vec2 uv=pool;
       if(abs(globalNormal.y)<.41)uv=vec2(dot(pool,vec2(.998,1.01)),worldBlock.y);
       vec2 tile=uv*vec2(6.731,6.655)+.499;
       vec2 aa=clamp(fwidth(tile)*.65,vec2(.014),vec2(.64));
       vec2 joints=smoothstep(vec2(.023)-aa,.023+aa,abs(fract(tile+.5)-.5));
       float seam=(1.-joints.x*joints.y)*(1.-smoothstep(.092,.52,max(aa.x,aa.y)));
       vec2 ray=pool+vec2(sin(pool.y*3.5+sgTime*.847),cos(pool.x*3.643-sgTime*1.07))*.105;
       vec2 rip=sin(ray*11.38+vec2(.725,-.96)*sgTime+.897*cos(ray.yx*5.75-.593*sgTime));
       float beam=1.-smoothstep(.03,.23,abs(rip.x+rip.y+.319*sin(ray.y*6.841+sgTime)));
       float plate=lot(floor(tile));
       float grain=plate-.5;
       float fade=1.-smoothstep(13.,51.,length(worldBlock-cameraPosition));
       vec3 bed=outgoingLight*vec3(.419,.883,.919);
       vec3 glaze=mix(vec3(.465,.394,.697),vec3(.972,1.179,1.232),smoothstep(.141,.859,plate));
       vec3 cobalt=mix(vec3(.281,.251,.663),glaze,smoothstep(.04,.104,plate));
       bed*=mix(vec3(.718,.838,1.02),cobalt,1.-smoothstep(.123,.526,max(aa.x,aa.y)));
       bed*=1.+.331*beam*sgDirect*fade;
       bed+=seam*vec3(.024,.078,.081)*(.33+.67*sgDay);
       bed+=vec3(.012,.149,.193)*mix(vec3(.718,.838,1.02),cobalt,fade)*sgNight*(.778+.264*beam);
       outgoingLight=bed;
    }
    if(hotel){
       float lambert=dot(globalNormal,sgLightDir);
       float soft=clamp(.481+globalNormal.y*.17-.323*lambert,.29,.997);
       float wood=abs(finishId-3.)<.4?1.:0.;
       float art=abs(finishId-4.)<.4?1.:0.;
       vec3 paint=diffuseColor.rgb;
       if(copper)paint*=1.27;
       float d=length((loc-vec2(0.,-18.392))*vec2(.891,.697));
       vec3 fill=paint*vec3(1.,.821,.593)*(.092+.046*soft+.052*exp(-d*.262));
       outgoingLight=mix(outgoingLight*.738+fill*sgDay+paint*.056*sgNight,outgoingLight,art);
       if(glazing)outgoingLight*=.54;
    }
    if(ravenala){
       float back=clamp(dot(-globalNormal,sgSolar),0.,1.);
       outgoingLight+=vec3(.693,.691,.258)*diffuseColor.rgb*sgDirect*back;
    }
    if(glazing){
     vec3 e=normalize(worldBlock-cameraPosition);
     float graz=pow(1.-clamp(abs(dot(globalNormal,e)),0.,1.),4.);
     float dist=length(cameraPosition-worldBlock);
     vec3 R=reflect(e,globalNormal);
     vec2 sub=framed.xy/255.;
     vec2 panel=framed.zw*vec2(.125,.0625);
     vec3 U=normalize(vec3(globalNormal.z,.00001,-globalNormal.x));
     bool fitted=coating&&panel.y>.06&&abs(globalNormal.y)<.45;
     vec2 centre=fitted?floor(panelOrigin+.5)*.01:vec2(dot(sitePosition,U),sitePosition.y);
     vec2 seed=floor(centre*vec2(.1571,1.)+.331);
     float s=lot(seed);
     float feath=clamp((.0009+.00012*abs(dot(e,U)))*dist,.008,.53);
     if(fitted){
       // Bow across the whole glass unit, never one bend per triangle.
       vec2 t=sub*2.-1.;
       vec2 bendField=t*(1.-t.yx*t.yx);
       float bow=.0061+.00641*s;
       vec2 ripple=bow*bendField+.0057*vec2(lot(floor(centre+.4))- .5,s-.5);
       float fade=1.-smoothstep(92.,261.,dist);
       R=normalize(R+fade*(U*ripple.x+vec3(.0,ripple.y,.0)));
     }
     vec3 reflection=reflectedGlazing(R,worldBlock,dist,s);
     float tint=finishId>5.5?.38:.176;
     if(coating){
       float light=smoothstep(.028,.154,dot(diffuseColor.rgb,vec3(.25,.5,.25)));
       float vision=step(1.957,panel.y);
       float lobby=smoothstep(4.776,5.921,panel.y);
       tint=.239+.354*light;
       float d=smoothstep(.0,167.,dist);
       vec3 steel=mix(vec3(.63,.769,.943),vec3(.719,.863,1.119),light);
       steel*=.883+.144*s;
       reflection*=steel;
       if(fitted){
        float bias=lot(floor(centre+vec2(.25,.761)));
        if(vision>.5){
         vec2 size=vec2(clamp(panel.x,.923,5.1),min(4.63,panel.y));
         vec2 bay=vec2(sub.x*panel.x,sub.y*size.y);
         float group=floor(centre.x/1.51+.169);
         if(panel.x>5.84){
            size.x=panel.x/max(1.,floor(panel.x/4.587+.5));
            group+=floor(bay.x/size.x)*3.;
            bay.x=mod(bay.x,size.x);
         }else{
            bay.x+=mod(group,3.)*size.x;
            size.x*=3.;
         }
         vec2 roomID=vec2(floor(group/3.),floor(centre.y+.14));
         vec3 room=vec3(.012,.017,.025);
         if(dist<246.){
           room=bayInterior(bay/size,size,e,globalNormal,roomID,1.,lobby,feath);
           room*=mix(vec3(.808,.879,.971),vec3(1.,.968,.891),lobby);
         }
         float mask=1.-smoothstep(201.,246.,dist);
         float nightLease=smoothstep(.779,.856,lot(vec2(floor(roomID.x*.427),roomID.y)));
         vec3 horizon=vec3(.082,.078,.071)*sgNight*nightLease;
         outgoingLight=mix(.67*outgoingLight+horizon,room,mask*(.69+.167*sgNight));
         tint=.403+.166*light+.057*(bias-.5);
        }else{
         // The insulated panel in front of the slab never becomes lit.
         outgoingLight*=.593+.37*sgDay;
         tint=.317+.178*light;
        }
       }
     }
     if(hotel)reflection=mix(reflection,vec3(.342,.255,.157)*(.368+.661*sgDay),.919);
     outgoingLight=mix(outgoingLight,reflection*vec3(.83,.94,1.),min(.943,tint+.452*graz));
      if(!coating&&sgNight>.0){
        float bay=dot(worldBlock.xz,vec2(.616,.371));
        float glow=lot(floor(vec2(bay,.238*worldBlock.y))+.41);
        float hill=1.-smoothstep(74.,93.,length(worldBlock.xz+vec2(3778.,1733.)));
        float occupied=hill*smoothstep(4.1,8.7,worldBlock.y);
        outgoingLight+=occupied*sgNight*vec3(.534,.354,.149)*(.831+.17*glow);
        if(loc.y> -156.5&&loc.y<8.4&&abs(loc.x-32.)<88.){
          float along=dot(globalNormal.xz,vec2(.56034,-.828263));
          float row=abs(along)>.68?loc.y:loc.x;
          vec2 key=vec2(floor(row*.201+.53),floor((worldBlock.y-2.2)*.19));
          float lit=smoothstep(.29,.884,lot(key));
          float cream=(.54+.46*smoothstep(.26,.89,lot(key+.196)));
          outgoingLight+=sgNight*vec3(1.31,.777,.348)*(.013+.282*lit)*(hotel?.363:1.)*cream;
        }else outgoingLight+=sgNight*vec3(1.54,.827,.266)*(.031+.486*smoothstep(.481,.857,glow));
      }
    }else if(abs(finishId-14.)<.35&&globalNormal.y>.851){
      // Trace the ray through the real clerestory and low aisle windows.
      // Their horizontal pitch, sill, arch and springing match chijmes.py.
      // The chromatic wash lies on the floor and moves with the sun.
      vec2 U=vec2(-.563985,.825785),B=vec2(-.825785,-.563985);
      vec2 p=vec2(dot(sitePosition.xz,U)+.268,dot(sitePosition.xz,B));
      vec2 d=vec2(dot(sgSolar.xz,U),dot(sgSolar.xz,B));
      float s=sign(d.x);
      vec3 col=vec3(0.);
      for(int j=0;j<2;j++){
        bool high=j==1;
        float dt=(high?5.399:8.287)-s*p.x;
        float t=dt/max(.004,abs(d.x));
        float h=sitePosition.y+t*sgSolar.y;
        float v=p.y+t*d.y;
        float row=(v+2.29)/4.08;
        float x=(fract(row)-.5)*4.08;
        float r=high?1.028:.82;
        float sill=high?9.297:1.514,spring=high?10.979:4.31;
        float cap=high?1.219:1.328;
        float off=length(vec2(abs(x)/r,max(0.,h-spring)/cap));
        float f=clamp(.068+.0027*t,.05,.29);
        float edge=smoothstep(-f,f,min(min(h-sill,1.-off),min(v+2.193,26.11-v)));
        float mask=smoothstep(.019,.139,abs(x))*(1.-smoothstep(15.,28.,t));
        if(!high&&abs(p.x)<5.404){
          float post=(5.403-s*p.x)/max(.004,abs(d.x));
          float axis=p.y+post*d.y;
          float opening=1.-smoothstep(.8,.96,length(vec2((fract((axis+2.29)/4.08)-.5)*2.191,max(.0,sitePosition.y+post*sgSolar.y-5.27)/1.764)));
          mask*=opening;
        }
        float c=cos(5.25*x)*cos((h-sill)*4.243+floor(row));
        vec3 tint=mix(vec3(.074,.236,.582),vec3(.827,.157,.113),smoothstep(-.61,.72,c));
        tint=mix(tint,vec3(.978,.653,.175),smoothstep(.312,.73,abs(c)));
        col+=tint*edge*mask*.416;
      }
      outgoingLight+=col*sgDirect*smoothstep(.021,.214,sgSolar.y);
      vec3 viewRay=normalize(worldBlock-cameraPosition);
      if(viewRay.y<-.018){
         float travel=(6.956-worldBlock.y)/-viewRay.y;
         vec2 reflection=worldBlock.xz+viewRay.xz*travel+vec2(3346.,2226.);
         vec2 through=vec2(dot(reflection,U)+.268,dot(reflection,B));
         float w=(fract((through.y+2.221)/4.08+.5)-.5)*4.08;
         float blur=length(vec2(abs(through.x)-4.928,w*.738));
         outgoingLight+=vec3(.087,.065,.033)*(1.-smoothstep(.291,.834,blur))
            *smoothstep(-3.05,-2.69,through.y)*(1.-smoothstep(22.92,23.31,through.y))*(1.-.36*sgDay);
      }
      outgoingLight+=sgNight*diffuseColor.rgb*vec3(.362,.273,.16);
    }else if(enamel){
      vec3 eye=cameraPosition-worldBlock;
      vec3 ray=reflect(-normalize(eye),globalNormal);
      float back=smoothstep(-1.1,1.8,dot(globalNormal.xz,vec2(-3346.,-2226.)-worldBlock.xz));
      float hot=mix(.31+1.16*sgNight,1.23+2.69*sgDay,back);
      outgoingLight=diffuseColor.rgb*hot+outgoingLight*.45;
      outgoingLight+=vec3(.031,.041,.054)*sgDay*smoothstep(-.41,.672,ray.y)*(1.-back);
    }else if(abs(finishId-4.)<.4)outgoingLight+=diffuseColor.rgb*(.64+sgNight*1.489);
    else if(sgNight>.0){
      float monument=1.-smoothstep(220.,267.,length(worldBlock.xz+vec2(3366.,1433.)));
      monument=max(monument,1.-smoothstep(138.,163.,length(worldBlock.xz+vec2(3398.,1722.))));
      monument=max(monument,1.-smoothstep(41.,71.,length(worldBlock.xz+vec2(2564.91,3012.271))));
      monument=max(monument,1.-smoothstep(56.,108.,length(worldBlock.xz+vec2(3346.,2226.))));
      monument=max(monument,1.-smoothstep(39.,69.,length(loc-vec2(0.,-9.43))));
      // Stray light from roads and adjacent windows drops with height.
      // Leave upward-facing roofs, courtyard paving and planted beds to
      // the local lights and moon. Flooding them produces stripes from above.
      float height=1.-smoothstep(4.,46.,worldBlock.y);
      float wall=1.-smoothstep(.154,.645,globalNormal.y);
      float band=(.026+.136*height+.042*max(.0,-globalNormal.y))*wall;
      band*=.134+.866*smoothstep(2.29,2.731,worldBlock.y);
      if(shrubs||ravenala||abs(finishId-20.)<.4)band*=.217;
      if(abs(finishId-7.)<.4)band*=.112;
      vec3 spot=mix(vec3(.941,.455,.168),vec3(1.38,1.083,.784),monument*.984);
      // Recessed white floods sit beside the column bases on Beach Road.
      // Preserve the incised name on the cornice, even near full darkness.
      if(abs(loc.x)<23.6&&loc.y> -7.3&&loc.y<8.6){
         float pier=abs(mod(loc.x+2.081,4.162)-2.081);
         float wash=exp(-pier*pier*.844);
         float height=worldBlock.y-2.;
         band=(.086+(.122+.109*wash)*smoothstep(2.55,5.65,height)+.039*wash)*wall;
         spot=vec3(1.153,.943,.701);
      }
      outgoingLight+=sgNight*diffuseColor.rgb*spot*band*(.396+.729*monument)*(hotel?.232:1.);
      vec2 p=worldBlock.xz+vec2(3778.,1733.);
      float distance=length(p);
      if(distance<92.){
        vec2 wall=vec2(dot(p,vec2(.96587,-.25901)),dot(p,vec2(.25901,.96587)));
        float hill=1.-smoothstep(76.,92.,distance);
        float groove=abs(mod(wall.x-1.219,4.733)-2.366);
        float collimation=1.-smoothstep(.19,1.09,groove);
        float up=1.-smoothstep(.0,9.83,abs(worldBlock.y-15.61));
        float gate=(1.-smoothstep(13.,19.,abs(wall.x)))*smoothstep(28.44,33.87,wall.y);
        float facet=gate*collimation*.424*up;
        float glow=smoothstep(24.01,25.41,worldBlock.y)*(1.-smoothstep(28.58,30.45,worldBlock.y));
        float openings=1.-step(.4,abs(finishId-3.));
        outgoingLight+=sgNight*hill*diffuseColor.rgb*(facet*vec3(.87,.654,.426)+glow*vec3(.191,.143,.073)+openings*vec3(.184,.152,.087));
      }
    }
    ${gilding}
    if(abs(finishId-23.)<.4)outgoingLight=outgoingLight*.69+diffuseColor.rgb*vec3(1.,.865,.747)*(.154+sgNight*.659);
    #include <opaque_fragment>`)
 }
 return material
}
// Merge the radial normals of the hand-laid ropes and the individual
// chain links at each quantised vertex. Keep the hard-edged deck, 
// timberwork of the towers, nails and letterforms flat.
function strandNormals(pos,type,normal,vertex,n,world){
 const accum=new Float32Array(n*3)
 for(let j=0;j<type.length;j++){
    if((type[j]!==3&&type[j]!==5)||pos[j*3+2]>world*20.82){vertex[j]=-1;continue}
    const v=vertex[j]
    const i=j*3
    accum[v]+=normal[i];accum[v+1]+=normal[i+1];accum[v+2]+=normal[i+2]
 }
 for(let j=0;j<type.length;j++){
    const v=vertex[j]
    if(v<0)continue
    const i=j*3,x=accum[v],y=accum[v+1],z=accum[v+2]
    const len=Math.sqrt(x*x+y*y+z*z)
    if(len<61||(normal[i]*x+normal[i+1]*y+normal[i+2]*z)<len*33.7)continue
    const a=127/len
    normal[i]=Math.round(x*a);normal[i+1]=Math.round(y*a);normal[i+2]=Math.round(z*a)
 }
}
// Most triangle corners have a unique colour, edge normal or finish. Keep
// the centimetres already present in the archive and transform the group
// once, avoiding a second 32-bit position array for every detailed wall.
export async function unroll(bytes,compact=false,detailOnly=false){
 const a=new Uint8Array(await inflate(bytes)),dv=new DataView(a.buffer)
 let k=a.indexOf(10)
 const meta=JSON.parse(new TextDecoder().decode(a.subarray(0,k++)))
 const layers=[]
 const intensity=Array.from({length:256},(_,i)=>Math.round(255*(i<11?i/3294.6:((i/255+.055)/1.055)**2.4)))
 for(const [band,n,tri] of meta.batches){
  if(detailOnly&&!band){
    k+=n*6+tri*(n<65536?10:16)
    continue
  }
  const micro=band===4,level=micro?3:band
  const Unit=compact&&!micro?Int16Array:Float32Array,factor=(compact?1:.01)*(micro?.1:1)
  const coords=new Unit(n*3)
  for(let i=0;i<n*3;i++,k+=2)coords[i]=dv.getInt16(k,true)*factor
  if(micro&&meta.microOrigin){
    const origin=meta.microOrigin,scale=compact?100:1
    for(let i=0;i<n*3;i++)coords[i]+=origin[i%3]*scale
  }
  const normals=new Int8Array(tri*9),pos=new Unit(tri*9),color=new Uint8Array(tri*9),type=new Uint8Array(tri*3)
  const s=n<65536?2:4
  const strands=meta.name==='Palawan'&&band>=2?new Int32Array(tri*3):null
  const blades=micro&&meta.microOrigin&&meta.name==='Raffles'?new Uint32Array(tri*3):null
  for(let j=0;j<tri;j++){
   for(let l=0;l<3;l++,k+=s){
     const i=(s===2?dv.getUint16(k,true):dv.getUint32(k,true))*3,m=j*9+l*3
     if(strands)strands[j*3+l]=i
     if(blades)blades[j*3+l]=i/3
     pos[m]=coords[i];pos[m+1]=coords[i+1];pos[m+2]=coords[i+2]
   }
   const start=j*9
   const ax=pos[start+3]-pos[start],ay=pos[start+4]-pos[start+1],az=pos[start+5]-pos[start+2]
   const bx=pos[start+6]-pos[start],by=pos[start+7]-pos[start+1],bz=pos[start+8]-pos[start+2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
   const scale=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
   const ix=Math.round(nx*scale),iy=Math.round(ny*scale),iz=Math.round(nz*scale)
   const r=intensity[a[k++]],g=intensity[a[k++]],b=intensity[a[k++]],tag=a[k++]
   for(let q=j*3;q<j*3+3;q++){
    normals[q*3]=ix;normals[q*3+1]=iy;normals[q*3+2]=iz
    color[q*3]=r;color[q*3+1]=g;color[q*3+2]=b;type[q]=tag
   }
  }
  if(strands)strandNormals(pos,type,normals,strands,n,compact?100:1)
  if(blades)canopyShading(blades,normals,color,n)
  if(meta.name==='Gelam'&&band===0)burnish(pos,type,normals)
  const g=new T.BufferGeometry(),units=unitCoordinates(pos,type,normals,compact)
  if(units){
    g.setAttribute('sgPanel',new T.BufferAttribute(units.units,4))
    g.setAttribute('sgCentre',new T.BufferAttribute(units.centres,2))
  }
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(color,3,true))
  g.setAttribute('finish',new T.BufferAttribute(type,1))
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
  surveyBounds(g)
  g.userData.keep=true;layers.push([level,g])
 }
 if(k!==a.length)throw Error(t('heritage.modelError',{name:meta.name}))
 return {...meta,layers}
}
export function heritage(root,sg){
 const material=conservation(sg),all=[]
 const shells=sg.compact&&typeof __PORTABLE__!=='undefined'&&__PORTABLE__?.shells
 const files=[[fullertonName,'fullerton',fullerton]]
 for(const [name,key,...info] of monumentSites(sg)){
  if(!monumentAssets[key])throw Error('No landmark mesh for '+name)
  files.push([name,key,monumentAssets[key],...info])
 }
 laneGlazing(root,sg,campbell)
 const terraces=shophouses(root,sg,material,unroll)
 const market=oldMarket(root,sg),clock= victoriaClock(root,sg)
 const ready=Promise.all(files.map(async([name,key,data,top,range=[3600,1250,275,139]])=>{
  const outline=shells?.[key]
  const initial=await unroll(outline||data,true)
  const {x,z,ground}=initial
  const group=new T.Group();group.name=name+' • Blender'
  group.position.set(x,ground,z);group.scale.setScalar(.01);group.userData.range=range[0]
  const attach=({layers,batches})=>{
   const hasZones=batches.length>4
   for(const [level,g] of layers){
     const m=new T.Mesh(g,material)
     m.castShadow=level<3;m.receiveShadow=true
     m.name=name+' • detail '+level
     m.userData.range=range[level]
     if(outline&&level>0)m.userData.localDetail=true
     if(hasZones&&level>0){
       const bounds=g.boundingBox.clone().applyMatrix4(new T.Matrix4().makeScale(.01,.01,.01)).translate(group.position)
       m.userData.bounds=bounds
       m.userData.range=level===1?range[1]:level===2?135:63
     }
     group.add(m)
   }
  }
  attach(initial)
  root.add(group)
  all.push({group,load:outline?()=>unroll(data,true,true).then(attach):null,until:0})
 }))
 // Keep the original per-zone LOD for the nearest building. Do not let an
 // obsolete fetch or a tour through many districts retain their CPU and
 // GPU buffers. One download at a time also bounds the inflater's peak.
 let current,busy=false
 function detail(p){
   let best=335,target
   for(const item of all){
     if(!item.load)continue
     const distance=item.group.position.distanceTo(p)-(current===item?42:0)
     if(distance<best){best=distance;target=item}
   }
   if(busy)return
   if(current!==target){
     if(current){
       const group=current.group
       for(const mesh of [...group.children]){
         if(!mesh.userData.localDetail)continue
         group.remove(mesh)
         mesh.geometry.dispose()
       }
     }
     current=null
   }
   if(!target||current||target.until>performance.now())return
   busy=true
   target.load().then(()=>{current=target},()=>{
     // A missing detail packet should leave the outline navigable.
     target.until=performance.now()+15000
   }).finally(()=>{busy=false})
 }
 function update(p){
  terraces(p);market(p);clock(p)
  if(shells)detail(p)
  for(const {group} of all){
   const d=group.position.distanceTo(p)
   group.visible=d<group.userData.range
   if(!group.visible)continue
   for(const m of group.children){
      const {bounds,range}=m.userData
      m.visible=bounds?bounds.distanceToPoint(p)<range+(m.visible?5:0):d<range
   }
  }
 }
 update.ready=Promise.all([ready,terraces.ready,finishesReady()]);return update
}
