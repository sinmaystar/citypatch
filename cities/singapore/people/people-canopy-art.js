// An eight-gore folding umbrella. Each rib preserves its length as
// it rotates around the ferrule. Only the shared control attribute is
// per-instance. The cloth and support ribs use the same angular travel.
import * as T from 'three'
const {cos,sin,hypot,PI}=Math
const top=.884
export function umbrellaGeometry(capacity){
 const position=[],colour=[],closed=[],dye=[],index=[]
 function vertex(a,b,pigment,ink){
    position.push(...a);closed.push(...b)
    colour.push(...pigment)
    dye.push(ink)
    return dye.length-1
 }
 function surface(n,m,fn,wrap=false){
    const width=wrap?n:n+1
    for(let i=0;i<=m;i++)for(let j=0;j<width;j++){
       const k=fn(j/n,i/m),l=j===n-1&&wrap?k-j:k+1
       if(i&&(wrap||j<n))index.push(k-width,k,l,l,l-width,k-width)
    }
 }
 const shaft=[.043,.051,.058],iron=[.178,.195,.211],rubber=[.019,.022,.024]
 const brass=[.391,.247,.103]
 // The runner and folded assembly slide down the centre shaft.
 function tube(r,y,h,tint,m=9,low=y,r2=r){
    surface(m,1,(u,t)=>{
       const a=u*PI*2,radius=r+t*(r2-r),x=sin(a)*radius,z=cos(a)*radius
       return vertex([x,y+h*t,z],[x,low+h*t,z],tint,0)
    },true)
 }
 tube(.0054,.013,.865,iron,10)
 tube(.0069,.041,.326,shaft,11)
 tube(.0075,.104,.014,iron,10)
 tube(.017,-.083,.152,rubber,14,-.083,.016)
 tube(.018,-.088,.008,brass,14)
 tube(.017,-.086,-.014,rubber,14,-.086,.001)
 tube(.017,.067,.009,iron,13)
 tube(.021,.596,.044,shaft,10,.243,.014)
 tube(.015,.625,.016,iron,10,.272)
 tube(.019,top-.014,.024,rubber,13,top-.014,.011)
 tube(.0058,top,.034,iron,10)
 tube(.008,top+.024,.019,shaft,10,top+.024,.001)
 function sheet(k,u,t,shrink=0){
    const r=.536*t*(1-.82*u*(1-u)*.245)
    const a=(k+u-.5)*PI*.25
    const drop=.048*t+.126*t*t+.015*t*t*t+.012*sin(u*PI)*t+shrink
    const open=[r*sin(a),top-drop,r*cos(a)]
    const length=hypot(r,drop)
    const fold=.008+t*(.023+.012*sin(u*PI*2+.94*t))
    const shut=[fold*sin(a),top-length,fold*cos(a)]
    return [open,shut]
 }
 // Rod section follows each folded endpoint, with its centre matching
 // the cloth edge at full opening. A narrow welt loses less light
 // than a full black crease painted over the seam.
 function rib(f,g,r,tint){
    const p1=new T.Vector3(),p2=new T.Vector3(),t=new T.Vector3()
    const coords=[[],[]]
    for(let j=0;j<2;j++){
       const direction=t.fromArray(g[j]).sub(p1.fromArray(f[j])).normalize()
       p1.set(0,0,1)
       if(Math.abs(direction.z)>.98)p1.set(1,0,0)
       p1.cross(direction).normalize().multiplyScalar(r)
       p2.crossVectors(direction,p1)
       coords[j]=[p1.clone(),p2.clone()]
    }
    surface(5,1,(u,v)=>{
        const point=j=>{
           const [p,q]=coords[j],a=u*2*PI
           return t.fromArray(v?g[j]:f[j]).addScaledVector(p,cos(a)).addScaledVector(q,sin(a)).toArray()
        }
        return vertex(point(0),point(1),tint,0)
    },true)
 }
 for(let k=0;k<8;k++){
   surface(6,7,(u,v)=>{
       const t=.018+.982*v,[a,b]=sheet(k,u,t)
       const seam=u===0||u===1?.724:1
       const shade=seam*(.842+.11*sin(PI*u)+.061*cos(k*3.918))*(1-.073*t)
       return vertex(a,b,[shade,shade,shade],1)
   })
   surface(6,1,(u,v)=>{
       const [a,b]=sheet(k,u,1,.0089*v)
       return vertex(a,b,v?[.317,.323,.338]:[.63,.646,.661],.713)
   })
   for(let j=0;j<4;j++)rib(sheet(k,0,j*.25,.0034),sheet(k,0,(j+1)*.25,.0034),.00231,shaft)
   const strut=sheet(k,0,.489,.0049)
   rib([[0,.622,0],[0,.259,0]],strut,.00269,iron)
   const pin=sheet(k,0,.985,.0036)
   rib(pin,sheet(k,0,1.012,.0032),.0043,rubber)
 }
 const g=new T.BufferGeometry()
 function attr(name,data,n){g.setAttribute(name,new T.Float32BufferAttribute(data,n))}
 attr('position',closed,3)
 g.setIndex(index)
 g.computeVertexNormals()
 g.setAttribute('shutNormal',g.attributes.normal)
 g.deleteAttribute('normal')
 g.setAttribute('shut',g.attributes.position)
 attr('position',position,3)
 attr('color',colour,3)
 attr('dye',dye,1)
 g.computeVertexNormals()
 g.setAttribute('state',new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage))
 return g
}
const header='attribute vec3 shut,shutNormal;attribute float dye;attribute vec4 state;\n'
const unfold=`
    vec3 splayed=position-vec3(0.,.884,0.);
    vec3 curled=shut-vec3(0.,.884,0.);
    vec3 span=mix(curled,splayed,state.w);
    float strand=mix(length(curled),length(splayed),state.w);
    float preserve=step(.116,length(splayed.xz));
    transformed=vec3(0.,.884,0.)+span*mix(1.,strand/max(.0001,length(span)),preserve);
`
export function umbrellas(scene,capacity){
 const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.397,metalness:.076,vertexColors:true})
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 const g=umbrellaGeometry(capacity)
 for(const m of [cloth,depth]){
    m.onBeforeCompile=s=>{
       s.vertexShader=header+s.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\n'+unfold)
       if(m===cloth)s.vertexShader=s.vertexShader
         .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=normalize(mix(shutNormal,normal,state.w));')
         .replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=mix(vec3(1.),state.rgb,dye);')
    }
 }
 const mesh=new T.InstancedMesh(g,cloth,capacity)
 mesh.name='Singapore • monsoon umbrellas';mesh.count=0
 mesh.castShadow=mesh.receiveShadow=true
 mesh.customDepthMaterial=depth
 mesh.frustumCulled=false;mesh.visible=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 return mesh
}
