import {catchWeight,measure,t as msg} from './messages.js'
import * as T from 'three'
import {fishes} from '../../src/models/angling/species.js'
import {clamp} from '../../src/engine/math.js'
import {dropNet,motion,hoopRange,releasedAt} from './models/landing-net.js'
import {lures} from './rules.js'
import {reef} from './models/hook-reef.js'
import {swimmingFish} from '../../src/models/angling/angling-fish.js'
import {tackle} from './models/angling-tackle.js'
import {releaseObjects} from './models/resources.js'

const {min,max,sin,cos,PI}=Math
const ease=T.MathUtils.smoothstep
const ink='#061b20d8',white='#f8f8ee',mint='#88ebc8',amber='#f2c56b',red='#ff795b',ash='#bad3cf'

// Transform both sides of the meniscus about the same point on the
// skeleton. The magnified hook tank uses another scale and another yaw.
function liftCamera(ctx,landing,aspect,aim,position){
 const {f,phase:t,yaw,center}=landing
 const {R,rise}=motion(f,t)
 const distance=hoopRange(f,aspect)
 const pitch=.696+.305*rise+.164*(1-ease(aspect,.51,1.2)),side=.194*cos(6*t)-.013
 const axis=yaw-side
 aim.copy(center)
 aim.y+=R*.035
 position.set(-sin(axis)*cos(pitch),sin(pitch),cos(axis)*cos(pitch))
 position.multiplyScalar(distance).add(aim)
 position.y=max(position.y,(ctx.water.level(f.p.x,f.p.z)??0)+.109)
 return 37.5+4*(1-rise)
}

function submergedLift(ctx){
 const vertical=new T.Vector3(0,1,0),point=vertical.clone(),aim=point.clone(),eye=point.clone()
 const turn=new T.Quaternion(),orient=turn.clone(),look=new T.Matrix4()
 const anchor=new T.Vector3(0,.18,0)
 return (landing,basket,active,camera,aspect,length,hook)=>{
   const {f,phase:t,net,model,yaw,center}=landing
   const match=ease(t,.002,.093)*(1-ease(t,.684,.854))
   const ratio=length/f.length
   const lens=liftCamera(ctx,landing,aspect,aim,eye)
   turn.setFromAxisAngle(vertical,yaw)
   const locate=p=>point.subVectors(p,center).applyQuaternion(turn).multiplyScalar(ratio).add(anchor)
   const lower=ease(t,.003,.087)
   const k=t<.5?1:match
   basket.position.lerp(locate(net.position),k)
   basket.position.y-=(1-lower)*.51
   basket.position.x-=(1-lower)*1.47
   basket.scale.setScalar(net.scale.x*ratio)
   basket.quaternion.slerp(orient.multiplyQuaternions(turn,net.quaternion),k)
   basket.userData.contact.lerp(net.userData.contact,k)
   basket.userData.water.copy(net.userData.water)
   active.position.lerp(locate(model.position),match)
   active.quaternion.slerp(orient.multiplyQuaternions(turn,model.quaternion),match)
   const u=model.children[0].material.uniforms,target=active.children[0].material.uniforms
   for(const name of ['motion','power','bite'])target[name].value+=(u[name].value-target[name].value)*match
   active.userData.netLoad.copy(model.userData.netLoad)
   active.userData.netLoad.y*=match
   active.userData.supportNet.copy(model.userData.supportNet)
   hook.lerp(active.position,match)
   camera.position.lerp(locate(eye),match)
   const v=point.clone()
   look.lookAt(v,locate(aim),vertical)
   camera.quaternion.slerp(orient.setFromRotationMatrix(look),match)
   camera.fov+=(lens-camera.fov)*match
 }
}

