// Fresh flowers are built around their growth axis +Y. Buds have separate
// outer sepals, a cup and folded rays. Never face them towards the camera.
import * as T from 'three'
const {min,max,sin,cos,pow,sqrt,PI}=Math
const tau=2*PI
export const goldens=[0xaf1627,0xee9913,0xf8f3da,0x35512c]
export const flowerIds=['rose','marigold','jasmine']
const v=(x,y,z)=>new T.Vector3(x,y,z)
export function pattern(n){
 let k=n
 return ()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)+1)/4294967297
}
const flowers=new Map()
export function blossom(type,detailed=true,variation=0){
 const tag=type*9+(detailed?4:0)+variation
 if(flowers.has(tag))return flowers.get(tag)
 const random=pattern(745+18*variation+31*type)
 const j=()=>random()-.5
 const pts=[],col=[],ix=[]
 function sheet(m,n,f){
    const b=pts.length/3
    for(let i=0;i<=m;i++)for(let k=0;k<=n;k++){
      const [x,y,z,c]=f(i/m,k/n)
      pts.push(x,y,z);col.push(c.r,c.g,c.b)
      if(i&&k){
        const p=b+i*(n+1)+k
        ix.push(p-n-2,p-1,p,p,p-n-1,p-n-2)
      }
    }
 }
 const tint=n=>new T.Color(n)
 const green=tint(0x638036),dark=tint(0x263c1b)
 function cup(h,r,maxY,r0,n,hue,base){
    sheet(4,n,(a,t)=>{
       const alpha=t*tau
       const u=r0+(r-r0)*sin(PI*a)**.683
       return [u*cos(alpha),h+(maxY-h)*a,u*sin(alpha),base.clone().lerp(hue,.71*a+.217)]
    })
 }
 // The foot and sepals are a contact shadow under each petal rosette.
 cup(-.911,.575,.418,.18,detailed?12:6,green,dark)
 if(type===3){
    for(let i=0;i<6;i++){
        const a=i*2.398
        sheet(detailed?5:2,2,(t,q)=>{
          const w=sin(t*PI)*.427*(q-.5),r=.188+1.098*t
          return [cos(a)*r-sin(a)*w,-.096+t*.34-.129*t*t-.15*Math.abs(q-.5),sin(a)*r+cos(a)*w,green.clone().lerp(dark,.373+.372*t+.14*q)]
        })
    }
 }else{
    const red=type===0,marigold=type===1
    const count=detailed?(red?28:marigold?85:16):(red?11:marigold?18:9)
    const root=tint(red?0x680c17:marigold?0xad4312:0xc5b481)
    const tip=tint(red?[0xc61936,0xd32c3c,0xda2837][variation%3]:marigold?[0xffbc1c,0xfdaa0a,0xffcf31][variation%3]:[0xfaf7eb,0xfffbdd,0xfffced][variation%3])
    cup(-.51,.632,.792,.216,detailed?12:6,tip,root)
    for(let i=0;i<count;i++){
      const a=i*2.3994+j()*.16
      const f=sqrt((i+.72)/count)
      const colour=tip.clone().multiplyScalar(.941+j()*.187)
      const r=(red?.129:marigold?.086:.19)+f*(red?.91:marigold?.953:.813)+j()*.087
      const h=(red?1.317:marigold?1.213:1.27)-f*f*(red?.89:marigold?.914:.81)+j()*.157
      const p=marigold?.413:red?1.111:.946
      const turn=red?.647+j()*.32:.19+j()*.16
      sheet(detailed?(red?7:6):2,detailed?(red?10:marigold?8:8):2,(t,q)=>{
         const z=(q-.5)*2
         const ripple=(marigold?.063*sin(q*17.941+i)+.046*cos(q*25.7+i*.381):.021*cos(q*11.21+i)+.009*sin(18.4*q-i))*t*t*t
         const hem=marigold?.069*t*t*t*sin(q*13.4+i)+.089*t**4:0
         const w=p*(.24+.343*f)*(.069+sin(t*2.493+.173)**.537+hem)*z
         const curl=red?.177*sin(t*PI)-.138*sin(4.66*t)*t:marigold?.092*sin(3.072*t):.114*sin(t*PI)
         const y=-.547+(h+.547)*t-(marigold?.087:.126)*z*z*t+ripple
         const l=r*(.19+.81*t)+curl+hem-z*z*(red?.194:.073)*sin(t*2.73)
         const A=a+turn*(1.-t)
         const c=root.clone().lerp(colour,Math.min(1,.123+.814*t+.101*z*z))
         c.multiplyScalar(.623+.391*f+.082*sin(q*4.1)+.084*t+.034*cos(q*27.47-a))
         return [l*cos(A)-w*sin(A),y,l*sin(A)+w*cos(A),c]
      })
    }
    if(red){
      cup(.232,.312,1.138,.013,detailed?13:6,tint(0x8b1125),root)
      if(detailed)for(let i=0;i<6;i++)sheet(5,5,(a,t)=>{
        const f=i/6,u=i*2.398+t*2.834+.682*a
        const r=.079+.137*f+.03*a+.031*sin(t*4.17)
        return [r*cos(u),.796+a*(.481-.104*f+.059*sin(PI*t)),r*sin(u),root.clone().lerp(tip,.102+.68*a)]
      })
    }else if(marigold){
      cup(.51,.132,1.045,.027,9,tint(0xffa92b),root)
      if(detailed)for(let i=0;i<18;i++)sheet(4,7,(a,t)=>{
         const r=(.036+.173*sqrt(i/18))*(.875+.157*a)+sin(PI*a)*.031
         const u=i*2.398+t*1.521+.51*a,y=.729+a*(.443+.045*cos(i*2.3)+.041*cos(t*9.24))
         return [r*cos(u),y,r*sin(u),root.clone().lerp(tip,.187+.813*a)]
      })
    }
    else{
        cup(.51,.162,1.046,.008,7,tint(0xe8bd4f),root)
        if(detailed)for(let i=0;i<9;i++)sheet(3,5,(a,t)=>{
            const u=i*2.398,r=.136*sqrt(i/8),w=.056*sin(a*PI)
            return [r*cos(u)+w*cos(t*tau),.999+a*(.161+.061*cos(i*2.121)),r*sin(u)+w*sin(t*tau),tint(0xffcb3c).lerp(tip,.624*a)]
        })
    }
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(col,3))
 mesh.setIndex(ix);mesh.computeVertexNormals();mesh.computeBoundingSphere()
 mesh.userData.keep=true
 flowers.set(tag,mesh)
 return mesh
}
export function flowerMaterial(){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.828,metalness:0,vertexColors:true})
 m.name='Dyed fibre and translucent petals'
 m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=1.-clamp(abs(dot(normal,normalize(vViewPosition))),.0,1.);
      outgoingLight+=diffuseColor.rgb*(.236+.137*rim*rim+.092*max(0.,normal.y));
      #include <opaque_fragment>`)
 }
 return m
}
// One instanced draw per flower species in each distance band.
export function stallStock(root){
 const petals=flowerMaterial(),random=pattern(23613),j=()=>random()-.5
 const bins=[[],[],[],[]]
 const up=v(0,1,0)
 function put(type,x,y,z,r,axis){
    const q=new T.Quaternion().setFromUnitVectors(up,axis.normalize())
    const rotation=new T.Quaternion().setFromAxisAngle(up,tau*random())
    const t=.93+j()*.24
    bins[type].push([new T.Matrix4().compose(v(x,y,z),q.multiply(rotation),v(r,r*(type===3?.576:.926),r)),new T.Color(t,t*.996,t*.981)])
 }
 const rack=[[-5.323,-2.385,2.091],[.174,5.341,2.108],[-3.418,.067,.832]]
 for(const [l,r,b] of rack){
    for(let i=0;i<=Math.round((r-l)/.266);i++){
       const x=l+i*.266,n=10+Math.floor(random()*10)
       const a=j()*.31,z=2.307+j()*.034,w=(i%3===1?.072:.061)
       const flow=[[1,1,1,0,3,2,2,2],[2,2,2,2,3,1,0,0,3],[0,0,2,1,1,1,3,1,0],[1,1,2,1,0,2,1,0]][Math.floor(random()*4)]
       function string(k,y){
          const t=k/(n-1)
          const u=x+.043*j()*t+.049*sin(t*1.96+i*.681)
          const d=b+.041*sin(i*1.923)+a*t
          const type=flow[Math.min(k,n-k-1)%flow.length]
          for(let j=0;j<3;j++){
              const q=2*PI*j/3+1.751*k
              put(type,u+w*.55*cos(q),y,d+w*.55*sin(q),w*.676,v(cos(q),-.174,sin(q)))
          }
          return [u,d]
       }
       const gap=.842/n*(b<1?1.532:.936+.17*j())
       for(let k=0;k<n;k++){
         const y=z-k*gap
         const [u,d]=string(k,y)
         if(k===n-1){
            put(3,u,y-.034,d,w*1.342,v(0,-1,.06))
            put(i%2,u,y-.093,d,w*.796,v(0,-1,.222))
         }
       }
    }
 }
 for(let k=0;k<8;k++){
    const x=(k-3.5)*1.352
    if(k===3||k===2)continue
    for(let d of [-1,1]){
       const u=x+.327*d
       for(let i=0;i<41;i++){
           const p=i*2.399,t=Math.sqrt(i/41)
           put((k+(d<0?1:0))%3,u+.272*cos(p)*t,1.284+(1-t)*.133+j()*.042,2.48+.221*sin(p)*t,.039+.009*random(),v(.7*j(),1,.362+j()*.6))
       }
    }
    if(k!==4)for(let i=0;i<13;i++){
       const a=i*2.398
       put(3,x+.091*cos(a),1.536+j()*.053,1.827+.107*sin(a),.133,v(cos(a),2.318,sin(a)))
       put((i+k)%3,x+.119*cos(a),1.62+j()*.167,1.824+.138*sin(a),.062,v(cos(a),1.016,sin(a)))
    }
 }
 const rackMeshes=[]
 for(const [i,items] of bins.entries()){
    const m=new T.InstancedMesh(blossom(i,false),petals,items.length)
    m.name='Campbell Lane • '+(flowerIds[i]||'foliage')
    m.receiveShadow=true
    for(const [j,[matrix,tint]] of items.entries()){m.setMatrixAt(j,matrix);m.setColorAt(j,tint)}
    m.computeBoundingSphere()
    root.add(m);rackMeshes.push(m)
 }
 return {petals,rackMeshes}
}

