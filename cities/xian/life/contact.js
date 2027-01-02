import * as T from 'three'
import {apronShadow} from '../tang/apron.js'
import {submit} from './instances.js'

const {sin,cos}=Math
const {smoothstep}=T.MathUtils

// One broad penumbra for the body and a pair of tighter marks anchored
// to the same heel and toe samples that pose the legs.
export function groundContact(scene,limit,u){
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
  const marks=new T.InstancedMesh(geometry,surface,limit*4)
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
    if(distance>219||a.role==='seated'||a.carried)return
    const strength=(1-smoothstep(distance,132,219))*(a.opacity??1)
    const {width,height,feet}=state
    if(a.role==='courier'){
      mark(a.x,a.y,a.z,-a.yaw,.55,1.37,0,.38*strength)
      return
    }
    const fall=a.responding?.fall
    if(fall){
      const shift=.26*fall*width
      mark(a.x-shift*sin(a.yaw),a.y,a.z+shift*cos(a.yaw),-a.yaw,
        .58*width,(.78+.76*fall)*width,0,(.29+.38*fall)*strength)
      return
    }
    const gradient=(feet[0].grade+feet[1].grade)*.5*height/width
    const far=smoothstep(distance,23,44)
    mark(a.x,a.y,a.z,-a.yaw,(.6+.17*far)*width,(.78+.176*far)*width,gradient,(.285+.139*far)*strength)
    // Outside the sharp shadow map the two feet project to a single contact.
    const sun=u?.sgLightDir?.value
    if(far&&sun?.y>.075&&!a.route?.deck?.indoor){
      const d=.648*height/Math.max(.29,sun.y)
      const dx=sun.x*d,dz=sun.z*d
      const weight=u.sgDirect.value*u.sgDay.value*far*strength
      mark(a.x-dx,a.y,a.z-dz,Math.atan2(dx,dz),.51*width,.37+Math.hypot(dx,dz)*1.38,0,.382*weight)
    }
    if(distance>=23)return
    const night=u?.sgNight?.value
    if(night>.02)apronShadow(a,state,night,strength,mark)
    for(const f of feet){
      const along=-.061*width,alpha=1-smoothstep(f.lift*height,0,.17)
      const slope=f.grade*height/width
      const y=a.y+f.height*height+slope*along
      mark(f.wx+along*sin(f.wy),y,f.wz+along*cos(f.wy),f.wy,
        width*(.162+.082*(1-alpha)),.328*width,slope,.61*strength*alpha*(1-smoothstep(distance,13,23)))
    }
  }
  function dispose(){
    marks.removeFromParent()
    marks.dispose()
    geometry.dispose()
    surface.dispose()
  }
  return {start(){marks.count=0},shadePerson,finish(){submit(marks)},dispose}
}
