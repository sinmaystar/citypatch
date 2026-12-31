import {seasonLight} from './woods.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {canopyShade} from './shade.js'
import {leafYear,orchardYear} from './year.js'
import {treeRadius,streamLimit,ceiling} from './horizon.js'
import * as T from 'three'
import {crownDither} from '../../../src/models/plants/lod.js'
import {species,trees,view} from './model.js'
import {textures,crownWeight,coverage} from './material.js'

// A pair of side projections and a folded overhead view. Drop each side
// before it turns edge-on, including when banking over the canopy.
export function distantMaterial(u,ranges){
  return coverage(new T.ShaderMaterial({
    side:T.DoubleSide,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),xaHeightAGL:{value:0},xaMonth:{value:7},xaTreeLimit:{value:treeRadius},
      ...u,ranges,atlas:{value:textures().crowns}},
    vertexShader:`
      #include <fog_pars_vertex>
      ${crownWeight}
      ${leafYear}
      ${orchardYear}
      ${atmosphereFields}
      ${seasonLight}
      attribute vec4 location,shape;
      attribute vec4 tint;
      attribute vec3 ground,survey;
      uniform vec2 ranges;
      uniform float xaHeightAGL,xaTreeLimit;
      varying vec4 canopy;
      varying vec3 light;
      varying float energy;
      varying vec3 sunlight;
      varying vec4 palette;
      varying vec4 bare;
      void main(){
        vec3 eye=cameraPosition-location.xyz;
        float range=max(.01,length(eye));
        float sky=abs(eye.y)/range;
        float row=position.z;
        bool top=row>1.5;
        mat2 rotation=mat2(shape.x,-shape.y,shape.y,shape.x);
        vec2 axis=row<.5?rotation[1]:rotation[0];
        float facing=abs(dot(axis,eye.xz))/max(.01,length(eye.xz));
        // In a low flight the trunk is still visible below the folded
        // top. Leave the side views up longer and narrow their overlap.
        float sideView=sky-.21*(1.-smoothstep(ranges.y,2.*ranges.y,range));
        float visible=top?smoothstep(.15,.52,sky):
          (1.-smoothstep(.55,.85,sideView))*smoothstep(.14,.55,facing);
        vec2 uv=vec2(position.x*.5+.5,position.y);
        vec2 grid=vec2(${trees.length}.,4.);
        float column=abs(shape.w)-1.;
        canopy.xy=(vec2(column,3.-row)+uv)/grid;
        vec2 cell=vec2(mod(row,2.),1.-floor(.5*row));
        bare.xy=(vec2(column,0.)+.5*(cell+uv))/grid;
        float kind=tint.w;
        float bloom=kind==9.&&xaMonth==3.?fruiting(location.xyz):0.;
        bare.w=kind==9.?bloom:-1.-kind;
        bare.z=shed(kind)>0.?dormant(location.xyz):0.;
        canopy.z=visible;
        canopy.w=shape.w>0.?crownWeight(eye,ranges.y):1.;
        // The stream follows the ground footprint, even in flight. Taper
        // at its edge independently of the vertical sample distance.
        float limit=${streamLimit};
        float seed=fract(shape.x*16.197);
        float edge=length(eye.xz)/limit;
        float scale=(1.-smoothstep(.68+.113*seed,.943+.057*seed,edge))
          *(1.-smoothstep(971.,${ceiling}.,xaHeightAGL));
        if(visible<.04||canopy.w<.001||scale<.005){
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }
        float x=position.x;
        if(!top)x*=mix(min(1.29,1./max(.01,facing)),.71,smoothstep(.47,.84,sky));
        vec2 side=rotation*(top?vec2(x,1.-2.*position.y):row<.5?vec2(x,0.):vec2(0.,-x));
        float apex=1.-abs(position.x);
        float h=top?mix(.59,.94,apex):${(view.axis-view.half)/10}+${2*view.half/10}*position.y;
        float width=shape.z*smoothstep(.0,.54,scale);
        vec3 pos=location.xyz+vec3(side.x*width,h*location.w*scale,side.y*width);
        vec4 mvPosition=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        float sun=dot(side,sgLightDir.xz)*sgDirect*.47;
        float exposure=mix(.052,.86,sgDay)*(.76+.24*sgDirect)*(1.-.31*sgWet);
        light=tint.rgb/96.*(vec3(.95,1.,1.04)*exposure*max(.3,.61+.54*h+sun)+vec3(.036,.019,.009)*sgNight);
        vec3 bark=vec3(1.32,.78,.62);
        if(kind!=1.&&kind<=5.)bark=vec3(1.98,1.56,1.49);
        if(kind==9.)bark=vec3(2.31,2.13,2.31);
        light*=mix(foliage(kind,location.xyz),bark,bare.z);
        light*=1.-.35*smoothstep(104.,513.,range);
        float distanceBlend=smoothstep(109.,284.,range);
        float altitudeBlend=smoothstep(522.,828.,location.y);
        float reach=distanceBlend*(.58+.42*altitudeBlend);
        float cloud=sgOvercast*altitudeBlend*(1.-sgRain)*sgDay;
        #ifdef USE_FOG
          vFogDepth*=1.-.29*cloud;
        #endif
        light*=1.-.662*cloud*reach*(1.-smoothstep(313.,629.,range));
        float aerial=(.69+.31*smoothstep(.21,.56,sky))*smoothstep(158.,537.,xaHeightAGL);
        float match=max(aerial,smoothstep(.53,.875,edge))*step(.002,survey.g);
        energy=reach*(.36+.78*cloud)*(1.-bare.z);
        float beam=max(0.,dot(ground,sgLightDir));
        // Skirts of a large crown sit in its own shadow. The folded
        // top and the lit flank receive direct light from the same sun.
        float season=kind==4.?.47:1.-max(xaSeason.x,xaSeason.y);
        sunlight.x=sgDay*sgDirect*season*(1.-bare.z)*(1.-match)*(1.-.73*sgWet);
        // Low sun passes through the side of the crown. The upper
        // projection mainly returns diffuse sky at midday.
        float raking=(1.-smoothstep(.63,.95,sgLightDir.y))*smoothstep(.23,.52,sgLightDir.y);
        light*=1.+vec3(.914,.673,.095)*raking*sunlight.x*smoothstep(.18,.96,h);
        float grove=.49+.25*sin(dot(location.xz,vec2(.099,.071)))
          +.24*cos(dot(location.xz,vec2(.091,-.117)));
        float high=seed*.51+grove*.49;
        sunlight.z=h;
        sunlight.y=clamp((h-.34)*1.38+1.69*sun+.39*beam+.27*(high-.5),0.,1.);
        float openSky=mix(.47+.63*ground.y,.3+1.04*beam,sgDirect);
        float shapeLight=.28+.78*h+.1*max(0.,dot(side,sgLightDir.xz));
        palette=vec4(0.);
        if(match>.001){
          float mottling=(.688+.686*high)*(.78+.35*h+.12*sun);
          palette=vec4(canopyTone(survey,location.xyz,ground)*mottling,match);
        }
        float variation=.66+.83*high;
        light*=mix(vec3(1.),vec3(.93,.981,.92)*openSky*variation*shapeLight,reach);
      }
    `,
    fragmentShader:`
      #include <fog_pars_fragment>
      ${crownDither}
      uniform sampler2D atlas;
      varying vec4 canopy;
      varying vec3 light;
      varying float energy;
      varying vec3 sunlight;
      varying vec4 palette;
      varying vec4 bare;
      void main(){
        vec4 leaf=texture2D(atlas,canopy.xy,-.37);
        if(bare.z>.026)leaf=mix(leaf,texture2D(atlas,bare.xy),bare.z);
        float alpha=leaf.a*canopy.z;
        float footprint=fwidth(bare.y);
        float shrink=smoothstep(.0012,.013,footprint);
        float cut=mix(.24,.396-.263*shrink,bare.z);
        // The orchard crowns can be just twenty pixels high at the
        // handover. Preserve fine bare shoots and gaps between leaves.
        float fruitScale=0.;
        if(bare.w>=0.){
          fruitScale=smoothstep(.00071,.0023,footprint);
          float foliage=.292+.026*bare.z-.076*bare.w;
          float woody=.212-.05*shrink;
          cut=mix(cut,mix(foliage,woody,smoothstep(.62,1.,bare.z)),fruitScale);
        }else if(bare.z>.61){
          // The open crowns of ginkgo and poplar have fewer main forks.
          float kind=floor(-.5-bare.w);
          float amount=kind==2.?.179:kind==5.?.154:.018;
          cut-=amount*smoothstep(.61,1.,bare.z)*smoothstep(.00076,.0021,footprint)*(1.-shrink);
        }
        float coverage=smoothstep(cut,cut+max(.05,fwidth(alpha)),alpha);
        if(coverage==0.||treePixel()>=canopy.w)discard;
        #ifndef ALPHA_TO_COVERAGE
          coverage=1.;
        #endif
        float contrast=mix(1.,.13+2.27*smoothstep(.072,.137,leaf.g),min(1.,energy));
        vec3 color=leaf.rgb*light*contrast;
        // Warm bark should keep its colour even in full bloom.
        if(bare.w>0.){
          float green=smoothstep(.774,1.04,leaf.g/max(.002,leaf.r));
          color=mix(color,color.g*vec3(1.87,1.74,1.42),bare.w*green);
        }
        color*=1.-.314*fruitScale*min(1.,1.62*bare.z);
        float green=smoothstep(.954,1.16,leaf.g/max(.001,leaf.r))*smoothstep(.2,.36,sunlight.z);
        float facing=smoothstep(.21,.93,sunlight.y);
        float glint=smoothstep(.041,.115,leaf.g)*facing;
        float summer=sunlight.x*green;
        vec3 response=vec3(.035,.051,.035)+glint*vec3(1.935,1.926,.752);
        color*=mix(vec3(1.),response,summer);
        // The pale highlights on the waxy side of a leaf reflect the
        // sky as well as its pigment. Preserve the hue in the shade.
        float wax=smoothstep(.101,.235,leaf.g)*facing;
        color+=vec3(.044,.036,.041)*wax*summer;
        float haze=energy*.34*(1.-sunlight.x*.77);
        color=mix(color,vec3(dot(color,vec3(.28,.62,.10))),haze);
        float grain=clamp(.49+leaf.g*6.52,.57,1.62);
        color=mix(color,grain*palette.rgb,palette.a);
        gl_FragColor=vec4(color,coverage);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  }))
}

export function distantTrees(root,records,material,blend){
  const g=new T.InstancedBufferGeometry(),box=new T.Box3()
  const pose=[],tints=[],normals=[]
  for(const {p,kind,angle,width,tint} of records){
    const {x,y,z,h}=p
    const info=species[kind]
    if(!info.stem&&p.origin!=='brush')continue
    const r=info.spread*view.padding*width
    pose.push(x,y,z,h,Math.cos(angle),Math.sin(angle),r,(trees.indexOf(kind)+1)*(blend?1:-1))
    for(const c of tint)tints.push(Math.min(255,Math.round(96*c)))
    tints.push(info.cell/2)
    const color=p.wood??0
    tints.push(color>>>16,color>>8&255,color&255)
    const {dx=0,dz=0}=p
    const n=127/Math.hypot(dx,1,dz)
    normals.push(-dx*n,n,-dz*n)
    box.expandByPoint({x:x-r,y,z:z-r});box.expandByPoint({x:x+r,y:y+h,z:z+r})
  }
  if(!pose.length)return
  g.setAttribute('position',new T.Float32BufferAttribute([
    -1,0,2, 1,0,2, 1,1,2, -1,1,2, 0,.5,2,
    -1,0,0, 1,0,0, 1,1,0, -1,1,0,
    -1,0,1, 1,0,1, 1,1,1, -1,1,1
  ],3))
  g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4, 5,6,7,5,7,8, 9,10,11,9,11,12])
  // Share three instance buffers with the projected shade. Only the
  // two triples carrying normal and surveyed colour are normalised.
  const plants=new T.InstancedInterleavedBuffer(new Float32Array(pose),8)
  const colours=new T.InstancedInterleavedBuffer(new Uint8Array(tints),7)
  g.setAttribute('location',new T.InterleavedBufferAttribute(plants,4,0))
  g.setAttribute('shape',new T.InterleavedBufferAttribute(plants,4,4))
  g.setAttribute('tint',new T.InterleavedBufferAttribute(colours,4,0))
  g.setAttribute('survey',new T.InterleavedBufferAttribute(colours,3,4,true))
  g.setAttribute('ground',new T.InstancedBufferAttribute(new Int8Array(normals),3,true))
  g.instanceCount=plants.count
  g.boundingBox=box.expandByScalar(3)
  g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const mesh=new T.Mesh(g,material)
  mesh.name='Xi’an • distant canopy'
  root.add(mesh)
  canopyShade(root,g,box,material.uniforms)
}
