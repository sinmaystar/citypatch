import {Lodge} from '../mandai/mandai-finish.js'
import {plate} from '../../../../src/models/materials/stone.js'
const materials=new WeakMap()
export const lawn=0x8ba451,walk=0xcac5b6,deck=0xd1ccc1,tape=0xfff4d7
export class Terrace extends Lodge{
 face(c,a,b,e,d,shade){
   super.face(c,a,b,e,d,shade)
   const t=c===0x405150?11:c===lawn?7:c===walk?8:c===deck?9:c===tape?10:0
   if(t)this.tags.fill(t,this.tags.length-(d?4:3))
 }
 put(root,name,shadow){
   const obj=super.put(root,name,shadow)
   if(!obj)return
   const sg=this.sg
   let m=materials.get(sg)
   if(!m){
      const parent=obj.material
      m=parent.clone()
      m.customProgramCacheKey=()=>'sg-terrace-lawn'
      m.onBeforeCompile=s=>{
        parent.onBeforeCompile(s)
        s.uniforms.sweptLawn={value:sg.rooftop?.lawn??plate('rock')}
        s.uniforms.sweptPavers={value:sg.rooftop?.pavers??plate('rock')}
        s.fragmentShader='uniform sampler2D sweptLawn,sweptPavers;\n'+
           s.fragmentShader.replace('if(mk<.5){',`if(mk>10.5){
              // Powder-coated steel lining along the exposed slab edge.
              // A broad diffuse lobe keeps its reflection softer than glass.
              float metalRib=splitPlank((lodgePoint.x+lodgePoint.z*.566)*2.335,.044);
              diffuseColor.rgb=vec3(.154,.182,.185)*(1.-.287*metalRib+.239*rock);
              diffuseColor.rgb+=vec3(.149)*smoothstep(.71,.96,abs(dot(normalize(lodgePoint-cameraPosition),normalize(lodgeN))));
           }else if(mk>9.5){
              totalEmissiveRadiance+=vec3(1.88,1.57,1.13)*sgNight;
           }else if(mk>8.5){
              vec2 d=mat2(.805459,.592654,-.592654,.805459)*(lodgePoint.xz+vec2(1274.,612.));
              float expansion=splitPlank((d.x-63.)*.2,.0038);
              float strip=splitPlank((d.y-56.219)*.421,.0028);
              float shimmer=texture2D(lodgeRock,d*.143).b-.485;
              diffuseColor.rgb*=(1.+rock*.562+shimmer*.228-max(strip,expansion)*.561)*wetShade;
           }else if(mk>7.5){
              vec3 surface=texture2D(sweptPavers,P*.347).rgb;
              diffuseColor.rgb=(diffuseColor.rgb*.39+surface*.664)*(1.+rock*.253)*wetShade;
           }else if(mk>6.5){
              vec3 leaf=texture2D(sweptLawn,lodgePoint.xz*.397).rgb;
              float streak=texture2D(lodgeRock,lodgePoint.xz*.034).b-.485;
              float mow=sin(dot(lodgePoint.xz,vec2(.812,-1.216)));
              diffuseColor.rgb=mix(vec3(.097,.227,.031),leaf*vec3(.726,1.072,.737),.535)
                       *(1.012+.31*rock+streak*.976+.043*mow)*wetShade;
           }else if(mk<.5){`).replace('if(mk>1.5&&mk<2.5',`vec2 court=mat2(.805455,.592655,-.592655,.805455)*(lodgePoint.xz+vec2(1274.,612.));
           if(court.x>-16.&&court.x<70.&&court.y>12.&&court.y<79.&&lodgePoint.y<8.8){
              float r=min(length((court-vec2(42.09,63.791))/vec2(2.851,1.238)),length((court-vec2(44.37,46.1))/vec2(2.18,1.651)));
              r=min(r,min(length((court-vec2(6.14,47.926))/vec2(1.784,1.204)),length((court-vec2(20.981,22.082))/vec2(1.784,1.204))));
              float foot=(1.-smoothstep(.975,1.24,r))*(1.-smoothstep(2.09,2.29,lodgePoint.y));
              float light=(.099+.176*max(0.,1.-abs(court.y-57.)*.048))*(.37+.63*max(0.,lodgeN.y));
              outgoingLight+=sgNight*vec3(1.,.913,.748)*light*(diffuseColor.rgb+.03);
              outgoingLight*=1.-foot*.536;
           }
           if(mk>1.5&&mk<2.5`)
      }
      materials.set(sg,m)
   }
   obj.material=m
   return obj
 }
}
