// Brick bond on Pagoda Street, 106 × 212 mm in a 45° setting-out grid.
// At walking distance each brick has a raised centre and a worn bevel.
// The floor underneath shares the phase and pattern beyond the fine mesh.
import * as T from 'three'
import {hash} from '../streets/kit.js'
import {plate} from '../../../src/models/materials/stone.js'
const {floor,abs,max,min}=Math
const size=1/9.41,diag=Math.SQRT1_2*size
const tone=[.202,.194,.182],rose=[.274,.137,.084],mortar=[.317,.226,.147]
const step=66
function strip(index){
 // On this diagonal x=u+v. Even-sum anchors alternate direction each
 // 150 mm. Adjacent strips share the same integer setting-out origin.
 const x0=index*step,x1=x0+step
 const vert=[],c=[],normal=[],idx=[]
 function brick(i,j,cross){
   const u=i+(cross?.5:1),v=j+(cross?1:.5)
   const x=(u+v)*diag,z=(v-u)*diag
   if(abs(x)>125.844||abs(z)>5.61)return
   const seed=hash(i,j,362)
   const h=.0062+.0038*seed
   const p=hash(i,j,598)
   let fade=max(0,min(1,(x+8)/36))
   fade=fade*fade*(3-2*fade)*.893
   const shade=.768+.394*hash(i,j,857)
   const a=tone.map((n,k)=>shade*(n+((rose[k]*(1-p)+p*mortar[k])-n)*fade))
   const n=vert.length/3
   const r=cross?.5:1,t=cross?1:.5
   const corners=[[r,t],[-r,t],[-r,-t],[r,-t]]
   for(const k of [0,1]){
     const inset=k?.016:.041
     for(const [di,dj] of corners){
       const dx=Math.sign(di),dz=Math.sign(dj)
       const ix=(di-dx*inset)*diag,iz=(dj-dz*inset)*diag
       vert.push(x+ix+iz,k?-.0006:h,z+iz-ix)
       normal.push((dx+dz)*(k?.46:.026),k?.392:.99865,(dz-dx)*(k?.46:.026))
       const light=k?.59:1
       c.push(...a.map(t=>t*light))
     }
   }
   // Source grid increases towards +Z, so face winding reverses.
   idx.push(n,n+2,n+1,n+2,n,n+3)
   for(let k=0;k<4;k++){
    const a=n+k,b=n+(k+1)%4
    idx.push(a,b,b+4,b+4,a+4,a)
   }
 }
 for(let sum=x0;sum<x1;sum+=2){
   const a=floor((sum-79)/2),b=floor((sum+79)/2)
   for(let i=a;i<=b;i++)brick(i,sum-i,!!(sum&2))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vert,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(idx);g.computeBoundingSphere()
 return g
}
function facing(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.825})
 m.onBeforeCompile=s=>{
   s.uniforms.aggregate={value:plate('sand')}
   s.vertexShader='varying vec2 masonry;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n masonry=position.xz;')
   s.fragmentShader='varying vec2 masonry;uniform sampler2D aggregate;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float grain=texture2D(aggregate,masonry*.471).r;
    float rough=texture2D(aggregate,masonry*.063).g;
    float damp=texture2D(aggregate,masonry*vec2(.165,.27)).b;
    diffuseColor.rgb*=1.+(grain-.47)*.74+(rough-.46)*.64;
    diffuseColor.rgb*=1.-smoothstep(.45,.85,damp)*.197;
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=.147;')
 }
 return m
}
export function blocks(parent){
 const batches=new Map()
 const a=new T.Vector3(),material=facing()
 // The portable Blender survey includes a continuous walkway even when
 // viewed from above, independently of the streaming camera.
 if(typeof __QA__!=='undefined'&&__QA__)parent.userData.capturePavers=()=>{
   const extras=[]
   for(let k=-26;k<=25;k++)if(!batches.get(k)?.visible){
     const m=new T.Mesh(strip(k),material)
     m.name='Pagoda Street • laid pavers '+k
     m.matrixWorld.copy(parent.matrixWorld)
     extras.push(m)
   }
   return extras
 }
 let center
 return p=>{
  if(!parent.parent.visible){center=null;return}
  a.copy(p);parent.worldToLocal(a)
  const id=floor(a.x/(diag*step))
  const out=abs(a.y)>10||abs(a.z)>23||abs(a.x)>156
  if(center===id&&!out||center===true&&out)return
  center=out?true:id
  for(const [index,mesh] of batches){
   mesh.visible=!out&&abs(index-id)<=3
   if(abs(index-id)>5){
     parent.remove(mesh);mesh.geometry.dispose();batches.delete(index)
   }
  }
  if(out)return
  for(let k=id-3;k<=id+3;k++){
   if(k< -26||k>25||batches.has(k))continue
   const m=new T.Mesh(strip(k),material)
   m.name='Pagoda Street • laid pavers '+k
   m.receiveShadow=true
   parent.add(m);batches.set(k,m)
  }
 }
}
