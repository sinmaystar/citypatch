import * as T from 'three'
import {reefDrive} from './models/hardware.js'

const shoulder=1.62,bowRows=12,columns=17,life=1.62
export const stern=-(reefDrive.motorZ+reefDrive.screwZ)
export const stations=56
const maxRows=bowRows+stations
const {smoothstep,lerp}=T.MathUtils
const along=(row,adjacent,metres)=>adjacent?.stroke===row.stroke
  ?metres+Math.hypot(row.x-adjacent.x,row.z-adjacent.z):0

const vertexShader=`
  attribute vec4 track;
  varying vec4 mark;
  varying vec3 surface;
  void main(){
    mark=track;
    surface=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

const fragmentShader=`
  uniform float time,day;
  varying vec4 mark;
  varying vec3 surface;
  float hash(vec2 p){
    vec3 h=fract(p.xyx*.1234);
    h+=dot(h,h.yzx+31.79);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),z=fract(p);
    vec2 u=z*z*(3.-2.*z);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
  }
  void main(){
    vec2 p=surface.xz;
    float x=mark.x,arm=mark.y,age=mark.z,force=mark.w;
    float elapsed=abs(age),later=max(0.,age);
    float width=.15+.08*force+.31*later;
    float swell=noise(p*1.67+vec2(-.13,.05)*time);
    float drift=noise(p*3.91+vec2(-.18,.14)*time);
    float cells=noise(p*12.4+vec2(.31,-.49)*time);
    float grain=mix(.5,cells,1.-smoothstep(.045,.18,length(fwidth(p))));
    float bubbles=smoothstep(.36,.68,swell*.44+drift*.35+grain*.28);

    float lateral=abs(x);
    float front=lateral-arm+(.074+.26*elapsed)*(drift-.5);
    float ridge=exp(-1.72*abs(front)/width);
    float lee=exp(-2.42*abs(front+width*.82)/width);
    float lip=exp(-2.15*abs(front-width*1.24)/width);
    float amplitude=force*(1.-smoothstep(.63,1.61,later));
    float bow=amplitude*smoothstep(-.99,-.78,age);
    float nearHull=1.-smoothstep(.014,.36,age);

    float joined=smoothstep(.021,.16,later);
    float propArm=mix(${reefDrive.beam},.075,joined);
    float propWidth=.136+.80*smoothstep(0.,.63,later);
    float propX=(lateral-propArm+.23*joined*(drift-.5))/propWidth;
    float racing=smoothstep(-.021,.017,age)*(1.-smoothstep(.58,1.48,later));
    float prop=exp(-1.20*propX*propX)*force*racing;
    float churn=exp(-1.04*lateral/max(.48,arm*.62))*racing*amplitude;

    vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
    vec3 sight=normalize(cameraPosition-surface);
    float facing=abs(dot(sight,n));
    float grazing=1.-facing;
    float edgeFade=smoothstep(.035,.32,facing);
    float crest=(.055+.36*nearHull+.09*grazing)*ridge*(.18+.82*bubbles);
    float white=(crest+lip*.08*bubbles)*bow*edgeFade;
    white+=prop*(.10+.70*bubbles);
    float shadow=(lee*.15+lip*.08)*bow*edgeFade+.12*churn+prop*.16*(1.-bubbles);
    float alpha=min(.86,white+shadow)*(1.-smoothstep(arm+width*1.20,arm+width*2.38,lateral));
    if(alpha<.005)discard;

    vec3 foam=mix(vec3(.34,.40,.39),vec3(.92,.94,.89),.41+.59*bubbles);
    vec3 tint=mix(vec3(.062,.125,.133),foam,white/max(.001,white+shadow));
    tint*=.18+.82*day;
    gl_FragColor=vec4(tint,alpha);
    #include <colorspace_fragment>
  }
