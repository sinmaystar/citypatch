import * as T from 'three'

const {PI,sin,cos}=Math
const {smoothstep}=T.MathUtils
const matrix=new T.Matrix4(),params=new T.Color()
const ramp=new T.Vector3()

// One batch draws both depressions and contact shadows. The halves of the
// hoof are separately tapered. Boars also leave the two small rear marks.
function material(){
 return new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3,
    vertexShader:`
       varying vec2 st;
       varying vec3 style;
       void main(){
          style=instanceColor;
          st=uv*2.-1.;
          gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
       }
    `,
    fragmentShader:`
       varying vec2 st;
       varying vec3 style;
       void main(){
          vec2 p=st;
          if(style.x<.5){
             float shadow=max(0.,1.-dot(st,st));
             gl_FragColor=vec4(.009,.013,.014,shadow*shadow*style.y);
          }else{
             float wide=step(1.5,style.x);
             p.x=abs(p.x);
             p.x-=.27-.062*p.y+.12*wide*p.y;
             p.y+=.037-.166*wide;
             p.x*=1.+(.295-.138*wide)*p.y;
             float hoof=length(p/vec2(.221+.042*wide,.762-.142*wide));
             float toe=length((vec2(abs(st.x),st.y)-vec2(.483,-.648))/vec2(.112,.133));
             float noise=.024*sin(st.x*41.+style.z)*sin(st.y*33.);
             float d=mix(hoof,min(hoof,toe),wide)+noise;
             float aa=min(.39,.027+.74*fwidth(d));
             float dark=1.-smoothstep(.79-aa,.91+aa,d);
             float ridge=1.-smoothstep(.97-aa,1.145+aa,d);
             vec3 col=mix(vec3(.231,.162,.079),vec3(.019,.011,.007),dark);
             float alpha=mix(.47,.924,dark)*ridge*style.y;
             gl_FragColor=vec4(col,alpha);
          }
          #include <colorspace_fragment>
       }
    `
 })
}
function align(terrain,p,step){
 const y=p.y
 ramp.set((terrain.surface(p.x+step,p.z)-terrain.surface(p.x-step,p.z))/(step*2),
    y,(terrain.surface(p.x,p.z+step)-terrain.surface(p.x,p.z-step))/(step*2))
 return ramp
}
function groundMatrix({x,z},normal,yaw,w,d,bias){
 const a=cos(yaw),b=sin(yaw)
 const sx=w*(a*normal.x+b*normal.z),sz=d*(-b*normal.x+a*normal.z)
 return matrix.set(a*w,0,-b*d,x,sx,1,sz,normal.y+bias,b*w,0,a*d,z,0,0,0,1)
}
function imprint(terrain,m){
 const u=[]
 for(let i=-1;i<=1;i+=2){
    const scale=m.a.scale*(m.a.pig?1.091:1)
    const side=(m.step%2?-1:1)*i
    const x=m.p.x+.119*side*cos(m.yaw)+.221*i*sin(m.yaw)
    const z=m.p.z+.119*side*sin(m.yaw)-.221*i*cos(m.yaw)
    const p={x,z,y:terrain.surface(x,z)}
    const yaw=m.yaw+side*.097+.027*sin(z*3.1)
    u.push(groundMatrix(p,align(terrain,p,.104),yaw,.094*scale,.103*scale,.014).clone())
 }
 return u
}
export function trackRenderer(stage,terrain){
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI*.5),material(),104)
 mesh.name='Wildlife • hoof impressions and contact'
 mesh.visible=mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 stage.add(mesh)
 function emit(mat,id,alpha,phase){
    const index=mesh.count++
    mesh.setColorAt(index,params.setRGB(id,alpha,phase))
    mesh.setMatrixAt(index,mat)
 }
 function paint(animals,marks,player,time){
   mesh.count=0
   if(animals){
     for(const a of animals)if(a.active&&a.d<73){
        const w=a.pig?.623:.67,d=a.pig?1.164:1.48
        const shadow=groundMatrix(a.p,align(terrain,a.p,.453),a.yaw,w*a.scale,d*a.scale,.026)
        emit(shadow,0,.457,0)
     }
     for(const m of marks){
        const a=m.p.distanceTo(player)
        if(a>20||a<.143)continue
        const fade=(1-smoothstep(time-m.born,62,85))*(1-smoothstep(a,12,20))
        if(fade<.008)continue
        m.prints??=imprint(terrain,m)
        for(const mat of m.prints)emit(mat,m.a.pig?2:1,fade,m.step)
     }
   }
   mesh.visible=!!mesh.count
   if(mesh.visible)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 }
 return {paint,dispose(){
   stage.remove(mesh)
   mesh.dispose()
   mesh.geometry.dispose()
   mesh.material.dispose()
 }}
}
