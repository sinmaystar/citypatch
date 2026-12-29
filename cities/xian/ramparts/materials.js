import * as T from 'three'
import {CityKit,random,mesh} from '../../../src/models/structures/kit.js'
import plaques from './inscriptions.json' with {type:'json'}

const {min,max,abs,floor,sin,cos,PI}=Math
const worldMaterials=new WeakMap()

// The channels hold the relief of fired bricks, larger paving slabs,
// overlapping tile rolls and broad weathering. All four repeat seamlessly.
function masonryMap(){
 const n=512,bytes=new Uint8Array(n*n*4),rng=random(1368)
 const field=Float32Array.from({length:256*256},rng)
 function noise(x,y,w){
  const mask=w-1,a=floor(x),b=floor(y),u=x-a,v=y-b
  const i=a&mask,j=(a+1)&mask,k=(b&mask)*256,l=((b+1)&mask)*256
  return (1-v)*((1-u)*field[i+k]+u*field[j+k])+v*((1-u)*field[i+l]+u*field[j+l])
 }
 function course(x,y,rows,stone,warp){
  const b=floor(y*rows),u=8*x+(b%2)*.5,a=floor(u),v=y*rows-b
  const tone=field[b*256+(a%8)]
  const dx=(.5-abs(u-a-.5))*64,dz=(.5-abs(v-.5))*n/rows
  const dist=min(dx,dz)+warp
  const joint=stone?.28:.274
  const fill=stone?.66+.306*tone:.617+.391*tone
  if(dist<1.11)return joint
  if(dist<2.4)return (v>.5&&dz<dx||u-a>.5&&dx<dz)?fill+.22:fill-.277
  return fill
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)/n,y=(j+.5)/n,k=(j*n+i)*4
  const low=noise(x*8,y*8,8),mid=noise(x*32,y*32,32),coarse=noise(x*128,y*128,128)
  const grit=.19*(rng()-.5)+.19*(coarse-.5)+.12*(mid-.5)
  const warp=.8*(mid-.5)+1.75*grit
  const roll=cos(PI*32*x),rib=.6+.245*roll+.13*sin(PI*32*x)
  const tile=(y*8)%1<.055?.38:(y*8)%1<.077?1.08:.93
  bytes[k]=min(255,max(0,255*(course(x,y,20,false,warp)+grit)))
  bytes[k+1]=min(255,max(0,255*(course(x,y,11,true,warp)+grit*.72)))
  bytes[k+2]=min(255,max(0,255*(rib*tile+grit*.33)))
  bytes[k+3]=255*(.55*low+.23*mid+.14*coarse+.08*rng())
 }
 const tex=new T.DataTexture(bytes,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.anisotropy=4
 tex.generateMipmaps=true
 tex.needsUpdate=true
 return tex
}

