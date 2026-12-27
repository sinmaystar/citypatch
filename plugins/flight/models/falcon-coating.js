import {twill} from '../../../src/models/actors/gear-weave.js'

// Break up large painted surfaces in airframe space. The low frequency
// channel is the shared dye noise. Its regular weave channels are unused.
// Avoid a screen-space grain, even at several hundred metres per second.
export function coating(shader){
 shader.uniforms.paintGrain={value:twill()}
 const vary='varying vec3 coatingPoint;\n'
 shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    coatingPoint=position;
 `)
 shader.fragmentShader=vary+'uniform sampler2D paintGrain;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       vec2 panel=coatingPoint.xz+coatingPoint.y*vec2(-.74,.616);
       float mottling=texture2D(paintGrain,panel*.423).a-.5019;
       float flecks=texture2D(paintGrain,panel*2.643).a-.5019;
       vec2 a=vec2(abs(coatingPoint.x),coatingPoint.z);
       float rootShade=(1.-smoothstep(.03,.36,abs(a.x-.863)))*
           smoothstep(-2.18,-.97,a.y)*(1.-smoothstep(2.89,4.17,a.y));
       float aft=1.-smoothstep(.086,.56,abs(a.x-.773));
       float stain=(.074*rootShade+.172*aft*smoothstep(2.17,4.83,a.y))*(1.+.77*mottling);
       diffuseColor.rgb*=1.+mottling*.213+flecks*.13-stain;
       roughnessFactor=clamp(roughnessFactor+.126*mottling+.107*stain+.095*flecks,.229,.74);
    `)
 return shader
}
