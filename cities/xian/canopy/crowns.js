// Render the actual close meshes with neutral illumination. The distant
// shader supplies the sun direction, atmospheric colour and contrast in play.
import * as T from 'three'
import {species,specimen,trees,view} from './model.js'
import leaves from './leaves.webp'

export async function paint(){
  const map=await new T.TextureLoader().loadAsync(leaves)
  map.colorSpace=T.SRGBColorSpace
  // drawImage reads premultiplied colour from the WebGL canvas. Multiply
  // the fractional coverage here, before the browser resolves the samples.
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.28,alphaToCoverage:true,
    premultipliedAlpha:true})
  material.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 growth; varying vec2 light;\n'+s.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlight=vec2(growth.x*(.68+.39*normal.y),growth.z);')
    s.fragmentShader='varying vec2 light;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      if(light.y>.5){
        vec4 leaf=texture2D(map,vMapUv);
        diffuseColor.rgb*=leaf.rgb;
        diffuseColor.a*=leaf.a;
      }else diffuseColor.rgb*=light.y<-.5?vec3(.28,.256,.19):vec3(.109,.075,.049);
      diffuseColor.rgb*=light.x;
    `)
  }
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  const scene=new T.Scene(),size=256
  renderer.setSize(size*2,size*2)
  const sheet=document.createElement('canvas')
  sheet.width=trees.length*size
  sheet.height=3*size
  const c=sheet.getContext('2d')
  c.imageSmoothingQuality='high'
  trees.forEach((kind,i)=>{
    const tree=new T.Mesh(specimen(kind,true),material)
    const w=species[kind].spread*view.padding
    scene.add(tree)
    for(let row=0;row<3;row++){
      const top=row===2,h=top?w:view.half,y=top?0:view.axis
      const camera=new T.OrthographicCamera(-w,w,h,-h,.1,100)
      camera.position.set(row===1?36:0,top?36:y,row===0?36:0)
      if(top)camera.up.set(0,0,-1)
      camera.lookAt(0,y,0)
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,i*size,row*size,size,size)
    }
    scene.remove(tree);tree.geometry.dispose()
  })
  renderer.dispose()
  return sheet.toDataURL('image/webp',.94)
}
