import * as T from 'three'
const {floor,min,max,abs,hypot}=Math

// Both the active lake and the surrounding sea use the same optical model.
// The nearest reflecting basin sets the physical reflection plane. Distant
// lakes use the sky only. The ocean remains present when looking out to sea.
export function reservoirWater(scene,sg,material){
 const root=new T.Group(),pose=new T.Matrix4()
 root.name='Impounding reservoirs • local water tables'
 scene.add(root)
 const lakes=sg.lakes.filter(l=>l.rows.length)
 const nrows=lakes.reduce((n,l)=>n+l.rows.length,0)
 function batch(n,capacity){
   const g=new T.PlaneGeometry(8,8,n,n).rotateX(-Math.PI*.5)
   const m=new T.InstancedMesh(g,material,capacity)
   m.frustumCulled=false
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.renderOrder=2
   m.count=0
   root.add(m)
   return m
 }
 const ribbons=batch(1,nrows*2),crests=batch(8,40*40)
 function span(m,x,x1,z,y){
   pose.makeScale((x1-x)*.125,1,1)
   pose.setPosition((x+x1)*.5,y,z+4)
   m.setMatrixAt(m.count++,pose)
 }
 let cellX=-Infinity,cellZ=-Infinity,stage=0
 function update(cam){
   const x=floor(cam.x/8)*8+4,z=floor(cam.z/8)*8+4
   if(x===cellX&&z===cellZ)return stage
   cellX=x;cellZ=z
   // Near patches are aligned with the world grid, never with the camera.
   // At the join, the shader's geometric displacement has already vanished.
   const need=cam.y<234
   let closest=155*155
   ribbons.count=crests.count=0
   stage=0
   for(const b of lakes){
    if(x<b.left-7200||x>b.right+7200||z<b.top-7200||z>b.bottom+7200)continue
    const active=need&&x>b.left-158&&x<b.right+158&&z>b.top-158&&z<b.bottom+158
    for(let k=0;k<b.rows.length;k++){
     const [a,end,v]=b.rows[k]
     let l=a,r=end
     if(active&&abs(z-v-4)<164){
       const d=(z-v-4)**2+max(0,a-x,x-end)**2
       if(d<closest){closest=d;stage=b.y}
       if(abs(z-v-4)<114&&a<x+116&&end>x-116){
        l=max(a,x-116);r=min(end,x+116)
        if(l>a)span(ribbons,a,l,v,b.y)
        for(let u=l;u<r;u+=8)span(crests,u,u+8,v,b.y)
        if(r<end)span(ribbons,r,end,v,b.y)
        continue
       }
     }
     span(ribbons,a,end,v,b.y)
    }
   }
   for(const m of [ribbons,crests]){
     m.visible=m.count>0
     if(!m.visible)continue
     m.instanceMatrix.clearUpdateRanges()
     m.instanceMatrix.addUpdateRange(0,m.count*16)
     m.instanceMatrix.needsUpdate=true
   }
   return stage
 }
 return {root,update}
}

