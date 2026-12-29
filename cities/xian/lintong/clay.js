import {ShaderMaterial,DoubleSide} from 'three'
import {illumination,galleryUniforms} from './materials.js'

const cache=new WeakMap()
const fields=`
  varying vec3 positionAt,local,faceNormal,tint;
  varying vec2 relief;
`

const vertexShader=`
  ${fields}
  uniform vec3 centre;
  void main(){
    mat4 model=modelMatrix*instanceMatrix;
    vec3 p=(model*vec4(position,1.)).xyz;
    positionAt=p-centre;
    local=position;
    tint=instanceColor;
    relief=uv;
    faceNormal=mat3(model)*normal;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);
  }
`

const fragmentShader=`
  ${fields}
  ${illumination}
  void main(){
    vec3 p=hall(positionAt+centre);
    vec3 n=normalize(faceNormal);
    vec3 eye=cameraPosition-centre-positionAt;
    float distanceToEye=length(eye);
    if(dot(n,eye)<0.)n=-n;
    vec3 rock=textureRelief(p,n,1.376);
    vec3 grain=textureRelief(p,n,5.63);
    vec3 stains=textureRelief(p,n,.514);
    n=normalize(n+vec3(rock.x,grain.y,grain.x)*.736);
    float reliefStyle=floor(relief.y+.5);
    float shade=relief.x;
    float scale=length(fwidth(local));
    // The middle ranks keep the cuts across the lips, eyebrows and eyes
    // even after the tiny modelled creases disappear at a distance.
    if(local.y>1.6&&local.y<1.79&&local.z>.091){
      float x=abs(local.x);
      float eyeLine=1.-smoothstep(.004,.012+.11*scale,abs(local.y-1.699));
      float lip=1.-smoothstep(.003,.009+.13*scale,abs(local.y-1.624));
      float bridge=smoothstep(.015,.029,x)*(1.-smoothstep(.054,.08,x));
      shade*=1.-.43*eyeLine*bridge-.41*lip*(1.-smoothstep(.023,.048,x));
    }
    float highlight=0.;
    float near=1.-smoothstep(7.,26.,distanceToEye);
    if(reliefStyle==1.){
      // Horizontal rows of overlapping armour plates. Rivets are paired
      // near each edge, with an unscaled centre line down the chest.
      float a=atan(local.x,local.z);
      vec2 grid=vec2(a*3.21,local.y*13.8);
      vec2 q=fract(grid);
      vec2 f=clamp(fwidth(grid),.003,.4);
      vec2 seam=1.-smoothstep(vec2(.01),.043+f,abs(q-.5));
      float row=1.-smoothstep(.012,.071+f.y,abs(q.y-.606));
      vec2 pin=vec2(abs(q.x-.5)-.132,abs(q.y-.5)-.134);
      float studs=1.-smoothstep(.034,.066+.35*f.x,length(pin));
      float lap=(.38*seam.x+.49*seam.y);
      float level=1.-smoothstep(.17,.85,max(f.x,f.y));
      shade*=1.+level*(-lap+.184*row-.22*studs+.141*(hashCell(floor(grid))-.5));
      highlight+=studs*level*.09;
    }else if(reliefStyle==2.){
      shade*=1.+.128*near*sin(442.*(local.y+local.x*.44));
    }else if(reliefStyle==3.){
      float ripple=sin(local.y*95.+sin(local.x*12.)*3.+local.z*9.7);
      shade*=1.+.066*near*ripple;
    }
    // Ochre and grey patches remain under the pale dust, especially at
    // the hems, inside creases and below the knees.
    float slip=clamp(1.+1.423*grain.b+1.83*rock.b+1.214*stains.b,.32,1.69);
    float oxide=smoothstep(.051,.182,stains.g+.618*rock.b+.42*grain.r);
    float ash=smoothstep(.068,.186,stains.b-.527*grain.b+.863*rock.g);
    vec3 patina=mix(vec3(1.),vec3(1.129,.861,.714),oxide);
    patina=mix(patina,vec3(.499,.581,.643),ash);
    slip*=mix(.782,1.,smoothstep(.06,.74,local.y+stains.r));
    vec3 clay=tint*shade*slip*patina*1.19;
    vec3 lit=excavationLight(p,n);
    if(p.y>1.26)lit=mix(vec3(.38,.333,.275),vec3(1.38,1.13,.821),max(dot(n,normalize(vec3(.3,.84,.53))),0.));
    float top=.5+.5*n.y;
    vec3 fill=vec3(.179,.181,.195)*(.284+top)*(.42+.58*sgDay);
    float foot=smoothstep(.02,.38,local.y);
    vec3 colour=clay*(lit+fill)*(.69+.31*foot)+highlight*(.47+.53*sgDay);
    gl_FragColor=vec4(haze(positionAt,colour),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function clayFinish(u){
  if(cache.has(u))return cache.get(u)
  const material=new ShaderMaterial({
    uniforms:galleryUniforms(u),side:DoubleSide,vertexShader,fragmentShader
  })
  cache.set(u,material)
  return material
}
