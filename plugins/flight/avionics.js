import {t as msg} from './messages.js'
import * as T from 'three'
import {windshield,finishBow} from './models/falcon-bow.js'
import {combiner} from './models/falcon-combiner.js'
import {clamp,ease,delta,bearing,dist} from '../../src/engine/math.js'

// A short-range, camera-relative layer. The water camera never sees
// the instrument panel. Attitude lag is relative to the pilot's head.
const tau=Math.PI*2
export function avionics(ctx){
 if(typeof document==='undefined')return ()=>{}
 const root=new T.Group()
 root.name='Flight controls';root.visible=false;ctx.stage.add(root);ctx.stage.lightLayer(2)
 const panel=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.31,envMapIntensity:.64})
 const pulse={value:new T.Vector4()}
 finishBow(panel,pulse)
 const console=new T.Group()
 root.add(console)
 const bow=windshield(root,panel,console)
 const sight=combiner(console,pulse)
 const dial=document.createElement('canvas');dial.width=1024;dial.height=354
 const c=dial.getContext('2d'),texture=new T.CanvasTexture(dial);texture.colorSpace=T.SRGBColorSpace
 texture.minFilter=T.LinearFilter;texture.generateMipmaps=false
 const p=[],st=[],idx=[]
 const panelRect=(x,y,z,w,h,u,t,a,b)=>{
   const k=p.length/3
   for(let j of [-1,1])for(let i of [-1,1]){
      p.push(x+w*i*.5,y+h*j*.5,z)
      st.push((u+(i+1)*.5*a)/dial.width,1-(t+(1-j)*.5*b)/dial.height)
   }
   idx.push(k,k+1,k+3,k,k+3,k+2)
 }
 panelRect(0,-.366,-.601,.491,.102,1,1,1022,276)
 for(let i=0;i<7;i++)for(let s of [-1,1]){
   panelRect(s*(.369+i*.038),-.38,-.605,.026,.026,(s<0?6-i:7+i)*73+3,282,68,68)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(st,2));geometry.setIndex(idx)
 const screen=new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture,toneMapped:false}))
 console.add(screen)
 root.traverse(o=>o.layers.set(2))
 let next=0,offset=0,model=-1,heave=0,previous=0,altitude=-1
 const label=(s,x,y,size,color='#99ffe7')=>{c.font='bold '+size+'px Menlo, monospace';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y,size<=28?62:280)}
 const stroke=(x,y,u,v,col,width=4)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const circle=(x,y,r,col,width=4)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
 return (v,cam,battle,flash,dt,frame=1)=>{
   root.visible=!!v
   if(!v){previous=heave=offset=next=0;return}
   const scale=Math.tan(cam.fov*Math.PI/360)/.71
   if(flash?.w>0){
     const ray=pulse.value.set(flash.x,flash.y,flash.z,1).applyMatrix4(cam.matrixWorldInverse)
     ray.w=flash.w/(1+.0017*(ray.x**2+ray.y**2+ray.z**2))
   }else pulse.value.set(0,0,-1,0)
   const width=clamp(cam.aspect/1.35,.442,1)
   const rim=1+(1-frame)*.824
   root.scale.set(width*scale,scale,1)
   bow.scale.set(rim,rim,1)
   console.position.y=-.94*(1-frame)
   root.position.copy(cam.position);root.quaternion.copy(cam.quaternion)
   offset=ease(offset,v.bank*.045,7,dt)
   const acceleration=previous&&dt?clamp((v.speed-previous)/dt,-95,95):0
   previous=v.speed
   heave=ease(heave,-acceleration*.000047+.127*(v.compression||0),10,dt)
   root.rotateZ(-offset)
   root.translateY(heave+.0024*Math.sin(ctx.time*4)*v.throttle)
   sight(v,cam)
   if(model!==v.variant){
    model=v.variant;next=0
    panel.color.set([0xf4f7fc,0xffefdc,0xc9e5e5][model])
   }
   if(ctx.time<next&&Math.round(v.p.y)===altitude)return
   altitude=Math.round(v.p.y)
   next=ctx.time+.035
   c.fillStyle='#03181e';c.fillRect(0,0,1024,278)
   const green=['#4efbb4','#ffde82','#6cfcff'][model],dim=['#24785e','#936743','#268397'][model]
   c.save();c.translate(510,138);c.scale((.102*1024)/(.491*278*width)*.826,.826)
   for(let i=1;i<=3;i++)circle(0,0,48*i,dim,3)
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);stroke(0,26,0,146,dim,2)}
   stroke(-22,9,0,-10,green,7);stroke(22,9,0,-10,green,7)
   if(battle.armed){
    c.rotate(ctx.time*1.8%tau);stroke(0,0,0,146,'#50f5a1aa',4);c.rotate(-ctx.time*1.8%tau)
    for(const e of battle.foes){
     if(e.hp<=0)continue
     const a=delta(v.yaw,bearing(v.p,e.p)),r=clamp(dist(v.p,e.p)*.74,14,140)
     circle(Math.sin(a)*r,-Math.cos(a)*r,10,'#ff7860',9)
    }
   }else{
    const waypoint=ctx.navigation.waypoint
    if(waypoint){
     const a=delta(v.yaw,bearing(v.p,waypoint))
     circle(Math.sin(a)*112,-Math.cos(a)*112,10,'#ffcb73',7)
    }
    c.rotate(-v.yaw)
    stroke(0,-144,0,-112,'#ffcb73',10)
   }
   c.restore()
   const gauge=(x,title,n,max,col)=>{
    label(title,x,53,42,col);label(String(Math.round(n)).padStart(3,'0'),x,151,n>=999.5?84:98,col)
    for(let j=0;j<16;j++){
     c.fillStyle=j/16<n/max?col:'#1e423d'
     c.fillRect(x-145+j*18,175,12,31)
    }
   }
   gauge(165,msg('throttleGauge'),v.throttle*100,100,green)
   gauge(853,msg('altitudeGauge'),v.p.y,Math.max(100,Math.ceil(v.p.y/200)*200),'#ffcb73')
   label(v.gear>.995?msg('gearDown'):v.gear>.005?msg('gearMoving'):v.boost?msg('afterburner'):msg('gearUp'),165,259,38)
   label(v.name,853,259,41,green)
   // Lit telltales repeat the physically modelled switches. Every
   // highlighted lens corresponds to an active controller state.
   const lamps=[
      [msg('lampSystems'),1],[msg('lampRadar'),battle.armed],[msg('lampPower'),v.throttle>.09],[msg('lampAltitude'),v.p.y<15],
      [msg('lampGear1'),v.gear>.995],[msg('lampGear2'),v.gear>.995],[msg('lampGear3'),v.gear>.995],
      [msg('lampNav'),v.mode==='fly'],[msg('lampReturn'),v.mode==='home'],[msg('lampVertical'),v.mode==='landing'],
      [msg('lampBoost'),v.boost],[msg('lampWeapons'),battle.armed],[msg('lampLock'),v.canopy<.003],[msg('lampDisplay'),1]
   ]
   for(let j=0;j<lamps.length;j++){
      const [txt,active]=lamps[j]
      const x=j*73
      c.fillStyle=active?(j===3||j===10||j===11?'#e4a449':'#90c8ac'):'#222b2d'
      c.fillRect(x,279,73,75)
      label(txt,x+36,323,28,active?'#131d1f':'#929286')
      c.fillStyle=active?'#e0c99793':'#484d4a';c.fillRect(x+7,289,59,4)
   }
   texture.needsUpdate=true
 }
}
