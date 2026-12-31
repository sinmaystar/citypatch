import {forestMap,forestRelief} from '../canopy/relief.js'
import {alluvial,channels} from './sediment.js'
import {stratus} from '../render/stratus.js'
import {mountainAir,plainAir} from '../render/colour.js'
import {basin} from './habitat.js'
import {flightSheet} from './footprints.js'
import {mapStreets} from './streets.js'
import {fields,tillage} from './cropland.js'
import {cityCover,urbanLand} from './city-cover.js'
import * as T from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'

const {abs}=Math
const degrees=new WeakMap()
function elevation(samples){
  const side=Math.sqrt(samples.length)
  const map=new T.DataTexture(samples,side,side,T.RedIntegerFormat,T.UnsignedShortType)
  map.internalFormat='R16UI'
  map.needsUpdate=true
  return map
}

export function atlas(data){
  const {meta,blocks}=data.region
  if(degrees.has(data))return degrees.get(data).uniforms
  const side=meta.size/meta.overview.step
  const pixels=data.neighbourhoods?.aerial(blocks.overview)??blocks.overview
  const basinSize=meta.backdrop.size/meta.biomes.backdrop
  const map=landscape(pixels,side)
  const far=landscape(basin(data.region),basinSize)
  const u={xaForest:{value:forestMap()},xaPlan:{value:map},xaBasin:{value:far},xaArea:{value:new T.Vector3(meta.west,meta.north,meta.size)}}
  const sheet=flightSheet(data,data.software)
  const district=cityCover(data.region)
  Object.assign(u,sheet.uniforms,district.uniforms,{
    xaPlots:{value:fields(data.region)},xaChannel:{value:channels(data.region)}
  })
  function move(p,force){
    sheet.move(p,force)
    if(u.xaFrame.value.w>0)district.prepare()
  }
  degrees.set(data,{uniforms:u,move})
  return u
}

