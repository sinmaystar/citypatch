import {apronGlow} from '../tang/apron.js'
import {bellTower} from '../heritage/layout.js'

const c=Math.cos(bellTower.angle),s=Math.sin(bellTower.angle)

// The street-light buffer fades before the far side of the roundabout.
// Light a visitor from the closest eave bay and reflected light off the
// stone parapet, including when the figure uses its distant mesh.
export const galleryLight=/* glsl */`
  uniform float xaLanding;
  ${apronGlow}
  vec3 terraceLight(vec3 p,vec3 n){
    const mat2 frame=mat2(${c},${-s},${s},${c});
    vec2 plan=frame*(p.xz-vec2(${bellTower.x},${bellTower.z}));
    float h=p.y-xaLanding;
    float distanceOut=max(abs(plan.x),abs(plan.y));
    if(distanceOut>18.1||h<-.2||h>3.)return vec3(0.);
    vec2 normalPlan=frame*n.xz;
    if(abs(plan.x)>abs(plan.y)){
      plan=plan.yx;
      normalPlan=normalPlan.yx;
    }
    normalPlan.y*=sign(plan.y);
    vec3 local=vec3(normalPlan.x,n.y,normalPlan.y);
    float bay=clamp(floor(plan.x/3.12+.5),-4.,4.)*3.12;
    vec3 toLamp=vec3(bay-plan.x,3.28-h,10.59-distanceOut);
    float distance2=dot(toLamp,toLamp);
    float falloff=15.8/(5.6+distance2);
    float cosine=max(0.,dot(local,toLamp)*inversesqrt(max(.01,distance2)));
    float rim=smoothstep(11.,16.93,distanceOut);
    float edge=1.-smoothstep(.13,1.73,abs(plan.x-bay));
    float bounce=.53+.54*edge+max(0.,local.z)*1.02;
    vec3 light=vec3(1.,.443,.125)*(.55+2.3*cosine)*falloff;
    light+=vec3(1.,.634,.319)*rim*bounce*(.59+.41*local.y);
    return light*smoothstep(7.5,9.,distanceOut);
  }
`

export const spillOnClothes=/* glsl */`
  if(xaNight>.01){
    vec3 p=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 glow=(terraceLight(p,n)+northApron(p,n))*xaNight;
    float sheen=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=glow*(diffuseColor.rgb*.943+vec3(.005+.067*sheen));
  }
`
