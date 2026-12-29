import * as T from 'three'

const {sin,cos}=Math
const {smoothstep}=T.MathUtils

// One broad penumbra for the body and a pair of tighter marks anchored
// to the same heel and toe samples that pose the legs.
export function groundContact(scene,limit){
  const surface=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      varying vec2 point;
      varying float opacity;
      void main(){
        point=position.xz;
        opacity=instanceColor.r;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 point;
      varying float opacity;
      void main(){
        float falloff=max(0.,1.-dot(point,point));
        gl_FragColor=vec4(.009,.012,.02,opacity*falloff*falloff*falloff);
        #include <colorspace_fragment>
      }
    `
  })
  const geometry=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const marks=new T.InstancedMesh(geometry,surface,limit*3)
  marks.name='Shoe contact'
  marks.frustumCulled=false
  marks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  marks.count=0
  const m=new T.Matrix4(),shade=new T.Color()
  scene.add(marks)

  function mark(x,y,z,angle,radius,length,slope,alpha){
    m.makeRotationY(angle).scale(axis.set(radius,1,length))
    m.elements[9]=slope*length
    m.setPosition(x,y+.026,z)
    marks.setMatrixAt(marks.count,m)
    marks.setColorAt(marks.count++,shade.setRGB(alpha,0,0))
  }

  const axis=new T.Vector3()
  function shadePerson(a,state,distance){
    if(distance>49||a.role==='seated'||a.carried)return
    const strength=(1-smoothstep(distance,28,49))*(a.opacity??1)
    const {width,height,feet}=state
    if(a.role==='courier'){
      mark(a.x,a.y,a.z,-a.yaw,.55,1.37,0,.38*strength)
      return
    }
    const gradient=(feet[0].grade+feet[1].grade)*.5*height/width
    mark(a.x,a.y,a.z,-a.yaw,.6*width,.78*width,gradient,.285*strength)
    if(distance>=23)return
    for(const f of feet){
      const along=-.061*width,alpha=1-smoothstep(f.lift*height,0,.17)
      const slope=f.grade*height/width
      const y=a.y+f.height*height+slope*along
      mark(f.wx+along*sin(f.wy),y,f.wz+along*cos(f.wy),f.wy,
        width*(.162+.082*(1-alpha)),.328*width,slope,.61*strength*alpha*(1-smoothstep(distance,13,23)))
    }
  }
  function finish(){
    marks.visible=marks.count>0
    if(marks.visible){
      marks.instanceMatrix.needsUpdate=true
      marks.instanceColor.needsUpdate=true
    }
  }
  function dispose(){
    marks.removeFromParent()
    marks.dispose()
    geometry.dispose()
    surface.dispose()
  }
  return {start(){marks.count=0},shadePerson,finish,dispose}
}
