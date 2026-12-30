import {DoubleSide,MeshLambertMaterial} from 'three'

// Subpixel wires can disappear completely when a hard discard test
// lands between strands. Integrate the covered width in both directions.
const wire=new MeshLambertMaterial({side:DoubleSide,color:0x142927,transparent:true,opacity:.91,
  flatShading:true,depthWrite:false,forceSinglePass:true})
wire.onBeforeCompile=s=>{
  const uv='varying vec2 netPoint;\n'
  s.vertexShader=uv+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    netPoint=uv;
  `)
  s.fragmentShader=uv+s.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    vec2 span=max(fwidth(netPoint),vec2(.0001));
    vec2 d=abs(fract(netPoint+.5)-.5);
    vec2 thickness=vec2(.029,.014);
    vec2 left=max(-.5*span,d-thickness);
    vec2 right=min(.5*span,d+thickness);
    vec2 band=max(vec2(0.),right-left)/span;
    band=mix(band,2.*thickness,smoothstep(.43,1.,span));
    diffuseColor.a*=1.-(1.-band.x)*(1.-band.y);
  `)
}

const goal=wire.clone()
goal.color.set(0xe1e4db)
goal.onBeforeCompile=wire.onBeforeCompile

export function netting(batch,pale=false){
  const net=batch.mesh(pale?goal:wire)
  net.name='Guodu / wire'
  net.castShadow=net.receiveShadow=false
  return net
}
