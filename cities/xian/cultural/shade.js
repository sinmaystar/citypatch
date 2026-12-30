import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial} from 'three'
import {face,position} from '../heritage/layout.js'

// Ground the close details in both lighting modes. These contact patches
// follow the actual flooring, including the raised thresholds at the shops.
const material=new ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
    attribute float strength;
    varying vec2 spot;
    varying float depth;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      depth=strength*(1.-smoothstep(71.,159.,length(p.xyz)));
      spot=uv;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec2 spot;
    varying float depth;
    void main(){
      vec2 r=spot*spot;
      float a=1.-smoothstep(.041,1.,dot(r,r));
      gl_FragColor=vec4(.026,.019,.013,a*depth);
    }`
})

export function contacts(root,data,sites){
  const points=[],index=[],uv=[],strength=[]
  for(const s of sites){
    const f=face(s,0)
    function patch(x,z,w,d,opacity=.26,y){
      const start=strength.length
      for(const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
        const [u,v]=position(f,x+a*w,z+b*d)
        points.push(u,(y??data.surface(u,v))+.018,v)
        uv.push(a,b)
        strength.push(opacity)
      }
      index.push(start,start+1,start+2,start,start+2,start+3)
    }
    const {kind,w,d,y}=s
    switch(kind){
      case 'parked':
        patch(0,0,w*.704,d*1.181,.349,y)
        break
      case 'lion':case 'marker':case 'founder':
      case 'hitchingPost':case 'tablet':case 'desk':case 'well':case 'censer':
      case 'turtle':case 'buddha':case 'bell':case 'filial':case 'horse':
        patch(0,0,w*1.41,d*1.58,.331,y)
        break
      case 'shop':
        patch(0,d+.731,w*1.244,s.awning?1.321:.882,s.awning?.36:.256)
        if(!s.shut){
          patch(s.counter,s.counterZ,w*.432,.917,.233,y)
          patch(0,d-s.bay+.421,w*1.131,.536,.351,y)
          if(s.table)patch(s.table.x,s.table.z,.674,1.247,.294,y)
          if(s.studio)for(const u of s.cases)patch(u,d-.143,.553,.487,.329,y)
        }
        break
      case 'hall':
        for(const x of s.row){
          patch(x,s.col,.477,.482,.313,y)
          patch(x,-s.col,.477,.482,.313,y)
        }
        for(const a of [-1,1])patch(0,a*(d+1.022),w*1.171,.96,.194)
        break
      case 'arch':
        for(const x of s.posts??[])patch(x,0,.86,1.024,.397)
        break
      case 'pavilion':
        for(const [x,z] of s.posts)patch(x,z,.551,.562,.368,y)
        break
      case 'lamp':case 'sign':case 'bollard':case 'pot':case 'noParking':
        patch(0,0,.416,.433)
        break
      case 'parasol':case 'sconce':case 'pail':case 'railPlanter':case 'kerbPost':
      case 'sealBooth':case 'curbstone':case 'bins':case 'cone':
      case 'chair':case 'cart':case 'tea':case 'easel':case 'cycle':case 'pit':case 'bed':
        patch(0,0,w*1.522,d*1.833,kind==='cycle'?.338:.264)
        break
    }
  }
  if(!points.length)return
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('strength',new Float32BufferAttribute(strength,1))
  g.setIndex(index)
  const mesh=new Mesh(g,material)
  mesh.name='Stone and wood contact shade'
  root.add(mesh)
}