function landscape(pixels,side){
  const map=new T.DataTexture(pixels,side,side,T.RGBAFormat)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

export const haze=`
  ${plainAir}
  // The aerosol layer is deep on the plain. Peaks and high viewpoints
  // can see over it. The same curve reaches from the near to the far mesh.
  float clearAir(vec3 p,float d){
    float above=max(0.,max(cameraPosition.y,p.y)-470.);
    float air=1.-exp(-above*.00084);
    float damp=sgOvercast+sgRain*1.45;
    float reach=clearReach(highSunOnPlain(cameraPosition.y),d);
    float layer=d*sgHaze*(.88-.2*air)*(1.-.606*reach);
    float plain=(1.-exp(-layer*layer))*(.86-.46*air);
    float veil=exp(-max(0.,d-1880.)*(.000039+.00014*damp+.000011*sgNight)*(1.-.49*air));
    return (1.-plain)*veil;
  }
  vec3 airColor(vec3 color,vec3 p,float d){
    float clear=clearAir(p,d);
    vec3 blue=mix(sgAir,sgZenith,.104*sgDay*(1.-sgOvercast));
    return mix(mix(sgAir,blue,smoothstep(4000.,17600.,d)),color,clear);
  }
`

export const bearing=`
  uniform vec3 xaArea,xaSeason;
  uniform sampler2D xaPlan,xaBasin;
  ${mapStreets}
  ${urbanLand}
  ${tillage}
  ${alluvial}
  ${forestRelief}
  vec3 topography(vec3 p,vec3 n,vec2 grain,vec4 bar){
    vec2 uv=(p.xz-xaArea.xy)/xaArea.z;
    vec4 plan=texture2D(xaPlan,uv);
    float rim=smoothstep(0.,.025,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    vec3 scrub=mix(vec3(.234,.238,.116),vec3(.05,.094,.052),smoothstep(445.,760.,p.y));
    if(rim<1.){
      vec4 basin=texture2D(xaBasin,uv*.5+.25);
      plan=mix(vec4(basin.rgb+scrub*(1.-basin.a),0.),plan,rim);
    }
    // Roofs and lit carriageways stay neutral through the year. Colour
    // changes reach the high deciduous slopes first and fade at treeline.
    float detail=urbanCover(p.xz,plan);
    float wooded=smoothstep(.009,.051,plan.g-plan.r);
    float upland=smoothstep(510.,1440.,p.y);
    float alpine=smoothstep(1800.,3150.,p.y);
    float fall=min(1.,xaSeason.x*(.82+.62*upland)*(1.+grain.y));
    vec3 leaf=mix(vec3(.935,.994,1.091),vec3(2.09,1.021,.708),fall);
    leaf=mix(leaf,vec3(1.088,.827,.824),xaSeason.y);
    leaf*=mix(vec3(1.),vec3(1.058,1.158,.967),xaSeason.z);
    float stubble=smoothstep(.03,.08,min(plan.r,plan.g)-plan.b)*(1.-wooded);
    vec3 crop=vec3(1.+.107*xaSeason.y,1.+.128*xaSeason.z,1.-.16*xaSeason.x);
    plan.rgb*=mix(vec3(1.),leaf,wooded*(1.-.63*alpine));
    plan.rgb*=mix(vec3(1.),crop,stubble);
    float stone=smoothstep(.37,.66,1.-n.y+grain.x*.18);
    plan.rgb=mix(plan.rgb,vec3(.138,.127,.117),stone*.91);
    plan.rgb*=clamp(1.+(grain.x*1.83+grain.y*1.12)*(1.-.633*detail),.49,1.59);
    vec2 footprint=fwidth(p.xz);
    float field=1.-smoothstep(22.,88.,min(footprint.x,footprint.y));
    field*=smoothstep(368.,402.,distance(cameraPosition,p));
    field*=1.-smoothstep(.06,.148,plan.a);
    cropRows(p.xz,footprint,field,grain.x+grain.y,plan.rgb);
    if(bar.r+bar.g>.01)riverBasin(plan.rgb,wooded,bar,p.xz,grain.x+.56*grain.y,plan.a);
    float visibility=streets(p,grain,plan);
    vec3 shade=vec3(.005,.012,.021)+vec3(.33,.39,.46)*sgDay;
    float sky=smoothstep(.12,.91,sgOvercast)*smoothstep(.03,.368,sgSolar.y);
    shade+=vec3(.367,.349,.334)*sky*(1.-.88*sgRain);
    vec3 sun=sgSunTint*sgDirect*max(0.,dot(n,sgLightDir))*1.02;
    vec3 color=plan.rgb*(shade*(.78+.22*visibility)+sun*visibility)*(1.-.31*sgWet);
    color*=mix(vec3(1.),vec3(.68,.778,.933),wooded*(.39+.61*upland));
    color*=forestLight(p,n,wooded);
    vec3 lanterns=vec3(.481,.298,.168)*plan.a+vec3(.121,.148,.17)*plan.a*plan.a;
    return color+lanterns*sgNight*(.66+.47*grain.x);
  }
`

// Concentric square rings over the 32 m survey. Each vertex also stores
// its two parent samples and the interval over which it joins that mesh.
export function mountains(compact){
  const points=[],bands=[],indices=[]
  function annulus(step,radius,voidRadius){
    const n=radius/step,m=voidRadius/step,w=n*2+1,start=points.length/3
    // The grid can trail the eye by 512 m in either axis. In the part
    // shared by adjacent grid origins, both draw the coarser triangles.
    const end=radius-512,begin=Math.max(voidRadius+512,end-radius*.24)
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
      points.push(i*step,step,j*step)
      // The parent diagonal runs NE to SW, as in square() below.
      bands.push(abs(i%2)*step,-abs(j%2)*step,begin,end)
    }
    // Painter order from outside in. The usual camera depth buffer is
    // reserved for the streets and stops well before the mountain ridges.
    function square(i,j){
      const k=start+i+n+(j+n)*w
      indices.push(k,k+w,k+1,k+1,k+w,k+w+1)
    }
    for(let r=n;r>m;r--)for(let i=-r;i<r;i++){
      square(i,-r);square(i,r-1)
      if(i>-r&&i<r-1){square(-r,i);square(r-1,i)}
    }
  }
  annulus(1024,86016,40960)
  annulus(512,40960,20480)
  annulus(256,20480,10240)
  const middle=compact?5120:7168,near=middle/2
  annulus(128,10240,middle)
  annulus(64,middle,near)
  annulus(32,near,1024)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('ridgeBand',new T.Float32BufferAttribute(bands,4))
  geometry.setIndex(indices)
  return geometry
}

