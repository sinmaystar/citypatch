// Warm cove and cool acrylic light reflected in the lower gallery's
// polished cast seats. The floor remains visible around their feet.
import {coat} from './vortex.js'

export function b2SeatMaterial(sg,yaw){
 const c=Math.cos(yaw).toFixed(8),s=Math.sin(yaw).toFixed(8)
 return coat(sg,'B2 polished stone',`
    vec2 grain=texture2D(sgGrain,vec2(p.x+p.y*.87,p.z-p.y*.49)*1.73).rg-.5;
    vec3 ray=reflect(-eye,normalize(n+vec3(grain.x,.0,grain.y)*.039));
    vec2 az=vec2(dot(ray.xz,vec2(${c},${s})),dot(ray.xz,vec2(-${s},${c})));
    float top=(-1.552-p.y)/max(.029,ray.y);
    vec2 hit=p.xz+top*az;
    float r=length(hit);
    float segment=.63+.37*cos(2.6*atan(hit.y,hit.x)+grain.x*.49);
    float cove=(1.-smoothstep(.098,1.37,abs(r-9.382)))*segment*smoothstep(.04,.22,ray.y);
    float spots=(1.-smoothstep(.116,.593,abs(r-12.733)))
                *pow(max(.0,cos(52.*atan(hit.y,hit.x))),9.)*smoothstep(.11,.36,ray.y);
    float nearest=-dot(p.xz,az)/max(.004,dot(az,az));
    float across=length(p.xz+nearest*az);
    float hood=p.y+ray.y*nearest;
    float water=(1.-smoothstep(4.64,6.41,across))*smoothstep(.09,2.,nearest)
                *smoothstep(-6.82,-6.03,hood)*(1.-smoothstep(-1.83,-.71,hood));
    float grazing=pow(1.-incidence,3.14);
    vec3 amber=(.53*cove+.242*spots)*vec3(1.,.794,.505);
    vec3 blue=.397*water*vec3(.585,.724,.837);
    float roundness=smoothstep(-6.223,-6.01,p.y);
    float sheen=(.153+.462*grazing)*(.79+.239*roundness+.136*grain.y);
    vec3 room=vec3(.088,.082,.073)*smoothstep(-.04,.68,ray.y);
    outgoingLight=outgoingLight*.693+raw*(.243+.188*roundness)
                  +sheen*(amber+blue+room);
    outgoingLight*=mix(.536,1.,smoothstep(-6.223,-6.11,p.y));
 `,{spec:0x202427,hardness:92})
}
