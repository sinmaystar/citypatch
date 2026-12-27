import * as T from 'three'
const {sin,cos,PI:pi,abs,max,min}=Math
const tau=pi*2
const {smoothstep}=T.MathUtils
const v=(...a)=>new T.Vector3(...a)
const c=new T.Color()
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

// 12 bytes per vertex. Positions are measured in 1/8192 m and the baked
// skin uses the two closest anatomical joints at every point.
export function unpack(encoded){
 const bytes=Uint8Array.from(atob(encoded),a=>a.charCodeAt(0)),data=new DataView(bytes.buffer)
 const count=data.getUint16(0,true)
 const P=[],C=[],J=[],W=[],K=[],I=[]
 for(let i=0,k=2;i<count;i++,k+=12){
    P.push(data.getInt16(k,true)/8192,data.getInt16(k+2,true)/8192,data.getInt16(k+4,true)/8192)
    c.setRGB(bytes[k+6]/255,bytes[k+7]/255,bytes[k+8]/255,T.SRGBColorSpace)
    C.push(c.r,c.g,c.b)
    J.push(bytes[k+9],bytes[k+10],0,0)
    const w=bytes[k+11]/255
    W.push(1-w,w,0,0)
    K.push(0)
 }
 for(let k=2+count*12;k<data.byteLength;k+=2)I.push(data.getUint16(k,true))
 return {P,C,J,W,K,I,count}
}
export function layers(store){
 const {P,C,J,W,K,I}=store
 const vertex=(p,tint,joint,kind=0,scale=1)=>{
    const k=P.length/3
    P.push(p.x,p.y,p.z)
    if(Array.isArray(tint))C.push(tint[0]*scale,tint[1]*scale,tint[2]*scale)
    else{
        c.setHex(tint).multiplyScalar(scale)
        C.push(c.r,c.g,c.b)
    }
    if(typeof joint==='number'){
       J.push(joint,0,0,0);W.push(1,0,0,0)
    }else{
       const i=joint[0]*4
       J.push(J[i],J[i+1],0,0);W.push(W[i],W[i+1],0,0)
    }
    K.push(kind)
    return k
 }
 function surface(col,joint,kind,n,m,point,closed=true,reverse=false){
    for(let i=0;i<=m;i++)for(let j=0;j<(closed?n:n+1);j++){
       const [p,a,b]=point(i/m,j/n,i,j)
       const k=vertex(p,b??col,joint,kind,a)
       const count=closed?n:n+1,l=j===n-1&&closed?k-n+1:k+1
       if(i&&(closed||j<n)){
         if(reverse)I.push(k-count,l,k,l,k-count,l-count)
         else I.push(k-count,k,l,l,l-count,k-count)
       }
    }
 }
 function oval(col,joint,kind,x,y,z,w,h=w,d=w,rx=0,rz=0,ry=0,n=11){
    const e=new T.Euler(rx,ry,rz),center=v(x,y,z)
    surface(col,joint,kind,n,max(5,Math.round(n*.61)),(u,t)=>{
       const a=t*tau,b=u*pi,r=sin(b)
       return [v(r*sin(a)*w,cos(b)*h,r*cos(a)*d).applyEuler(e).add(center),1-.16*u*u]
    })
 }
 function sweep(col,joint,kind,path,n=9,roughness=0){
    const pts=path.map(([x,y,z])=>v(x,y,z))
    const guide=v(1,0,0),side=v(),normal=v(),along=v()
    surface(col,joint,kind,n,pts.length-1,(u,t,i,j)=>{
       if(!j){
         along.subVectors(pts[min(pts.length-1,i+1)],pts[max(0,i-1)]).normalize()
         if(abs(along.dot(guide))>.966)guide.set(0,0,1)
         side.crossVectors(along,guide).normalize()
         normal.crossVectors(side,along).normalize()
       }
       const [,,,w,d=w,a=1]=path[i],ang=t*tau
       const bump=sin(ang*5+u*3.1)*.59+cos(ang*2-u*9)*.21+.2*cos(ang*3)
       const gain=1+bump*roughness
       return [pts[i].clone().addScaledVector(normal,sin(ang)*w*gain).addScaledVector(side,cos(ang)*d*gain),a*(1+.83*bump*roughness)]
    })
 }
 return {surface,vertex,oval,sweep}
}

export function geometry(store){
 const {P,C,J,W,K,I}=store
 const geo=new T.BufferGeometry()
 for(const [name,array,n] of [['position',P,3],['color',C,3],['skinWeight',W,4]])geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4))
 geo.setAttribute('coatType',new T.Uint8BufferAttribute(K,1))
 geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere()
 if(store.fuzz)geo.attributes.normal.array.set(store.fuzz.n,store.fuzz.first*3)
 return geo
}

