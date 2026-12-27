import * as T from 'three'
import {joint,sides,pi,half} from '../../../src/models/actors/actors-model.js'
import {garment as piece} from '../../../src/models/actors/gear-tailor.js'
import {alloy,canvas,enamel,leather,lit,loft,pipe} from '../../../src/models/actors/rig-surfaces.js'

const belt=leather(0x262827),brass=alloy(0x9e8967),iron=alloy(0x3b4142),steel=alloy(0x8d969a)
const ivory=enamel(0x4f5655),amber=canvas(0x777669)

// A finite plume, integrated in the nozzle's local space. Layering hot
// and cold gas works from behind and on a banking side view. The visible
// edge never uses an alpha cutout, even when the engine idles.
function exhaust(pack){
 const fire=joint(pack,0,-.233,.061)
 fire.name='avatar-thrust'
 fire.visible=false
 const burn=new T.ShaderMaterial({
   uniforms:{clock:{value:0}},
   vertexShader:`varying vec3 q,eye;
   void main(){
     q=position;
     eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec3 q,eye;uniform float clock;
   void main(){
     vec3 ray=normalize(q-eye);
     float j=max(dot(ray.xz,ray.xz),.00001);
     float u=dot(q.xz,ray.xz);
     float reach=(-u+sqrt(max(0.,u*u-j*(dot(q.xz,q.xz)-.0196))))/j;
     float cap=ray.y<0.?(-.88-q.y)/min(-.00001,ray.y):(.01-q.y)/max(ray.y,.00001);
     float ds=clamp(min(reach,cap),0.,.92)/10.;
     vec3 light=vec3(0.);
     for(int i=0;i<10;i++){
       vec3 at=q+ray*(float(i)+.5)*ds;
       float h=-at.y;
       float t=h*30.-clock*17.;
       vec2 w=vec2(sin(t*.72+at.x*24.),cos(t*.49+at.z*29.))*.024*h;
       float radius=length(at.xz+w);
       float shock=.5+.5*sin(h*(42.-h*12.)+sin(clock*8.+h*6.)*.5);
       float ripple=1.+(.016+h*.25)*sin(t+at.x*44.)*cos(51.*at.z-t*.864);
       float u=radius/(.057+.016*shock)*ripple;
       float white=exp(-u*u*3.6)*exp(-h*6.)*(1.46-shock*.62);
       float flame=exp(-u*u*1.9)*exp(-h*3.2);
       float air=exp(-u*u)*exp(-h*2.8);
       light+=ds*vec3(white*32.+flame*2.,flame*26.+white*21.+air*3.,flame*39.+air*12.)*(1.-smoothstep(.52,.86,h));
     }
     gl_FragColor=vec4(light,1.);
     #include <colorspace_fragment>
   }`,
   transparent:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const jetGeometry=new T.CylinderGeometry(.14,.14,.89,18)
 jetGeometry.translate(0,-.435,0)
 for(const s of sides){
   const plume=new T.Mesh(jetGeometry,burn)
   plume.position.x=s*.131
   plume.rotation.z=s*.467
   plume.renderOrder=4
   fire.add(plume)
 }
 return {fire,burn,dispose(){jetGeometry.dispose();burn.dispose()}}
}
export function backpack(mat) {
 const pack=new T.Group()
 pack.position.set(0,.333,.189)
 pack.scale.set(.855,.91,.915)
 piece(pack,'pack',mat,({box,tube,bar,add})=>{
   box(belt,0,-.017,-.046,.357,.406,.122,.037)
   box(iron,0,-.022,.012,.294,.34,.1,.024)
   box(brass,0,.024,.075,.091,.244,.085,.024)
   box(iron,0,.024,.11,.069,.2,.028,.011)
   box(0x101820,0,.022,.124,.057,.167,.006,.003)
   for(let j=0;j<5;j++){
     box(lit(j<4?0x8cb1a3:0xab6a43),0,.079-j*.03,.127,.029,.009,.007)
     for(const s of sides)box(steel,.025*s,.079-j*.03,.128,.004,.002,.002)
   }
   for(const s of sides)for(const a of sides)tube(steel,s*.022,.024+a*.09,.125,.0035,.005,half,0,.0035,6)
   for(const s of sides){
     const x=s*.131,z=.061
     const nozzle=(h,r,d,c,b=r)=>tube(c,x,h,z,r,d,0,0,b,24)
     // Spun pressure vessel, shadows under the straps and the ferrules.
     add(loft([[.211,0],[.209,.024,.024,0,.57],[.202,.041,.041,0,.91],[.188,.059],[.169,.076],[.158,.081,.081,0,.76],[.153,.083,.083,0,.65],[.144,.086],[.135,.087],[.116,.087],[.113,.087,.087,0,.58],[.073,.087,.087,0,.68],[.065,.087],[-.06,.087],[-.069,.087,.087,0,.61],[-.126,.087,.087,0,.49],[-.136,.084]],32),ivory,x,0,z)
     nozzle(-.143,.083,.047,iron,.073)
     nozzle(-.169,.061,.031,steel,.052)
     nozzle(-.204,.051,.062,iron,.072)
     nozzle(-.231,.074,.01,steel)
     nozzle(-.236,.065,.004,0x10151c)
     nozzle(-.238,.047,.004,lit(0x224047))
     for(const y of [-.122,-.111,.109,.157])nozzle(y,.09,.009,iron)
     for(const y of [-.12,.112,.158])nozzle(y,.0906,.002,steel)
     for(const y of [-.088,.091]){
       nozzle(y,.089,.034,canvas(0x984127))
       for(const d of [-1,1])nozzle(y+.014*d,.0895,.0017,canvas(0xcc7553))
       box(iron,x,y,.15,.033,.041,.009,.003)
       box(steel,x,y,.155,.026,.029,.007,.002)
       tube(iron,x,y,.159,.008,.005,half,0,.008,6)
       box(steel,x,y,.162,.003,.011,.001,0,0,0,s*.41)
     }
     // Side rails bridge both bands. Mounting bolts follow the same
     // tangent plane so they remain seated from either shoulder view.
     const rail=(c,y,r,w,h,d)=>box(c,x+s*r*.8,y,z+r*.6,w,h,d,0,0,s*.9273)
     rail(iron,0,.088,.022,.204,.008)
     rail(steel,0,.092,.014,.197,.005)
     rail(0x1b2630,0,.095,.006,.14,.002)
     for(const y of [-.087,.09])rail(iron,y,.096,.01,.012,.004)
     for(let j=0;j<12;j++){
       const a=j*pi/6,h=Math.sin(a),k=Math.cos(a)
       bar(steel,[x+.053*h,-.18,z+.053*k],[x+.069*h,-.225,z+.069*k],.004,5)
     }
     for(let j=0;j<3;j++)nozzle(-.166+.007*j,.064,.003,belt)
     // Recessed controls, curved fuel hoses, forged collars and valves.
     const rim=leather(0x1a1e1d)
     box(rim,x,.004,.145,.069,.096,.008,.004)
     box(iron,x,.004,.149,.065,.091,.005,.003)
     box(rim,x,.016,.152,.057,.055,.003)
     if(s<0){
        tube(steel,x,.015,.156,.023,.01,half,0,.023,18)
        tube(iron,x,.015,.163,.019,.006,half,0,.019,14)
        box(brass,x,.015,.167,.027,.005,.003,0,0,0,-.597)
     }else{
        box(canvas(0xb7b39f),x,.016,.154,.048,.046,.002)
        box(canvas(0x9e5137),x,.032,.155,.043,.008,.002)
        for(let k=0;k<3;k++)box(iron,x-.003*k,.02-.008*k,.155,.039-.006*k,.004,.002)
     }
     for(let j=0;j<10;j++)box(amber,x+(j-4.5)*.005,-.023,.153,.001+.001*(j%3),.012,.002)
     box(steel,x,-.036,.153,.047,.002,.002)
     nozzle(.207,.033,.022,iron)
     nozzle(.217,.027,.014,brass)
     nozzle(.226,.021,.007,steel)
     const hose=[[s*.031,.128,.089],[s*.045,.172,.093],[s*.074,.221,.084],[x,.244,z],[x,.219,z]]
     pipe(add,canvas(0x28262b),hose,.012,20,9)
     const bend=new T.CatmullRomCurve3(hose.map(a=>new T.Vector3(...a)))
     for(let j=0;j<15;j++){
       const t=.076+.055*j
       const a=bend.getPointAt(t-.012),b=bend.getPointAt(t+.012)
       bar(j<2||j>12?steel:alloy(0x504e4b),a.toArray(),b.toArray(),j<2||j>12?.0155:.0128,9)
     }
     tube(iron,s*.031,-.107,.09,.013,.026)
     tube(steel,s*.031,-.117,.09,.014,.007)
     pipe(add,brass,[[s*.027,-.098,.089],[s*.031,-.163,.095],[s*.054,-.172,.079],[x,-.145,z]],.009,9)
   }
 })
 const exhaustRig=exhaust(pack)
 return {pack,...exhaustRig,dispose:exhaustRig.dispose}

}
