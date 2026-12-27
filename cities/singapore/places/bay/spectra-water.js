// GPU parcels of water, emitted from the surveyed pump pads. Each
// parcel remembers the pressure and azimuth at launch. Changing a valve
// therefore travels up the jet, leaving the old crest to fall away.
import * as T from 'three'
import {random,tau} from '../../streets/kit.js'
import {lamps,arc,brass} from './spectra-plan.js'
import {weatherUniforms} from '../../render/weather.js'
const {sin,cos,PI}=Math
export const lightField=`
 uniform float timeF, gainF, densityF, actF;
 uniform vec3 keyF, wingF, toneF;
 vec3 spectrum(float x,float y,float salt){
    float a=.5+.5*cos(.096*x+.134*y+timeF*.781+salt);
    float b=.5+.5*sin(.15*x-timeF*.486+.066*y);
    return mix(mix(keyF,wingF,smoothstep(.196,.86,a)),toneF,.071+.594*b*b);
 }
`
const vertex=lightField+`
 attribute vec4 fountain;
 attribute vec4 dropID;
 varying vec2 coord;
 varying vec4 radiance;
 varying float feather;
 uniform float sgRain;
 const float g=9.81;
 const float tauF=6.2831853;
 float wave(float v){return .5+.5*sin(v);}
 vec2 rotate(float t){return vec2(cos(t),sin(t));}
 float emission(float clock,float seed,float period){
   #ifdef CORE_F
     return seed*period;
   #else
     return mod(clock+seed*period,period);
   #endif
 }
 void main(){
    float form=fountain.w;
    float row=fountain.z;
    float u=fountain.x;
    float v=fountain.y;
    vec4 seed=dropID;
    #ifdef CORE_F
       seed=vec4(.5,.5,.5,position.y);
    #endif
    float rr=seed.x-.5;
    float ss=seed.z-.5;
    float s=seed.y-.5;
    float dt=seed.w;
    vec3 p=vec3(u,.26,v);
    vec3 speed=vec3(0.,1.,0.);
    float lengthF=1.,radius=.087,alpha=.31,scint=1.;
    float life=1.;
    float age=0.;
    float m=0.;
    float t=timeF;
    float along=1.;
    float smoke=0.;
    float salt=0.;
    float bloom=0.;
    float k=0.;
    if(form<.5){
       // Vertical water sheets, three pump pads. The fan is kept narrow
       // along its normal, breaking up under gravity at the top.
       age=emission(t,dt,4.71);
       float start=t-age;
       float pulse=wave(.632*start+row*1.023);
       float a=rr*2.833+.053*sin(4.*s+start*.86);
       float spread=abs(rr)*1.97;
       float vel=(14.63+4.51*pulse+2.91*wave(.571*start))*(1.-spread*.293)*(.924+.173*seed.y);
       vel*=.752+.249*smoothstep(.115,.807,wave(.22*start+row*1.22));
       p.y=.859;
       speed=vec3(sin(a)*vel,cos(a)*vel,ss*2.813+.712);
       speed.xz+=vec2(s,ss)*age*.228;
       radius=.096+.179*age+.167*age*seed.y;
       lengthF=radius+.071+.014*vel;
       alpha=(.016+.023*seed.z)*(.485+.67*pulse);
       k=1.;
       smoke=.736;
       salt=1.563;
    }else if(form<1.5){
       // Opposed arches from the long rear manifold.
       age=emission(t,dt,4.89);
       float start=t-age,side=sign(u);
       float breath=wave(.657*start+abs(u)*.179);
       float wave1=smoothstep(.032,.751,wave(.366*start+abs(u)*.206));
       float peak=(5.148+13.142*breath*wave1+2.437*wave(.571*start));
       float vy=sqrt(19.62*peak)*(1.+rr*.049);
       float bend=sin(.626*start+.214*abs(u));
       float vx=side*(1.762*bend-1.994)+.258*s;
       speed=vec3(vx,vy,2.311+1.4*bend+.303*ss);
       p.y=.31;
       radius=.047+.043*age+.086*age*seed.x;
       lengthF=.199+.0036*vy+.096*age;
       alpha=(.278+.227*seed.z)*(.27+.737*wave1)/max(1.,age*1.29);
       bloom=.454*breath;
       salt=abs(u)*.034;
    }else if(form<2.5){
       // Gimbals sweeping across the dark floating lamp bridges.
       age=emission(t,dt,3.239);
       float start=t-age,direction=sign(u);
       float span=wave(.618*start+1.44*row);
       float opening=wave(.626*start+1.3);
       float freq=.673*start+.197*abs(u);
       float pressure=.547+.453*wave(freq+row);
       float a=direction*(.846*start+row)+rr*.064;
       float vy=(9.71+3.94*span)*(1.+.031*s);
       vec2 crossflow=rotate(a)*(1.887+2.213*opening)+vec2(rr,ss)*.277;
       speed=vec3(crossflow.x,vy,crossflow.y);
       p.xz+=rotate(row)*1.25;p.y=.819;
       radius=.042+.056*age+.075*age*seed.x;
       lengthF=.155+.217*age;
       alpha=pressure*(.132+.312*seed.y)/max(1.,age*1.659);
       bloom=.5*opening;
       salt=direction;
    }else if(form<3.5){
       // Crossing water arches. The nozzles face three directions on
       // alternate cycles, without moving a particle already in flight.
       age=emission(t,dt,2.177);
       float start=t-age;
       float wave1=wave(1.227*start+u*.146);
       float heightF=1.926+2.223*wave1+.697*wave(.571*start);
       float vy=sqrt(19.62*heightF)*(1.+s*.018);
       float span=row*(6.713+1.687*sin(.665*start+abs(u)*.209));
       float side=sign(row);
       speed=vec3(span*4.905/vy+rr*.21,vy,(ss*.227-1.691)*4.905/vy);
       p.y=.328;
       radius=.023+.038*age+.038*seed.y*age;
       lengthF=.094+.036*seed.x+.043*age;
       alpha=.146+.281*seed.z;
       m=smoothstep(.014,.212,wave(.285*start+.85+u*.064));
       alpha*=.054+.946*m;
       salt=side*.591;
    }else if(form<4.5){
       // Seven brass rings and their central spikes.
       age=emission(t,dt,2.79);
       float start=t-age;
       float pressure=wave(1.691*start+abs(u)*.213);
       float rise=smoothstep(.022,.888,pressure);
       float centre=step(6.4,row);
       float heightF=mix(.19,1.524,rise)+centre*(.723+2.813*pow(pressure,2.))*(.163+.844*smoothstep(.1,14.,abs(u)));
       float tilt=.719+.488*sin(.842*start+row);
       float vy=sqrt(19.62*heightF)*(1.+.091*s);
       vec2 move=rotate(row)*(tilt+.33*rr)*(1.-centre);
       speed=vec3(move.x+.154*s,vy,move.y+.272*ss);
       p.xz+=rotate(row)*1.436*(1.-centre);
       if(abs(u)<1.)speed.x-=.641*centre;
       p.y=.425;
       radius=.026+age*.041+.028*seed.z*age+.029*centre;
       lengthF=.056+.065*seed.z+.043*age;
       alpha=(.124+.176*seed.y)*(.358+.647*rise);
       bloom=centre*.679;
       salt=-1.337;
    }else if(form<5.5){
       // Fine mist at the feet of the large fans. Slowly advected,
       // with soft edges so no quad silhouette is ever visible.
       age=fract(t*(.109+.061*seed.y)+dt);
       p.x+=rr*26.+age*(1.31+1.133*seed.w);
       p.z+=ss*8.31-1.94*age;
       p.y=.36+age*(.824+.94*seed.z)+.35*sin(2.28*t+u);
       radius=.738+age*(.513+.967*seed.x);
       lengthF=radius*.484;
       alpha=.019*sin(3.14159*age);
       smoke=1.;
       salt=-.571;
    }else{
       // A crown of taller straight jets behind the prism. Sequential
       // rise and fall phases cross at the centre of the basin.
       age=emission(t,dt,5.431);
       float start=t-age;
       float up=wave(.892*start-abs(u)*.362);
       float gain=wave(.311*start+2.16);
       float peak=6.412+7.632*gain+14.92*up*up*(.56+.447*wave(.571*start));
       speed=vec3(.136*u+.209*rr,sqrt(19.62*peak)*(1.+.046*ss),.753+.416*s);
       p.y=.255;
       radius=.071+age*(.053+.093*seed.z);
       lengthF=.347+.061*age;
       alpha=(.326+.149*seed.x)*(.197+.803*gain)/max(.89,1.081*age);
       salt=2.36;
    }
    if(form<4.5||form>5.5){
       float fall=max(0.,age-speed.y/g);
       vec3 place=p+age*speed;
       place.y-=.5*g*age*age;
       float impact=(speed.y+sqrt(speed.y*speed.y+2.*g*max(0.,p.y-.052)))/g;
       speed.y-=age*g;
       float wind=age*age*(.046+.062*sgRain);
       place.xz+=vec2(wind,wind*.61)+fall*fall*vec2(rr,ss)*.681;
       place.y+=age*.021*sin(rr*7.+u+age*3.);
       scint*=.73+.51*wave(seed.x*87.256+.72*timeF+place.y*1.17);
       alpha*=smoothstep(-.062,.211,place.y)*(1.-smoothstep(.057,.813,fall)*(.722-.367*k));
       alpha*=smoothstep(.002,.036,age);
       radius+=.081*fall;
       // Spent drops turn into short-lived splashes at the computed
       // intersection with the basin, inheriting lateral momentum.
       #ifndef CORE_F
       float since=age-impact;
       if(since>0.&&since<.429){
          float falling=max(0.,impact*.5);
          vec2 target=p.xz+impact*speed.xz+vec2(1.,.61)*impact*impact*(.046+.062*sgRain)
                +falling*falling*vec2(rr,ss)*.681;
          float spread=.573+seed.y*1.187;
          vec2 dir=rotate(87.325*rr+19.61*ss)*spread;
          speed=vec3(dir.x+.152*speed.x,.49+1.372*seed.x,dir.y+.152*speed.z);
          place.xz=target+speed.xz*since;
          place.y=.079+max(0.,speed.y*since-4.905*since*since);
          speed.y-=g*since;
          float foam=1.-smoothstep(.013,.422,since);
          float up=smoothstep(.016,.092,place.y-.074);
          radius=(.221+.319*seed.y+.271*since)*(1.-.47*up);
          lengthF=radius*.916;
          alpha=(.087+.092*seed.z)*foam*smoothstep(.0,.029,since);
          smoke=.82;
          bloom=.986;
          if(form<.5)alpha*=.36;
       }
       #endif
       p=place;
    }
    #ifndef CORE_F
    if(alpha<.00009){
       gl_Position=vec4(-4.,-4.,-4.,1.);radiance=vec4(0.);coord=vec2(0.);feather=0.;return;
    }
    #else
    if(p.y<0.){alpha=0.;p.y=0.;}
    #endif
    vec4 viewP=modelViewMatrix*vec4(p,1.);
    vec3 axis=mat3(modelViewMatrix)*speed;
    vec2 alongV=normalize(axis.xy+vec2(.00001));
    vec2 normalV=vec2(alongV.y,-alongV.x);
    float dist=max(1.,-viewP.z);
    #ifdef CORE_F
       float original=radius;
       radius=form<1.5||form>5.5?.067:form<2.5?.051:.038;
       radius*=1.+age*.153+.089*sin(63.*age+8.*t);
       alpha*=1.69*exp(-age*(form>2.5&&form<5.5?1.318:.614))*(.74+.524*wave(87.2*age-2.4*t+sin(u*.368)));
    #else
       if(smoke<.5){
          float fine=smoothstep(.034,.709,seed.y);
          float part=.321+.364*fine;
          radius*=part;
          lengthF*=.321+.476*fine;
          alpha*=1.139;
       }
    #endif
    float pixel=.000781*dist;
    float r=max(pixel,radius);
    lengthF=max(lengthF,r*.924);
    alpha*=min(1.,radius/r)*min(1.,(radius+.427)/lengthF);
    #ifdef CORE_F
       viewP.xy+=position.x*normalV*r;
       coord=vec2(position.x,0.);
    #else
       viewP.xy+=position.x*normalV*r+position.y*alongV*lengthF;
       coord=position.xy;
    #endif
    gl_Position=projectionMatrix*viewP;
    vec3 lamp=spectrum(p.x,p.y,salt);
    // Fine bands of projected light travel across the moving water film.
    float ripple=wave(.674*length(vec2(p.x-u,p.y*1.38))-timeF*2.016+row);
    float tilt=wave(.311*(.791*p.x+p.y*2.139)+timeF*.944);
    float grain=wave(.63*row+.367*age+.367*t+u*.261);
    float mask=mix(.582+.48*grain,.281+.51*ripple+.493*tilt*tilt,k);
    vec3 col=mix(lamp,vec3(.871,.974,.99),.014+.068*bloom+.027*seed.w);
    col=mix(col,col.zyx,.126*k*ripple);
    col*=scint*mask*(1.021+1.615*exp(-.55*p.y))*(1.-.27*smoke);
    float visibility=smoothstep(.476,2.86,dist)*exp(-.00000117*dist*dist);
    float density=densityF;
    #ifdef CORE_F
       density=1.171;
    #endif
    radiance=vec4(col,alpha*gainF*visibility*density);
    feather=smoke;
 }`
