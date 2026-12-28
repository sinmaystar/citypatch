import * as T from 'three'
import {closeShadows} from './gear-dermis.js'
import {complexion} from './rig-portrait-atlas.js'
import {twill} from './gear-weave.js'
import {playerFeatures} from '../people/model.js'
import {profile} from '../../../art/sg-people-profile.js'

export const bronze=0xb47c59
let face
function portrait(){
 const g=playerFeatures(profile)
 const {position:p,color:c,swatch}=g.attributes
 const palette=[0xbeb5a9,bronze,0x241c19].map(c=>new T.Color(c))
 for(let i=0;i<p.count;i++){
   const a=swatch.getX(i),tint=palette[a]||palette[0]
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const u=Math.abs(x),s=Math.sign(x),G=(x,c,d)=>Math.exp(-((x-c)**2)/(d*d))
   if(a===1&&g.attributes.comb.getX(i)>-1.5){
     // Shallow relief across the nasal bridge, nasolabial fold, brow and
     // mentalis. Preserve the orbit, actual eye margins and scalp guide.
     const fore=T.MathUtils.smoothstep(-z,.035,.079)
     const line=(c,r,h,t)=>G(u,c,r)*G(y,h,t)*fore
     const cheek=line(.051,.021,-.026,.015)
     const brow=line(.029,.024,.014,.0076)
     const crease=line(.017-.438*(y+.046),.0028,-.058,.014)
     const chin=line(.009,.023,-.099,.017)
     const angle=G(y,-.082,.033)*G(u,.054,.025)
     const jaw=T.MathUtils.smoothstep(-y,.049,.104)
     const underChin=T.MathUtils.smoothstep(-y,.082,.118)
     const bridge=line(0,.0093,-.019,.031)
     const wing=line(.014,.0051,-.037,.0063)
     const tip=line(.003,.0093,-.034,.0097)
     const lip=line(.011,.0112,-.066,.004)
     const lower=line(.005,.014,-.073,.0041)
     const temple=G(u,.068,.027)*G(y,-.048,.021)*G(z,-.029,.044)
     const bag=line(.034,.015,-.009,.0048)
     const nose=bridge+.49*tip
     const smile=line(.022,.009,-.07,.009)
     p.setXYZ(i,x*(1-.045*jaw)+s*(.0007*temple-.0018*angle+.0007*wing),
       y+.00078*smile*(s+.93)+.0024*angle+.00034*tip+.00034*brow*s+.004*underChin,
       z-.00381*brow-.00181*cheek+.00128*crease-.0014*chin+.002*underChin*fore
        -.00485*nose-.00146*lip-.0012*lower-.00116*wing-.00082*bag)
   }
   // Fade the scalp into the sideburn and shape the beard line around
   // the lower lip. This follows the face as the jaw opens, not view UVs.
   const beard=T.MathUtils.smoothstep(-y,.039,.081)*T.MathUtils.smoothstep(-z,.013,.061)
   const shade=a===1?1-.135*beard:1
   c.setXYZ(i,c.getX(i)*tint.r*shade,c.getY(i)*tint.g*shade,c.getZ(i)*tint.b*shade)

 }
 g.computeVertexNormals()
 // Blend the final hair normals into the cut itself. A turned-under
 // hem would otherwise read as a black line above both ears.
 const {normal,comb}=g.attributes,a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<p.count;i++){
   if(swatch.getX(i)!==2)continue
   const t=T.MathUtils.smoothstep(comb.getY(i),.768,.946)
   if(t>0){
     b.set(p.getX(i)*1.2,p.getY(i)-.013,p.getZ(i)-.006).normalize()
     a.fromBufferAttribute(normal,i).lerp(b,t).normalize()
     normal.setXYZ(i,a.x,a.y,a.z)
   }
 }
 g.deleteAttribute('jointID');g.deleteAttribute('link')
 return g
}
export function profileHead(parent){
 const gaze={value:new T.Vector4()},mood={value:new T.Vector4()}
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.694,metalness:0})
 mat.customProgramCacheKey=()=>'CityPatch • city portrait'
 mat.onBeforeCompile=shader=>{
   const common='varying vec3 p; varying vec2 strand; varying float surface; uniform vec4 gaze,mood;\n'
   Object.assign(shader.uniforms,{gaze,mood,grain:{value:twill()},follicles:{value:complexion()}})
   shader.vertexShader=common+'attribute float swatch;attribute vec2 comb;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      p=position;strand=comb;
      bool eye=comb.x<-.5&&comb.x>-1.5&&swatch==0.;
      bool lining=comb.x< -1.5;
      bool apron=abs(comb.x+1.91)<.001;
      bool brow=swatch==2.&&position.z<-.055&&position.y<.042&&abs(position.x)<.064;
      surface=eye?3.:apron?1.:lining?(swatch==0.?4.:5.):swatch;
      float u=abs(position.x);
      float fore=smoothstep(.035,.078,-position.z);
      float rim=1.-smoothstep(.009,.021,abs(u-.033));
      float lid=(1.-smoothstep(.004,.016,abs(position.y)))*rim*fore;
      float upper=smoothstep(-.001,.003,position.y);
      float breath=smoothstep(.018,.039,-position.y)*(1.-smoothstep(.062,.11,-position.y));
      float close=gaze.z;
      if(!eye)transformed.y-=(.00053+.00047*upper)*upper*lid*fore;
      if(lining)transformed.z+=.0022*close*lid;
      transformed.y+=rim*fore*exp(-pow(abs(position.y-.023)*65.,2.))*mood.z*.0031;
      transformed.y+=lid*(.36+.16*upper)*gaze.y;
      transformed.y-=(position.y+.00095)*close*lid;
      transformed.y-=lid*upper*.0011*gaze.w;
      if(lining&&swatch==0.){
        // Keep the lash line visible as the lid flattens. Fold the
        // margin over the globe and turn the tips slightly downward.
        float curl=close*lid;
        transformed.z-=(.00565-.00091*smoothstep(.004,.012,abs(u-.033)))*curl;
        transformed.y+=curl*(-.00034+.411*position.y-.00137*max(0.,165.*(-position.z-.084)));
      }
      if(eye){
        transformed.z+=.017*lid*close;
        p.xy-=vec2(comb.y,-.00087)+gaze.xy;
      }else if(swatch==1.){
        float jaw=smoothstep(.068,.089,-position.y)*fore;
        float cheek=exp(-pow(abs(u-.032)*49.,2.))*breath*fore;
        float corner=exp(-pow(abs(u-.023)*118.,2.)-pow(abs(position.y+.069)*139.,2.))*fore;
        transformed.y-=jaw*.0048*mood.x;
        transformed.z-=jaw*.0013*mood.x;
        transformed.y+=.0024*mood.y*(corner+.349*cheek);
        transformed.x+=sign(position.x)*corner*.0017*mood.y;
      }else if(!brow){
        float tip=smoothstep(.036,.118,position.y);
        transformed.x+=.0017*mood.w*tip;
      }
   `)
   shader.fragmentShader=common+'uniform sampler2D grain,follicles;\n'+shader.fragmentShader
     .replace('#include <shadowmap_pars_fragment>',()=>closeShadows(T.ShaderChunk.shadowmap_pars_fragment,true))
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 q=vec2(p.x+.529*p.z,p.y+.432*p.z);
       vec4 fine=texture2D(grain,q*5.63)-.5;
       vec4 coarse=texture2D(grain,q*.89)-.5;
       float u=abs(p.x);
       float front=smoothstep(.051,.08,-p.z);
       float eyeEdge=0.;
       vec2 jawUV=vec2(atan(p.x,.015-p.z)*.091,p.y);
       vec4 dermis=texture2D(follicles,jawUV*10.86957);
       if(surface>4.5){
         diffuseColor.rgb*=vec3(.807,.71,.629);
       }else if(surface>3.5){
         diffuseColor.rgb*=.79;
       }else if(surface>2.5){
         vec2 pt=p.xy*1000.;
         float r=length(pt),angle=atan(pt.x,pt.y);
         float aa=clamp(fwidth(r),.103,1.346);
         float iris=1.-smoothstep(5.82-aa,5.82+aa,r);
         float edge=smoothstep(5.09-aa,5.4+aa,r);
         float pupil=1.-smoothstep(2.41-aa,2.43+aa,r);
         float detail=sin(angle*67.+1.33*sin(r*2.8))*sin(angle*29.);
         vec3 amber=vec3(.081,.035,.012)*(1.+detail*.381-.088*pt.y)*(1.-.77*edge);
         vec3 white=vec3(.316,.274,.244)*(1.-.57*smoothstep(.004,3.43,pt.y));
         float tear=smoothstep(6.5,11.7,abs(pt.x));
         white*=vec3(1.-.16*tear,1.-.48*tear,1.-.54*tear);
         float rim=3.24-.021*pt.x*pt.x-pt.y;
         white*=.793+.207*smoothstep(-.28,1.24,rim);
         amber*=.286+.79*smoothstep(-.02,2.32,rim);
         white*=1.-.43*smoothstep(5.6,10.8,r);
         diffuseColor.rgb=mix(mix(white,amber,iris),vec3(.0024,.0022,.0021),pupil);
         eyeEdge=1.-smoothstep(.28,1.16+.33*aa,length(pt-vec2(-1.54,1.83)));
         eyeEdge+=.114*(1.-smoothstep(.2,1.23,length(pt-vec2(2.84,-1.43))));
         eyeEdge*=1.-smoothstep(.7,2.,aa);
       }else if(surface>1.5){
         float lock=strand.x*3327.+3.73*sin(10.*strand.y+strand.x*88.);
         float wave=sin(lock)+.544*sin(lock*1.721+.862);
         float keep=1.-smoothstep(.675,3.7,fwidth(lock));
         float temper=1.-smoothstep(.53,3.03,fwidth(lock)*.174);
         diffuseColor.rgb*=.836+.357*keep*wave+.188*temper*cos(526.*strand.x+3.*strand.y)+.59*fine.a;
         float clipper=1.-smoothstep(.044,.078,-p.z);
         float root=smoothstep(.526,.953,strand.y+.049*coarse.a+.071*fine.a);
         float scalp=clipper*root;
         float strandDye=(.189*fine.a+.243*coarse.a+.097*temper*wave);
         float taper=smoothstep(.716,.987,strand.y+.075*coarse.a+.118*fine.a);
         vec3 shortHair=vec3(.331,.156,.082)*(.852+1.29*strandDye-.371*dermis.r);
         float clip=smoothstep(.727,.941,strand.y+.071*coarse.a+.088*fine.a)*clipper;
         diffuseColor.rgb=mix(diffuseColor.rgb,shortHair,.127*scalp+.307*taper+.359*clip);
         float atTemple=smoothstep(.057,.073,abs(p.x))*(1.-smoothstep(-.004,.037,p.y));
         float fuzz=smoothstep(.789,.939,strand.y+.061*fine.a+.037*coarse.a);
         diffuseColor.rgb=mix(diffuseColor.rgb,shortHair,.273*atTemple);
         vec3 scalpEdge=vec3(.327,.154,.081)*(.942+1.74*strandDye-.567*dermis.r);
         diffuseColor.rgb=mix(diffuseColor.rgb,scalpEdge,fuzz*(.345+.596*clipper));
         float fade=smoothstep(.862,.953,strand.y+.054*coarse.a+.042*fine.a);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.407,.189,.106),fade*.73);
       }else{
         float stubble=smoothstep(.042,.076,-p.y+.284*u-.012)*(1.-smoothstep(-.031,.021,p.z));
         float outer=smoothstep(.05,.077,u);
         float temple=outer*smoothstep(-.056,-.014,p.y)*(1.-smoothstep(.017,.062,p.y));
         float stub=(1.-smoothstep(.016,.033,abs(p.z+.025)))*temple;
         // Tiny warm and cool variations break the shading up into skin,
         // darker follicles and the spots where the beard is less dense.
         float lip=exp(-pow(abs(p.y+.0695)*122.,2.)-pow(u*40.,2.))*front;
         float seam=exp(-pow(abs(p.y+.070)*713.,2.)-pow(u*39.,2.))*front;
         float cheek=exp(-pow(abs(u-.045)*58.,2.)-pow(abs(p.y+.031)*63.,2.))*front;
         float socket=exp(-pow(abs(u-.033)*68.,2.)-pow(abs(p.y+.007)*88.,2.))*front;
         float moustache=exp(-pow(abs(p.y+.056)*169.,2.)-pow(u*34.,2.))*front;
         // Sample a cylindrical projection around the jaw. A planar
         // projection stretched into long marks at the cheekbone.
         float speck=dermis.r;
         float density=clamp(.764*stubble+.329*moustache+.481*stub,0.,1.)*(1.-lip);
         // The T zone carries small glossy patches. The cheeks have a
         // gradual warm flush, a cooler beard and a sun-exposed nose.
         float blush=exp(-pow(abs(u-.042)*41.,2.)-pow(abs(p.y+.033)*46.,2.))*front;
         float nose=exp(-pow(u*65.,2.)-pow(abs(p.y+.038)*91.,2.))*front;
         float wing=exp(-pow(abs(u-.016)*321.,2.)-pow(abs(p.y+.038)*148.,2.))*front;
         float philtrum=exp(-pow(u*223.,2.)-pow(abs(p.y+.052)*104.,2.))*front;
         float crease=exp(-pow(abs(u-.017+.438*(p.y+.046))*279.,2.)-pow(abs(p.y+.058)*69.,2.))*front;
         float dimple=exp(-pow(abs(u-.022)*281.,2.)-pow(abs(p.y+.07)*249.,2.))*front;
         float lower=exp(-pow(u*57.,2.)-pow(abs(p.y+.081)*218.,2.))*front;
         float accent=crease*.148+philtrum*.168+dimple*.251+lower*.241+wing*.149;
         diffuseColor.rgb*=vec3(1.012,.982,.971)+(blush+.81*nose)*vec3(.032,-.046,-.049)-accent;
         diffuseColor.rgb*=1.+vec3(.079,.141,.176)*coarse.a;
         diffuseColor.rgb*=1.+fine.a*.113+fine.b*.117+coarse.a*.134+coarse.b*.097;
         diffuseColor.rgb*=vec3(.985+.034*cheek,.998-.018*cheek,1.-.037*cheek);
         diffuseColor.rgb*=vec3(1.,.989,1.)+lip*vec3(.017,-.13,-.085);
         diffuseColor.rgb*=1.-socket*.101-seam*.42;
         diffuseColor.rgb*=1.-density*(vec3(.297,.271,.214)+.619*speck);
         diffuseColor.rgb*=1.+.184*(dermis.g-.447)-vec3(.179,.243,.251)*dermis.a;
         // Brow follows the brow ridge. Microfibres fade at distance.
         float b=(u-.011)/.048;
         float width=.00418*(1.107-.625*b)+.00021;
         float base=.01102+.00397*sin(3.979*b)-.00048*b+.00055*sin(9.515*b)+p.x*.019;
         float brow=abs(p.y-base)/max(.001,width);
         float hair=1.-smoothstep(.614,1.32,brow+.478*fine.a+.214*fine.g);
         float shape=smoothstep(-.061,.179,b)*(1.-smoothstep(.836,1.01,b))*smoothstep(.045,.068,-p.z);
         float bx=(u-.585*p.y)*5813.+sin(p.y*91.)*1.73+6.68*coarse.b+1.58*fine.g;
         float fibres=sin(bx)*cos(.427*bx+.26);
         float barrier=1.-smoothstep(.712,3.21,fwidth(bx));
         float outward=.5+sign(p.x)*.25;
         vec2 uvBrow=vec2((30.+432.*clamp(b,-.067,1.107))/512.,outward+.236*clamp((p.y-base)/.0061,-1.,1.));
         float browDye=texture2D(follicles,uvBrow).b;
         float strandBrow=browDye*(.992+.138*barrier*fibres);
         float tuft=clamp((.493+.134*barrier*fibres+.196*dermis.r)*hair+.248*exp(-.74*brow*brow)+strandBrow,0.,1.);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.007,.004),shape*tuft);
         float line=exp(-pow(abs(p.y-.0046+32.*pow(abs(u-.034),2.))/.00142,2.));
         float outerEye=exp(-pow(abs(u-.033)*80.,2.))*smoothstep(-.018,-.006,p.y);
         diffuseColor.rgb*=1.-.359*line*front*outerEye;
         float bags=exp(-pow(abs(p.y+.0105-27.*pow(abs(u-.034),2.))/.00187,2.));
         diffuseColor.rgb*=1.-.118*bags*front*outerEye;
         // As the skin meets, shade the compressed fold under the lashes.
         float blepharal=exp(-pow(abs(p.y+.00055)*236.,2.));
         float margin=1.-smoothstep(.0062,.0117,abs(u-.033));
         diffuseColor.rgb*=1.-.62*blepharal*front*margin*smoothstep(.69,.98,gaze.z);
         diffuseColor.rgb*=1.+.103*(dermis.g-.464);
         diffuseColor.rgb+=vec3(.005,.001,.000)*cheek;
       }
     `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=surface>4.5?.319:surface>3.5?.767:surface>2.5?.171:surface>1.5?.703:.549+.16*fine.a-.19*(dermis.g-.46);
     `).replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       float noiseRelief=.000184*(dermis.g-.447)-.000072*dermis.r;
       vec3 slopeX=dFdx(-vViewPosition),slopeY=dFdy(-vViewPosition);
       vec3 surfX=cross(slopeY,normal),surfY=cross(normal,slopeX);
       float area=dot(slopeX,surfX);
       vec3 bump=surfX*dFdx(noiseRelief)+surfY*dFdy(noiseRelief);
       if(surface<1.5)normal=normalize(normal-sign(area)*bump/max(1.e-11,abs(area)));
     `).replace('#include <opaque_fragment>',`
       float fresnel=1.-max(0.,dot(normalize(vViewPosition),normal));
       if(surface>2.5){
         outgoingLight+=eyeEdge*vec3(.657,.72,.797);
       }else if(surface>1.5&&surface<2.5){
         float crest=(strand.y-.51-.194*sin(strand.x*91.+strand.y*2.7))/.139;
         float sheen=exp(-crest*crest)*smoothstep(.003,.318,strand.y);
         outgoingLight+=vec3(.007,.006,.005)*sheen+vec3(.007,.006,.005)*fresnel*fresnel;
       }else if(surface<1.5){
         outgoingLight+=diffuseColor.rgb*vec3(.093,.062,.046)*(.48+fresnel);
       }
       #include <opaque_fragment>
     `)
 }
 const mesh=new T.Mesh(face??=portrait(),mat)
 mesh.name='Explorer • portrait'
 mesh.castShadow=mesh.receiveShadow=true
 mesh.position.set(0,-.024,-.036)
 mesh.scale.setScalar(1.034)
 parent.add(mesh)
 const {smoothstep:S}=T.MathUtils
 const {sin,cos,max}=Math
 return (t,effort,look,hit)=>{
   const cycle=(t*.223+.022*sin(t*1.24)+.13)%1
   const blink=S(cycle,.489,.507)*(1-S(cycle,.511,.534))
   const dart=S(sin(t*3.41),.426,.683)-S(sin(t*2.64),.62,.79)
   gaze.value.set(.00219*dart-.00253*look,.00057*cos(t*1.43)+.00026*effort,max(blink,.941*hit),effort)
   mood.value.set((.206+.672*effort)*(.586+.371*sin(t*3.74)),.476*sin(1.061*t)-.555*effort,
      .431*sin(t*.746)-.826*effort,.214*sin(t*2.86)+effort*sin(t*6.21))
 }
}