`

export function washPower(speed){
  return speed<0?.33*smoothstep(-speed,1.35,10):.32*smoothstep(speed,1.35,4)+.68*smoothstep(speed,3,19)
}

export function whitewater(ctx,wash){
  const geometry=new T.BufferGeometry()
  function vertices(name,size){
    const a=new T.BufferAttribute(new Float32Array(maxRows*columns*size),size)
    geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  }
  const positions=vertices('position',3),track=vertices('track',4)
  const faces=new T.BufferAttribute(new Uint16Array((maxRows-1)*(columns-1)*6),1)
  geometry.setIndex(faces.setUsage(T.DynamicDrawUsage))
  const uniforms={time:{value:0},day:{value:1}}
  const material=new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Speedboat · displaced water and aerated propeller wash'
  mesh.frustumCulled=false
  mesh.renderOrder=2
  mesh.visible=false
  ctx.stage.add(mesh)

  const opacity=new Float32Array(stations)
  let row=0,written=0,previous=-1
  function fill(x,z,fx,fz,arm,age,force,stroke,reverse=false){
    const later=Math.max(0,age)
    const width=.15+.08*force+.31*later
    const decay=1-.81*smoothstep(age,.04,.47)-.19*smoothstep(age,.47,life)
    const leading=smoothstep(age,-1,-.71)
    const turbulence=.51*Math.sin(.89*x+.57*z-2.6*ctx.time)+.49*Math.cos(1.62*x-.82*z+3.1*ctx.time)
    arm*=1+(.029+.026*later)*turbulence
    const crest=(.14+.11*(1-smoothstep(age,-.02,.38)))*force*leading*decay*(.84+.16*turbulence)
    const lanes=[0,arm*.34,arm*.69,arm-width*.20,arm,arm+width*.32,arm+width*.71,arm+width*1.25,arm+width*2.4]
    for(let j=0;j<columns;j++){
      const band=j-8,cross=lanes[Math.abs(band)]*Math.sign(band)
      const u=x-fz*cross,v=z+fx*cross
      const lift=crest*Math.exp(-2*((Math.abs(cross)-arm)/width)**2)
      const wet=smoothstep(wash.wetDepth(u,v),.024,.33)
      const i=row*columns+j
      // A survey can animate hulls with swell samples while drawing a flat bay.
      const surfaceY=Math.max(wash.levelAt(u,v)+.036,ctx.water.level(u,v)+.014)
      positions.setXYZ(i,u,surfaceY+wet*lift,v)
      track.setXYZW(i,cross,arm,age,wet*force)
      const a=i-columns-1
      if(row&&j&&stroke===previous&&(wet||track.getW(i-1)||track.getW(a)||track.getW(a+1))){
        const indices=faces.array
        indices[written++]=a
        indices[written++]=reverse?a+1:i
        indices[written++]=reverse?i:a+1
        indices[written++]=a
        indices[written++]=reverse?i:i-1
        indices[written++]=reverse?i-1:i
      }
    }
    row++
    previous=stroke
  }

  return {
    update(boat,moving){
      const {time}=ctx
      const {track:history,stroke}=wash
      while(history.length&&time-history.at(-1).time>life)history.pop()
      row=written=0
      previous=-1
      if(moving&&Math.abs(boat.speed)>1.35){
        const fx=Math.sin(boat.yaw),fz=-Math.cos(boat.yaw)
        const force=washPower(boat.speed)
        if(boat.speed>0){
          const bow=2.35-.32*force
          for(let i=0;i<bowRows;i++){
            const t=i/(bowRows-1),along=lerp(bow,stern,t)
            const wide=.15+.77*smoothstep(t,0,.39)+(shoulder-.92)*smoothstep(t,.17,1)
            fill(boat.p.x+fx*along,boat.p.z+fz*along,fx,fz,wide,t-1,force,stroke)
          }
        }else fill(boat.p.x+fx*stern,boat.p.z+fz*stern,fx,fz,.81,0,force,stroke,true)
      }
      // A young or interrupted trail can end before the age fade begins.
      let tail=0,head=0
      for(let i=history.length-1;i>=0;i--){
        tail=along(history[i],history[i+1],tail)
        opacity[i]=smoothstep(tail,0,3.2)
      }
      for(const [i,wake] of history.entries()){
        head=along(wake,history[i-1],head)
        const attached=moving&&wake.stroke===stroke
        const taper=Math.min(opacity[i],attached?1:smoothstep(head,0,1.6))
        const age=time-wake.time
        const reverse=wake.speed<0
        const growth=reverse?.57:1.11+wake.speed*.119
        const arm=(reverse?.81:shoulder)+age*growth
        const shift=age*(reverse?.44:-.42)
        fill(wake.x+wake.fx*shift,wake.z+wake.fz*shift,wake.fx,wake.fz,
          arm,age,washPower(wake.speed)*taper,wake.stroke,reverse)
      }
      mesh.visible=written>0
      if(!mesh.visible)return
      uniforms.time.value=time
      uniforms.day.value=ctx.weather().day
      geometry.setDrawRange(0,written)
      for(const [buffer,count] of [[positions,row*columns*3],[track,row*columns*4],[faces,written]]){
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0,count)
        buffer.needsUpdate=true
      }
    },
    dispose(){
      ctx.stage.remove(mesh)
      geometry.dispose()
      material.dispose()
    }
  }
}
