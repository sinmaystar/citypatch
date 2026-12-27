import * as T from 'three'
const {floor,round,cos,sin,min,max,sqrt,PI}=Math
const {clamp}=T.MathUtils

// A tile of overlapping tapered guard hairs. Each hair has its own low
// frequency bend. Mip filtering is important here: the strands are smaller
// than one pixel through almost the entire tracking sequence.
let atlas
function guardHair(){
 if(atlas)return atlas
 const side=256,mask=side-1
 let seed=10985
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const field=new Float32Array(side*side)
 const id=(x,y)=>(x&mask)+(y&mask)*side
 for(let i=0;i<13767;i++){
    const x=floor(rng()*side),y=rng()*side
    const bend=(rng()-.5)*2.4
    const angle=.124*cos(PI*2*x/side)+.057*sin(PI*4*y/side)+.25*(rng()-.5)
    const count=8+round(rng()*35)
    const light=(rng()-.51)*1.51
    for(let j=0;j<count;j++){
       const t=j/count,profile=sin(PI*t)
       const z=y+j*angle+bend*4*t*(1-t),k=floor(z),offset=z-k
       const gain=profile*(light+.085*t)
       field[id(x+j,k)]+=gain*(1-offset)
       field[id(x+j,k+1)]+=gain*offset
    }
 }
 const texels=new Uint8Array(side*side*4)
 for(let i=0;i<side*side;i++){
    const x=i&mask,y=i>>8,v=field[i]
    const slope=field[id(x,y-1)]-field[id(x,y+1)]
    const soft=(v+field[id(x+1,y)]+field[id(x-1,y)])/3
    texels[i*4]=clamp(round(128+soft*61),0,255)
    texels[i*4+1]=clamp(round(128+slope*54),0,255)
    texels[i*4+2]=floor(rng()*256)
    texels[i*4+3]=255
 }
 const tex=new T.DataTexture(texels,side,side)
 tex.name='Guard hairs • contrast, slope, grain'
 tex.generateMipmaps=true;tex.anisotropy=4;tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.needsUpdate=true
 return atlas=tex
}

export function coatMaterial(species){
 const coat=new T.MeshStandardMaterial({vertexColors:true,color:species===1?0xfff8ed:0xffffff,roughness:.861})
 coat.userData.blink={value:0};coat.userData.breath={value:0}
 coat.customProgramCacheKey=()=> 'mammal:brush:v2'
 coat.onBeforeCompile=s=>{
    s.uniforms.doBlink=coat.userData.blink
    s.uniforms.inhale=coat.userData.breath
    s.uniforms.guardHair={value:guardHair()}
    s.uniforms.boar={value:species===2?1:0}
    s.uniforms.blinkY={value:species===3?.581:species===2?.61:1.758}
    const vary='varying vec3 hidePoint,hideNormal; varying float hairID;\n'
    s.vertexShader='attribute float coatType; uniform float boar,doBlink,inhale,blinkY;\n'+vary+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        hidePoint=position;hideNormal=normal;hairID=coatType;
        if(coatType==3.||coatType==4.||coatType==7.){
           float line=blinkY;
           transformed.y=mix(transformed.y,line,doBlink*.984);
        }
        float rib=1.-smoothstep(.09,.49,abs(position.z+.147));
        transformed.x*=1.+.013*inhale*rib;
      `)
    s.fragmentShader=vary+`
      uniform sampler2D guardHair;
      uniform float boar;
      vec3 coatDetail(vec3 pt,vec3 axis, float scale){
         vec3 w=axis*axis;
         w*=w;
         w/=max(.0001,w.x+w.y+w.z);
         vec2 side=vec2(dot(pt.zy,vec2(.906,-.423)),dot(pt.zy,vec2(.423,.906)));
         return w.x*texture2D(guardHair,side*scale).rgb+
                w.y*texture2D(guardHair,pt.zx*scale).rgb+
                w.z*texture2D(guardHair,vec2(-pt.y,pt.x)*scale).rgb;
      }
    `+s.fragmentShader
      .replace('#include <color_fragment>',`
         #include <color_fragment>
         float eyes=1.-step(.42,abs(hairID-3.));
         float nose=1.-step(.42,abs(hairID-2.));
         float fur=1.-step(.48,hairID);
         float horn=1.-step(.42,abs(hairID-5.));
         vec3 nrm=normalize(hideNormal+vec3(.00001));
         vec3 q=hidePoint;
         float chin=mix(1.066,.552,boar);
         float head=smoothstep(chin-.07,chin+.15,-q.z);
         float shin=1.-smoothstep(.17,.587-boar*.264,q.y);
         float shortCoat=max(shin,head);
         q.y+=.007*cos(q.z*24.+q.x*18.)+.005*cos(q.z*39.-q.y*18.);
         q.x+=.009*cos(q.y*17.-q.z*21.);
         // Wide sandy locks under the short, sharply resolved outer coat.
         vec3 coarse=coatDetail(q,nrm,1.28)-.5;
         vec3 fine=coatDetail(q+coarse*.002,nrm,3.48)-.5;
         vec3 hair=mix(.47*coarse+.84*fine,.24*coarse+1.04*fine,shortCoat);
         float fleck=pow(max(0.,hair.r*2.3-.08),3.);
         diffuseColor.rgb*=1.+fur*(1.32*hair.r+hair.b*.212);
         diffuseColor.rgb+=fur*fleck*mix(vec3(.068,.041,.018),vec3(.098,.076,.054),boar);
         diffuseColor.rgb*=1.+horn*(coarse.r*.76+fine.b*.22);
         diffuseColor.rgb*=1.+nose*(fine.b*.239+coarse.b*.131);
      `)
      .replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=.76+.132*fur-.39*nose-.519*eyes+.071*hair.g;
      `)
      .replace('#include <normal_fragment_maps>',`
         #include <normal_fragment_maps>
         float relief=fur*.226+horn*.262+nose*.174;
         normal=normalize(normal+vec3(hair.g,hair.b*.58,0.)*relief);
      `)
      .replace('#include <opaque_fragment>',`
        float rim=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.);
        outgoingLight+=rim*vec3(.058,.043,.031)*fur*(1.+hair.r);
        if(abs(hairID-4.)<.5)outgoingLight+=vec3(.443,.417,.391);
        #include <opaque_fragment>
      `)
 }
 return coat
}
