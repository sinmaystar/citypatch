import {bellRoofs} from './bell-section.js'

const [lower,middle,crown]=bellRoofs.map(hip=>hip.eave)

// The shadow map follows the player. From across the roundabout the
// painted bays still need the narrow penumbra below each projecting hip.
export function towerDaylight(kind,trim,arch,vine){
 return /* glsl */`
  uniform float xaBellGrade;

  float overhang(float y,float eave,float depth){
    float below=eave-y;
    return smoothstep(-.96,-.21,below)*(1.-smoothstep(depth-.61,depth,below));
  }

  vec3 bellSun(vec3 light,float lamp,float layer,vec3 n,vec3 art,bool glazed){
    float day=smoothstep(.13,.51,sgSolar.y)*(1.-sgNight);
    if(day<.001)return light;
    vec3 base=light;
    float y=xaWorld.y-xaBellGrade;
    float beam=smoothstep(0.,.62,dot(n,sgLightDir));
    float sky=mix(1.,beam,sgDirect);
    if(lamp>.5&&lamp<1.5&&xaFinish.y>1.){
      vec3 brick=mix(vec3(1.33,1.27,1.31),vec3(2.84,2.61,2.45),sky);
      light*=mix(brick,vec3(2.29,2.23,2.52),beam*sgDirect);
    }else if(lamp>3.5&&lamp<4.5){
      vec2 plan=towerPlan(xaWorld);
      float mouth=smoothstep(13.05,17.68,max(plan.x,plan.y));
      light*=mix(vec3(.022,.028,.067),vec3(1.39,1.51,1.66),mouth*mouth);
    }else if(lamp>4.5&&lamp<5.5)light*=vec3(1.,.954,.801)*(1.32+.51*sky);

    if(glazed){
      // One band of skylight per roll. Integrate the highlight when the
      // spacing approaches a pixel to avoid beating on a moving camera.
      float wave=sin(50.26548*xaUV.x);
      float roll=.5+.5*wave;
      float width=8.*fwidth(xaUV.x);
      float spec=mix(.253+.194*wave,roll*roll*roll*roll,1.-smoothstep(.089,.25,width));
      float glint=mix(.231,spec,1.-smoothstep(.246,.534,width));
      light*=vec3(1.39,1.67,1.18);
      light+=vec3(.334,.414,.261)*glint*(.45+.61*smoothstep(19.,25.6,y));
    }
    if(lamp<.5||lamp>7.5){
      float red=smoothstep(.053,.221,xaTint.r-1.6*xaTint.g);
      light*=1.+red*vec3(.448,.097,.077);
    }
    if(abs(lamp-${kind.plaster}.)<.5)light*=vec3(1.38,1.45,1.09);
    if(lamp<.5&&layer<4.)light*=1.-.84*smoothstep(.33,.83,-n.y);
    if(abs(lamp-${kind.gilding}.)<.5&&layer<${trim}.)light*=1.+vec3(1.81,2.49,3.15)*(.34+.86*art.r);
    if(abs(lamp-${kind.frieze}.)<.5)light*=vec3(1.41,1.84,1.42);
    if(abs(layer-${arch}.)<.5)light*=vec3(1.81,1.92,2.14);
    if(abs(layer-${vine}.)<.5)light*=vec3(2.36,1.99,1.42);
    if(!glazed&&y>9.&&y<26.){
      float low=overhang(y,${lower},1.33);
      float mid=overhang(y,${middle},1.41);
      float high=smoothstep(${crown}-1.71,${crown}-.34,y);
      vec3 shade=mix(vec3(.065,.115,.193),vec3(.131,.191,.253),sgDirect);
      light*=mix(vec3(1.),shade,max(max(low,mid),high));
      if(abs(lamp-${kind.plaster}.)<.5)light*=1.-.69*smoothstep(10.45,12.12,y);
      if(y>22.&&y<24.&&layer<4.&&n.y>-.35)light*=1.68;
      if(y>17.64&&y<18.5&&abs(layer-8.)<.5)light*=vec3(2.24,2.02,1.6);

      // Two green end tiles per repeat with gilded rafter ends below.
      if(abs(layer-${trim}.)<.5){
        float v=-xaUV.y;
        float gild=smoothstep(.64,.94,1.-v);
        float width=2.*fwidth(xaUV.x);
        float disc=.5-.5*cos(12.56637*xaUV.x);
        float detail=1.-smoothstep(.34,.94,width);
        float stud=mix(.28,disc*disc*disc,detail);
        light*=vec3(.37,.56,.74);
        light+=mix(vec3(.023,.061,.039),vec3(.69,.343,.051),gild)*(.042+stud);
      }
      if(abs(layer-${trim+1}.)<.5)light+=art*vec3(.037,.081,.059);
    }
    return mix(base,light,day);
  }
`
}