function waterLine(ctx){
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const shore=new T.PerspectiveCamera(),below=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:depth}),above=new T.WebGLRenderTarget(1,1)
 below.texture.generateMipmaps=true;below.texture.minFilter=T.LinearMipmapLinearFilter
 const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const aim=new T.Vector3(),position=new T.Vector3(),temp=new T.Quaternion()
 const u={air:{value:above.texture},water:{value:below.texture},fill:{value:0},now:{value:0},deep:{value:depth},clip:{value:new T.Vector2()},pixel:{value:new T.Vector2()},focus:{value:1},range:{value:.148},day:{value:1},aperture:{value:1}}
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D air,water,deep;
    uniform float fill,now,focus,aperture,range,day;
    uniform vec2 pixel,clip;
    varying vec2 st;
    float distanceAt(vec2 p){
      float z=texture2D(deep,p).r;
      return clip.x*clip.y/(clip.y+z*(clip.x-clip.y));
    }
    vec3 wetLens(vec2 p){
      float z=distanceAt(p);
      // Thin-lens circle of confusion in pixels. Lock focus to the lip and
      // leave a small range either side sharp for the barb and operculum.
      float coc=max(.0,abs(z-focus)-range)/max(.02,z);
      float radius=min(7.,coc*.0093/pixel.y)*aperture;
      float mip=clamp(log2(max(1.,radius)),0.,3.6);
      vec3 c=textureLod(water,p,mip).rgb;
      if(mip>.25){
        vec2 off=radius*.505*pixel;
        vec3 b=vec3(0.);
        for(int j=0;j<5;j++){
          float a=float(j)*1.256637;
          vec2 uv=p+vec2(cos(a),sin(a))*off;
          b+=textureLod(water,uv,max(.0,mip-.39)).rgb;
        }
        c=mix(c,b*.2,.73*smoothstep(.25,1.53,mip));
      }
      if(z<6.7){
        float occ=0.;
        vec2 dx=vec2(.984,.178);
        for(int j=0;j<8;j++){
          float d=distanceAt(p+pixel*dx*(3.1+float(j)*1.16));
          occ+=smoothstep(.003,.048,z-d)*(1.-smoothstep(.061,.24,z-d));
          dx=mat2(.706,.708,-.708,.706)*dx;
        }
        c*=exp(-occ*.119*min(1.,aperture));
      }
      return c;
    }
    void main(){
      float arc=.035*sin(st.x*8.62+now*7.)+.009*cos(st.x*31.+now*12.4);
      float line=st.y-(-.14+fill*1.28+arc);
      float lens=exp(-abs(line)*26.);
      vec2 twist=vec2(.017*cos(st.x*21.+now*8.),.049+.018*sin(st.x*3.-now*14.));
      vec3 dry=fill>=1.?vec3(.0):texture2D(air,clamp(st-twist*lens,.001,.999)).rgb;
      vec3 wet=wetLens(clamp(st+twist*lens,.001,.999));
      vec3 finalColor=mix(wet,dry,smoothstep(-.018,.019,line));
      finalColor=mix(finalColor,vec3(.461,.697,.709)*mix(.126,1.,day),.28*lens);
      finalColor+=vec3(.179,.237,.232)*mix(.174,1.,day)*exp(-abs(line+.011)*136.);
      gl_FragColor=vec4(finalColor,1.);
      #include <colorspace_fragment>
    }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 function render(frame,f,landing,view,fill,zoom,focus){
   const {width,height,quality}=frame
   const camera=ctx.camera.view
   // The above-water lens travels through the actual city to the float.
   // Both cameras meet in a changing, slightly refracted meniscus.
   shore.copy(camera)
   if(landing){
     const k=1-ease(landing.phase,.739,.871)
     const lens=liftCamera(ctx,landing,shore.aspect,aim,position)
     shore.position.lerpVectors(camera.position,position,k)
     temp.copy(shore.quaternion)
     shore.lookAt(aim);shore.quaternion.slerp(temp,1-k)
     shore.fov=camera.fov*(1-k)+lens*k
   }else{
     const stage=ctx.water.level(f.p.x,f.p.z)??0
     aim.copy(f.p);aim.y=stage+.056
     position.copy(camera.position).sub(f.p);position.y=0
     position.setLength(1.17);position.add(aim);position.y=stage+.41
     shore.position.lerpVectors(camera.position,position,zoom)
     // Pass over the caster's shoulder and stay above the rail until the
     // lens is beyond the last solid deck sample.
     if(f.clearance==null){
       let edge=.231
       for(let j=7;j<=31;j++){
         const q=j/32
         const x=camera.position.x+(position.x-camera.position.x)*q
         const z=camera.position.z+(position.z-camera.position.z)*q
         if(ctx.terrain.ground(x,z)>stage)edge=q
       }
       f.clearance=clamp(edge-.104,.335,.794)
     }
     const travel=ease(zoom,f.clearance,1)
     const arc=sin(PI*zoom)
     shore.position.y=camera.position.y*(1-travel)+position.y*travel+arc*.722
     shore.position.x+=cos(ctx.player.yaw)*1.012*arc
     shore.position.z+=sin(ctx.player.yaw)*1.012*arc
     temp.copy(shore.quaternion);shore.lookAt(aim)
     shore.quaternion.slerp(temp,1-zoom)
     shore.fov=shore.fov*(1-zoom)+46*zoom
   }
   shore.near=min(.037,shore.near)
   shore.updateProjectionMatrix();shore.updateMatrixWorld()
   const portrait=fill<=0&&landing&&quality&&landing.phase<.657
   if(fill<=0&&!portrait){frame.world(shore);return}
   if(portrait){
     u.aperture.value=1.415*ease(landing.phase,.15,.244)*(1-ease(landing.phase,.546,.673))
     fill=1
     focus=shore.position.distanceTo(aim)
     view={camera:shore}
   }else u.aperture.value=1
   if(fill<1)above.setSize(width,height)
   below.setSize(width,height)
   u.range.value=portrait?.171*motion(f,landing.phase).R:.148
   u.focus.value=focus
   u.clip.value.set(view.camera.near,view.camera.far)
   u.pixel.value.set(1/width,1/height)
   u.fill.value=fill;u.now.value=ctx.time;u.day.value=ctx.weather().day??1
   if(fill<1)frame.world(shore,above)
   if(portrait)frame.world(shore,below)
   else frame.render(view.scene,view.camera,below)
   frame.render(screen,lens)
 }
 return {render,dispose(){above.dispose();below.dispose();releaseObjects(screen)}}
}
export function createView(ctx){
 const view=reef(),rig=tackle(view.scene),join=waterLine(ctx)
 const basket=dropNet(true),align=submergedLift(ctx)
 view.scene.add(basket)
 const hook=new T.Vector3(),lip=new T.Vector3(),models=new Map()
 const departures=new Map(),start=new T.Vector3(),turn=new T.Euler()
 let active,departing,lastSwap,lastCast
 function render(frame,f,landing){
   const t=ctx.time,{scene,camera}=view
   const {width,height,quality}=frame,aspect=width/height
   const launch=landing?1:ease(f.age,.126,.846)
   const net=!!landing
   const tNet=net?landing.phase:0
   const swim=net&&tNet>.485
   const wet=net?1-ease(tNet,.083,.189)+ease(tNet,.573,.681)*(1-ease(tNet,.886,.994)):ease(f.age,.743,1.083)
   basket.visible=!!net&&wet>0
   camera.fov=38
   const drift=sin(t*.947)*.045
   const portrait=aspect<1
   const framing=clamp(1.423/aspect,1,4.03)
   const wait=f.stage===0,bite=f.stage===1,pull=f.stage===2,p=f.phase
   const lift=landing?ease(landing.phase,0,.16):0
   const arrive=wait?1-ease(f.age,.741,1.492):0
   const jig=wait?sin(PI*f.tug/.49):0
   const rem=f.delay-f.phase
   const nibble=wait&&rem<1.04?sin(PI*clamp((1.01-rem)/.41,0,1)):0
   const closing=wait?ease(.49-rem,0,.443):1
   const hurry=wait?1-ease(f.approach,.16,.812):0
   const flutter=bite?sin(f.phase*24)*.018:0
   const stroke=pull?f.load:0,run=pull?f.force:0
   const strain=pull?f.tension:0
   const jerk=run*sin(p*(f.id===2?21.47:14.14)+.62)+.23*stroke*sin(p*7)
   const dash=pull?run*(f.id===3?-.119:f.id===4?.125:f.id===0?-.066:0):0
   const raise=(pull?.177*strain*ease(p,0,.163)+.145*f.progress+.046*jerk-.057*f.rod+dash:0)+.66*lift
   const switchBait=wait?sin(PI*f.change/.71):0
   const sweep=pull?(.22+(f.id===5?.272:.09)*run)*sin((f.id===1?3.464:2.987)*p)*ease(p,0,.24)+.113*stroke-.086*run:0
   const depth=f.depth>0?f.bait/f.depth:0
   const baitLevel=.082-.144*depth
   const x=.293+drift+.033*jig+sweep+.034*jerk+flutter
   const y=baitLevel+.031*sin(2.162*t)+raise+.125*jig+flutter+.704*arrive+.715*switchBait
   const z=.016+.033*cos(1.481*t)-.147*sweep+.03*jerk
   hook.set(x,y,z)
   if(lastCast!==f||!f.change){
     if(departing)departing.visible=false
     departing=null;lastSwap=null
   }
   if(lastCast===f&&active&&f.change&&lastSwap!==f.lastSwap){
     const id=active.userData.fishId
     if(!departures.has(id)){
       const m=swimmingFish(id,view.uniforms)
       departures.set(id,m);scene.add(m)
     }
     departing=departures.get(id);departing.visible=true
     start.copy(active.position);turn.copy(active.rotation)
     departing.scale.copy(active.scale)
     lastSwap=f.lastSwap
   }
   lastCast=f
   if(departing){
     const k=1-f.change/.71,burst=k*k*(2-k)
     departing.position.set(start.x+burst*3.97,start.y+.228*sin(PI*k),start.z-1.29*burst)
     departing.rotation.set(turn.x+.143*sin(k*4.),turn.y+.824*sin(k*2.1),turn.z+.21*sin(k*5.46),'ZYX')
     departing.userData.swim(f.beat+5.815*k,.443+.536*sin(PI*k),.083)
   }
   if(!models.has(f.id)){
     const model=swimmingFish(f.id,view.uniforms)
     scene.add(model);models.set(f.id,model)
   }
   if(active)active.visible=false
   active=models.get(f.id);active.visible=f.change<.047
   const pass=wait?.216*(1-closing)-.155*nibble+1.22*hurry+.133*f.jolt:0
   lip.copy(hook)
   if(wait){
     lip.x-=pass+.044*jig+.084*f.change
     lip.y-=.155*hurry+.667*arrive+.703*switchBait+.068*jig+.091*sin(PI*f.approach)
     lip.z-=.724*hurry+.035*(1-closing)
   }
   const length=.79+.082*f.size+.048*(f.id>=3)
   const roll=.052*sin(t*2.98)+.092*run
   const heading=-.214+.144*sin(t*1.926)+hurry*.22+run*.627*sin(p*5.691)
   const tilt=.038*sin(t*3.061)+.035*jig+.104*strain*ease(p,0,.17)+jerk*.102+lift*.421+dash*.792
   active.userData.netLoad.y=0
   active.position.copy(lip)
   active.rotation.set(roll,heading,tilt,'ZYX')
   active.scale.setScalar(length)
   const crush=wait?.064+.43*closing+.156*nibble:bite?.492+.249*sin(p*15.):.349+.274*run+.135*sin(p*8.)
   active.userData.swim(f.beat+(landing?landing.phase*44:0),.279+.22*hurry+.119*closing+run*.489+.128*stroke,crush)
   view.uniforms.fishShadow.value.set(lip.x-.411*length*cos(heading),lip.z+.411*length*sin(heading),lip.y,length)
   view.uniforms.schoolAngles.value.x=heading
   const follow=portrait?.918:.803
   const track=follow*sweep+.013*sin(t*.671)+.024*jerk+(portrait?.694*drift-.033:0)
   const distance=clamp(1.248+.121*hurry+.065*cos(t*.441)-.119*f.progress+.117*arrive,1.034,1.439)*framing
   camera.position.set(.126+track+.041*sin(t*.471),.034+.031*cos(t*.814)+.669*raise+.512*arrive,distance)
   camera.lookAt(track-.01+lift*(lip.x-.41*length-track)*.708,-.013+(.476+.441*lift)*raise+.335*arrive+.027*jig,0)
   if(swim){
      // The hook camera uses a compressed water column. Keep the ratio
      // of net to actual body length unchanged through the meniscus.
      const phase=ease(tNet,.66,.925),power=ease(tNet,.685,.798)
      const {L,R,angle,roll,seek}=motion(f,tNet)
      const r=length*R/L
      const leave=phase*phase
      const centre=-.56*r*seek
      basket.userData.measure(R)
      basket.scale.setScalar(r)
      basket.position.set(centre,-.154+.103*phase-.174*power,.012-.154*phase)
      basket.rotation.set(.04,0,-.175-.418*power)
      basket.userData.contact.set(0,0,L/R,1-power)
      active.visible=true
      active.position.set(.38*length+seek*.095+1.471*leave,.013+.059*sin(phase*PI)+.188*(1-seek),.035-1.83*leave)
      active.rotation.set(roll*(1-seek),angle+seek*.317+.875*phase,.156*sin(10*tNet+phase),'ZYX')
      active.userData.swim(f.beat+13.239+29.64*(tNet-.644)+.72*phase,.245+.58*sin(phase*PI),.113)
      view.uniforms.fishShadow.value.set(active.position.x-.393*length*cos(active.rotation.y),active.position.z+.4*length*sin(active.rotation.y),active.position.y,length)
      view.uniforms.schoolAngles.value.x=active.rotation.y
      camera.position.set(.184+.686*phase,.81*(1-power)+.171,1.172*framing-.197*phase)
      camera.lookAt(phase*.685,.022,-.913*phase)
   }
   if(net&&wet>0){
      align(landing,basket,active,camera,aspect,length,hook)
      view.uniforms.fishShadow.value.set(active.position.x-.398*length*cos(active.rotation.y),active.position.z+.4*length*sin(active.rotation.y),active.position.y,length)
      view.uniforms.schoolAngles.value.x=active.rotation.y
   }
   rig(hook,t,f,height,1.238*framing)
   // Moving the lens back to fit a tall phone does not add ocean depth.
   view.uniforms.focusRange.value=portrait?max(0,camera.position.distanceTo(active.position)-1.339)*.933:0
   view.uniforms.diveDay.value=ctx.weather().day??1
   view.update(t,aspect,f.depth,height,f.habitat,f)
   const focus=camera.position.distanceTo(swim?active.position:hook)-.032
   if(wet<1||quality)join.render(frame,f,landing,view,wet,launch,focus)
   else frame.render(scene,camera)
   return {at:hook.project(camera),wet}
 }
 return {render,dispose(){join.dispose();releaseObjects(view.scene)}}
}
export function display(c,w,h,touch,f,point,landing){
 const m=w*.5,portrait=w<h
 if(landing){
   const t=landing.phase,alpha=ease(t,.145,.222)*(1-ease(t,.714,.879))
   if(alpha<=0)return
   const y=touch&&portrait?182:portrait?137:77
   const tag=f.first?msg('first'):f.record?msg('personalRecord'):msg('logged')
   const title=msg('catchMeasure',{fish:fishes[f.id][0],length:measure(f.cm,'centimeter',1),weight:catchWeight(f.kg)})
   c.save();c.globalAlpha=alpha;c.textAlign='center';c.textBaseline='middle'
   c.font='700 21px "Avenir Next","PingFang SC",sans-serif'
   const width=min(w-28,max(367,c.measureText(title).width+56))
   if(!portrait)c.translate(21+width*.5-m,0)
   c.fillStyle=ink;c.beginPath();c.roundRect(m-.5*width,y-45,width,82,6);c.fill()
   c.fillStyle=white;c.fillText(title,m,y-15,width-24)
   c.font='650 15px "Avenir Next","PingFang SC",sans-serif'
   c.fillStyle=amber;c.fillText(f.unsaved?msg('missedSave'):msg('catchReward',{area:f.area,tag,coins:f.amount}),m,y+13,width-24)
   const tip=t>=releasedAt?msg('releasedAt',{area:f.area}):landing.releasing?msg('releasing'):
     f.picture?msg(touch?'photoReleaseTouch':'photoReleaseKeys'):msg(touch?'landTouch':'landKeys')
   c.font='600 13.5px "Avenir Next","PingFang SC",sans-serif'
   const v=y+57
   c.fillStyle=ink;c.beginPath();c.roundRect(m-.5*width,v-13,width,27,5);c.fill()
   c.fillStyle=white;c.fillText(tip,m,v,width-24)
   c.restore();return
 }
 if(point.wet<.717)return
 c.save()
 c.globalAlpha=ease(point.wet,.717,1)
 const panel=(x,y,l,b,colour=ink,r=4)=>{
   c.fillStyle=colour;c.beginPath();c.roundRect(x,y,l,b,r);c.fill()
 }
 const label=(s,x,y,size=16,colour=white,align='left',weight=620,maxWidth=w-38)=>{
   c.font=weight+' '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=colour;c.fillText(s,x,y,maxWidth)
 }
 const stroke=(x,y,x2,y2,col,width=1)=>{
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
 }
 const arc=(x,y,r,a,b,col,l)=>{
   c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 const wait=f.stage===0,bite=f.stage===1,pull=f.stage===2
 const critical=f.tension>=.795||f.slack>.265
 const tone=critical?red:bite||f.warning?amber:mint
 const banner=touch&&portrait?139:23
 const species=pull?fishes[f.id][0]:f.area
 const subtitle=pull?f.trait.style:f.habitat==='fresh'?msg('fresh'):f.habitat==='estuary'?msg('estuary'):f.habitat==='reef'?msg('reefShore'):f.habitat==='pelagic'?msg('pelagic'):msg('shore')
 const W=min(296,w-(touch?46:195))
 panel(22,banner,W,67)
 panel(22,banner+12,3,42,tone,1)
 label(species,39,banner+22,18,white,'left',730,W-90)
 label(subtitle,39,banner+46,13.8,ash,'left',540,W-105)
 const dx=22+W-14
 label(measure(f.depth,'meter',1),dx,banner+21,16,white,'right',660)
 const distance=measure(wait||bite?f.bait:max(0,f.line),'meter',1)
 label(msg(wait||bite?'baitDepth':'lineLength',{distance}),dx,banner+46,13.5,ash,'right',570)
 if(bite){
   const x=m*(point.at.x+1),y=h*.5*(1-point.at.y)
   const a=-PI/2,b=a+2*PI*max(.002,1-f.phase/f.window)
   const radius=32+7*(1-ease(f.phase,0,.19))
   arc(x,y,radius,0,PI*2,'#091a1ea8',4.8)
   arc(x,y,radius,a,b,amber,3.1)
   stroke(x+radius+4,y,x+radius+13,y,amber,1.6)
   stroke(x-radius-4,y,x-radius-13,y,amber,1.6)
 }
 const height=pull?103:76
 const top=touch&&!portrait?h-88-height:banner+87
 const boxW=min(447,w-42,touch&&!portrait?w*.459:453)
 const left=touch||portrait?m-boxW*.5:22
 const centre=left+boxW*.5
 panel(left,top,boxW,height)
 if(pull){
   label(f.label,centre,top+19,17.1,tone,'center',690,boxW-24)
   const bar=left+68,k=boxW-135
   for(let j=0;j<2;j++){
     const y=top+46+j*31
     label(j?msg('reel'):msg('tension'),left+18,y+1,14.1,ash)
     panel(bar,y-3.5,k,7,'#385257',2)
     if(!j){
       panel(bar+.24*k,y-3.5,k*.55,7,'#699e8b',1)
       panel(bar+.79*k,y-3.5,k*.21,7,'#ad574e',1)
       panel(bar+f.tension*k-3,y-9,6,18,white,2)
     }else panel(bar,y-3.5,max(.02,f.progress)*k,7,amber,2)
     label(roundPercent(j?f.progress:f.tension),left+boxW-15,y+1,14,j?amber:tone,'right')
   }
 }else{
   label(f.label,centre,top+22,bite?20:16.3,bite||f.feint?amber:white,'center',690,boxW-24)
   const controls=msg(touch?'lureTouch':'lureKeys',{lure:lures[f.lure].name})
   label(bite?msg('biteNow'):controls,centre,top+51,14.3,bite?white:ash,'center',520,boxW-24)
 }
 c.restore()
}
const roundPercent=n=>msg.number(n,{style:'percent'})
