import * as T from 'three'
const {sin,cos,hypot}=Math
const {smoothstep,damp}=T.MathUtils
const palettes=[
 [0xeedbc6,0xd7d6d5],
 [0x38b4ff,0x68f4df],
 [0xffbe6c,0xff675b],
 [0xc454ff,0x756efe]
]
// The white canopy and proscenium frame are static. Eight movable lamps
// share the same physical targets with the stage floor and haze renderer.
export function outdoorStage(sg,site,cue=new T.Vector4()){
 const group=new T.Group()
 group.name='DBS Outdoor Theatre / lighting desk'
 site.add(group)
 const beams=new T.InstancedMesh(new T.CylinderGeometry(.093,1,1,19,1,true),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide,fog:false,
   uniforms:{fogGain:{value:0}},
   vertexShader:`
    varying vec3 source;
    varying float along;
    varying float edge;
    void main(){
      vec4 point=modelViewMatrix*instanceMatrix*vec4(position,1.);
      vec3 radial=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(position.x,0.,position.z));
      along=position.y+.5;
      edge=abs(dot(radial,normalize(-point.xyz)));
      source=instanceColor;
      gl_Position=projectionMatrix*point;
    }`,
   fragmentShader:`
    uniform float fogGain;
    varying float along;
    varying float edge;
    varying vec3 source;
    void main(){
      float profile=mix(.121,.253,along*along);
      float beam=smoothstep(.06,.851,edge)*profile*smoothstep(.0,.079,along);
      gl_FragColor=vec4(source,beam*fogGain);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }),8)
 const heads=new T.InstancedMesh(new T.CylinderGeometry(.172,.143,.398,9),new T.MeshPhongMaterial({color:0x222627,shininess:45}),8)
 const lenses=new T.InstancedMesh(new T.CylinderGeometry(.125,.121,.045,12),new T.MeshBasicMaterial(),8)
 const sky=new T.Vector3(0,1,0),s=new T.Vector3(),v=new T.Vector3(),q=new T.Quaternion()
 const matrix=new T.Matrix4(),mid=new T.Vector3(),light=new T.Color()
 const fixtures=[],hits=[],colors=[]
 for(let i=0;i<8;i++){
   const o=new T.Vector3(28.56+(i%4-1.5)*5.773,i<4?8.751:8.407,i<4?76.244:81.674)
   fixtures.push(o)
   hits.push(new T.Vector4(28.56,.939,82.1,1))
   colors.push(new T.Vector3())
   heads.setMatrixAt(i,matrix.makeTranslation(...o))
   lenses.setColorAt(i,light);beams.setColorAt(i,light)
 }
 for(const item of [heads,lenses,beams]){
   item.instanceMatrix.setUsage(T.DynamicDrawUsage)
   item.frustumCulled=false
   group.add(item)
 }
 let lit=false,started=-1,level=0,last=-1,style=0
 const glass={
   uniforms:{showCue:{value:cue},spotCentre:{value:hits},poolTint:{value:colors}},
   fragment:`
    uniform vec4 showCue,spotCentre[8];
    uniform vec3 poolTint[8];
    float cueGain(){return showCue.y;}
    vec3 stageWash(vec3 p){
      float x=p.x-28.56;
      float wave=.25*cos(.179*x+theatreClock*.395)+.25*cos(.683*p.z-.201*theatreClock);
   vec3 selected=showCue.x<1.5?mix(vec3(.062,.426,.889),vec3(.057,.891,.636),.5+wave):
     showCue.x<2.5?mix(vec3(.816,.096,.071),vec3(1.14,.611,.146),.5+wave):
     mix(vec3(.437,.051,.805),vec3(.106,.104,.938),.5+wave);
   return mix(ambientWash(p),selected,showCue.y);
 }

    vec3 floorWash(vec3 p,vec3 raw,float night){
      if(showCue.y<=.001||p.y>=2.17||p.z<=76.67)return vec3(.0);
      vec3 spots=vec3(.0);
      for(int i=0;i<8;i++){
        vec2 delta=p.xz-spotCentre[i].xz;
        float q=dot(delta,delta)/(spotCentre[i].w*spotCentre[i].w);
        spots+=(1.-smoothstep(.021,1.61,q))*poolTint[i];
      }
      return spots*(.71+.412*night)*showCue.y*sqrt(max(raw,vec3(.016)));
    }
   `
 }
 const rig={cue,glass,
   get active(){return level},
   get pulse(){return .5+.5*sin((last-started)*1.587)},
   setCue(index,time){
     lit=index>0
     if(lit)style=index
     if(time!=null)started=time
   },
   update(t,eye){
     const d=hypot(eye.x-28.56,eye.y-4.81,eye.z-81.329)
     group.visible=d<175&&eye.y<57
     const dt=last<0?0:Math.max(0,Math.min(.166,t-last))
     last=t
     const night=sg.weather?.night??0
     level=damp(level,lit?1:0,4.16,dt)
     if(!lit&&level<.006)style=0
     cue.set(style,level,t-started,night)
     if(!group.visible)return
     const fade=(1-smoothstep(d,103,174))*(.177*night+level)
     beams.visible=fade>.001;beams.material.uniforms.fogGain.value=fade
     const tick=t*(style===2?.51:style===3?.84:.698)
     for(let i=0;i<8;i++){
       const a=fixtures[i],front=i<4,j=i%4
       const c=palettes[style]
       const u=sin(tick*1.69+i*.943),w=cos(tick*1.09+i*1.623)
       const x=front?28.56+(j-1.5)*4.62+3.543*u:28.56+(j-1.5)*1.932+1.193*w
       const z=front?82.118+1.912*w:85.119+1.373*u
       const r=front?1.151+.424*(1+w):1.529+.314*(1-u)
       const end=s.set(x,.942,z)
       const l=v.subVectors(a,end).length()
       v.multiplyScalar(1/l);q.setFromUnitVectors(sky,v)
       mid.lerpVectors(a,end,.5)
       beams.setMatrixAt(i,matrix.compose(mid,q,s.set(r,l,r)))
       heads.setMatrixAt(i,matrix.compose(a,q,s.set(1,1,1)))
       lenses.setMatrixAt(i,matrix.compose(mid.copy(a).addScaledVector(v,-.217),q,s))
       light.setHex(c[i%2]).multiplyScalar(.826+.45*(1+sin(.876*tick+1.683*i)))
       hits[i].set(x,.942,z,r)
       colors[i].set(light.r,light.g,light.b)
       beams.setColorAt(i,light)
       lenses.setColorAt(i,light.multiplyScalar(.083+.629*night+1.63*level))
     }
     for(const m of [heads,beams,lenses]){
       m.instanceMatrix.needsUpdate=true
       if(m.instanceColor)m.instanceColor.needsUpdate=true
     }
   }
 }
 rig.dispose=()=>{
   cue.set(0,0,0,0)
   group.removeFromParent()
   group.traverse(node=>{node.geometry?.dispose();node.material?.dispose()})
 }
 return rig
}