// The mountains are projected onto the far plane. A normal frustum test
// would discard ridges beyond the street camera's 22 km clipping distance.
// Bound the horizontal view by a cone through the four viewport corners.
// A square stays in the original, outside-in order if any part could enter
// that cone, including the half-kilometre snap of the moving grid origin.
export function ridgeView(geometry){
  const index=geometry.index.setUsage(T.DynamicDrawUsage)
  const cells=index.array.slice(),points=geometry.attributes.position.array
  const turn=.021,padding=2*turn
  let previousX=0,previousZ=0,previousWidth=-1
  function choose(x,z,angle){
    const full=angle+padding>=Math.PI/2
    if(full){
      if(previousWidth===Infinity)return
      index.array.set(cells)
      previousWidth=Infinity
      geometry.setDrawRange(0,cells.length)
    }else{
      if(abs(angle-previousWidth)<turn&&x*previousX+z*previousZ>Math.cos(turn))return
      previousX=x
      previousZ=z
      previousWidth=angle
      const s=Math.sin(angle+padding),c=Math.cos(angle+padding)
      const output=index.array
      let out=0
      for(let i=0;i<cells.length;i+=6){
        const k=cells[i]*3,half=points[k+1]*.5
        const a=points[k]+half,b=points[k+2]+half
        const side=abs(a*z-b*x),front=a*x+b*z
        if(side*c-front*s>Math.SQRT2*(512+half))continue
        for(let j=0;j<6;j++)output[out++]=cells[i+j]
      }
      geometry.setDrawRange(0,out)
    }
    index.clearUpdateRanges()
    index.addUpdateRange(0,geometry.drawRange.count)
    index.needsUpdate=true
  }
  return camera=>{
    const lens=camera.projectionMatrix.elements
    const view=camera.matrixWorld.elements
    const horizontal=Math.hypot(view[8],view[10])
    if(!camera.isPerspectiveCamera||horizontal<.001)return choose(0,0,Infinity)
    const diagonal=Math.hypot((1+abs(lens[8]))/lens[0],(1+abs(lens[9]))/lens[5])
    const spread=diagonal/(Math.hypot(1,diagonal)*horizontal)
    choose(-view[8]/horizontal,-view[10]/horizontal,Math.asin(Math.min(1,spread)))
  }
}

