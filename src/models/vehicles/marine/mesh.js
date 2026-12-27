import * as T from 'three'
import {CityKit,rgb,tau} from '../../structures/kit.js'
import {plate} from '../../materials/stone.js'

const {min,max,cos,sin,PI}=Math
export const iron=0x435157,rubber=0x1e2324,brass=0xac8742,alloy=0xbfc8ca,glass=0x153744,slate=0x637378,white=0xe9eee6,
 red=0xb42d1f,amber=0xffaa37,orange=0xf05a22,rope=0xad926d,teak=0x966039,oak=0x784733,deep=0x4b261c,cream=0xf2d891,steel=0x768387
export const finish={plain:0,wood:1,teak:2,glass:3,metal:4,panel:5,container:6,label:7,solar:8,paint:9,pipe:10}
const modes=new Map([[glass,3],[alloy,4],[brass,4],[teak,2],[deep,1],[oak,1],[iron,4],[steel,4]])
export class ShipKit extends CityKit{
 constructor(high){super();this.high=high;this.emboss=[];this.mode=0}
 face(c,a,b,d,e,shade=1){
   super.face(c,a,b,d,e,shade)
   const tag=this.mode||modes.get(c)||0
   for(let i=0;i<(e?4:3);i++)this.emboss.push(tag,0,0)
 }
 // Label rows are stored bottom-up in a single sRGB atlas per material.
 label(row,a,b,c,d){
   if(!this.high)return
   super.face(white,a,b,c,d)
   this.emboss.push(7,.007,row+.032,7,.993,row+.032,7,.993,row+.968,7,.007,row+.968)
 }
 tags(row,s,x,h,z,length,height){
   const a=z+s*length*.5,b=z-s*length*.5,y=h-height*.5,Y=h+height*.5
   this.label(row,[s*x,y,a],[s*x,y,b],[s*x,Y,b],[s*x,Y,a])
 }
 geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
   g.setAttribute('emboss',new T.Float32BufferAttribute(this.emboss,3))
   g.setIndex(this.ix);g.computeVertexNormals()
   return g
 }
 cable(color,pts,r,n=5){
   for(let i=1;i<pts.length;i++)this.rod(color,pts[i-1],pts[i],r,r,n)
 }
 ring(c,x,y,z,r,t,bands=0,axis='x',steps=20){
   const sides=this.high?7:4
   const p=(i,j)=>{
     const a=tau*i/steps,b=tau*j/sides,h=(r+cos(b)*t),v=sin(b)*t
     return axis==='x'?[x+v,y+h*sin(a),z+h*cos(a)]:axis==='z'?[x+h*cos(a),y+h*sin(a),z+v]:[x+h*cos(a),y+v,z+h*sin(a)]
   }
   for(let i=0;i<steps;i++){
     const color=bands&&(i+1)%(steps/4)<bands?white:c
     for(let j=0;j<sides;j++)this.face(color,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
   }
 }
 spin(c,x,y,z,rows,steps=12){
   let before
   for(const [h,r] of rows){
     const next=[]
     for(let i=0;i<=steps;i++){
       const a=i*tau/steps
       const p=[x+r*cos(a),y+h,z+r*sin(a)];next.push(p)
       if(before&&i){
         if(r<=.00001)this.face(c,before[i-1],before[i],p)
         else this.face(c,before[i-1],before[i],p,next[i-1])
       }
     }
     before=next
   }
 }
}
export function lifering(k,x,y,z,r=.306){
 k.ring(orange,x,y,z,r,r*.239,2,'x',24)
 if(!k.high)return
 const strand=Array.from({length:25},(_,i)=>{
   const a=i*tau/24,d=r*(1.205+.119*(1-cos(4*a)))
   return [x,y+sin(a)*d,z+cos(a)*d]
 })
 k.cable(rope,strand,.009,4)
}
export function tyre(k,s,x,y,z,r,h){
 k.ring(rubber,s*x,y,z,r,.084,0,'x',16)
 if(!k.high)return
 k.ring(0x343739,s*(x+.068),y,z,r-.028,.012,0,'x',16)
 const d=x-.073
 for(const a of [-1,1]){
   k.cable(rope,[[s*d,h,z+a*r*.823],[s*(x+.06),y+r+.016,z+a*r*.28],[s*x,y+r-.078,z+a*r*.22],[s*d,y+r,z+a*r*.28]],.014)
   k.rod(brass,[s*(d-.043),h+.015,z+a*r*.823],[s*d,h-.045,z+a*r*.823],.028)
 }
}
function registration(port){
 const plate=document.createElement('canvas')
 plate.width=512;plate.height=2048
 const c=plate.getContext('2d')
 const labels=port.labels??[
   ['CP  183','#f5db8e'],[port.name,'#f8d982'],['CHANNEL','#f5eee1'],['CP 2173 C','#fff0ca'],
   [port.line,'#244663'],['HARBOUR','#ecf7f4'],['CP 8261','#1a3440'],['TIDAL  STAR','#edebdf'],
   [port.name,'#e0e4db'],['PACIFIC  JADE','#e6e5d8'],['PILOT','#e8dfce'],['CP  026','#10302f'],
   ['BH  41','#253338'],['BUOY','#162429'],['WATER  TAXI','#ffddd0'],['ISLANDER','#edeee6'],
   ...Array.from({length:16},(_,i)=>['CP  '+(187+i*43),'#f5db8e'])
 ]
 c.textAlign='center';c.textBaseline='middle'
 for(let i=0;i<labels.length;i++){
   const [name,color]=labels[i]
   c.fillStyle=color;c.font='bold 54px Arial, sans-serif'
   c.fillText(name,256,2048-i*64-30,503)
 }
 const tex=new T.CanvasTexture(plate)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
const shift=`
  if(emboss.x>10.5&&emboss.x<13.5){
    transformed.z+=instanceColor.g;
    if(emboss.x>11.5){
      float load=emboss.x<12.5?clamp((49.-position.y)/12.1,0.,1.):1.;
      transformed.y+=instanceColor.b*load;
    }
  }else if(emboss.x>13.5&&emboss.x<14.5){
    transformed.z+=sign(position.z)*instanceColor.g*.69;
  }else if(emboss.x>16.5&&emboss.x<17.5){
    float u=clamp((position.z+6.586)/.458,0.,1.);
    float a=instanceColor.g-u*6.83;
    transformed.x+=u*(.051*sin(a)+.019*sin(1.741*a));
    transformed.y+=u*.013*sin(1.654*a+.273);
  }
`
export function riggedDepth(){
 const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'maritime rigged shadow'
 m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 emboss;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+shift)
 }
 return m
}
export function shipPaint(port){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const wood=plate('wood'),iron=plate('rock'),sky=plate('sky'),atlas=registration(port)
 m.addEventListener('dispose',()=>atlas.dispose())
 m.customProgramCacheKey=()=> 'maritime clinker coat v3 '+!!wood+!!sky+!!iron
 m.onBeforeCompile=shader=>{
   shader.uniforms.signboard={value:atlas}
   shader.uniforms.hullWeather={value:iron}
   shader.uniforms.plank={value:wood}
   shader.uniforms.skyDay={value:sky}
   const vary='varying vec3 shipPt,shipWorld,shipSkin,shipN;varying float shipVariant;\n'
   shader.vertexShader=vary+'attribute vec3 emboss;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     ${shift}
     shipPt=position;shipN=normal;shipSkin=emboss;
     shipWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
     shipVariant=instanceColor.r;
   `).replace('#include <color_vertex>','vColor=vec4(color,1.);')
   shader.fragmentShader=vary+`
     uniform sampler2D signboard,plank,hullWeather,skyDay;
     float lineEdge(float x,float extent){
       float aa=max(.001,fwidth(x));
       return (1.-smoothstep(max(0.,extent-aa),extent+aa,abs(fract(x+.5)-.5)))*min(1.,extent*2./aa);
     }
     float surfaceSalt(vec2 p){
       vec3 v=fract(p.xyx*vec3(.1031,.1137,.1378));
       v+=dot(v,v.zyx+19.19);return fract((v.x+v.z)*v.y);
     }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float cMode=shipSkin.x;
     vec3 nAbs=abs(shipN);
     vec3 item=shipPt;
     float seaLevel=shipWorld.y;
     vec2 u=nAbs.y>.648?item.xz:nAbs.z>.62?item.xy:item.zy;
     float busy=min(1.,length(fwidth(item))*3.);
     float wear=texture2D(hullWeather,u*.284).b-.5;
     float castToWater=1.-smoothstep(-.26,.78,seaLevel);
     if(cMode>.5&&cMode<2.5){
       bool decking=cMode>1.5;
       vec2 r=decking?vec2(u.y,u.x):u;
       float d=r.y/(decking?.142:.135),seed=surfaceSalt(vec2(floor(d),4.38));
       vec3 boards=texture2D(plank,vec2(r.x*.223,r.y*.693+seed)).xyz;
       float gap=lineEdge(d,.0137);
       float spot=.107*(seed-.47)+.632*(boards.b-.492)+.134*wear;
       diffuseColor.rgb*=(1.+spot*(1.-busy))*(1.-gap*.67);
     }else if(cMode>4.5&&cMode<5.5||cMode>8.5&&cMode<9.5){
       vec2 run=vec2(u.x*.084,u.y*.171);
       float scale=cMode<5.5?1.:.126;
       float wash=texture2D(hullWeather,u*vec2(.074,.014)/scale).b-.506;
       float routeSalt=surfaceSalt(vec2(shipVariant*174.1,15.437));
       float phase=surfaceSalt(vec2(shipVariant*217.4,13.347));
       if(cMode<5.5&&item.y>1.5&&routeSalt>.512){
          vec3 pigment=phase<.29?vec3(.041,.093,.085):phase<.58?vec3(.027,.067,.115):phase<.83?vec3(.104,.031,.017):vec3(.064,.069,.071);
          diffuseColor.rgb=mix(diffuseColor.rgb,pigment,.762);
       }
       diffuseColor.rgb*=1.+.181*wear+.217*wash;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.052,.016),smoothstep(.131,.379,wash)*.378);
       if(cMode<5.5){
         diffuseColor.rgb*=1.-.316*lineEdge(u.y*.661,.0048)-.187*lineEdge(u.x*.126,.00286);
         float oxide=max(0.,texture2D(hullWeather,u*vec2(.219,.014)).r-.57);
         diffuseColor.rgb+=vec3(.221,.086,.021)*smoothstep(.057,.246,oxide)*.27;
         diffuseColor.rgb*=1.-.167*oxide;
       }
       diffuseColor.rgb*=1.-.407*castToWater;
     }else if(cMode>5.5&&cMode<6.5){
       vec2 stack=vec2(floor((u.x+.39)/12.22),floor((u.y+.483)/2.586));
       float shipment=surfaceSalt(stack+floor(100.*shipVariant+.514));
       float rotate=step(.687,shipment);
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.bgr,rotate*.85);
       diffuseColor.rgb*=.851+.289*shipment;
       float phase=nAbs.y>.731?item.z*3.875:u.x*3.875;
       float corrugation=sin(6.283*phase)*(1.-smoothstep(.22,.88,fwidth(phase)));
       diffuseColor.rgb*=(1.+corrugation*.241+.159*wear);
       float border=max(lineEdge(u.y/2.586,.021),lineEdge(u.x/12.19,.0068));
       diffuseColor.rgb*=1.-border*.21;
     }else if(cMode>6.5&&cMode<7.5){
       float row=shipSkin.z;
       if(row<1.&&shipVariant>.005)row+=15.+floor(shipVariant*100.+.5);
       if(floor(row)==7.||floor(row)==9.){
         row=fract(row)+25.+mod(floor(shipVariant*100.+.5),7.);
       }
       vec4 info=texture2D(signboard,vec2(shipSkin.y,row*.03125));
       if(info.a<.32)discard;
       diffuseColor.rgb=info.rgb;
     }else if(cMode>7.5&&cMode<8.5){
       float wire=max(lineEdge(item.x*5.41,.012),lineEdge(item.z*5.41,.012));
       diffuseColor.rgb+=vec3(.147)*wire;
     }else{diffuseColor.rgb*=1.+wear*.163;}
     diffuseColor.rgb*=1.-castToWater*.151;
   `).replace('#include <opaque_fragment>',`
     if((cMode>2.5&&cMode<4.5)||(cMode>7.5&&cMode<8.5)){
       vec3 worldN=inverseTransformDirection(normal,viewMatrix);
       vec3 viewV=normalize(shipWorld-cameraPosition);
       vec3 dir=reflect(viewV,worldN);
       float rim=pow(1.-abs(dot(viewV,worldN)),3.);
       vec2 uv=vec2(atan(dir.x,-dir.z)*.15915494+.95216,asin(clamp(dir.y,.0,.999))*.63662);
       vec3 skyColor=textureLod(skyDay,uv,3.).rgb;
       skyColor=mix(vec3(.138,.237,.277),skyColor,smoothstep(-.216,.16,dir.y));
       if(cMode<3.5||cMode>7.5)outgoingLight=mix(outgoingLight*.691,skyColor,(cMode>7.5?.11:.271)+rim*.48);
       else outgoingLight=outgoingLight*.83+skyColor*(.212+.33*rim);
       outgoingLight+=vec3(2.,1.91,1.6)*pow(max(0.,dot(dir,normalize(vec3(-.63,.57,.431)))),139.);
     }
     #include <opaque_fragment>
   `)
 }
 return m
}
