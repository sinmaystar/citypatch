// Render the actual close meshes with neutral illumination. The distant
// shader supplies the sun direction, atmospheric colour and contrast in play.
import * as T from 'three'
import {random} from '../../../src/engine/sampling.js'
import {species,specimen,trees,view} from './model.js'
import {deciduous} from './year.js'
import leaves from './leaves.webp'

export async function paint(){
  const map=await new T.TextureLoader().loadAsync(leaves)
  map.colorSpace=T.SRGBColorSpace
  // drawImage reads premultiplied colour from the WebGL canvas. Multiply
  // the fractional coverage here, before the browser resolves the samples.
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.28,alphaToCoverage:true,
    premultipliedAlpha:true})
  const winter={value:0}
  material.onBeforeCompile=s=>{
    s.uniforms.winter=winter
    // The lower trunk faces the street. Match the bark of the middle
    // mesh before the summer and winter projections replace its forks.
    s.vertexShader='attribute vec3 growth; varying vec2 light; uniform float winter;\n'+
      s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        light=vec2(growth.x*(.68+.39*normal.y),growth.z);
        if(growth.z==0.||growth.z==-1.){
          float trunk=1.-smoothstep(1.7,3.8,position.y);
          float gain=growth.z<-.5?.36:mix(1.18,.21,winter);
          light.x*=1.+trunk*gain;
        }
      `)
    s.fragmentShader=deciduous+'uniform float winter; varying vec2 light;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      if(light.y>.5){
        if(fract(light.y)<winter*shed(floor(light.y)-1.))discard;
        vec4 leaf=texture2D(map,vMapUv);
        diffuseColor.rgb*=leaf.rgb;
        diffuseColor.a*=leaf.a;
      }else if(light.y< -1.5)diffuseColor.rgb*=vec3(.162,.106,.074);
      else diffuseColor.rgb*=light.y<-.5?vec3(.28,.256,.19):vec3(.109,.075,.049);
      diffuseColor.rgb*=light.x;
    `)
  }
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  const scene=new T.Scene(),size=192
  renderer.setSize(size*2,size*2)
  const sheet=document.createElement('canvas')
  sheet.width=trees.length*size
  sheet.height=4*size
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
      winter.value=0
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,i*size,row*size,size,size)
      winter.value=1
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,(i+(row%2)*.5)*size,(3+(row>1?.5:0))*size,size/2,size/2)
    }
    scene.remove(tree);tree.geometry.dispose()
  })

  // At grazing angles several neighbouring crowns project into a single
  // strip. Fill the spare quadrant beside the smaller winter projections.
  const r=random(26803),half=size/2
  for(let i=0;i<trees.length;i++){
    c.save()
    c.translate(i*size+half,3*size+half)
    c.beginPath();c.rect(2,2,half-4,half-4);c.clip()
    for(let j=0;j<9;j++){
      const row=j<4?0:1,x=(j%4)*18+4*r()
      const y=4+18*r()+27*row
      const w=24+11*r(),h=62+19*r()
      const kind=r()<.69?'oak':r()<.5?'tabuliformis':'pine'
      c.drawImage(sheet,trees.indexOf(kind)*size,r()<.5?0:size,size,size,
        j===8?38:x,y,w,h)
    }
    c.restore()
  }
  renderer.dispose()
  return sheet.toDataURL('image/webp',.94)
}