export function outlook(scene,data,u,compact){
  const {samples,distant,meta}=data.region
  const relief=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{...u,...atlas(data),xaHeight:{value:elevation(samples)},xaDistance:{value:elevation(distant)},
      xaOrigin:{value:new T.Vector2(meta.backdrop.west,meta.backdrop.north)},xaNoise:{value:plate('rock')}},
    vertexShader:`
      attribute vec4 ridgeBand;
      uniform highp usampler2D xaHeight,xaDistance;
      uniform vec3 xaArea;
      uniform vec2 xaOrigin;
      varying vec3 wp,normalWorld;
      float heightOf(vec2 p){
        vec2 local=p-xaArea.xy;
        vec2 cut=min(local,vec2(xaArea.z)-local);
        float e=min(cut.x,cut.y);
        if(e>=1024.)return .5*float(texelFetch(xaHeight,ivec2(local/32.),0).r);
        vec2 uv=(p-xaOrigin)/256.;
        ivec2 cell=ivec2(clamp(floor(uv),vec2(0.),vec2(639.)));
        vec2 f=clamp(uv-vec2(cell),vec2(0.),vec2(1.));
        float nw=float(texelFetch(xaDistance,cell,0).r);
        float ne=float(texelFetch(xaDistance,cell+ivec2(1,0),0).r);
        float sw=float(texelFetch(xaDistance,cell+ivec2(0,1),0).r);
        float se=float(texelFetch(xaDistance,cell+ivec2(1),0).r);
        float farY=mix(mix(nw,ne,f.x),mix(sw,se,f.x),f.y)*.5;
        if(e<=0.)return farY;
        float highY=.5*float(texelFetch(xaHeight,ivec2(local/32.),0).r);
        return mix(farY,highY,smoothstep(.0,1024.,e));
      }
      vec4 sampleRidge(vec2 p,float spacing){
        vec2 stride=vec2(spacing,0.);
        vec2 delta=vec2(heightOf(p-stride.xy)-heightOf(p+stride.xy),heightOf(p-stride.yx)-heightOf(p+stride.yx));
        return vec4(normalize(vec3(delta.x,2.*spacing,delta.y)),heightOf(p));
      }
      vec4 ridge(vec2 p,vec2 span){
        float stride=position.y;
        float d=max(abs(span.x),abs(span.y));
        if(stride>=1024.||d<=ridgeBand.z)return sampleRidge(p,stride);
        vec2 offset=ridgeBand.xy;
        vec4 parent=sampleRidge(p-offset,2.*stride);
        if(dot(offset,offset)>0.)parent=.5*(parent+sampleRidge(p+offset,2.*stride));
        if(d>=ridgeBand.w)return parent;
        return mix(sampleRidge(p,stride),parent,smoothstep(ridgeBand.z,ridgeBand.w,d));
      }
      void main(){
        vec2 center=floor(cameraPosition.xz/1024.+.5)*1024.;
        vec2 p=center+position.xz;
        vec2 span=p-cameraPosition.xz;
        vec4 surface=ridge(p,span);
        normalWorld=surface.xyz;
        float curve=max(0.,dot(span,span)-64000000.)/12742000.;
        wp=vec3(p.x,surface.w-curve-1.,p.y);
        vec4 projected=projectionMatrix*viewMatrix*vec4(wp,1.);
        gl_Position=projected.xyww;
      }`,
    fragmentShader:`
      ${atmosphereFields}
      ${haze}
      ${mountainAir}
      ${stratus}
      ${bearing}
      uniform sampler2D xaNoise;
      varying vec3 wp,normalWorld;
      void main(){
        vec2 grain=texture2D(xaNoise,wp.xz*.00018).bg-.5;
        grain+=.63*(texture2D(xaNoise,wp.zx*.00079).br-.5);
        vec3 n=normalize(normalWorld+vec3(grain.x,0.,grain.y)*.23);
        vec3 color=topography(wp,n,grain,channelAt(wp.xz));
        float d=distance(wp,cameraPosition);
        color=airColor(color,wp,d);
        color=mountainLight(color,cameraPosition,wp,d);
        color=nightMist(color,cameraPosition,wp,d);
        gl_FragColor=vec4(mix(color,sgAir,smoothstep(62600.,84500.,d)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const distantRidges=new T.Mesh(mountains(compact),relief)
  distantRidges.renderOrder=-7
  distantRidges.frustumCulled=false
  distantRidges.name='Qinling, Lishan and the Guanzhong plain'
  const view=new T.LOD()
  view.update=ridgeView(distantRidges.geometry)
  view.add(distantRidges)
  scene.add(view)
  return degrees.get(data).move
}
