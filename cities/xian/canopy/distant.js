import {leafYear} from './year.js'
import {treeRadius,flightRadius,ceiling} from './horizon.js'
import * as T from 'three'
import {crownDither} from '../../../src/models/plants/lod.js'
import {species,trees,view} from './model.js'
import {textures,overlap,coverage} from './material.js'

// A pair of side projections and a folded overhead view. Drop each side
// before it turns edge-on, including when banking over the canopy.
export function distantMaterial(u,ranges){
  return coverage(new T.ShaderMaterial({
    side:T.DoubleSide,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),xaHeightAGL:{value:0},xaTreeLimit:{value:treeRadius},
      ...u,ranges,atlas:{value:textures().crowns}},
    vertexShader:`
      #include <fog_pars_vertex>
      ${leafYear}
      attribute vec4 location,shape;
      attribute vec3 tint;
      uniform vec3 sgLightDir;
      uniform vec2 ranges;
      uniform float sgDay,sgDirect,sgWet,sgNight,xaHeightAGL,xaTreeLimit;
      varying vec4 canopy;
      varying vec3 light;
      void main(){
        vec3 eye=cameraPosition-location.xyz;
        float range=max(.01,length(eye));
        float sky=abs(eye.y)/range;
        float row=position.z;
        bool top=row>1.5;
        mat2 rotation=mat2(shape.x,-shape.y,shape.y,shape.x);
        vec2 axis=row<.5?rotation[1]:rotation[0];
        float facing=abs(dot(axis,eye.xz))/max(.01,length(eye.xz));
        float visible=top?smoothstep(.15,.52,sky):
          (1.-smoothstep(.55,.85,sky))*smoothstep(.14,.55,facing);
        vec2 uv=vec2(position.x*.5+.5,position.y);
        canopy.xy=(vec2(abs(shape.w)-1.,2.-row)+uv)/vec2(${trees.length}.,3.);
        canopy.z=visible;
        canopy.w=shape.w>0.?smoothstep(ranges.y-${overlap}.,ranges.y+${overlap}.,range):1.;
        // The stream follows the ground footprint, even in flight. Taper
        // at its edge independently of the vertical sample distance.
        float limit=mix(xaTreeLimit,min(${flightRadius}.,xaTreeLimit),smoothstep(264.,434.,xaHeightAGL));
        canopy.w*=1.-smoothstep(limit*.56,limit,length(eye.xz));
        canopy.w*=1.-smoothstep(865.,${ceiling}.,xaHeightAGL);
        float x=position.x;
        if(!top)x*=min(1.29,1./max(.01,facing));
        vec2 side=rotation*(top?vec2(x,1.-2.*position.y):row<.5?vec2(x,0.):vec2(0.,-x));
        float apex=1.-abs(position.x);
        float h=top?mix(.59,.94,apex):${(view.axis-view.half)/10}+${2*view.half/10}*position.y;
        vec3 pos=location.xyz+vec3(side.x*shape.z,h*location.w,side.y*shape.z);
        vec4 mvPosition=modelViewMatrix*vec4(pos,1.);
        if(visible<.04||canopy.w<.001)mvPosition=vec4(1.,1.,1.,0.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        float sun=dot(side,sgLightDir.xz)*sgDirect*.47;
        float exposure=mix(.052,.86,sgDay)*(.76+.24*sgDirect)*(1.-.31*sgWet);
        light=tint*(vec3(.95,1.,1.04)*exposure*max(.3,.61+.54*h+sun)+vec3(.036,.019,.009)*sgNight);
        float kind=max(0.,abs(shape.w)-2.);
        light*=foliage(kind,location.xyz);
        light*=1.-.35*smoothstep(104.,513.,range);
      }
    `,
    fragmentShader:`
      #include <fog_pars_fragment>
      ${crownDither}
      uniform sampler2D atlas;
      varying vec4 canopy;
      varying vec3 light;
      void main(){
        vec4 leaf=texture2D(atlas,canopy.xy);
        float alpha=leaf.a*canopy.z;
        float coverage=smoothstep(.24,.24+max(.05,fwidth(alpha)),alpha);
        if(coverage==0.||treePixel()>=canopy.w)discard;
        #ifndef ALPHA_TO_COVERAGE
          coverage=1.;
        #endif
        gl_FragColor=vec4(leaf.rgb*light,coverage);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  }))
}

export function distantTrees(root,records,material,blend){
  const g=new T.InstancedBufferGeometry(),box=new T.Box3()
  const locations=[],shapes=[],tints=[]
  for(const {p,kind,angle,width,tint} of records){
    const {x,y,z,h}=p
    const info=species[kind]
    if(!info.stem)continue
    const r=info.spread*view.padding*width
    locations.push(x,y,z,h)
    shapes.push(Math.cos(angle),Math.sin(angle),r,(trees.indexOf(kind)+1)*(blend?1:-1))
    tints.push(...tint)
    box.expandByPoint({x:x-r,y,z:z-r});box.expandByPoint({x:x+r,y:y+h,z:z+r})
  }
  if(!locations.length)return
  g.setAttribute('position',new T.Float32BufferAttribute([
    -1,0,2, 1,0,2, 1,1,2, -1,1,2, 0,.5,2,
    -1,0,0, 1,0,0, 1,1,0, -1,1,0,
    -1,0,1, 1,0,1, 1,1,1, -1,1,1
  ],3))
  g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4, 5,6,7,5,7,8, 9,10,11,9,11,12])
  for(const [name,values,size] of [['location',locations,4],['shape',shapes,4],['tint',tints,3]])
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),size))
  g.instanceCount=locations.length/4
  g.boundingBox=box.expandByScalar(3)
  g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const mesh=new T.Mesh(g,material)
  mesh.name='Xi’an • distant canopy'
  root.add(mesh)
}