function material(uniforms){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const relief=masonryMap()
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{relief:{value:relief},sgNight:uniforms.sgNight,sgWet:uniforms.sgWet,
   sgLightDir:uniforms.sgLightDir,skyTime:uniforms.skyTime})
  shader.vertexShader=`
   attribute vec3 finish;
   varying vec3 site,coat;
   varying vec2 brickST;
   uniform float skyTime;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   site=position;
   coat=finish;
   // A fixed world tangent keeps courses aligned on the diagonal wall.
   vec2 tangent=vec2(normal.z,-normal.x);
   tangent*=inversesqrt(max(.000001,dot(tangent,tangent)));
   if((abs(tangent.y)>.8?tangent.y:tangent.x)<0.)tangent=-tangent;
   brickST=abs(normal.y)>.61?site.xz:vec2(dot(tangent,site.xz),site.y);
   if(finish.x==7.){
    float ripple=sin(position.x*6.6+position.z*5.7+3.7*skyTime);
    transformed.xz+=normal.xz*(.114*finish.z*ripple);
    transformed.y+=.061*finish.z*sin(.65*position.z+4.3*skyTime);
   }
  `)
  shader.fragmentShader=`
   varying vec3 site,coat;
   varying vec2 brickST;
   uniform float sgNight,sgWet;
   uniform vec3 sgLightDir;
   uniform sampler2D relief;
  `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   if(abs(coat.x-6.)<.5||abs(coat.x-1.)<.5){
    // Centimetre-deep lime joints. Reduce the relief as a course
    // approaches pixel size, keeping the colour visible farther away.
    float depth=texture2D(relief,brickST/vec2(3.16,2.4)).r;
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 u=cross(dy,normal),v=cross(normal,dx);
    float det=dot(dx,u);
    float gain=.024*(1.-smoothstep(.038,.158,length(fwidth(brickST))));
    vec3 slope=(dFdx(depth)*u+dFdy(depth)*v)*gain*sign(det)/max(1.e-10,abs(det));
    normal=normalize(normal-slope*min(1.,.52/max(.001,length(slope))));
   }
  `).replace('#include <opaque_fragment>',`
   float style=floor(coat.x+.5);
   bool underpass=style==17.||style==18.;
   if(underpass)style=style==17.?1.:5.;
   float light=coat.y;
   vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
   vec3 eye=normalize(cameraPosition-site);
   vec3 warm=vec3(1.,.455,.137);
   float grain=1.;
   float gloss=0.;
   if((style>.5&&style<6.5)||style==16.){
    vec2 st=brickST;
    bool floorStone=style==2.||style==16.;
    bool tile=style==3.||style==4.;
    if(tile)st=style==3.?site.xz:site.zx;
    vec2 pitch=floorStone?vec2(4.08,2.8):tile?vec2(3.1,2.9):vec2(3.16,2.4);
    if(style==5.)pitch=vec2(7.2,4.4);
    if(style==16.){
     st=site.zx;
     pitch=vec2(9.6,6.6);
    }
    vec4 pattern=texture2D(relief,st/pitch);
    float stain=texture2D(relief,st*vec2(.044,.022)).a;
    if(tile){
     grain=.38+pattern.b*1.11;
     gloss=.14;
    }else{
     grain=(floorStone?pattern.g:pattern.r)*1.212;
     gloss=floorStone?.047:.01;
    }
    grain*=.62+.49*stain+.24*pattern.a;
    if(floorStone){
     grain*=.89+.21*texture2D(relief,st*vec2(.136,.071)).a;
     light*=.69+.82*stain;
    }
    outgoingLight*=grain;
    if(style==6.){
     float damp=texture2D(relief,st*vec2(.073,.011)).a;
     float leak=texture2D(relief,st*vec2(.31,.027)+vec2(.016*pattern.a,.07)).a;
     float flow=smoothstep(.47,.73,.58*damp+.31*leak+.11*pattern.a);
     float soot=flow*(.56+.44*(1.-smoothstep(.17,.62,coat.z)));
     float edge=(1.-smoothstep(.0,.09,coat.z))+.58*smoothstep(.44,.69,coat.z);
     // Break the eight-brick repeat with individually fired faces,
     // lime deposits and dark joints. Filter it out with distance.
     vec2 bed=st*vec2(8./3.16,20./2.4);
     vec2 pixel=fwidth(bed);
     bed.x+=.5*mod(floor(bed.y),2.);
     vec2 id=floor(bed);
     vec2 sampleAt=(mat2(137.,-89.,257.,51.)*mod(id,512.)+.5)/512.;
     float firing=textureLod(relief,sampleAt,0.).a;
     float batch=textureLod(relief,sampleAt.yx-vec2(.299,.248),0.).a;
     float face=1.-smoothstep(.39,1.56,max(pixel.x,pixel.y));
     float seam=abs(fract(bed.y)-.5);
     float joint=smoothstep(.412-.5*pixel.y,.494+.5*pixel.y,seam)-.107;
     float granite=texture2D(relief,st*vec2(.42,.71)).a;
     float salt=smoothstep(.597,.752,.34*granite+.26*pattern.r+.24*firing+.16*batch-.15*flow);
     vec3 glaze=mix(vec3(.78,.856,.903),vec3(1.18,1.135,1.008),batch);
     float bleaching=.49+firing*.993+.291*(pattern.r-.736)+.174*(granite-.5);
     outgoingLight*=mix(vec3(1.),glaze*(bleaching-.46*joint),face);
     vec3 mineral=mix(vec3(.988,.991,1.023),vec3(1.067,.999,.933),smoothstep(.37,.65,stain));
     outgoingLight*=mineral*(1.061+.48*salt*face-.217*edge-.379*soot);
     outgoingLight+=diffuseColor.rgb*salt*face*.137*(1.-sgNight);
     float fan=pow(.5+.5*cos(.48*st.x+.27),1.85);
     light+=fan*(.38+.86*coat.z);
    }
    float wet=sgWet*(.29+.71*abs(n.y));
    float sun=max(0.,dot(n,normalize(eye+sgLightDir)));
    outgoingLight*=1.-.21*wet;
    outgoingLight+=vec3(1.,.938,.865)*(gloss+.46*wet)*pow(sun,46.)*grain*(1.-sgNight);
    outgoingLight+=wet*pow(1.-abs(dot(eye,n)),3.)*vec3(.15,.185,.205)*(1.-.85*sgNight);
   }
   if(style==7.||style==12.){
    float fuzz=texture2D(relief,site.xy+site.z*.57).a;
    outgoingLight*=.63+.68*fuzz;
    outgoingLight+=diffuseColor.rgb*(.067+.19*pow(1.-abs(dot(eye,n)),2.))*(1.-sgNight);
   }
   if(style>=8.&&style<=11.){
    vec2 st=brickST;
    if(style==11.)st=st.yx;
    float coarse=texture2D(relief,st*.181).a;
    float grit=texture2D(relief,st*.99).a;
    float fresnel=pow(1.-abs(dot(eye,n)),3.);
    float highlight=max(0.,dot(n,normalize(eye+sgLightDir)));
    if(style==8.||style==11.){
     float oak=texture2D(relief,st*vec2(.114,.848)).a;
     float along=st.y+.029*oak+.081*coarse;
     float grain=texture2D(relief,vec2(st.x*.114,along*2.12)).a;
     float fibre=sin(along*269.+grit*3.)*(1.-smoothstep(.002,.031,fwidth(along)));
     outgoingLight*=.135+.81*grain+.25*coarse+.25*grit+.41*oak+.067*fibre;
     outgoingLight*=1.-sgWet*.237;
     outgoingLight+=vec3(.98,.82,.676)*(1.-sgNight)*(
       (.052+sgWet*.33)*pow(highlight,42.)+(.034+sgWet*.063)*fresnel);
    }else{
     float wear=1.-smoothstep(.009,.069,min(coat.z,1.-coat.z));
     float patina=smoothstep(.561,.76,.52*grit+.48*coarse);
     vec3 verdigris=style==9.?vec3(.123,.067,.035):vec3(.066,.182,.126);
     outgoingLight=mix(outgoingLight*(.46+.58*grit+.52*coarse),
       verdigris*(.99-.812*sgNight),(style==9.?.148:.229)*patina);
     outgoingLight+=vec3(.8,.89,1.)*(1.-.85*sgNight)*(
       (.069+sgWet*.083)*fresnel+(.177+.26*sgWet)*pow(highlight,29.)
       +(.016+.077*grit)*wear*grit);
    }
   }
   if(style==19.){
    vec2 tile=brickST*mat2(1.,1.,1.,-1.)*10.;
    vec2 halfTile=abs(fract(tile)-.5);
    vec2 footprint=max(.01*vec2(1.),fwidth(tile));
    vec2 thread=smoothstep(.389-footprint,.451+footprint,halfTile);
    float rim=max(thread.x,thread.y);
    float detail=1.-smoothstep(.38,1.17,max(footprint.x,footprint.y));
    float stain=texture2D(relief,brickST*.61).a;
    outgoingLight*=(.689+.56*stain)*(1.+(.163-.504*rim)*detail);
    outgoingLight+=vec3(.969,.847,.593)*pow(max(0.,dot(n,normalize(eye+sgLightDir))),43.)*.153;
   }
   if(style==13.){
    vec2 st=brickST;
    float inclusions=texture2D(relief,st*1.48).a;
    float veins=texture2D(relief,st*vec2(.16,.069)+.016*inclusions).a;
    outgoingLight*=.563+.47*inclusions+.316*veins;
   }
   if(style==14.||style==15.){
    float t=(style==14.?site.x:site.z)*3.85;
    float ribs=smoothstep(.094,.179,abs(fract(t)-.5));
    grain=mix(.243+1.51*ribs,1.,smoothstep(.12,.83,fwidth(t)));
    outgoingLight*=grain;
   }
   if(underpass){
    float opening=abs(2.*coat.z-1.);
    float bounce=.137+.57*opening*opening*opening;
    outgoingLight*=mix(bounce,.903,sgNight);
   }
   if(light>0.)outgoingLight+=sgNight*light*grain*warm*(diffuseColor.rgb*.89+.038);
   if(light<0.)outgoingLight-=sgNight*light*warm*vec3(1.,.77,.49);
   #include <opaque_fragment>
  `)
 }
 return m
}

// Screen-facing aureoles and horizontal pools share a draw call. Their
// extent is in metres and the depth buffer hides occluded lights.
function glowMaterial(uniforms){
 return new T.ShaderMaterial({
  uniforms:{night:uniforms.sgNight},transparent:true,blending:T.AdditiveBlending,
  side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  vertexShader:`attribute vec3 shape;
   attribute vec3 tint;
   varying vec3 color;
   varying vec2 delta;
   void main(){
    delta=shape.xy;
    color=tint;
    vec3 p=position;
    if(shape.z<0.)p.xz-=shape.xy*shape.z;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    if(shape.z>0.)eye.xyz+=vec3(shape.xy*shape.z,.137);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`uniform float night;
   varying vec3 color;
   varying vec2 delta;
   void main(){
    float w=max(0.,1.-dot(delta,delta));
    gl_FragColor=vec4(color,night*w*w*w);
   }`
 })
}

