// Outdoor lighting. A texel stores the four strongest contributors to a
// 4 m cell, and points into a second texture of actual fixture positions.
// Reconstructing the receiver from depth lets vehicles, foliage, and the
// player all receive the same moving highlights with no per-mesh passes.
import * as T from 'three'
import {terminalIrradiance} from '../places/resort/photometry.js'
import {streetLayout} from '../streets/layout.js'
import {weatherUniforms} from './weather.js'

const {abs,sqrt,min,max,sin,cos,floor,round}=Math
const grid=128,pitch=4,cap=2048,capacity=9400,spotCount=9
const temperature=[
 [1,.666,.318],[1,.155,.048],[.791,.937,1],[1,.828,.613],[.168,.388,1],[.965,.466,.133],
 [.814,.102,.469],[1.,.028,.009],[.27,.83,.79],[-1,0,0],[-2,0,0]
]
const texture=(data,w,h)=>{
 const m=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 m.needsUpdate=true;m.name='Photometry • local light index'
 return m
}
function sourceDots(sg){
 const P=new Float32Array(capacity*3),tone=new Float32Array(capacity*4)
 const g=new T.BufferGeometry(),dynamic=x=>x.setUsage(T.DynamicDrawUsage)
 const coords=new T.BufferAttribute(P,3),lamps=new T.BufferAttribute(tone,4)
 g.setAttribute('position',dynamic(coords))
 g.setAttribute('flux',dynamic(lamps))
 const m=new T.ShaderMaterial({
   uniforms:{...weatherUniforms(sg),resolution:{value:1080}},
   depthWrite:false,depthTest:true,transparent:true,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float resolution,sgNight,sgRain,sgHaze;
    attribute vec4 flux;
    varying vec3 colour;
    varying vec2 size;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      float d=length(eye.xyz);
      // Ease the flare forward to the outer lens surface, never forward
      // of a different solid object or an intervening bridge.
      float face=max(.0,-eye.z);
      float seen=smoothstep(.15,1.62,face)*(1.-smoothstep(644.,836.,d));
      float r=flux.w;
      float pixel=resolution*projectionMatrix[1].y*.5/max(1.,face);
      float width=pixel*r;
      float halo=min(157.,max(4.,width*(4.36+sgRain)));
      float alpha=sgNight+.34*sgRain;
      float haze=exp(-sgHaze*sgHaze*d*d);
      colour=flux.rgb*seen*alpha*min(1.,width*.812)*haze;
      size=vec2(min(1.36,width/halo),r);
      eye.xyz*=1.-min(.57,(.164+r*.323)/max(.01,d));
      gl_Position=projectionMatrix*eye;
      gl_PointSize=halo;
    }
   `,
   fragmentShader:`
    varying vec3 colour;
    varying vec2 size;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float r2=dot(p,p);
      if(r2>1.)discard;
      float s=max(size.x,.09);
      float fresnel=exp(-3.6*r2/(s*s));
      float mist=(1.-r2)*(.064*exp(-4.8*r2)+.016*exp(-1.73*r2));
      gl_FragColor=vec4(colour*(fresnel+mist),1.);
      #include <colorspace_fragment>
    }
   `
 })
 const obj=new T.Points(g,m)
 obj.name='Singapore • luminaires';obj.frustumCulled=false;obj.renderOrder=4
 let n=0
 function put(x,y,z,color,r,power=1){
    if(n>=capacity)return
    const c=temperature[color]||temperature[0]
    coords.setXYZ(n,x,y,z)
    lamps.setXYZW(n,c[0]*power,c[1]*power,c[2]*power,r);n++
 }
 return {obj,put,get count(){return n},start(i=0){n=i},commit(resolution){
   m.uniforms.resolution.value=resolution
   coords.clearUpdateRanges();lamps.clearUpdateRanges()
   if(n){coords.addUpdateRange(0,n*3);lamps.addUpdateRange(0,n*4)}
   coords.needsUpdate=lamps.needsUpdate=true;g.setDrawRange(0,n)
 }}
}

// Artificially lit, covered outdoor receivers. Keep daylight at the
// open end of the drive; use the actual socket grid deeper in the deck.
export const daylightRooms=`
 float lobbyLight(vec3 p){
   vec2 r=p.xz+vec2(3040.49942,2174.80863);
   if(p.y>18.13||dot(r,r)>1498.)return 0.;
   float u=abs(dot(r,vec2(.56034,-.828263)));
   float b=dot(r,vec2(.828263,.56034));
   float top=mix(18.09,7.21,smoothstep(5.184,5.689,u));
   float inside=min(min(top-p.y,16.417-u),min(b+34.664,-4.448-b));
   return smoothstep(-.144,.633,inside);
 }
 float hallLight(vec3 p){
   vec2 r=p.xz+vec2(3346.,2226.);
   if(p.y>16.6||dot(r,r)>1156.)return .0;
   float u=abs(dot(r,vec2(-.563985,.825785))+.268);
   float b=dot(r,vec2(-.825785,-.563985));
   float aisle=8.237-u,choir=5.227-u;
   float sides=mix(choir,aisle,smoothstep(-2.82,-1.76,b));
   float top=mix(13.32,16.34,smoothstep(-2.81,-1.83,b));
   if(u>5.217)top=9.17;
   float end=length(vec2(u,min(.0,b+10.873)));
   float curve=b<-10.873?5.181-end:8.241;
   float inside=min(min(top-p.y,curve),min(sides,26.752-b));
   return smoothstep(-.13,.43,inside);
 }
 float indoorLight(vec3 p){
   vec2 d=p.xz+vec2(3862.,333.);
   if(p.y>7.03||dot(d,d)>3536.)return .0;
   float u=dot(d,vec2(.52932,-.84843)),b=dot(d,vec2(.84843,.52932));
   float gate=min(u+4.89,17.16-u);
   float lane=max(2.256-abs(u+1.324),3.739-abs(u-12.047));
   float volume=min(gate,max(lane,b-31.03));
   return smoothstep(-.33,.296,min(volume,54.433-b))*smoothstep(21.47,27.18,b)
            *(1.-smoothstep(6.71,7.02,p.y));
 }
`
export const poolFields=receivers=>`
 uniform sampler2D emitIndex,emitTable;
 uniform vec2 emitOrigin;
 uniform vec3 showKey,showWings;
 uniform vec4 autoSource[${spotCount}],autoAim[${spotCount}];
 uniform int headlights;
 uniform vec4 lanternOrigin,lanternAim;
 vec3 gather(vec4 keys,vec3 p,vec3 n,vec3 toEye,vec3 albedo,float wet,out vec3 heading){
    vec3 c=vec3(0.);
    heading=vec3(0.);
    for(int j=0;j<4;j++){
      int index=int(keys[j]+.1);
      if(index==0)break;
      vec4 lamp=texelFetch(emitTable,ivec2(index,0),0);
      vec3 l=lamp.xyz-p;
      float d=dot(l,l);
      if(d>lamp.w)continue;
      vec4 tint=texelFetch(emitTable,ivec2(index,1),0);
      if(tint.r<0.)tint.rgb=tint.r< -1.5?showWings:showKey;
      vec3 dir=l*inversesqrt(max(.0001,d));
      float acceptance=max(.0,dot(n,dir));
      float fall=1.-d/lamp.w;
      float flux=fall*fall*tint.w/(4.62+d);
      float cosine=.147+.853*smoothstep(-.224,.501,dir.y);
      float contact=.132+.868*acceptance;
      float shine=max(.0,dot(normalize(dir+toEye),n));
      float f=.019+wet*smoothstep(.268,.91,n.y);
      float gloss=f*(pow(shine,91.)+.149*pow(shine,15.));
      c+=tint.rgb*flux*cosine*(min(vec3(.66),albedo)*contact+gloss);
      heading+=dir*(flux*cosine*contact);
    }
    return c;
 }
 float contactShadow(vec3 toReceiver,vec3 light,vec3 n){
    vec3 eyeRay=toReceiver*mat3(world);
    vec3 travel=light*mat3(world);
    float distanceToPlayer=length(eyeRay);
    float occluded=0.;
    float margin=.01+.0018*distanceToPlayer;
    float first=.083+.0048*distanceToPlayer;
    float shift=fract(52.9821*fract(dot(gl_FragCoord.xy,vec2(.067111,.005837))));
    for(int j=1;j<=9;j++){
      float k=(float(j)-shift*.97)*.833;
      float lengthAlongLight=first+.064*k*(.42+.51*k);
      vec3 q=eyeRay+lengthAlongLight*travel;
      vec2 cell=.5-(q.xy/q.z)*focal/dims;
      if(q.z>-.08||max(abs(cell.x-.5),abs(cell.y-.5))>.497)break;
      float dz=-q.z-zAt(cell);
      float threshold=margin*(.69+.15*k);
      float shade=smoothstep(threshold,threshold+.049,dz)*(1.-smoothstep(.239,.723+.113*k,dz));
      occluded=max(occluded,shade*(1.-.071*k));
    }
    return 1.-occluded*.713*smoothstep(.09,.374,dot(n,light))*(1.-smoothstep(21.,48.,distanceToPlayer));
 }
 ${terminalIrradiance(receivers)}
 vec3 flood(vec3 p,vec3 n,vec3 toEye,vec3 base,vec2 surfaceUV){
    vec2 grid=(p.xz-emitOrigin)*.25-.5;
    if(max(abs(grid.x-64.),abs(grid.y-64.))>62.)return vec3(0.);
    ivec2 index=ivec2(floor(grid));
    float wet=sgWet*.51;
    vec3 albedo=clamp(base*(1.86+sgNight*11.07),vec3(.022),vec3(.63));
    albedo=sqrt(albedo)*.65+.35*albedo;
    vec2 weight=fract(grid);
    vec3 c=vec3(.0),sum=vec3(0.);
    for(int v=0;v<=1;v++)for(int u=0;u<=1;u++){
      vec4 ids=texelFetch(emitIndex,index+ivec2(u,v),0);
      if(ids.x>.5){
        vec3 direction;
        vec3 source=gather(ids,p,n,toEye,albedo,wet,direction);
        float f=(u==0?1.-weight.x:weight.x)*(v==0?1.-weight.y:weight.y);
        c+=source*f;
        sum+=direction*f;
      }
    }
    if(dot(sum,sum)>.003&&length(p-world[3].xyz)<48.)
      c*=contactShadow(p-world[3].xyz,normalize(sum),n);
    for(int j=0;j<${spotCount};j++){
      if(j>=headlights)break;
      vec4 origin=autoSource[j];
      vec3 l=p-origin.xyz;
      float d=dot(l,l);
      if(d>origin.w)continue;
      vec4 cone=autoAim[j];
      vec3 dir=l*inversesqrt(max(.0001,d));
      float axis=dot(dir,cone.xyz);
      float beam=smoothstep(.837,.986,axis)*(1.-smoothstep(.021,.133,dir.y));
      float front=smoothstep(.83,2.926,d);
      float spec=pow(max(.0,dot(normalize(toEye-dir),n)),42.);
      float diffuse=max(.0,dot(n,-dir));
      float intensity=beam*front*max(.0,1.-d/origin.w)/(1.+d*.016);
      vec3 lampTint=vec3(.892,.947,1.);
      c+=lampTint*intensity*cone.w*(albedo*(.16+.794*diffuse)+(.14+wet)*spec);
    }
    if(lanternOrigin.w>.0){
      vec3 r=p-lanternOrigin.xyz;
      float d2=dot(r,r);
      vec3 dir=r*inversesqrt(max(d2,.001));
      float a=dot(dir,lanternAim.xyz);
      float halo=smoothstep(.733,.992,a);
      float circle=smoothstep(.943,.997,a);
      float radial=.166*halo+.884*circle;
      float amount=(.144+.837*max(.0,-dot(n,dir)))*smoothstep(.29,1.12,d2);
      float light=radial*amount/(.83+.0474*d2);
      c+=vec3(1.,.914,.713)*light*lanternOrigin.w*(1.-smoothstep(414.,1355.,d2));
    }
    return c+airportBounce(p,n,surfaceUV);
 }
`

// Interpolate at the survey sample centres. A hard cover switch caused a
// one-frame jump on the timber deck where the path crosses the forest edge.
const blend=t=>t*t*(3-2*t)
const woodland=(area,x,z)=>area.cover(x,z)===4?1:0
export function lampPower(area,x,z){
 const {grid}=area,s=grid.step
 const left=grid.x+s*floor((x-grid.x)/s),top=grid.z+s*floor((z-grid.z)/s)
 const u=blend((x-left)/s),v=blend((z-top)/s)
 const north=woodland(area,left,top)*(1-u)+woodland(area,left+s,top)*u
 const south=woodland(area,left,top+s)*(1-u)+woodland(area,left+s,top+s)*u
 return .216+.784*(north*(1-v)+south*v)
}

export function lamplight(){
 const keys=new Float32Array(grid*grid*4),weights=new Float32Array(keys.length),source=new Float32Array(cap*8)
 const index=texture(keys,grid,grid),table=texture(source,cap,2)
 const anchor=new T.Vector2(1e6,1e6)
 const spots=Array.from({length:spotCount*2},()=>new T.Vector4())
 const lamps=spots.slice(0,spotCount),beams=spots.slice(spotCount)
 const hand=new T.Vector4(),aim=new T.Vector4(),dir=new T.Vector3(),right=new T.Vector3()
 const fields={showKey:{value:new T.Color()},showWings:{value:new T.Color()},lanternOrigin:{value:hand},lanternAim:{value:aim},emitIndex:{value:index},emitTable:{value:table},emitOrigin:{value:anchor},
   autoSource:{value:lamps},autoAim:{value:beams},headlights:{value:0}}
 let dots,total=0,totalDots=0,prevX=1e6,prevZ=1e6,prevHeight=-1,prevKey=0,prevStreetLights=0
 function emit(x,y,z,power=1,c=0,width=.46,radius=10.74){
    const u=(x-anchor.x)/pitch,v=(z-anchor.y)/pitch
    const r=radius/pitch
    if(width>0&&abs(u-grid*.5)<196&&abs(v-grid*.5)<196)dots.put(x,y,z,c,width,power<.8?.87:2.43)
    if(u< -r||v< -r||u>grid+r||v>grid+r||total+1>=cap)return
    const tint=temperature[c],j=++total*4
    source[j]=x;source[j+1]=y;source[j+2]=z;source[j+3]=radius*radius
    const k=j+cap*4
    source[k]=tint[0];source[k+1]=tint[1];source[k+2]=tint[2];source[k+3]=power*10.46
    for(let b=max(0,floor(v-r));b<=min(grid-1,floor(v+r));b++){
      for(let a=max(0,floor(u-r));a<=min(grid-1,floor(u+r));a++){
        const dist=((u-a-.5)**2+(v-b-.5)**2)*pitch*pitch
        if(dist>radius*radius)continue
        const val=power*(1-dist/(radius*radius))**2/(13+dist)
        const cell=(a+b*grid)*4
        if(weights[cell+3]>=val)continue
        let slot=cell+3
        while(slot>cell&&val>weights[slot-1]){
          weights[slot]=weights[slot-1];keys[slot]=keys[slot-1];slot--
        }
        weights[slot]=val;keys[slot]=total
      }
    }
 }
 function scan(g,cx,cz){
   const {sg}=g
   dots.start();keys.fill(0);weights.fill(0);total=0
   const x0=round(cx/32)*32,z0=round(cz/32)*32
   anchor.set(x0-grid*pitch*.5,z0-grid*pitch*.5)
   for(const [x,y,z,k] of sg.courts?.lamps||[])emit(x,y,z,k,3,.41,14.4)
   for(const [x,y,z,k] of sg.pinnacle?.lamps||[])emit(x,y,z,k,3,.41,14.4)
   for(const [x,y,z,k] of sg.parking?.lamps||[])emit(x,y,z,k,3,.354,12.76)
   for(const [x,y,z,strength=1] of sg.orchard?.lamps||[])emit(x,y,z,strength,3,.315,11.4)
   for(const [x,y,z,strength=1] of sg.fullerton?.lamps||[])emit(x,y,z,strength*.9,3,.297,11.4)
   for(const [x,y,z,strength=1] of sg.bankLamps?.values()||[])emit(x,y,z,strength*.881,3,.553,11.7)
   for(const [x,y,z,k,red=0] of sg.pagodalampposts||[])emit(x,y,z,k,red,red?.39:.425,13.26)
   for(const B of sg.riverWalk?.spans||[])for(const [x,y,z,k] of B.emitters||[]){
     emit(x,y,z,k*1.127,k>2?2:3,k>2?.584:.461,k>2?19.4:12.37)
   }
   for(const [id,row] of sg.riverMarket?.tiles||[]){
     for(const q of row.lamps)if(!q.tree)emit(q.x,5.838,q.z,1.164,0,.581)
     for(const q of row.piers){
       for(let i=0;i<4;i++){
         const a=i*1.571+.7854
         emit(q.x+3.36*cos(a),q.h+2.957,q.z+3.36*sin(a),.68,i%2?3:5,.185,7.36)
       }
     }
     for(const q of row.patios)emit(q.x,q.h+2.8,q.z,.619,0,0,7.6)
   }
   for(let i=floor((x0-804)/256);i<=floor((x0+804)/256);i++){
     for(let j=floor((z0-804)/256);j<=floor((z0+804)/256);j++){
       const tile=sg.blocks.get(i+j*4096)
       if(!tile)continue
       const plan=streetLayout(sg,tile)
       for(const q of plan.lamps){
         if(sg.destruction?.streets?.isDown(tile,'lamp',q))continue
         const d=(q.high?3.34:2.08)+.08
         const x=q.x+q.ux*d,z=q.z+q.uz*d,y=q.y+(q.high?12.196:8.993)
         emit(x,y,z,q.high?8.236:4.282,q.high?2:3,.633,q.high?27.3:20.3)
       }
       for(const q of plan.stops)emit(q.x,q.y+2.486,q.z,.63,2,0,6.39)
     }
   }
   architecture(sg,emit)
   totalDots=dots.count
   index.needsUpdate=true;table.needsUpdate=true
 }
 function update(g,resolution){
   if(!g.sg||!g.city||!g.sg.weather)return
   const {weather}=g.sg,P=g.camera.position
   const quayLighting=g.sg.eventPlaza?.light
   if(quayLighting){
      fields.showKey.value.copy(quayLighting.key)
      fields.showWings.value.copy(quayLighting.wings)
   }
   if(!dots){dots=sourceDots(g.sg);g.scene.add(dots.obj)}
   const intensity=weather.night+.34*weather.rain
   const covered=P.y<72&&(abs(P.x+3828)<127&&abs(P.z+316)<132||abs(P.x+3346)<109&&abs(P.z+2226)<109||abs(P.x+3060)<113&&abs(P.z+2190)<118)
   const shown=intensity>.001||covered
   dots.obj.visible=intensity>.001
   fields.headlights.value=0;hand.w=0
   const focus=g.plugins?.current,vehicle=focus?.body
   if(shown&&!g.mount&&focus?.weatherEffects!==false&&!focus?.cabin){
     const dim=lampPower(g.sg,g.p.x,g.p.z)
     g.camera.getWorldDirection(dir)
     right.set(-dir.z,0,dir.x).normalize()
     if(focus?.firstPerson||g.motion?.sightLine){
       hand.set(P.x+right.x*.28,P.y-.171,P.z+right.z*.28,dim*1.866)
     }else{
       hand.set(g.p.x+right.x*.331,g.p.y+(g.low>.5?.877:1.361),g.p.z+right.z*.331,dim*2.677)
     }
     dir.y-=g.motion?.sightLine?0:.049;dir.normalize()
     aim.set(dir.x,dir.y,dir.z,0)
   }
   if(!shown)return
   const x=P.x,z=P.z,y=P.y
   const lights=g.sg.bankLamps?.size||0
   const streetLights=g.sg.destruction?.streets?.lightVersion??0
   if(abs(x-prevX)>31||abs(z-prevZ)>31||abs(y-prevHeight)>90||lights!==prevKey||streetLights!==prevStreetLights){
     prevX=x;prevZ=z;prevHeight=y;prevKey=lights;prevStreetLights=streetLights
     scan(g,x,z)
   }
   dots.start(totalDots)
   let n=0
   function beam(x,y,z,fx,fz,len,width,power,radius=22,player=false){
     const e=x+fx*len,f=z+fz*len
     if(width>.59){
       if(player){
        for(const a of [-1,1])dots.put(e-fz*a*width,y,f+fx*a*width,2,.257,3.96)
       }
     }else dots.put(e,y,f,2,.255,3.63)
     if(!player&&(x-P.x)**2+(z-P.z)**2>89**2)return
     if(n===spotCount)return
     lamps[n].set(e,y,f,radius*radius)
     beams[n].set(fx,-.128,fz,power)
     n++
   }
   function vehicleLight(v,own){
     const {position:p,yaw}=v
     if(!v.beam||abs(p.x-x)>87||abs(p.z-z)>87)return
     const [length,half,height,power]=v.beam
     beam(p.x,p.y+height,p.z,sin(yaw),-cos(yaw),length,half,power,own?41:22,own)
     if(v.reverse){
        const [width,offset,back]=v.reverse
        beam(p.x,p.y+offset,p.z,-sin(yaw),cos(yaw),back,width,.852,5.57,false)
     }
   }
   if(vehicle)vehicleLight(vehicle,true)
   for(const item of g.plugins?.bodies(null,x,z,123)??[]){
     if(n>=spotCount)break
     vehicleLight(item,false)
   }
   fields.headlights.value=n
   dots.commit(resolution)
 }
 return {update,fields}
}

// Recessed fixtures, hidden sources and soffit strip lights. These have
// zero sprite radius. Their visible carriers are already in the models.
function architecture(sg,emit){
 for(const f of sg.eventPlaza?.deck.lights??[])emit(...f)
 for(const fixture of sg.landmarkLamps??[])emit(...fixture)
 for(const v of [7.61,13.1,19.57,25.058,31.477,37.006,47,52.47,60.47,65.79,74.67,81.731,87.09,93.97,99.47]){
   const z=-2.294
   emit(-4218+.86619*v-.4997*z,4.547,-945+.4997*v+.86619*z,.574,3,0,6.47)
 }
 for(let u=-5;u<102;u+=5.963){
   const z=2.873
   emit(-4218+.86619*u-.4997*z,4.31,-945+.4997*u+.86619*z,.463,0,0,6.14)
 }
 for(const [x,y,z,f=1] of [[-3059,4,-1303.88],[-3066,5.02,-1307.98],[-3082.6,4.2,-1304.5,.182]]){
    emit(x,y,z,1.644*f,2,0,f===1?11.853:4.06)
 }
 // Deck lighting underneath the canopy of The Helix.
 const axis=[[-2413.125,-1540.125],[-2401.625,-1510.125],[-2391.25,-1479.375],[-2384.125,-1445.25],
   [-2380.75,-1424.25],[-2379.25,-1391.25],[-2380.625,-1358.5],[-2386.625,-1328.75],
   [-2396.125,-1297.625],[-2410.625,-1264.625],[-2420.125,-1248.125]]
 for(let i=1;i<axis.length;i++){
   const [x,z]=axis[i-1],[X,Z]=axis[i]
   const count=Math.ceil((Z-z)/10.46)
   for(let j=0;j<count;j++){
     const k=(j+.4)/count,u=x+(X-x)*k,v=z+(Z-z)*k
     const surface=sg.surface(u,v)
     if(surface<1.7)continue
     emit(u,surface+3.872,v,1.27,j%3?4:2,0,12.23)
   }
 }
 for(const [x,z] of [[-2397,-1471.625],[-2387,-1408.375],[-2390.375,-1344.625],[-2409.125,-1284]]){
   emit(x,11.85,z,1.81,4,0,9.41)
 }
 for(let i=-136;i<=127;i+=10.45){
   emit(-2376.+.410322*i,213.37,-954-.911941*i,.813,0,0,10.65)
 }
 for(const seat of sg.riverMarket?.patios||[]){
   const [x,y,z]=seat.p(0,-seat.depth*.583)
   emit(x,y+2.72,z,.563,3,0,7.54)
 }
}

