import {vaultLight} from './vault-light.js'
import {crest} from './crest.js'
import {yongning} from './arrow.js'
import * as T from 'three'
import {CityKit,random,mesh} from '../../../src/models/structures/kit.js'
import {courtInlay} from './inlay.js'
import {brickBond} from './bond.js'
import plaques from './inscriptions.json' with {type:'json'}

const {min,max,abs,floor,sin,cos,PI}=Math
const worldMaterials=new WeakMap()

// Fine grit and one seed per brick share red. Green holds the court
// paving, blue the roof tiles, and alpha the broad weathering.
function masonryMap(){
 const n=512,bytes=new Uint8Array(n*n*4),rng=random(1368),kiln=random(1370)
 const field=Float32Array.from({length:256*256},rng)
 function noise(x,y,w){
  const mask=w-1,a=floor(x),b=floor(y),u=x-a,v=y-b
  const i=a&mask,j=(a+1)&mask,k=(b&mask)*256,l=((b+1)&mask)*256
  return (1-v)*((1-u)*field[i+k]+u*field[j+k])+v*((1-u)*field[i+l]+u*field[j+l])
 }
 function slab(x,y,warp){
  const rows=11
  const b=floor(y*rows),u=8*x+(b%2)*.5,a=floor(u),v=y*rows-b
  const tone=field[b*256+(a%8)]
  const dx=(.5-abs(u-a-.5))*64,dz=(.5-abs(v-.5))*n/rows
  const dist=min(dx,dz)+warp
  const fill=.66+.306*tone
  if(dist<1.11)return .28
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
  bytes[k]=floor(kiln()*256)
  bytes[k+1]=min(255,max(0,255*(slab(x,y,warp)+grit*.72)))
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
   sgLightDir:uniforms.sgLightDir,sgDirect:uniforms.sgDirect,skyTime:uniforms.skyTime})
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
   // Small changes in bearing at each survey point must not restart
   // the bond on a long curtain. Keep the sloped corner faces in scale.
   bool course=finish.x==5.||finish.x==6.||finish.x==34.||finish.x>=40.&&finish.x<=47.||finish.x>=20.&&finish.x<=27.;
   if(course&&max(abs(tangent.x),abs(tangent.y))>.98)tangent=step(vec2(.98),abs(tangent));
   brickST=abs(normal.y)>.61?site.xz:vec2(dot(tangent,site.xz),site.y);
   // The battered skin of the moat walk crosses the usual wall
   // slope threshold. Measure courses along the surveyed toe so
   // neighbouring triangles share the same bed joints at the bend.
   if(finish.x==35.||finish.x==36.)brickST=vec2(finish.z,site.y);
   if(finish.x==43.)brickST.y=finish.z;
   // A separate start for each jamb breaks up repeated salt marks.
   if(finish.x==44.||finish.x==47.)brickST.x+=.7227*site.x;
   if(finish.x==47.)brickST.y=finish.y;
   if(finish.x==25.||finish.x==46.)brickST=vec2(dot(tangent,site.xz),finish.y);
   if(finish.x==7.||finish.x==50.){
    // Both sides of a fold must move together. The flag faces
    // along the walk, so a shared east-west axis keeps it intact.
    bool folded=finish.x==50.;
    vec2 axis=folded?vec2(1.,0.):normal.xz;
    // Each folded flag carries the station of its own pole.
    float phase=folded?.318*finish.y:0.;
    if(folded)coat=vec3(7.,.46,finish.z);
    float ripple=sin((folded?phase:position.x*6.6)+position.z*5.7+3.7*skyTime);
    transformed.xz+=axis*(.114*finish.z*ripple);
    transformed.y+=.061*finish.z*sin(.65*position.z+4.3*skyTime+phase);
   }
  `)
  shader.fragmentShader=`
   varying vec3 site,coat;
   varying vec2 brickST;
   uniform float sgNight,sgWet,sgDirect;
   uniform vec3 sgLightDir;
   uniform sampler2D relief;
   ${brickBond}
   ${vaultLight}
   ${courtInlay}
  `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float style=floor(coat.x+.5);
   bool shortWall=style==40.||style==41.;
   bool zhuque=style>=42.&&style<=47.;
   if(zhuque){
    // Reuse the curtain, base, jamb, ring, lining and inner plinth
    // finishes with the measured local bond and shallower lighting.
    style=style==42.?6.:style==43.?5.:style==44.?17.:style==45.?24.:style==46.?25.:18.;
   }
   if(shortWall)style-=14.;
   if(style==49.)style=22.;
   bool courtFace=style==34.;
   if(courtFace)style=6.;
   bool battery=style==33.;
   if(battery)style=32.;
   bool square=style==29.;
   if(square)style=16.;
   bool vault=style==25.;
   bool ring=style==24.;
   bool underpass=style==17.||style==18.||vault;
   if(style==17.||style==35.)style=1.;
   if(style==18.||style==36.)style=5.;
   // The vault and its radial facing use the glow channel for
   // running distance. The jamb uses height from the spring line.
   float light=(vault||underpass&&style==1.)?.054:ring?.147:coat.y;
   if(zhuque&&ring)light=.374;
   if(zhuque&&underpass){
    light=.106;
    if(style==1.){
     // The power cable holds three lights along each 14 m reveal.
     float s=abs(coat.z-.5)*14.;
     vec2 delta=vec2(min(s,abs(s-4.65)),coat.y+1.13);
     light+=.49*exp2(-.482*dot(delta,delta));
    }
   }
   if(battery)light=.988;
   if(style==26.||style==27.)light=.153;
   if(style==28.)light=0.;
   float grain=1.;
   float gloss=0.;
   bool roll=style==38.||style==39.;
   if(roll){
    // Transverse position runs from -1 to 1 across a convex tile.
    // The 63 mm crown vanishes first. Once a pixel spans a shoulder,
    // reduce both its highlight and its normal to the plane of the roof.
    bool acrossX=style==38.;
    vec2 st=acrossX?site.xz:site.zx;
    float footprint=max(abs(dFdx(st.x)),abs(dFdy(st.x)));
    float detail=1.-smoothstep(.024,.121,footprint);
    vec3 plane=transformDirectionByInverseViewMatrix(normal,viewMatrix);
    plane*=acrossX?vec3(0.,1.,1.):vec3(1.,1.,0.);
    vec3 across=acrossX?vec3(1.,0.,0.):vec3(0.,0.,1.);
    normal=mat3(viewMatrix)*normalize(normalize(plane)+across*coat.z*1.71*detail);
    float wear=texture2D(relief,st*vec2(.21,.037)).a;
    float lip=fract(st.y/.29+st.x*.043);
    float overlap=smoothstep(.013,.111,lip)*smoothstep(.0,.053,1.-lip);
    float shoulder=.67+.983*exp(-6.74*coat.z*coat.z);
    float shine=mix(1.,shoulder*(.54+.51*overlap),detail);
    diffuseColor.rgb=vec3(.104,.1,.096)*coat.y*shine*(.494+.992*wear);
    gloss=.057;
    light=.166;
   }
   vec3 baseColor=diffuseColor.rgb;
   bool built=style==32.||style==1.||style==5.||style==6.||style>=20.&&style<=27.;
   if(built){
    vec3 tint=bond(style,-vViewPosition,underpass,courtFace,zhuque,normal);
    diffuseColor.rgb*=tint;
    grain=dot(tint,vec3(.30,.59,.11));
    gloss=(style==21.||style==22.)?.046:.011;
    if(style==6.){
     float wash=.5+.5*cos(.48*brickST.x+.27);
     light+=.174+pow(wash,.95)*(.461+1.054*min(1.,coat.z));
    }
   }
  `).replace('#include <opaque_fragment>',`
   vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
   vec3 eye=normalize(cameraPosition-site);
   vec3 warm=vec3(1.,.455,.137);
   if(built||roll||(style>=2.&&style<=4.)||style==16.){
    if(!built&&!roll){
     bool tile=style==3.||style==4.;
     vec2 st=tile?(style==3.?site.xz:site.zx):style==16.?site.zx:brickST;
     vec2 pitch=tile?vec2(3.1,2.9):style==16.?vec2(9.6,6.6):vec2(4.08,2.8);
     vec4 pattern=texture2D(relief,st/pitch);
     float stain=texture2D(relief,st*vec2(.044,.022)).a;
     if(tile){
      grain=.38+pattern.b*1.11;
      gloss=.14;
     }else{
      grain=pattern.g*1.212;
      gloss=.047;
      grain*=.89+.21*texture2D(relief,st*vec2(.136,.071)).a;
      light*=.69+.82*stain;
     }
     grain*=.62+.49*stain+.24*pattern.a;
     if(square)grain*=fret(site.xz);
     outgoingLight*=grain;
    }
    float wet=sgWet*(.29+.71*abs(n.y));
    float sun=max(0.,dot(n,normalize(eye+sgLightDir)));
    outgoingLight*=1.-.21*wet;
    outgoingLight+=vec3(1.,.938,.865)*(gloss+.46*wet)*pow(sun,46.)*grain*(1.-sgNight);
    outgoingLight+=wet*pow(1.-abs(dot(eye,n)),3.)*vec3(.15,.185,.205)*(1.-.85*sgNight);
   }
   if(style==6.||style==32.){
    // Pale facing on the restored towers returns more diffuse skylight.
    // On the older curtain preserve the warm sunlit face and cool shadow.
    float direct=sgDirect*(1.-sgNight);
    float sunlit=smoothstep(.004,.37,dot(n,sgLightDir));
    if(style==32.){
     outgoingLight+=reflectedLight.indirectDiffuse*(.324+.287*sunlit)*direct;
     if(battery){
      // The deep overhang excludes part of the warm courtyard bounce.
      // Project its edge down the wall with the sun. Use the full face
      // normal so the mortar relief does not break the shadow line.
      vec3 plane=normalize(cross(dFdx(site),dFdy(site)));
      float incidence=dot(plane,sgLightDir);
      bool endFace=abs(plane.x)>.81;
      float reach=endFace?${yongning.gable}:${yongning.eave};
      float halfSpan=endFace?${yongning.depth*.5+yongning.eave}:${yongning.width*.5+yongning.gable};
      float across=endFace?sgLightDir.z:sgLightDir.x;
      float contact=coat.y+across*max(0.,coat.z-.405)/max(.08,sgLightDir.y);
      float drop=.405+reach*sgLightDir.y/max(.105,incidence);
      float shade=(1.-smoothstep(drop-.38,drop+.38,coat.z))*smoothstep(.01,.142,incidence);
      shade*=1.-smoothstep(halfSpan-.27,halfSpan+.27,abs(contact));
      float shelter=1.-smoothstep(.4,3.8,coat.z);
      outgoingLight*=mix(vec3(1.),vec3(.603,.724,.782),direct*shade);
      outgoingLight*=1.-.112*shelter*direct;
     }
    }
    else{
     vec3 tint=mix(vec3(.418,.513,.657),vec3(1.364,1.329,1.305),sunlit);
     // The low wall behind the drum has a grey, worn face. It
     // catches less direct sun than the warmer exterior curtain.
     if(zhuque)tint=mix(vec3(.68,.746,.899),vec3(1.12,1.074,.98),sunlit);
     if(courtFace)tint=mix(vec3(.486,.562,.657),vec3(1.028,1.084,1.117),sunlit);
     outgoingLight*=mix(vec3(1.),tint,direct);
    }
   }
   if(square)outgoingLight+=polished(eye,n,grain);
   if(style==26.||style==27.){
    // The string of warm lamps follows the full crenellated profile.
    // Filter the strip edge in metres, including the short verticals.
    float lateral=(abs(fract(coat.y)-.5)-.354)*2.58;
    float border=max(coat.z-2.022,min(coat.z-1.164,lateral));
    if(shortWall){
     lateral=(abs(fract(coat.y)-.5)-${.5-crest.opening/crest.interval/2-.02})*${crest.interval};
     border=max(coat.z-${crest.top-.052},min(coat.z-${crest.sill-.046},lateral));
    }
    float span=max(.001,fwidth(border));
    float led=clamp(min(.037,span*.5+.0185-abs(border))/span,0.,1.);
    float glow=1.-smoothstep(.0,.162,abs(border));
    outgoingLight*=1.-led*.224;
    outgoingLight+=sgNight*(vec3(2.16,.914,.216)*led+vec3(.213,.076,.019)*glow*grain);
   }
   if(style==28.){
    float phi=6.2831853*coat.z;
    float facing=dot(vec2(sin(phi),cos(phi)),eye.xz);
    // Project the bulb onto the silk. From the walk it appears
    // below the widest part of each lantern.
    float across=dot(vec2(cos(phi),-sin(phi)),eye.xz);
    float d=length(vec2(.192*across,coat.y*facing-.192*eye.y));
    float span=max(.001,.5*fwidth(d));
    float glow=1.-smoothstep(.008,.197,d);
    float bulb=(1.-smoothstep(.016-span,.024+span,d))*min(1.,.034/span);
    float ribs=smoothstep(.69,.991,cos(16.*phi))*(1.-smoothstep(.026,.078,fwidth(coat.z)));
    float silk=.71+.61*texture2D(relief,site.xy+site.z*.47).a;
    vec3 red=vec3(.476,.003,.019)+glow*vec3(.707,.048,.011);
    outgoingLight=(outgoingLight+sgNight*red)*silk*(1.-.52*ribs);
    outgoingLight+=sgNight*bulb*vec3(1.27,.92,.63);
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
   if(style==37.){
    // A second row of ceiling lights behind the South Street windows.
    // Use the view vector for their parallax behind the brass frame.
    float facing=max(.13,abs(dot(eye,n)));
    float run=dot(eye.xz,vec2(n.z,-n.x))/facing;
    float h=coat.z+eye.y*.31/facing;
    vec2 q=vec2((brickST.x-1.31*run)*.524,h);
    float lamp=1.-smoothstep(.013,.041,abs(h-.21));
    float lit=lamp*(1.-smoothstep(.16,.31,abs(fract(q.x)-.5)));
    vec3 reflected=reflect(-eye,n);
    float sky=smoothstep(.021,.162,reflected.y);
    float wall=.68+.32*sin(reflected.x*29.+reflected.z*41.);
    vec3 pane=mix(vec3(.124,.105,.093)*wall,vec3(.171,.295,.461),sky);
    outgoingLight+=pane*(.72-.618*sgNight)*(.32+pow(1.-facing,2.));
    outgoingLight+=vec3(.921,.738,.49)*lit*(.15+.73*sgNight);
   }
   if(style==30.){
    vec2 p=site.xz;
    float clover=texture2D(relief,p*.039).a;
    float field=texture2D(relief,p*vec2(.139,.229)).a;
    float blade=texture2D(relief,p*1.34).a;
    float row=cos(p.x*1.84+.317*p.y+field);
    float turf=clamp(1.+.39*(clover-.5)+.77*(field-.5)+1.26*(blade-.5)+.042*row,.38,1.57);
    outgoingLight*=turf*(1.-sgWet*.31);
   }
   if(style==31.){
    vec2 p=brickST;
    float cluster=texture2D(relief,p*.31).a;
    float leaves=texture2D(relief,p*1.71).a;
    float flecks=texture2D(relief,p*.068).r;
    float growth=clamp(1.+.81*(cluster-.5)+1.48*(leaves-.5)+.62*(flecks-.5),.24,1.76);
    outgoingLight*=growth*mix(.44,1.,max(coat.z,abs(n.y)));
    outgoingLight+=vec3(.093,.122,.079)*pow(max(0.,dot(n,normalize(eye+sgLightDir))),17.)*growth*(1.-sgNight);
   }
   if(style==48.){
    // Aggregate on the side passages catches a low sheen from the
    // open end of the vault. The edge meets the lighter park paving.
    float grit=texture2D(relief,site.xz*.299).r;
    float patches=texture2D(relief,site.xz*.197).a;
    float gritLight=1.+.855*(grit-.5)+.842*(patches-.5);
    grain=gritLight;
    float mouth=smoothstep(5.,10.,abs(site.z-841.14));
    float wash=mix(.337,1.,mouth);
    outgoingLight*=gritLight*mix(wash,.86,sgNight)*(1.-.35*sgWet);
    outgoingLight+=vec3(.149,.177,.218)*pow(1.-abs(dot(eye,n)),3.)*sgWet*wash;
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
    float bounce=.367+.584*opening*opening;
    if(zhuque){
     float daylight=1.-sgNight;
     float sky=opening*opening*opening;
     float beam=shaft(sgLightDir,vault,style==5.)*sgDirect;
     float low=vault?0.:style==5.?1.:1.-smoothstep(-1.82,-.708,coat.y);
     bounce=(.487+.547*low)*(.243+.127*opening+.91*sky);
     if(style==5.)bounce*=.773+.656*sky*smoothstep(-1.69,-.778,coat.y);
     outgoingLight*=mix(bounce,.903,sgNight);
     // Diffuse sky falls away from each portal. Only exposed brick
     // receives warm grazing light under the curve.
     vec3 cool=vec3(.006,.009,.017)*(.309+.691*sky)*grain;
     vec3 warmStone=vec3(1.59,1.29,.895)*(.418+baseColor);
     outgoingLight+=daylight*(cool+warmStone*beam*(.58+.42*min(grain,1.27)));
    }else outgoingLight*=mix(bounce,.903,sgNight);
   }
   if(light>0.)outgoingLight+=sgNight*light*grain*warm*(baseColor*.89+.038);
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
  if(label===plaques.jade||label===plaques.gold){
   ctx.fillStyle='#941b1f'
   ctx.fillRect(0,y,512,128)
  }
  if(label===plaques.shuncheng||label===plaques.shunchengBack){
   const [left,street,right,pinyin]=label
   ctx.fillStyle='#182e56'
   ctx.fillRect(0,y,512,128)
   ctx.fillStyle='#eeeeea'
   ctx.font='bold 54px "Noto Sans CJK SC", sans-serif'
   Array.from(street).forEach((c,j)=>ctx.fillText(c,106+j*60,y+42))
   ctx.font='bold 23px sans-serif'
   ctx.fillText(pinyin,256,y+96,361)
   ctx.font='bold 22px "Noto Sans CJK SC", sans-serif'
   ctx.fillText(left,55,y+64)
   ctx.fillText(right,457,y+64)
   for(const s of [-1,1]){
    ctx.beginPath()
    ctx.moveTo(256+232*s,y+64)
    ctx.lineTo(256+221*s,y+45)
    ctx.lineTo(256+221*s,y+83)
    ctx.fill()
   }
   continue
  }
  const letters=Array.from(label)
  if(label===plaques.zhuque){
   ctx.save()
   ctx.fillStyle='#23283a'
   ctx.fillRect(0,y,512,128)
   ctx.fillStyle=ctx.strokeStyle='#e0dfda'
   ctx.font='bold 91px KaiTi, "Noto Serif CJK SC", serif'
   ctx.lineWidth=1.5
   ctx.translate(256,y+66)
   ctx.scale(1.24,1)
   letters.forEach((c,j)=>{
    const x=(j-1)*121
    ctx.strokeText(c,x,0)
    ctx.fillText(c,x,0)
   })
   ctx.restore()
   continue
  }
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
 // Shadow bias follows the geometric normal, even on double-sided
 // materials. Survey runs can describe the paving in either direction.
 tread(tone,a,b,c,d){
  const upward=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
  if(upward<0)this.face(tone,a,d,c,b)
  else this.face(tone,a,b,c,d)
 }
 face(tone,a,b,c,d,shade=1,freedom=null,along=null){
  const t=typeof tone==='number'?null:tone
  super.face(t?.color??tone,a,b,c,d,shade)
  const style=t?.style??0,glow=t?.glow??0
  // On the arrow tower finish.yz locate a brick relative to the
  // centre of the roof edge, horizontally and below the overhang.
  if(t?.eave){
   const points=d?[a,b,c,d]:[a,b,c]
   const axis=a[0]===b[0]&&a[0]===c[0]?2:0
   along=points.map(p=>p[axis]-t.eave[axis])
   freedom=points.map(p=>t.eave[1]-p[1])
  }
  for(let j=0;j<(d?4:3);j++)this.finish.push(style,along?along[j]:glow,freedom?freedom[j]:+(j<2))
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
