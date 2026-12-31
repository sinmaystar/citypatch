import {MeshLambertMaterial,DoubleSide,Int16BufferAttribute} from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'

const shaders=new WeakMap()

const axis='varying vec3 railGround,railSection;'
const fields=`
  ${axis}
  uniform sampler2D xaChips,xaFine;
  uniform vec4 xaNose,xaRear;
  float bandCoverage(float d,float width,float span){
    return max(0.,min(width,d+span*.5)-max(-width,d-span*.5))/span;
  }
  float chipHash(vec2 p){
    vec3 v=fract(vec3(p.x,p.y,p.y)*vec3(.1317,.1691,.2743));
    v+=dot(v,v.yxz+24.621);
    return fract((v.x+v.y)*v.z);
  }
  vec3 ballastFacet(vec2 p){
    vec2 cell=floor(p),uv=p-cell;
    float a=9.,b=9.,tone=1.;
    vec2 n=vec2(0.);
    for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
      vec2 v=vec2(float(i),float(j));
      vec2 k=cell+v;
      vec2 r=v+.1+.8*vec2(chipHash(k),chipHash(k-3.17))-uv;
      float d=dot(r,r);
      if(d<a){
        b=a;a=d;
        n=r;
        tone=chipHash(k+17.5);
      }else b=min(b,d);
    }
    float occlusion=smoothstep(.0,.22,b-a);
    float slope=step(n.y,n.x+.25*tone-.125);
    return vec3(n*(.63+.39*slope),(1.+(tone-.5)*.72)*(.52+.49*occlusion));
  }
  float shadeOnRail(vec2 p,vec4 line){
    vec2 delta=line.zw-line.xy;
    float t=clamp(dot(p-line.xy,delta)/max(.1,dot(delta,delta)),0.,1.);
    float d=length(p-(line.xy+delta*t));
    return 1.-smoothstep(.68,2.396,d);
  }
`

