import * as T from 'three'

// Retain the measured parcel matrices and roof pitch. At distances where
// the individual louvers disappear the same window bays are left in the
// massing. The flat and pitched surfaces never occupy the same pixels.
function silhouette(source){
 const a=source.attributes,xyz=a.position.array
 const p=[],c=[],f=[]
 const sourceTint=(x,y,z)=>{
   let i=0,d=Infinity
   for(let k=0;k<xyz.length;k+=3){
    const e=(xyz[k]-x)**2+(xyz[k+1]-y)**2+(xyz[k+2]-z)**2
    if(e<d){i=k;d=e}
   }
   return Array.from(a.color.array.subarray(i,i+3))
 }
 const lime=sourceTint(3,10.9,0),tile=sourceTint(3.09,11.66,-9.81),trim=sourceTint(2.99,3.83,.13),teak=sourceTint(.64,4.622,.173)
 const dark=[13,16,19]
 function face(color,finish,vertices){
  const [x,y,z,w]=vertices
  for(const v of (w?[x,y,z,x,z,w]:vertices)){
    p.push(...v);f.push(finish);c.push(...color)
  }
 }
 function wall(z,x1,x2,y1,y2,col,k=0){
   face(col,k,[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]])
 }
 wall(0,-3,3,-.54,10.89,lime)
 wall(.01,-2.63,2.63,0,3.426,dark,1)
 wall(-20,3,-3,-.54,10.89,lime)
 for(const s of [-1,1]){
  const x=s*3
  face(lime,0,[[x,-1,-10+10*s],[x,-1,-10-10*s],[x,10.89,-10-10*s],[x,10.89,-10+10*s]])
  const z=-10+10.819*s
  face(tile,7,[[-3.07*s,10.967,z],[3.07*s,10.967,z],[3.07*s,11.693,-10],[-3.07*s,11.693,-10]])
 }
 for(const y of [4.588,7.686]){
   for(const x of [-1.65,0,1.65])wall(.151,x-.638,x+.638,y,y+1.953,teak,3)
   wall(.216,-3.,3.,y-.178,y-.024,trim,5)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true))
 g.setAttribute('finish',new T.Uint8BufferAttribute(f,1))
 g.computeVertexNormals()
 return g
}
function block(geometry,material,count,cast){
 const m=new T.InstancedMesh(geometry,material,count)
 m.castShadow=cast;m.receiveShadow=cast
 m.name=cast?'Perimeter block':'Perimeter rooflines'
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false
 return m
}
function finish(m){
 m.visible=m.count>0
 if(m.visible){
   m.computeBoundingSphere()
   m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
}
function stamp(m,p){
 const i=m.count++
 m.setMatrixAt(i,p.matrix);m.setColorAt(i,p.tint)
}
export function terraces(root,list,models,material){
 const layers=[]
 for(let i=0;i<6;i++){
   const rows=list.filter(q=>q.style===i)
   if(!rows.length)continue
   const geometry=models[i].layers[0][1]
   const close=block(geometry,material,rows.length,true)
   const distant=block(silhouette(geometry),material,rows.length,false)
   root.add(close,distant);layers.push({close,distant,rows})
   if(typeof __QA__!=='undefined'&&__QA__)close.userData.captureTerraces=()=>{
     const m=block(geometry,material,rows.length,true)
     for(const q of rows)stamp(m,q)
     finish(m);return m
   }
 }
 const origin=new T.Vector3(1e5,1e5,1e5)
 return p=>{
  if(origin.distanceToSquared(p)<23*23)return
  origin.copy(p)
  for(const {close,distant,rows} of layers){
    close.count=distant.count=0
    for(const q of rows){
      const d=(q.x-p.x)**2+(q.z-p.z)**2+((q.y+7-p.y)*.873)**2
      if(d>2885*2885)continue
      stamp(d<332*332?close:distant,q)
    }
    finish(close);finish(distant)
  }
 }
}
