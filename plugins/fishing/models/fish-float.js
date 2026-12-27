import * as T from 'three'

// Turned balsa body, lacquer stripes, carbon stem and a stainless eyelet.
export function floatBody(scene){
 const black=0x232826,white=0xe1dfca,vermillion=0xe84c1b,amber=0xe5bc38
 const nodes=[
   [.001,-.142,black],[.005,-.141,black],[.005,-.071,black],
   [.008,-.068,black],[.011,-.052,black],[.025,-.031,black],
   [.031,-.016,black],[.032,-.006,black],[.032,-.005,white],
   [.032,.005,white],[.032,.006,vermillion],[.031,.019,vermillion],
   [.027,.036,vermillion],[.019,.052,vermillion],[.008,.063,vermillion],
   [.005,.067,black],[.0046,.077,black],[.0047,.078,amber],[.0047,.089,amber],
   [.0048,.09,black],[.0048,.096,black],[.0047,.097,white],[.0047,.112,white],
   [.0048,.113,black],[.0048,.119,black],[.0048,.12,vermillion],
   [.0049,.154,vermillion],[.0044,.156,vermillion],[.001,.157,vermillion]
 ]
 const geo=new T.LatheGeometry(nodes.map(([x,y])=>new T.Vector2(x,y)),21)
 const color=[]
 for(let i=0;i<geo.attributes.position.count;i++){
   const c=new T.Color(nodes[i%nodes.length][2])
   color.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 const shell=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,specular:0x958b7c,shininess:43}))
 const eye=new T.Mesh(new T.TorusGeometry(.006,.0013,6,15),new T.MeshPhongMaterial({color:0x59605c,shininess:49}))
 shell.add(eye);eye.position.set(.004,.101,0)
 scene.add(shell)
 return shell
}
export function floatEye(shell,time,yaw,f,tip){
 const age=f.age??1,k=Math.min(1,age/.574)
 if(!f.release)f.release=tip.clone()
 shell.position.lerpVectors(f.release,f.p,k)
 shell.position.y+=(f.stage===1?-.186:-.04)+.028*Math.sin(5*time)+3.647*k*(1-k)
 const tilt=.08*Math.sin(4.37*time)+.069*Math.sin(4.23*time+.913)+Math.max(0,.23*Math.sin((age-.574)*22)*Math.exp(-5*Math.max(0,age-.574)))
 shell.rotation.set(tilt+Math.sin(4.6*k)*(1-k),-yaw,Math.cos(2.43*time)*.139+(1-k)*1.33,'YXZ')
 return shell.localToWorld(new T.Vector3(.004,.102,0))
}
