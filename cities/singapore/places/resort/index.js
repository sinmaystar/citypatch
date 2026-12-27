import * as T from 'three'
import {quayLight,plantedLamps} from '../../world/quay-light.js'
import {geometry,palette,trees,volumes,signs,shading} from '../../art/sg-resort/sands.js'
import {sections} from './model.js'
import {noise,tau} from '../landmarks/model.js'

// Select the original podium rings and the smaller overlapping concession
// records. Their footprint, roof and physical line tests stay in the city.
const occupied=new Set(['-2623,-796','-2428,-1161','-2491,-973','-2323,-1124',
 '-2514,-1087','-2568,-1054','-2554,-1084','-2480,-1215'])
const registered=new WeakSet()
function physical(site,sg){
 if(registered.has(sg))return
 registered.add(sg)
 const a=site.rotation.y,c=Math.cos(a),s=Math.sin(a)
 const transform=(x,z)=>[site.position.x+c*x+s*z,site.position.z-s*x+c*z]
 for(let x=-2752;x<-2130;x+=256)for(let z=-1220;z<-495;z+=256){
   for(const f of sg.tile(x,z)?.buildings||[]){
     if(occupied.has(Math.round(f.x)+','+Math.round(f.z)))f.resortIcon=true
     // The global store outline caps an open-air courtyard. Recess the
     // entrance past the Rain Oculus without changing the outer envelope.
     if(f.name==='The Shoppes at Marina Bay Sands'&&f.pts.length===116){
       const inlet=[[-38.13,-225.24],[-38.85,-202.72],[-44.01,-197.84],
         [-53.49,-195.97],[-66.48,-195.63],[-76.68,-198.47],[-80.25,-203.47],[-81.25,-228.91]]
       const forecourt=inlet.flatMap(([x,z])=>transform(x,z))
       f.pts=new Float32Array([...f.pts.slice(0,106),...forecourt,...f.pts.slice(106)])
     }
   }
 }
 for(const [bottom,top,ring] of volumes){
   const points=[]
   for(const [x,z] of ring)points.push(site.position.x+c*x+s*z,site.position.z-s*x+c*z)
   const piece=sg.obstacle(points,site.position.y,top,bottom)
   if(top<.29)piece.platform=true
 }
}
export function labels(site,items=signs){
 const group=new T.Group()
 site.add(group)
 for(const [name,p,a,w,h] of items){
   const c=document.createElement('canvas')
   c.height=h<.12?112:128;c.width=Math.round(c.height*Math.max(.84,Math.min(13.8,w/h)))
   const g=c.getContext('2d')
   g.clearRect(0,0,c.width,c.height);g.textBaseline='middle';g.textAlign='center'
   const small=h<.12
   const modern=items!==signs
   g.font=small?'900 107px Arial, sans-serif':modern?'600 103px Arial, sans-serif':'500 102px Georgia, serif'
   g.fillStyle=small?'#3a2c1d':'#fff8df'
   g.shadowColor=small?'transparent':'#2b200d';g.shadowBlur=5;g.shadowOffsetY=4
   g.fillText(modern&&name.length>16?name:[...name].join(' '),c.width/2,c.height*.529,c.width-12)
   const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}))
   mesh.name='Sands • '+name;mesh.rotation.y=Math.PI-a
   mesh.position.fromArray(p);group.add(mesh)
 }
 return group
}
// Materials, leaf models and wind are shared with the city. Roof greenery
// is instanced, so it remains visible from the other side of Marina Bay.
export function greenery(site,rows,cast=false,sg){
 const group=new T.Group()
 if(typeof document==='undefined')return group
 site.add(group)
 import('../plants/flora-model.js').then(({materials,plant})=>{
    const {material:foliage,depth}=materials(sg),material=sg?plantedLamps(foliage,sg):foliage,m=new T.Matrix4(),light=new T.Color(),s=new T.Vector3()
    for(const kind of new Set(rows.map(t=>t[3]))){
      const batch=rows.filter(t=>t[3]===kind)
      const mesh=new T.InstancedMesh(plant(kind,false),material,batch.length)
      for(let i=0;i<batch.length;i++){
        const [x,y,z,k,width,height]=batch[i]
        m.makeRotationY(noise(i+kind*293)*tau).scale(s.set(width,height,width*(.85+.24*noise(i+81))))
        m.setPosition(x,y,z);mesh.setMatrixAt(i,m)
        mesh.setColorAt(i,light.setScalar(.53+.374*noise(i+kind*132)))
      }
      mesh.name=site.name+' • '+(kind===3?'palms':'planting')
      mesh.customDepthMaterial=depth
      mesh.castShadow=cast&&kind!==5;mesh.receiveShadow=true
      group.add(mesh)
    }
 })
 return group
}
export function integratedResort(site,sg){
 physical(site,sg)
 const pieces=sections(site,sg,geometry,palette,shading)
 const moving=pieces.filter(x=>x.mesh.name.endsWith('sliding leaf'))
 sg.liftLeaves=moving.map(({mesh})=>({
    name:mesh.name,offset(x,z){mesh.position.set(x,0,z)}
 }))
 const treesGroup=greenery(site,trees,false,sg)
 const lights=quayLight(site,sg)
 const signage=typeof document==='undefined'?null:labels(site)
 const eye=new T.Vector3(),angle=site.rotation.y,c=Math.cos(angle),s=Math.sin(angle)
 return (d,time,viewer)=>{
   const u=viewer.x-site.position.x,v=viewer.z-site.position.z
   eye.set(u*c-v*s,viewer.y-site.position.y,u*s+v*c)
   for(const {mesh,span} of pieces){
     mesh.visible=mesh.geometry.boundingBox.distanceToPoint(eye)<span+(mesh.visible?24:0)
   }
   lights(d)
   treesGroup.visible=d<2280
   if(signage)signage.visible=d<518
 }
}