const fragment=`
 varying vec2 coord;
 varying vec4 radiance;
 varying float feather;
 void main(){
    float rr=dot(coord,coord);
    if(rr>1.)discard;
    float soft=1.-rr;
    float falloff=mix(soft*soft,soft*soft*soft*soft,feather);
    gl_FragColor=vec4(radiance.rgb*1.691,radiance.a*falloff);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`
export function spray(scene,sg,uniforms){
 const rng=random(13852291)
 const geom=new T.InstancedBufferGeometry()
 const pumps=[]
 function add(n,x,z,i,f){pumps.push({n,x,z,i,f})}
 for(let side of [-1,0,1]){
   add(side?6634:10160,side*34.36,side?56.61:22.75,side,0)
   add(1174,side*35.55,side?56.61:22.75,side,5)
 }
 for(const side of [-1,1]){
   for(let i=1;i<=22;i++)add(366,side*3.171*i,26.46+2.819*i,i,1)
   for(let i=1;i<=6;i++)add(651,side*3.326*i,26.46-3.067*i,i,6)
 }
 for(let [n,[x,z]] of lamps.entries()){
   if(n%2!==0)for(let j=0;j<9;j++)add(455,x,z,tau*j/9,2)
   else for(let j=0;j<7;j++)add(289,x,z,tau*j/7,2)
 }
 for(let i=-6;i<=6;i++){
    const x=i*7
    for(const side of [-1,1])if(Math.abs(i+side)<=6)add(351,x,arc(x)-2,side,3)
 }
 for(const x of brass){
    for(let j=0;j<12;j++)add(151,x,arc(x),tau*j/12,4)
    add(393,x,arc(x),7,4)
 }
 const total=pumps.reduce((n,p)=>n+p.n,0)
 const a=new Float32Array(4*total),b=new Float32Array(4*total)
 // Permute whole particles once, not every frame. Trimming the draw
 // range at a distance then thins every nozzle in equal proportions.
 const order=Array.from({length:total},(_,i)=>i)
 for(let i=total-1;i>0;i--){
    const j=floorIndex(rng(),i+1),k=order[i];order[i]=order[j];order[j]=k
 }
 let id=0
 for(const {n,x,z,i,f} of pumps)for(let j=0;j<n;j++){
    const o=order[id++]*4
    a[o]=x;a[o+1]=z;a[o+2]=i;a[o+3]=f
    b[o]=rng();b[o+1]=rng();b[o+2]=rng();b[o+3]=(j+rng())/n
 }
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geom.setIndex([0,1,2,0,2,3])
 geom.setAttribute('fountain',new T.InstancedBufferAttribute(a,4))
 geom.setAttribute('dropID',new T.InstancedBufferAttribute(b,4))
 geom.instanceCount=total
 const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{...uniforms,sgRain:weatherUniforms(sg).sgRain},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const plume=new T.Mesh(geom,m)
 plume.name='Spectra / spray and ballistic arches';plume.frustumCulled=false;plume.renderOrder=8
 scene.add(plume)
 // The central laminar stream is drawn as a continuous strip from
 // the same ballistics as the spray. It dissolves before the apex.
 const forms=pumps.filter(p=>p.f!==0&&p.f!==5)
 const strip=new T.InstancedBufferGeometry()
 const positions=[],idx=[]
 for(let i=0;i<=106;i++){
    positions.push(-1,i/106,0,1,i/106,0)
    const j=i*2
    if(i>0)idx.push(j-2,j-1,j,j,j-1,j+1)
 }
 strip.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 strip.setIndex(idx)
 const stems=new T.InstancedBufferAttribute(new Float32Array(forms.flatMap(({x,z,i,f})=>[x,z,i,f])),4)
 strip.setAttribute('fountain',stems);strip.setAttribute('dropID',stems)
 strip.instanceCount=forms.length
 const line=new T.ShaderMaterial({defines:{CORE_F:1},vertexShader:vertex,fragmentShader:fragment,uniforms:m.uniforms,
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 line.forceSinglePass=true
 const ribbons=new T.Mesh(strip,line)
 ribbons.name='Spectra / laminar column';ribbons.frustumCulled=false;ribbons.renderOrder=7
 scene.add(ribbons)
 return {plume,total,ribbons}
}
const floorIndex=(sample,n)=>Math.floor(sample*n)

