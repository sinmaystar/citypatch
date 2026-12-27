// Tourist outfit fittings. All accessories are merged into an instance's
// existing garment batch. The phone is a two-handed, separately posed prop.
const {sin,cos,PI}=Math
const ink=0,shirt=3,legs=4,bag=6,trim=7
const hue=(hex,q=1)=>[ink,q,hex],tint=(n,q)=>[n,q,0xffffff]
export function holidayWear(b,style){
 const {set,box,rod,loft,ell,surface,middle}=b
 const woman=style===18||style===20
 if(style===18||style===19){
    set(12)
    const black=hue(0x171c1e)
    box(hue(0x6b6e6a),0,0,0,.157,.077,.011)
    box(black,0,0,.0058,.154,.074,.003)
    box(hue(0x537686),0,0,.0077,.148,.067,.0011)
    box(hue(0x345561),0,-.015,.0084,.148,.039,.0006)
    box(hue(0x22272b),0,0,-.0056,.153,.073,.0015)
    box(hue(0x353a3e),.056,.016,-.008,.033,.034,.006)
    if(!middle){
       ell(hue(0xeaf4f2),-.058,0,.009,.008,.008,.001,10)
       for(const [x,y] of [[.048,.023],[.063,.009],[.048,.009]]){
          ell(hue(0x74787a),x,y,-.012,.007,.007,.003,9)
          ell(black,x,y,-.014,.005,.005,.003,10)
          ell(hue(0x7393a4),x-.002,y+.002,-.017,.002,.002,.001,6)
       }
       box(hue(0x9da4a5),.03,-.039,0,.023,.002,.006)
    }
 }
 if(style===18){
    set(1)
    const straw=hue(0xd6bd89),rim=hue(0xc7a975)
    loft(straw,[[.162,0],[.154,.051,.066],[.145,.075,.086],[.127,.088,.107],[.084,.092,.111],[.054,.098,.117],[.049,.148,.158],[.037,.167,.185],[.031,.171,.188],[.029,.166,.18],[.041,.089,.096]],0,0,.004,27)
    loft(bag,[[.083,.094,.113],[.077,.096,.115],[.059,.1,.118],[.055,.101,.118]],0,0,.004,23)
    loft(rim,[[.039,.167,.185],[.033,.173,.189],[.028,.17,.189],[.028,.161,.179]],0,0,.004,27)
 }
 if(style===19||style===21){
   set(0)
   const depth=b.front,shadow=tint(shirt,.728)
   const stripe=(c,x,y,width,h,lift,rows=6)=>{
      surface(c,middle?2:5,middle?3:rows,(u,t)=>{
         const X=x+width*(u-.5),Y=y+h*t
         return [X,Y,depth(X,Y)-lift,.875+.129*sin(PI*u)]
      },false)
   }
   stripe(shadow,0,.364,.023,.156,.003,11)
   stripe(tint(shirt,1.093),-.001,.367,.018,.151,.0046,11)
   for(const h of [.484,.433,.38]){
     const z=depth(0,h)-.0066
     ell(shadow,0,h,z,.0059,.0057,.002,8)
     ell(hue(0xd9d5bd),0,h+.0008,z-.0013,.0048,.0049,.0018,8)
   }
   // Curved button-down collar points, cut and draped to this shirt.
   // Turn the linen over the neckline and into the shirt. Without
   // an inside surface the sky shines between the neck and its collar.
   loft(tint(shirt,1.032),[
     [.523,.036,.039,0,.018,.42],[.551,.046,.053,0,.017,.53],
     [.561,.052,.059,0,.015,.71],[.563,.054,.061,0,.014,.99],
     [.563,.055,.062,0,.013,1.05],[.561,.056,.063,0,.012,.97],
     [.559,.058,.064,0,.011,.86],[.555,.059,.065,0,.01,.984],
     [.54,.068,.074,0,.006],[.526,.077,.079],[.517,.074,.074]
   ],0,0,0,25)
   for(const s of [-1,1]){
      for(const shade of [true,false]){
         surface(shade?shadow:tint(shirt,1.135),middle?3:7,middle?4:10,(u,t)=>{
            if(s<0)u=1-u
            const lo=.053+.003*u,hi=.011+.047*u
            const x=s*(lo+(hi-lo)*t+.004*sin(PI*t)*u)
            const y=.477+.041*u+(.067-.034*u)*t-(shade?.002:0)
            const top=-.082+.061*u
            const z=y>.517?depth(x,.517)*(1-Math.min(1,(y-.517)/.044))+top*Math.min(1,(y-.517)/.044):depth(x,y)
            const arc=.0075*sin(PI*t)+.006*(1-u)
            return [x,y,z-arc-(shade?.004:.006),.846+.167*sin(PI*u)]
         },false)
      }
   }
   if(style===21){
      stripe(shadow,.083,.29,.077,.091,.004)
      stripe(tint(shirt,1.062),.083,.292,.073,.087,.006)
      stripe(tint(shirt,1.18),.083,.366,.074,.013,.0076,3)
      for(let i=0;i<3;i++)stripe(i===0?hue(0xd0cdb5):tint(trim,.87),.07,.352-i*.006,.031,.005,.009,3)
   }
 }
 if(woman){
   set(0)
   for(const s of [-1,1]){
      rod(tint(shirt,1.068),[.055*s,.512,-.067],[.036*s,.492,-.093],.005,.005,6)
      rod(hue(0xe3c892),[.039*s,.494,-.093],[0,.451,-.119],.0016,.0016,4)
   }
   ell(hue(0xdab073),0,.449,-.119,.007,.01,.003,8)
   // Shoulder strap follows the bust and settles at the left hip.
   const seam=[]
   for(let i=0;i<23;i++){
      const t=i/22,x=.119-.234*t-.026*t*t,y=.499-.459*t
      const z=b.front(x,y)
      // Reach over the sleeve cap before crossing the back of the shirt.
      seam.push([x,y,Math.min(-.063-.014*Math.max(0,1-t*9),z-.0068)])
   }
   const n=seam.length
   surface(bag,4,n,(u,t,i,j)=>{
      const [x,y,z]=seam[n-1-j],xx=x+.029*(u-.5)
      return [xx,y,Math.min(z-.002,b.front(xx,y)-.008),.781+.214*sin(PI*u)]
   },false)
   for(let i=0;i<n-1;i++){
      const a=seam[i],q=seam[i+1]
      rod(tint(bag,.87),a,q,.005,.005,5)
   }
   const topEnd=seam[0],strap=[[.121,.511,-.069],[.122,.52,-.047],[.123,.524,-.019],
      [.124,.523,.017],[.123,.518,.045],[.121,.507,.069],[.117,.494,.092],[.088,.411,.124],
      [-.008,.274,.125],[-.113,.117,.107],[-.151,.038,.061],[-.172,.003,.012]]
   const bands=[[topEnd[0],topEnd[1]-.001,topEnd[2]-.002],...strap]
   surface(bag,3,bands.length,(u,t,i,j)=>{
     const [x,y,z]=bands[j]
     return [x+.029*(u-.5),y,z,.858+.142*sin(PI*u)]
   },false)
   if(!middle)for(const t of [.365,.379])rod(hue(0xc8ad75),
      [.119-.234*t-.026*t*t-.015,.499-.459*t,b.front(.119-.234*t-.026*t*t-.015,.499-.459*t)-.011],
      [.119-.234*t-.026*t*t+.015,.499-.459*t,b.front(.119-.234*t-.026*t*t+.015,.499-.459*t)-.011],.002,.002,5)
   loft(bag,[[.116,.016,.068],[.103,.048,.094],[.046,.058,.113],[-.023,.058,.108],[-.078,.047,.098],[-.088,.024,.073]],-.161,0,-.042,13,.652)
   box(tint(bag,1.134),-.196,.043,-.043,.047,.074,.181,0,0,.028)
   box(hue(0xcfa985),-.221,.013,-.037,.007,.014,.031)
   set(1)
   for(const s of [-1,1])ell(hue(0xc9a06a),s*.079,-.039,.004,.004,.009,.005,7)
 }
}
export function cycleHelmet({set,loft,rod,ell,surface,middle}){
  set(1)
  const rubber=hue(0x292e30),rim=hue(0xe4e0d3)
  const segments=24
  // The EPS liner sits underneath the hard shell on the same axis,
  // including at the peaks of the panoramic vents. Shared facet counts
  // keep the two rims concentric through a turn at both levels of detail.
  loft(rubber,[[.147,0],[.122,.071,.092],[.084,.089,.115],[.06,.095,.12],[.046,.094,.119],[.037,.098,.122],[.028,.091,.108]],0,0,.01,segments)
  loft(rim,[[.158,0],[.151,.055,.072],[.124,.079,.102],[.084,.097,.123],[.061,.101,.127],
     [.048,.099,.128],[.042,.097,.118],[.041,.095,.116]],0,0,.01,segments)
  for(const s of [-1,1]){
    for(const z of [-.051,.059])rod(rubber,[s*.087,.047,z],[s*.064,-.059,-.012],.0037,.0037,5)
    rod(rubber,[s*.064,-.059,-.012],[s*.024,-.107,-.036],.0047,.0047,5)
    ell(rubber,s*.067,-.055,-.012,.006,.008,.009,8)
    if(!middle){
       // A pair of swept channels above the brow plus a shorter air
       // inlet at each temple. Follow the shell rings all the way round.
       const rings=[[.151,.055,.072],[.124,.079,.102],[.084,.097,.123],[.061,.101,.127]]
       for(let k=0;k<3;k++)for(const end of [-1,1])surface(rubber,4,10,(u,t)=>{
          const a=Math.min(2.993,t*(k<2?2.93:2.321)+(k<2?.05:.634))
          const i=Math.floor(a),f=a-i
          const [y,rx,rz]=rings[i].map((v,j)=>v*(1-f)+rings[i+1][j]*f)
          const angle=(.22+.457*k+(.173-.025*k)*(k-1)*t)
                       +.181*s*end*(u-.5)*Math.pow(Math.max(0,sin(PI*t)),.48)
          return [s*(rx+.0013)*sin(angle),y+.00075,.01+end*(rz+.00143)*cos(angle)]
       },false)
    }
  }
}

