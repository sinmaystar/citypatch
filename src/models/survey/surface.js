import * as T from 'three'
import {surveyBounds,surveyNormals} from '../structures/buffer.js'
import {mesh,hash} from '../structures/kit.js'
import {plate} from '../materials/stone.js'
import {asphaltMaterial} from '../destruction/asphalt-mask.js'

const paints=[0x706e61,0x779150,0xb4b09f,0x375f39,0xd8c496,0x51777a,0x939694]
  .map(c=>new T.Color(c))
const soil=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
soil.onBeforeCompile=shader=>{
  shader.uniforms.rock={value:plate('rock')}
  shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\ngroundXZ=position.xz;')
  shader.fragmentShader='varying vec2 groundXZ; uniform sampler2D rock;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=groundXZ;
      float grain=texture2D(rock,p*.13).g;
      float grit=texture2D(rock,p*.89).r;
      float seams=max(abs(fract(p*.94)-.5).x,abs(fract(p*.94)-.5).y);
      float close=1.-smoothstep(.02,.11,length(fwidth(p)));
      float stone=1.-smoothstep(.032,.16,diffuseColor.g-diffuseColor.r);
      diffuseColor.rgb*=.87+.22*grain+.18*grit;
      diffuseColor.rgb*=1.-.24*smoothstep(.478,.501,seams)*close*stone;
    `)
}

export function surface(root,data,x,z,step){
  const n=512/step+1
  const coords=new Float32Array(n*n*3),tints=new Float32Array(n*n*3)
  const indices=[]
  let land=false
  for(let i=0;i<n*n;i++){
    const u=x+(i%n)*step,v=z+Math.floor(i/n)*step
    const y=data.land(u,v)
    if(y>0)land=true
    const color=paints[data.cover(u,v)]??paints[2]
    const shade=.92+.13*hash(u,v)
    const k=3*i
    coords[k]=u;coords[k+1]=y;coords[k+2]=v
    tints[k]=color.r*shade;tints[k+1]=color.g*shade;tints[k+2]=color.b*shade
    if((i+1)%n&&i+n<n*n)indices.push(i,i+n,i+1,i+1,i+n,i+n+1)
  }
  if(!land)return
  const g=gridGeometry(coords,tints,indices,n,step)
  mesh(root,'Terrain · '+step,g,asphaltMaterial(soil,data,'terrain'),false,step===8)
}

export function gridGeometry(coords,tints,indices,n,step){
  // Stitch neighbouring LODs with skirts. Keep the interior triangulation
  // identical to the samples used by walking and wheel suspension.
  const edges=[]
  for(let i=0;i<n-1;i++)edges.push(i)
  for(let i=0;i<n-1;i++)edges.push((i+1)*n-1)
  for(let i=0;i<n-1;i++)edges.push(n*n-i-1)
  for(let i=0;i<n-1;i++)edges.push((n-i-1)*n)
  const positions=new Float32Array(coords.length+edges.length*3)
  const colors=new Float32Array(positions.length)
  positions.set(coords);colors.set(tints)
  edges.forEach((id,j)=>{
    const k=n*n+j
    positions.set(coords.subarray(id*3,id*3+3),k*3)
    positions[k*3+1]-=step*1.38
    colors.set(tints.subarray(id*3,id*3+3),k*3)
    const next=(j+1)%edges.length
    indices.push(id,k,edges[next],k,n*n+next,edges[next])
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.setIndex(indices)
  surveyNormals(g)
  surveyBounds(g)
  return g
}