// Hair ribbons only where a painted surface cannot carry the silhouette:
// the boar's spine, shoulders and cheeks, the stag's throat and hocks.
// Every lock inherits the skin at its root, preventing stretched flyaways.
export function bristles(store,{vertex},pig,stag,canine=false){
 const {P,C,J,W,I,count}=store
 const a=v(),b=v(),d=v(),n=v(),p=v(),l=v(),r=v(),tip=v(),flow=v(),edge=v(),axis=v()
 const rng=random(96653),tint=[0,0,0],weights=[0,0,0,0],indices=[0,0,0,0]
 const amount=I.length
 store.fuzz={first:P.length/3,n:[]}
 for(let i=0;i<amount;i+=3){
    const u=I[i],j=I[i+1],k=I[i+2]
    a.fromArray(P,u*3);b.fromArray(P,j*3);d.fromArray(P,k*3)
    p.copy(a).add(b).add(d).multiplyScalar(1/3)
    const {x,y,z}=p
    if(canine?y<.153||z<-.395:y<(pig?.301:.38)||z<(pig?-.816:-1.124))continue
    n.crossVectors(b.sub(a),d.sub(a))
    const area=n.length()*.5
    n.normalize()
    const ridge=pig?smoothstep(y,.628,.933)*smoothstep(-z,-.51,-.06)*(1-smoothstep(abs(x),.021,.18)):0
    const side=pig?smoothstep(-z,.237,.689)*(1-smoothstep(-z,.698,.792))*smoothstep(abs(x),.09,.179):0
    const ruff=canine?smoothstep(-z,.117,.271)*smoothstep(y,.271,.462)*(1-smoothstep(y,.573,.627)):pig?0:smoothstep(-z,.488,.859)*smoothstep(y,.927,1.244)*(1-smoothstep(y,1.51,1.724))*(stag?1:.613)*(1-smoothstep(-z,1.021,1.142))
    const edgeFur=min(1,1.25*abs(n.y)+.24*abs(n.z))
    const nHairs=Math.floor(area*(canine?1197+ruff*7957+edgeFur*1316:pig?1055+ridge*28684+side*7714+edgeFur*687:486+ruff*8300+edgeFur*646)+rng())
    for(let m=0;m<nHairs;m++){
       let f=rng(),h=rng()
       if(f+h>1){f=1-f;h=1-h}
       p.copy(a).addScaledVector(b,f).addScaledVector(d,h)
       const size=(canine?.009+.013*ruff:pig?.029+.071*ridge+.034*side:.018+.044*ruff)*(.41+.72*rng())
       const w=size*(.044+rng()*.054)
       flow.set((rng()-.5)*.349,.93*ridge-.629+.31*(rng()-.5),.87-.477*ruff+.166*(rng()-.5))
       const outward=.219+.51*ridge+.231*ruff+.218*rng()
       flow.addScaledVector(n,outward-flow.dot(n)).normalize()
       axis.set((rng()-.5),rng()-.5,rng()-.5).normalize()
       edge.crossVectors(n,flow).addScaledVector(axis,.722).normalize().multiplyScalar(w)
       p.addScaledVector(n,canine?-.0011:-.0032)
       l.copy(p).add(edge);r.copy(p).sub(edge)
       tip.copy(p).addScaledVector(flow,size)
       tip.y-=size*.093
       const idx=(f>h&&f>1-f-h?j:h>1-f-h?k:u)*3
       const tone=(.694+.68*rng())*(1-.371*ridge)
       for(let c=0;c<3;c++)tint[c]=C[idx+c]*tone
       // Collapse barycentric skinning into one four-index tuple. Common
       // cases involve only a single repeated torso or shoulder index.
       indices.fill(0);weights.fill(0)
       let used=0
       const push=(vtx,factor)=>{
          for(let c=0;c<2;c++){
             const value=W[vtx*4+c]*factor
             if(!value)continue
             const bone=J[vtx*4+c]
             let col=indices.indexOf(bone)
             if(col<0||col>=used){
                col=min(used++,3);indices[col]=bone
             }
             weights[col]+=value
          }
       }
       push(u,1-f-h);push(j,f);push(k,h)
       const first=vertex(l,tint,0,0,.818)
       vertex(r,tint,0,0,.835)
       vertex(tip,tint,0,0,1.103+rng()*.661)
       for(let h=0;h<3;h++){
          const v=(first+h)*4
          for(let c=0;c<4;c++){
             J[v+c]=indices[c];W[v+c]=weights[c]
          }
          store.fuzz.n.push(n.x,n.y,n.z)
       }
       I.push(first,first+1,first+2,first+2,first+1,first)
    }
 }
}