const surface=`
  #include <color_fragment>
  vec2 point=railGround.xz;
  vec3 grain=texture2D(xaFine,point*.234).rgb-.5;
  vec3 chip=texture2D(xaChips,point*1.061).rgb-.5;
  float part=railSection.z;
  vec2 panel=railSection.xy-.5;
  float dust=1.-step(.5,part);
  float travel=distance(cameraPosition,railGround);
  vec2 facet=chip.xy*.82;
  float oxide=clamp(.89+grain.b*1.49+chip.b*.92,.44,1.19);
  float gravel=clamp(.97+chip.b*3.29+grain.b*1.36,.31,1.68);
  float contact=max(shadeOnRail(point,xaNose),shadeOnRail(point,xaRear));
  float wet=1.-sgWet*.211;
  float shade=wet*(1.-.821*contact);
  vec2 railPoint=railSection.xy*.001;
  vec2 pixel=max(fwidth(railPoint),vec2(.001));
  if(part<.5){
    float transverse=abs(railPoint.y);
    float rail=abs(transverse-.754);
    float phase=abs(fract(railPoint.x/.6+.5)-.5)*.6;
    float rim=transverse+grain.g*.479+grain.b*.224+chip.g*.124;
    float edge=smoothstep(1.207,1.824,rim);
    float pad=1.-smoothstep(.092,.258,rail);
    float fade=smoothstep(.227,.68,pixel.x);
    float crossbar=mix(1.-smoothstep(.119-pixel.x*.5,.119+pixel.x*.5,phase),.397,fade);
    float tie=crossbar*(1.-smoothstep(1.24,1.345,transverse));
    float weather=clamp(.89+grain.b*.91+chip.b*.61,.49,1.19);
    float close=1.-smoothstep(.009,.064,max(pixel.x,pixel.y));
    if(close>.01){
      vec3 detail=ballastFacet((point+chip.xy*.009)*21.);
      gravel*=mix(1.,detail.z,close);
      facet+=detail.xy*close;
    }
    vec3 rock=diffuseColor.rgb*gravel*(1.-.181*edge-.418*pad);
    float spill=smoothstep(1.343,1.77,rim);
    rock=mix(rock,vec3(.169,.151,.132)*mix(gravel,1.,.52),spill);
    vec3 concrete=vec3(.196,.189,.165)*weather*(1.-.493*pad);
    float visible=smoothstep(32.,54.,travel);
    vec3 bed=mix(rock*(1.-.46*tie),concrete,tie*visible);
    float line=bandCoverage(rail,.0365,pixel.y);
    float shadow=bandCoverage(rail,.176,pixel.y);
    float wear=bandCoverage(rail,.358,pixel.y);
    bed*=1.-shadow*.44-.17*wear;
    float contactBand=1.-smoothstep(.126,.238,phase);
    bed*=1.-.26*contactBand*(1.-visible)*(1.-smoothstep(1.28,1.378,transverse));
    bed=mix(bed,vec3(.346,.309,.252),line*visible);
    float distant=smoothstep(755.,2110.,travel);
    diffuseColor.rgb=mix(bed,vec3(.084,.081,.079),distant*.903);
  }else if(part==1.){
    float lip=smoothstep(.301,.463,abs(panel.y));
    float sheen=1.-smoothstep(31.,138.,travel);
    diffuseColor.rgb=mix(vec3(.087,.073,.062),mix(vec3(.348,.352,.326),diffuseColor.rgb,lip),sheen);
    totalEmissiveRadiance+=sgAir*.17*(1.-lip)*shade*sheen;
  }else if(part==3.){
    float seat=abs(panel.y)*2.6-.754;
    float pad=1.-smoothstep(.136,.165,abs(seat));
    float bolt=1.-smoothstep(.026,.049,length(vec2(abs(seat)-.113,panel.x*.238)));
    float rim=max(abs(panel.x),abs(panel.y));
    float bevel=.82+.18*(1.-smoothstep(.29,.49,rim));
    diffuseColor.rgb*=bevel*(1.-.65*pad);
    diffuseColor.rgb+=vec3(.095,.064,.047)*bolt;
  }else if(part==5.){
    vec2 p=vec2(panel.x*.192,panel.y*.131+.009);
    float bolt=length(p);
    float fixing=max(1.-smoothstep(.021,.024,bolt),.67*(1.-smoothstep(.036,.041,bolt)));
    float hook=1.-smoothstep(.008,.013,abs(length(p+vec2(.0,.047))-.047));
    diffuseColor.rgb*=.82+fixing*2.71+hook*2.84;
  }
  diffuseColor.rgb*=mix(oxide,1.,dust)*shade;
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(.126,.098,.061)*sgNight;
`

function trackFinish(u){
  if(shaders.has(u))return shaders.get(u)
  const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  mat.customProgramCacheKey=()=> 'xian-track-bed'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{xaChips:{value:plate('rock')},xaFine:{value:plate('asphalt')}})
    s.vertexShader=axis+' attribute vec3 trackStrip;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        railGround=position;
        #ifdef USE_INSTANCING
          railGround=(instanceMatrix*vec4(position,1.)).xyz;
        #endif
        railSection=trackStrip;
      `)
    s.fragmentShader=atmosphereFields+fields+s.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(facet.x,0.,facet.y)*dust);
      `)
  }
  shaders.set(u,mat)
  return mat
}

export class Ballast extends CityKit{
  sections=[]
  bed(a,b,c,d,start,end,from,to){
    this.face(0x504e4c,a,b,c,d)
    const l=Math.round(1000*start),r=Math.round(1000*end),u=Math.round(1000*from),v=Math.round(1000*to)
    this.sections.push(l,u,0,r,u,0,r,v,0,l,v,0)
  }
  strip(kind,color,a,b,c,d){
    this.face(color,a,b,c,d)
    this.sections.push(0,0,kind,1,0,kind,1,1,kind,0,1,kind)
  }
  draw(root,u){
    const obj=this.put(root,'Ballast, sleepers and rail heads',false,trackFinish(u))
    if(obj)obj.geometry.setAttribute('trackStrip',new Int16BufferAttribute(this.sections,3))
    return obj
  }
}
