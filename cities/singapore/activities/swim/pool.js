// Horizontal basins. Reflections are rendered from the active eye. The
// tiled bed, swimmer and steps stay in depth so the grazing angle determines
// what you can see through the water.
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {weatherUniforms,atmosphereFields} from '../../render/weather.js'
import {pools} from './pool-sites.js'
const {abs,sin,cos}=Math
const vertexShader=`
 varying vec3 world;
 varying vec4 planar;
 varying vec2 metre;
 uniform mat4 textureMatrix;
 void main(){
    vec4 p=vec4(position,1.);
    world=(modelMatrix*p).xyz;
    metre=position.xy;
    planar=textureMatrix*p;
    gl_Position=projectionMatrix*modelViewMatrix*p;
 }
`
const fragmentShader=`
 varying vec3 world;
 varying vec4 planar;
 varying vec2 metre;
 uniform sampler2D tDiffuse;
 uniform float mirror;
 uniform vec2 axial;
 /* surface uniforms */
 ${atmosphereFields}
 // Sum gradients, not amplitudes. Attenuate high frequencies when the
 // projected cell no longer has enough samples, including at the horizon.
 vec2 wave(vec2 p,vec2 k,float phase,float scale){
    float a=dot(k,p)+phase;
    return k*(scale*cos(a)*(1.-smoothstep(.71,3.03,fwidth(a))));
 }
 float noise21(vec2 a){
    vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
 }
 void main(){
    vec3 view=cameraPosition-world;
    float d=length(view);
    view/=max(.001,d);
    float time=sgTime;
    vec2 p=metre;
    vec2 bend=sin(p.yx*vec2(1.233,2.57)+time*vec2(.539,-.758));
    vec2 jitter=cos(p*3.651-time*.87);
    vec2 q=p+bend*.091+jitter*.063;
    vec2 slope=wave(q,vec2(4.381,-1.227),-time*3.751,.00321)
              +wave(q,vec2(-1.581,9.314),time*4.623,.0019)
              +wave(q,vec2(9.961,7.093),-time*5.756,.00096)
              +wave(q,vec2(-19.474,24.494),-time*7.317,.00068)
              +wave(q,vec2(28.561,13.101),time*8.756,.00058)
              +wave(q,vec2(-24.619,-41.957),time*11.41,.00041)
              +wave(q,vec2(62.135,-16.713),time*14.79,.00021);
    slope*=.59;
    float foam=0.;
    vec2 dx=dFdx(p),dy=dFdy(p);
    float pixel=max(length(dx),length(dy));
    /* surface disturbance */
    if(sgRain>.021){
       vec2 cell=floor(p*3.6);
       vec2 off=fract(p*3.6)-.5;
       float age=fract(noise21(cell)+time*1.574);
       float r=length(off);
       float wavelet=(r-age*.52)*45.;
       slope+=off/max(.01,r)*sin(wavelet)*exp(-.033*wavelet*wavelet)*sgRain*.092
            *smoothstep(0.,.09,age)*(1.-smoothstep(.36,.49,r))*(1.-smoothstep(.386,.968,age))*(1.-smoothstep(.02,.071,pixel));
    }
    vec3 n=normalize(vec3(dot(slope,axial),1.,dot(slope,vec2(axial.y,-axial.x))));
    if(!gl_FrontFacing){
       float cosine=abs(dot(n,view));
       // From below the water most of the ceiling is a dark mirror.
       // The exterior is visible through the central refraction window.
       float window=1.-smoothstep(.642,.707,cosine);
       vec3 tile=mix(vec3(.002,.054,.071),vec3(.013,.207,.234),sgDay);
       float caustic=dot(slope,vec2(3.671,5.911));
       vec4 wet=vec4(mix(sgAir*vec3(.39,.83,.947),tile*(1.+caustic),window),.13+.867*window);
       gl_FragColor=wet;
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       return;
    }
    float v=clamp(dot(n,view),0.,1.);
    float fr=.02037+.97963*pow(1.-v,4.87);
    vec3 reflected=reflect(-view,n);
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.0,.667,reflected.y))*(.69+.31*sgDay);
    vec3 light=sky;
    if(mirror>.001){
       vec2 uv=planar.xy/max(.001,planar.w);
       vec2 border=min(uv,1.-uv);
       vec2 distort=slope*(.117+.231*min(1.,d*.073))*min(1.,min(border.x,border.y)*32.);
       light=mix(light,texture2D(tDiffuse,clamp(uv+distort,.001,.999)).rgb,mirror);
    }
    float sparkle=pow(max(0.,dot(sgSolar,reflected)),548.)*sgDirect;
    vec3 scatter=mix(vec3(.003,.078,.104),vec3(.021,.213,.243),sgDay);
    float absorb=.206+.274*pow(1.-v,1.55)+.116*sgNight;
    float cap=min(.726,foam);
    float alpha=fr+(1.-fr)*absorb;
    vec3 premult=light*fr+scatter*(1.-fr)*absorb;
    premult+=sgSunTint*sparkle*1.627;
    premult=mix(premult,vec3(.81,.898,.868)*(.22+.78*sgDay),cap);
    alpha=mix(alpha,1.,cap);
    float fog=1.-exp(-pow(d*sgHaze,2.));
    gl_FragColor=vec4(mix(premult/max(.001,alpha),sgAir,fog),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }
`
function surface(root,g,q){
 const geo=new T.BufferGeometry(),p=[],index=[]
 for(const [x,a,b] of q.sections){
   const k=p.length/3
   if(k)index.push(k-2,k-1,k,k,k-1,k+1)
   p.push(x,-a,0,x,-b,0)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index)
 const sheet=new Reflector(geo,{textureWidth:912,textureHeight:544,clipBias:.000035,multisample:0,
    shader:{name:'Pool',uniforms:{...Reflector.ReflectorShader.uniforms,mirror:{value:0}},vertexShader,fragmentShader}})
 sheet.name=q.id+' • surface';sheet.position.set(q.cx,q.water,q.cz)
 sheet.rotation.set(-Math.PI/2,q.rotationY,0,'YXZ')
 sheet.renderOrder=2
 const mat=sheet.material,u=mat.uniforms
 mat.side=T.DoubleSide;mat.forceSinglePass=true;mat.transparent=true;mat.depthWrite=false
 const c=cos(q.rotationY),s=sin(q.rotationY)
 Object.assign(u,weatherUniforms(g.sg),{axial:{value:new T.Vector2(c,-s)}})
 const probe=sheet.onBeforeRender
 sheet.onBeforeRender=function(renderer,scene,camera){
    u.mirror.value=0
    if(camera!==g.camera||g.sg.poolProbe||!renderer.shadowMap.enabled||camera.position.y<q.water+.021)return
    const d=camera.position.distanceTo(sheet.position)
    if(d>q.radius+68)return
    g.sg.poolProbe=true
    try{
       probe.call(this,renderer,scene,camera)
       u.mirror.value=1-T.MathUtils.smoothstep(d,q.radius+21,q.radius+68)
    }finally{g.sg.poolProbe=false}
 }
 root.add(sheet)
 return {
    material:mat,
    update(p){sheet.visible=abs(p.x-q.cx)<q.radius+1160&&abs(p.z-q.cz)<q.radius+1160&&p.y>q.bed-6}
 }
}
export function poolWater(root,g){
 const planes=new Map(pools.map(q=>[q.id,surface(root,g,q)]))
 g.sg.poolSurfaces=planes
 return p=>{for(const plane of planes.values())plane.update(p)}
}
