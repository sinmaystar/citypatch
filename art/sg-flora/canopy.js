import * as T from 'three'
import {plant,materials} from '../../cities/singapore/places/plants/flora-model.js'
export async function bake(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(1024,1024)
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xfff4df,1.34),hemi=new T.HemisphereLight(0xf6fbff,0xc8bba9,1.91)
 sun.position.set(-49,75,39);scene.add(sun,hemi)
 const {material,ready}=materials()
 await ready
 const sheet=document.createElement('canvas')
 const kinds=[0,1,2,3,13,14,15,16,19,28,30],size=288
 sheet.width=size*kinds.length;sheet.height=size*3
 const c=sheet.getContext('2d')
 c.imageSmoothingQuality='high'
 const meta=[],out={}
 for(let k=0;k<kinds.length;k++){
   const g=plant(kinds[k]),model=new T.Mesh(g,material)
   g.computeBoundingBox();scene.add(model)
   const {min,max}=g.boundingBox,rad=Math.max(-min.x,max.x,-min.z,max.z)*1.032,top=max.y*1.023
   console.log('species',k,'faces',g.index.count/3,'rad',rad,'height',top)
   meta.push([rad,top])
   for(let i=0;i<3;i++){
      const h=i===2?rad:top*.5+.41,target=i===2?0:top*.5-.41
      const camera=new T.OrthographicCamera(-rad,rad,h,-h,.1,140)
      camera.position.set(i===1?42:0,i===2?43:target,i===0?42:0)
      if(i===2)camera.up.set(0,0,-1)
      camera.lookAt(0,target,0)
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,k*size,i*size,size,size)
   }
   scene.remove(model)
 }
 out['trees.webp']=sheet.toDataURL('image/webp',.925)
 c.globalCompositeOperation='destination-over';c.fillStyle='#cbdde1';c.fillRect(0,0,sheet.width,sheet.height)
 out['trees.jpg']=sheet.toDataURL('image/jpeg',.941)
 console.log('bounds',JSON.stringify(meta))
 return out
}
