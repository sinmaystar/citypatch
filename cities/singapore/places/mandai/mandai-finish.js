import * as T from 'three'
import {CityKit} from '../../streets/kit.js'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
const glazing=new Set([0x4a615f,0x323e3d,0x645a47,0x405150,0x344846,0x435652,0x303835,0x303d3d,0x5c6259])
const curtains=new Set([0xb9af93,0x937960,0xc1ae82])
const shingles=new Set([0x78654e,0x534a3e,0x64564a,0x636151,0x544f46,0x5f594c,0x514841,0x84614a,0x585347,0x4b4841,0x625747])
const coats=new WeakMap()
function finish(sg){
 if(coats.has(sg))return coats.get(sg)
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 coats.set(sg,m)
 m.customProgramCacheKey=()=> 'sg-reservoir-lodge'
 m.onBeforeCompile=s=>{
    s.uniforms.lodgeWood={value:plate('wood')}
    s.uniforms.lodgeRock={value:plate('rock')}
    s.uniforms.lodgeSky={value:plate('sky')}
    Object.assign(s.uniforms,weatherUniforms(sg))
    const v='varying vec3 lodgePoint,lodgeN;varying float lodgeFinish;\n'
    s.vertexShader=v+'attribute float lumber;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       lodgePoint=position;
       lodgeN=normal;
       lodgeFinish=lumber;`)
    s.fragmentShader=v+`
       uniform sampler2D lodgeWood,lodgeRock,lodgeSky;
       uniform float sgNight,sgTime,sgWet;
       uniform vec3 sgLightDir,sgSunTint;
       float splitPlank(float x, float w){
           float p=max(.0001,fwidth(x));
           return (1.-smoothstep(w-p*.66,w+p*.66,abs(fract(x+.5)-.5)))*min(1.,w*2./p);
       }
       float lodgeHash(vec2 c){
           vec3 v=fract(c.xyx*vec3(.3131,.1337,.1019));
           v+=dot(v,v.yzx+21.874);
           return fract(v.x*(v.y+v.z));
       }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float mk=lodgeFinish;
       vec3 N=abs(normalize(lodgeN));
       vec3 pt=lodgePoint+vec3(10000.,-35.994,14600.);
       vec2 P=N.y>.685?pt.xz:N.z>.704?pt.xy:pt.zy;
       vec3 grain=texture2D(lodgeWood,P*vec2(.521,.238)).rgb;
       float rock=texture2D(lodgeRock,P*.347).b-.491;
       float distanceWS=length(lodgePoint-cameraPosition);
       float wetShade=1.-sgWet*.167;
       if(mk<.5){
         diffuseColor.rgb*=1.+rock*.324;
       }else if(mk<1.5){
         float variation=.752*(grain.b-.5)+.213*rock;
         diffuseColor.rgb*=max(.37,1.+variation)*wetShade;
       }else if(mk<2.5){
         diffuseColor.rgb*=.814+.083*rock;
       }else if(mk<3.5){
         float course=pt.y*7.19;
         float row=lodgeHash(vec2(floor(course),2.912));
         float edge=max(.817*splitPlank(course,.046),splitPlank(P.x*2.02+row,.017));
         diffuseColor.rgb*=max(.25,1.-.487*edge+.217*(row-.5)+rock*.553+grain.b*.397-.209)*wetShade;
       }else if(mk<4.5){
         diffuseColor.rgb*=.892+.208*cos(52.357*P.x)*(1.-smoothstep(.021,.118,fwidth(P.x)));
       }else if(mk>5.5){
         float bark=texture2D(lodgeRock,P*.1061).b-.49;
         diffuseColor.rgb*=.686+.876*rock+1.107*bark;
       }
    `).replace('#include <opaque_fragment>',`
       if(mk>1.5&&mk<2.5||mk>4.5&&mk<5.5){
          bool pool=mk>4.5;
          vec3 V=normalize(lodgePoint-cameraPosition);
          vec3 norm=inverseTransformDirection(normal,viewMatrix);
          if(pool)norm=normalize(norm+vec3(.022*sin(7.73*P.x+sgTime),0.,.034*cos(P.y*8.67-sgTime)));
          vec3 r=reflect(V,norm);
          vec2 uv=vec2(atan(r.x,-r.z)*.15915494+.95216,asin(clamp(r.y,.0,.999))*.63662);
          vec3 sky=max(vec3(.06),textureLod(lodgeSky,uv,2.3).rgb);
          vec3 eye=normalize(r);
          float fres=pow(1.-abs(dot(norm,V)),3.);
          float shade=textureLod(lodgeRock,eye.xz*vec2(.427,.984)+pt.xz*.008,2.).b;
          float leaves=.119*sin(8.8*r.x+5.23*r.z)+.215*cos(9.75*r.z+6.44*r.x)+.16+(shade-.45)*1.969;
          vec3 canopy=vec3(.096,.177,.125)*(.422+shade*.907);
          vec3 lookup=mix(canopy,sky,smoothstep(leaves-.132,leaves+.046,r.y));
          float lamp=lodgeHash(floor(pt.xz*.133)+floor(pt.y*.3066));
          vec3 room=vec3(.339,.186,.076)*smoothstep(.427,.842,lamp)*sgNight;
          if(pool)room=vec3(.087,.249,.356)*sgNight;
          float gloss=(pool?.489:.233)+fres*.471;
          outgoingLight=outgoingLight*(pool?.804:.778)+lookup*gloss*(1.-.887*sgNight)+room;
          outgoingLight+=sgSunTint*pow(max(0.,dot(r,sgLightDir)),219.)*.893*(1.-sgNight);
       }
       #include <opaque_fragment>`)
 }
 return m
}
export class Lodge extends CityKit{
 tags=[]
 constructor(sg){super();this.sg=sg}
 face(c,a,b,e,d,shade){
    super.face(c,a,b,e,d,shade)
    const tag=glazing.has(c)?2:c===0x568b89?5:shingles.has(c)?3:curtains.has(c)?4:c===0x687049?6:(c>>16&255)>(c&255)+15?1:0
    this.tags.push(tag,tag,tag)
    if(d)this.tags.push(tag)
 }
 put(root,name,shadow){
    const mesh=super.put(root,name,shadow,finish(this.sg))
    if(mesh)mesh.geometry.setAttribute('lumber',new T.Uint8BufferAttribute(this.tags,1,false))
    return mesh
 }
}
export function lodgeKit(sg,tile){
 return tile.x>=-10624&&tile.x<=-9120&&tile.z>=-15040&&tile.z<=-13610?new Lodge(sg):new CityKit()
}