const titles=Object.values(plaques).slice(1)
function signs(uniforms){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128*titles.length
 const ctx=canvas.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle='#121724'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 for(const [i,label] of titles.entries()){
  const y=i*128
  const letters=Array.from(label)
  const pitch=min(115,443/letters.length)
  ctx.font='bold '+min(96,pitch*.925)+'px KaiTi, "Noto Serif CJK SC", serif'
  ctx.strokeStyle='#af8845';ctx.lineWidth=3
  ctx.strokeRect(9,y+6,494,116)
  ctx.strokeRect(15,y+11,482,106)
  for(const [j,c] of letters.entries()){
   const x=256+(j-.5*(letters.length-1))*pitch
   ctx.fillStyle='#655039';ctx.fillText(c,x+2,y+63)
   ctx.fillStyle='#f4d98c';ctx.fillText(c,x,y+60)
  }
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.sgNight=uniforms.sgNight
  shader.fragmentShader='uniform float sgNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=sgNight*diffuseColor.rgb*vec3(1.24,.69,.31);
   #include <opaque_fragment>
  `)
 }
 return mat
}

export const paint=(color,style=0,glow=0)=>({color,style,glow})
export class Stonework extends CityKit{
 finish=[]
 labels=[]
 lights=[]
 shape=[]
 tint=[]
 shadows=[]
 shade=[]
 constructor(level){
  super()
  this.level=level
  this.fine=level>=2
  this.near=level>=1
 }
 face(tone,a,b,c,d,shade=1,freedom=null){
  const t=typeof tone==='number'?null:tone
  super.face(t?.color??tone,a,b,c,d,shade)
  const style=t?.style??0,glow=t?.glow??0
  for(let j=0;j<(d?4:3);j++)this.finish.push(style,glow,freedom?freedom[j]:+(j<2))
 }
 glow(p,radius,r=.35,g=.13,b=.027){
  if(!this.near)return
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   this.lights.push(...p);this.shape.push(x,y,radius);this.tint.push(r,g,b)
  }
 }
 title(label,a,b,c,d){
  if(this.level>=0&&label)this.labels.push({label,a,b,c,d})
 }
 shadow(a,b,c,d,alpha=.48){
  if(!this.near)return
  this.shadows.push(...a,...b,...c,...a,...c,...d)
  for(const value of [alpha,alpha,0,alpha,0,0])this.shade.push(0,0,0,value)
 }
 mount(root,uniforms){
  if(!this.p.length)return
  let shared=worldMaterials.get(uniforms)
  if(!shared){
   shared={wall:material(uniforms),glow:glowMaterial(uniforms),
    shade:new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false})}
   worldMaterials.set(uniforms,shared)
  }
  const main=this.put(root,'Xi’an fortifications',this.fine,shared.wall)
  main.geometry.setAttribute('finish',new T.Float32BufferAttribute(this.finish,3))
  if(this.shadows.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.shadows,3))
   g.setAttribute('color',new T.Float32BufferAttribute(this.shade,4))
   mesh(root,'Rampart occlusion',g,shared.shade,false,false)
  }
  if(this.lights.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.lights,3))
   g.setAttribute('shape',new T.Float32BufferAttribute(this.shape,3))
   g.setAttribute('tint',new T.Float32BufferAttribute(this.tint,3))
   mesh(root,'Lantern pools',g,shared.glow,false,false)
  }
  if(this.labels.length&&typeof document!=='undefined'){
   const points=[],uv=[]
   for(const {label,a,b,c,d} of this.labels){
    const i=titles.indexOf(label),v=1-(i+1)/titles.length,w=1-i/titles.length
    points.push(...a,...b,...c,...a,...c,...d)
    uv.push(0,v,1,v,1,w,0,v,1,w,0,w)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   mesh(root,'Gate inscriptions',g,shared.signs??=signs(uniforms))
  }
 }
}