// A tiny live exposure preview. Sample the projection palette and cue
// clock; rendering an extra world camera for each guest is unnecessary.
export function phoneScreen(shader,spectra){
 shader.uniforms.previewTone={value:spectra?.preview??new Float32Array(4)}
 shader.vertexShader='varying vec2 exposure;\n'+shader.vertexShader.replace('void main() {',`void main(){
    exposure=vec2(jointID.x==12.&&swatch==0.&&position.z>.0071?1.:0.,
       1.-step(.023,abs(instanceMatrix[3].y-1.151)));
 `)
 shader.fragmentShader='varying vec2 exposure; uniform vec4 previewTone;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(exposure.x>.981){
        vec2 p=rawGarment.xy*vec2(13.51,29.85);
        float t=previewTone.w;
        vec3 color=previewTone.rgb*exposure.y;
        float previewGain=min(1.,max(color.x,max(color.y,color.z))*1.5);
        float fade=1.-smoothstep(.023,.144,fwidth(p.x));
        float horizon=-.29;
        vec3 image=mix(vec3(.077,.129,.193),vec3(.018,.051,.074),step(p.y,horizon));
        float level=.28+.117*sin(floor(p.x*21.)*11.4);
        image*=mix(.382,1.,smoothstep(level-.03,level+.02,p.y));
        vec3 tint=mix(color,color.brg,.5+.45*cos(p.x*6.+.572*t));
        float rise=abs(p.y-horizon);
        float reflection=step(p.y,horizon);
        float jitter=.034*sin(62.*p.y+2.537*t)*reflection;
        float arch=0.;
        for(int i=0;i<7;i++){
           float k=float(i)-3.;
           float centre=k*.254+.043*cos(k*2.21+.849*t);
           float span=.22+.037*sin(3.41*k+.847*t);
           float x=(p.x+jitter-centre)/span;
           float curve=(.427+.191*cos(k*2.012+1.27*t))*(1.-x*x);
           float jet=abs(curve-rise);
           arch+=.531*exp(-jet*21.)+.235*exp(-abs(.873*curve-rise)*23.);
        }
        float fan=abs(cos((p.x+.031*t)*5.31)-rise*.68-.41);
        vec3 spray=tint*(.146*exp(-2.1*rise)+arch+.26*exp(-fan*36.));
        spray+=vec3(.627,.81,.946)*exp(-430.*p.x*p.x)*max(0.,.874-rise);
        float base=exp(-34.*rise);
        float lamps=step(.76,fract(p.x*32.34))*step(.634,fract(12.75*p.y))*
            step(p.y,level)*step(horizon,p.y);
        image=mix(image,image*.234+
            (spray+.544*base+.218*lamps*fade)*(1.-.737*reflection),previewGain);
        image*=1.-.784*step(.794,abs(p.x));
        vec2 meter=abs(p)/vec2(.137,.19);
        float corners=step(.614,min(meter.x,meter.y))*step(abs(max(meter.x,meter.y)-1.),.069);
        image+=fade*vec3(.46,.411,.172)*corners;
        image+=vec3(.619,.69,.78)*(1.-smoothstep(.196,.217,length((p-vec2(-.786,0.))*vec2(2.21,1.))));
        outgoingLight=image*.827+.063*outgoingLight;
    }
    #include <opaque_fragment>
 `)
}
