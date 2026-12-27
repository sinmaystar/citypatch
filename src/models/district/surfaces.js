import * as T from 'three'
import {plate} from '../materials/stone.js'
import {CityKit} from '../structures/kit.js'

const colours={
  tiles:0xc6bfb0,asphalt:0x595d60,street:0x55585c,lawn:0x677743,planks:0xaa8973,
  brick:0xa37762,gravel:0xbda888,cycleway:0x737e71
}

// Keep the grain in world metres. Filter the fine grout lines with the
// projected footprint of a pixel before they can turn into flickering bands.
function groundMaterial(kind){
  const bits=kind==='planks'?'wood':kind==='asphalt'||kind==='street'||kind==='cycleway'?'asphalt':'rock'
  const mat=new T.MeshStandardMaterial({color:colours[kind],roughness:kind==='tiles'?.77:.94})
  mat.customProgramCacheKey=()=>kind
  const chip=plate(bits)
  mat.onBeforeCompile=s=>{
    s.uniforms.paving={value:chip}
    s.vertexShader='varying vec2 pavingLocal;varying vec2 pavingWorld;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      pavingLocal=position.xy;
      pavingWorld=(modelMatrix*vec4(position,1.)).xz;`)
    s.fragmentShader=`
      varying vec2 pavingLocal;
      varying vec2 pavingWorld;
      uniform sampler2D paving;
      float seed2(vec2 c){vec3 q=fract(c.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float edge2(float d,float halfWidth){
        float aa=clamp(fwidth(d)*.64,.0008,2.);
        return (1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(d)))*min(1.,halfWidth/aa);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 v=pavingLocal;
      vec2 ground=pavingWorld;
      float grain=texture2D(paving,ground*.24).r-.5;
      float tide=texture2D(paving,ground*.057+vec2(.76,.523)).b-.5;
      float speck=texture2D(paving,ground.yx*1.26).g-.5;
      float wear=clamp(grain*1.17+tide*.75+speck*.68,-.41,.38);
      vec3 colour=diffuseColor.rgb;
      ${['tiles','brick','planks'].includes(kind)?`
      vec2 a=v/vec2(${kind==='tiles'?'1.064,.532':kind==='brick'?'.224,.108':'3.17,.159'});
      float shift=.5*mod(floor(a.y),2.);
      vec2 cell=vec2(a.x+shift,a.y);
      vec2 d=.5-abs(fract(cell)-.5);
      vec2 stepSize=fwidth(a);
      vec2 line=(1.-smoothstep(vec2(.002),vec2(.006)+stepSize,d))*min(vec2(1.),vec2(.02)/max(stepSize,vec2(.00001)));
      float gap=max(line.x,line.y);
      float border=1.-smoothstep(.0,.018,min(d.x,d.y));
      colour*=1.+(seed2(floor(cell))-.5)*.153+border*.101;
      colour*=1.-.56*gap;
      `:''}
      ${kind==='lawn'?`
        float grassPatch=texture2D(paving,ground*.092).g;
        colour*=vec3(.913+.134*grassPatch,.928+.136*grassPatch,.79+.35*grassPatch);
        wear*=1.6;
      `:''}
      ${kind==='street'||kind==='cycleway'?`
        float mark=edge2(abs(v.y)-${kind==='street'?'2.654':'.985'},.051);
        float dashed=edge2(v.y,.05)*(1.-step(${kind==='street'?'2.48':'.81'},mod(v.x+9.,${kind==='street'?'6.':'2.4'})));
        colour=mix(colour,vec3(.742,.704,.573),max(dashed,mark)*clamp(.89+wear*1.8,0.,1.));
        colour*=1.-.073*smoothstep(.2,.9,cos(v.y*4.41));
      `:''}
      diffuseColor.rgb=colour*(1.+wear);`)
  }
  return mat
}

export function landscape(scene,plan){
  const {west,east,north,south}=plan.bounds
  const w=east-west,l=south-north,x=(west+east)*.5,z=(north+south)*.5
  const walls=new CityKit()
  walls.box(0x807b6e,x,-.91,z,w+1.8,1.807,l+1.8)
  for(const side of [-1,1]){
    const a=side<0?north-.37:south+.37,b=side<0?west-.37:east+.37
    for(let i=0;i<w;i+=2.4)walls.box(0xbbb5a0,west+i+1.2,.022,a,2.39,.13,.68)
    for(let i=0;i<l;i+=2.4)walls.box(0xbbb5a0,b,.022,north+i+1.2,.68,.13,2.39)
  }
  walls.put(scene,'Quay · battered stone edge')
  const palette=new Map()
  function lot(kind,x,z,width,depth,yaw,y){
    if(!palette.has(kind))palette.set(kind,groundMaterial(kind))
    const slab=new T.Mesh(new T.PlaneGeometry(width,depth),palette.get(kind))
    slab.position.set(x,y,z)
    slab.rotation.set(-Math.PI/2,-yaw,0,'YXZ')
    slab.receiveShadow=true
    scene.add(slab)
  }
  lot('gravel',x,z,w+.21,l+.21,0,0)
  for(const [index,row] of plan.lots.entries()){
    lot(row.kind,row.x,row.z,row.width,row.depth,row.yaw,.002+index*.035/plan.lots.length)
  }
}
