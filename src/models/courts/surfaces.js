// Cast acrylic, colour-coat and fine rubber aggregate. The full-size line
// pattern lives on the same triangles as the floor, even from the stands.
import * as T from 'three'
import {plate} from '../materials/stone.js'
import {mesh,hash} from '../structures/kit.js'
import {courtSceneryMaterial} from './scenery.js'
const {sin,cos,PI,min,max}=Math
const surfaces=new WeakMap(),nets=new WeakMap()
const kindCode={basketball:1,badminton:3,tennis:4,fitness:5,play:6}
function floorMaterial(model){
 if(surfaces.has(model))return surfaces.get(model)
 const asphalt=plate('asphalt'),roof=model.roadOcclusion
 const m=new T.MeshLambertMaterial({side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'estate courts '+!!roof
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,model.uniforms)
   s.uniforms.baseChip={value:asphalt};s.uniforms.blockHeight={value:roof}
   s.vertexShader=`attribute vec4 fieldData;
     varying vec3 courtPt;varying vec4 game;
     varying vec2 localMark;
   `+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       localMark=uv;game=fieldData;courtPt=position;`)
   s.fragmentShader=`
     varying vec2 localMark;
     varying vec3 courtPt;
     varying vec4 game;
     uniform sampler2D baseChip,blockHeight;
     uniform vec3 sgLightDir;
     uniform float sgDirect,sgNight,sgWet;
     float strip(float v,float r,float aa){
       return min(1.,r/aa)*(1.-smoothstep(max(0.,r-aa),r+aa,abs(v)));
     }
     float squareOutline(vec2 d,vec2 size,float a,float aa){
       vec2 diff=abs(d)-size;
       return strip(max(diff.x,diff.y),a,aa);
     }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 a=localMark,p=abs(a),span=game.xy;
     float field=game.z,seed=game.w;
     float aa=clamp(length(fwidth(a))*.418,.003,.571);
     vec3 blue=vec3(.044,.146,.238);
     vec3 green=vec3(.077,.211,.138);
     vec3 red=vec3(.352,.079,.049);
     vec3 grey=vec3(.285,.263,.236);
     float edge=max(p.x-span.x,p.y-span.y);
     float zone=1.-smoothstep(-aa,aa,edge);
     float lines=squareOutline(p,span,.024,aa);
     vec3 coat=mix(red,green,zone);
     if(field<2.5){
       bool halfCourt=field>1.5;
       float end=span.y-(halfCourt?a.y:p.y);
       float rim=end-1.575;
       float arc=min(6.75,span.x*.986);
       float corners=min(arc-.14,span.x-.534*min(1.685,span.x*.218));
       float join=sqrt(max(.03,arc*arc-corners*corners));
       float dist=length(vec2(p.x,rim));
       float distThree=mix(p.x-corners,dist-arc,step(join,rim));
       float circleY=halfCourt?a.y+span.y:a.y;
       float keyD=max(end-5.8,p.x-2.45);
       float paint=(1.-smoothstep(-aa,aa,keyD))*zone;
       float circle=length(vec2(p.x,circleY));
       vec3 lane=seed<.627?red:blue;
       vec3 inner=seed>.82?blue:green;
       coat=mix(seed>.82?green:red,inner,zone);
       coat=mix(coat,inner*.928,zone*step(distThree,.0));
       coat=mix(coat,lane,max(paint,(1.-smoothstep(1.8-aa,1.8+aa,circle))*zone));
       float freeLine=length(vec2(p.x,end-5.8));
       float dash=step(.47,fract(atan(p.x,end-5.8)*4.137));
       lines=max(lines,strip(keyD,.025,aa)*zone);
       lines=max(lines,strip(distThree,.025,aa)*zone);
       lines=max(lines,strip(circle-1.8,.025,aa)*zone);
       lines=max(lines,strip(circleY,.025,aa)*zone);
       lines=max(lines,strip(freeLine-1.8,.025,aa)*max(dash,step(5.8,end))*zone);
       lines=max(lines,strip(mix(p.x,dist,step(.0,rim))-1.3,.025,aa)*step(1.19,end)*zone);
       float tick=max(strip(end-1.75,.024,aa),strip(end-2.65,.055,aa));
       tick=max(tick,max(strip(end-3.55,.024,aa),strip(end-4.45,.024,aa)));
       lines=max(lines,tick*step(2.45,p.x)*step(p.x,2.57)*zone);
       float column=length(vec2(p.x,end+.225));
       coat*=1.-.342*(1.-smoothstep(.072,.419,column));
     }else if(field<4.5){
       bool tennis=field>3.5;
       float singles=tennis?4.115:2.59;
       coat=mix(seed>.38?red:green,seed>.52?green:blue,zone);
       float front=tennis?6.4:1.98;
       float stripe=tennis?.025:.02;
       float centre=strip(p.x,stripe,aa)*(tennis?step(p.y,front):step(front,p.y));
       float service=strip(p.y-front,stripe,aa)*(tennis?step(p.x,singles):1.);
       lines=squareOutline(p,span,stripe,aa);
       lines=max(lines,zone*max(max(service,centre),strip(p.x-singles,stripe,aa)));
       if(!tennis)lines=max(lines,zone*strip(p.y-5.94,.02,aa));
       coat*=1.-.214*(1.-smoothstep(.0,.28,length(vec2(p.x-span.x,p.y))));
     }else if(field<6.5){
       lines=0.;
       vec2 st=a/span;
       float band=st.x+.38*sin(4.11*st.y+seed*6.28);
       coat=mix(mix(red,green,step(seed,.32)),blue,step(band,-.22));
       float path=length((st-vec2(.21,.45))*span);
       coat=mix(coat,mix(vec3(.632,.259,.074),green,step(seed,.561)),1.-smoothstep(.0,.02,path-span.x*.51));
       if(field>5.5)coat=mix(coat,blue*.638,1.-smoothstep(-.024,.018,length((st-vec2(-.33,-.46))*span)-span.x*.671));
       coat*=1.-.16*smoothstep(-.146,.0,edge);
     }else{
       lines=max(lines,max(strip(a.y,.039,aa),strip(length(a)-2.42,.039,aa)));
       lines=max(lines,strip(max(span.y-p.y-3.438,p.x-3.115),.038,aa)*zone);
     }
     vec2 padUV=mat2(.92,-.392,.392,.92)*courtPt.xz;
     float grit=texture2D(baseChip,padUV*.174).b-.501;
     float pebble=texture2D(baseChip,courtPt.xz*.617+vec2(.24,.853)).b-.501;
     float stain=texture2D(baseChip,courtPt.xz*.064).b-.501;
     float flake=texture2D(baseChip,padUV*.034).b-.501;
     // Uneven colour-coat near the two keys and rubbed serving positions.
     float traffic=1.-smoothstep(.38,2.71,length(vec2(p.x,p.y-span.y*.55)));
     float rub=traffic*(.087+abs(flake)*.775);
     float powder=.26*(smoothstep(.046,.216,abs(pebble))+.14*traffic);
     float hole=min(.55,powder+smoothstep(.031,.189,abs(stain))*.362);
     float age=.756+seed*.139;
     vec3 colours=mix(coat,grey,(1.-age)*.33+rub+hole*.286);
     colours=mix(colours,vec3(.85,.831,.768),clamp(lines,0.,1.)*(age+.122)*(1.-hole*.716));
     float wear=field>=4.5?.416:.811;
     float variance=1.094+clamp(grit,-.219,.164)*.619+pebble*.759
           +wear*clamp(stain*.441+flake*.583,-.084,.114);
     float patina=.984+.021*sin(.434*courtPt.x-.271*courtPt.z)+.089*flake;
     diffuseColor.rgb=colours*clamp(variance*patina,.434,1.553)*(1.-sgWet*(.217+.32*flake));
     ${model.wallShade||''}
   `).replace('#include <opaque_fragment>',`
     vec3 streetEye=normalize(cameraPosition-courtPt);
     float fresnel=pow(1.-clamp(streetEye.y,0.,1.),3.);
     outgoingLight+=diffuseColor.rgb*sgNight*.186;
     outgoingLight+=vec3(.041,.058,.069)*fresnel*sgWet*(1.-sgNight*.72);
     #include <opaque_fragment>`)
 }
 model.canopyShade?.(m,'courtPt')
 surfaces.set(model,m);return m
}
export function drawCourts(root,model,rows){
 const position=[],uv=[],fields=[],index=[]
 for(const q of rows){
   const k=kindCode[q.kind]??7,kind=k===1&&q.half?2:k
   const seed=q.paintSeed??hash(q.x,q.z,168)
   const add=(u,v)=>{
      const a=q.point(u,v)
      position.push(a.x,a.y,a.z)
      fields.push(q.width*.5,q.length*.5,kind,seed)
      uv.push(u,v)
   }
   const first=position.length/3
   add(0,0)
   const r=k===5||k===6?min(1.61,q.w*.442):.054,n=r>.1?6:1
   for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
     const a=(i+j/n)*PI*.5
     add((i===0||i===3?1:-1)*(q.w-r)+r*cos(a),(i<2?1:-1)*(q.l-r)+r*sin(a))
   }
   const count=position.length/3-first-1
   for(let i=0;i<count;i++)index.push(first,first+1+i,first+1+(i+1)%count)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('fieldData',new T.Float32BufferAttribute(fields,4))
 g.setIndex(index);g.computeVertexNormals()
 mesh(root,'Community • playing surfaces',g,floorMaterial(model))
}
function netMaterial(model){
 if(nets.has(model))return nets.get(model)
 const m=new T.MeshLambertMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,color:0x283035,opacity:.867})
 courtSceneryMaterial(model.courts,'netting',m,s=>{
   s.uniforms.courtAfter=model.uniforms.sgNight
   s.vertexShader=`
    varying vec2 strings; varying float weave;
    attribute vec2 lace;
   `+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     strings=uv;weave=lace.y;
   `)
   s.fragmentShader='uniform float courtAfter;varying vec2 strings;varying float weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 co=abs(fract(strings)-.5);
     vec2 pix=max(vec2(.01),fwidth(strings)*.5);
     vec2 line=min(vec2(1.),.078/pix)*(1.-smoothstep(max(vec2(.0),.078-pix),.078+pix,co));
     float fine=mix(max(line.x,line.y),.238,smoothstep(.36,1.,max(pix.x,pix.y)));
     if(weave>.5){
        diffuseColor.a=1.;
        diffuseColor.rgb=weave<1.5?vec3(.857,.859,.803):vec3(.047,.061,.057);
        // Transparent nets are outside the post-process light receiver.
        // Match the edge tape to the spill from the court floodlights.
        totalEmissiveRadiance+=diffuseColor.rgb*courtAfter*(weave<1.5?.574:.351);
     }else{
       diffuseColor.a*=fine*(1.+.431*courtAfter);
       totalEmissiveRadiance+=diffuseColor.rgb*courtAfter*.143;
     }
   `)
 })
 nets.set(model,m);return m
}
export function drawNets(root,model,rows){
 const position=[],uv=[],lace=[],index=[]
 for(const q of rows){
   if(!q.net)continue
   const n=q.kind==='tennis'?42:44,w=q.net.halfWidth,scale=q.kind==='tennis'?22:56
   for(let group=0;group<3;group++)for(let i=0;i<=n;i++){
     const k=position.length/3
     const u=(i*2/n-1)*w,H=q.net.top(u),base=q.net.bottom
     const edge=min(1,(w-Math.abs(u))*2.671)
     const h=group===1?[H-.0375,H]:group===2?[base-.004,base+.005]:[base,H-.0375]
     for(const y of h){
       const p=q.point(u,.00354*sin(u*3.72),y)
       position.push(p.x,p.y,p.z);uv.push(u*scale,(H-y)*scale)
       lace.push(edge*(1.5-.81*(y-base)/(H-base)),group)
     }
     if(i)index.push(k-2,k,k+1,k+1,k-1,k-2)
   }
 }
 if(!index.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('lace',new T.Float32BufferAttribute(lace,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=mesh(root,'Community • court nets',g,netMaterial(model),false,false)
 m.renderOrder=3
}
