import {marineBody,marineSleeve,marineLeg} from './gear-marine.js'
import {twill} from '../../../src/models/actors/gear-weave.js'
import {piece,sides,half,pi} from '../../../src/models/actors/actors-model.js'
import {alloy,enamel,leather,canvas,lit,loft,pipe} from '../../../src/models/actors/rig-surfaces.js'
import {plate} from '../../../src/models/materials/stone.js'

// Sealed actuator housings, enamel over cast plate and recessed optics.
// All details remain in the joint mesh, including the lamps. The paint
// and brushed lip use the same sky reflection as the pilot's helmet.
const seal=0x101726,black=0x080f19,iron=alloy(0x273345),edge=alloy(0x8997a4)
const nickel=alloy(0x596978),bronze=alloy(0xb58147),hazard=enamel(0xf09628)
const beacon=lit(0xff183c),hot=lit(0xffc47c),glass=[0x280d23,5]
const shell=k=>enamel(k==='brute'?0x434945:k==='boss'?0x743b2a:0x4a5149)
const shadow=k=>enamel(k==='brute'?0x302d2a:0x382921)
export function guardFinish(shader){
  shader.uniforms.marineWeave={value:twill()}
  const sky=plate('sky'),wear=plate('basalt')
  if(wear)shader.uniforms.castTile={value:wear}
  if(sky)shader.uniforms.guardSky={value:sky}
  const vary='varying float coat; varying vec3 shellPos, shellNrm;\n'
  shader.vertexShader='attribute float finish;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n coat=finish; shellPos=position; shellNrm=normal;')
  shader.fragmentShader=vary+'uniform sampler2D marineWeave;\n'+(wear?'uniform sampler2D castTile;\n':'')+(sky?'uniform sampler2D guardSky;\n':'')+shader.fragmentShader
    .replace('#include <lights_phong_fragment>',`
      float lacquer=1.-step(.4,abs(coat-2.));
      float steel=1.-step(.4,abs(coat-3.));
      float glazing=1.-step(.4,abs(coat-5.));
      float lamp=1.-step(.4,abs(coat-6.));
      float fabric=1.-step(.4,abs(coat-1.));
      float camo=1.-step(.4,abs(coat-8.));
      float visor=1.-step(.4,abs(coat-9.));
      vec3 eye=normalize(vViewPosition);
      float rim=pow(1.-abs(clamp(dot(normal,eye),-1.,1.)),3.);
      float grain=sin(dot(shellPos,vec3(21.,1678.,-43.)));
      float detail=1.-smoothstep(.0006,.0036,length(fwidth(shellPos)));
      // Reuse the fine relief channel of the existing stone tile for the
      // cast grain. Object-space coordinates stay fixed to each plate.
      vec2 uvCast=vec2(shellPos.x+.47*shellPos.z,shellPos.y-.76*shellPos.z);
      float mottling=${wear?'texture2D(castTile,uvCast*1.66).b-.5':'0.'};
      vec4 yarn=texture2D(marineWeave,uvCast*7.53)-.502;
      float patches=1.51;
      if(camo>.5){
        // Keep the scale of the print stable across sleeves and crowns.
        // Blend the projection on the local normals, never the camera.
        vec3 weight=pow(abs(shellNrm),vec3(3.));
        weight/=max(.0001,weight.x+weight.y+weight.z);
        vec3 grid=(floor(shellPos*119.)+.5)/119.;
        vec3 uv=mix(grid,shellPos,.42+smoothstep(.002,.008,length(fwidth(shellPos)))*.58);
        vec3 printUV=uv*1.89;
        float dye=dot(weight,vec3(texture2D(marineWeave,printUV.zy,1.1).a,texture2D(marineWeave,printUV.xz,1.1).a,texture2D(marineWeave,printUV.xy,1.1).a))-.502;
        dye+=.39*(texture2D(marineWeave,uvCast*4.1,1.4).a-.502);
        patches=smoothstep(-.112,-.064,dye)+smoothstep(.026,.057,dye)+smoothstep(.1,.139,dye);
      }
      diffuseColor.rgb*=1.+camo*(patches-1.51)*.327+(fabric+camo)*(.47*yarn.b+.47*yarn.a);
      normal=normalize(normal+(fabric+camo)*.143*vec3(yarn.rg,0.));
      diffuseColor.rgb*=1.+detail*grain*(.068*steel+.029*lacquer)+mottling*(.58*steel+.79*lacquer);
      #include <lights_phong_fragment>
      material.specularShininess=19.+131.*visor+77.*lacquer+53.*steel+189.*glazing+47.*mottling*(steel+lacquer);
      material.specularColor=vec3(.011+.169*visor+.041*lacquer+.128*steel+.134*glazing);
    `)
    .replace('#include <opaque_fragment>',`
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float altitude=asin(clamp(ray.y,0.,1.))*.63661977;
      vec2 skyUV=vec2(atan(ray.x,-ray.z)*.159154943+.95216,altitude-.0293*sin(altitude*3.14159));
      vec3 sky=${sky?'texture2D(guardSky,skyUV,1.45-1.12*visor).rgb':'vec3(.45,.65,.91)'};
      vec3 env=mix(vec3(.033,.05,.092),sky,smoothstep(-.37,.42,ray.y));
      env+=vec3(.25,.232,.20)*(1.-smoothstep(.004,.089,abs(ray.y)));
      outgoingLight+=env*((.046+.32*rim)*lacquer+(.167+.32*rim)*steel+(.075+.4*rim)*glazing);
      vec3 lensEnv=mix(vec3(.031,.035,.043),sky,smoothstep(-.049,.074,ray.y));
      vec3 tint=mix(vec3(.239,.311,.254),vec3(.471,.294,.139),step(.076,diffuseColor.r));
      outgoingLight=mix(outgoingLight,outgoingLight*.283+lensEnv*tint*(.81+.94*rim),visor);
      outgoingLight+=(fabric+camo)*vec3(.056,.062,.07)*rim;
      outgoingLight+=lamp*diffuseColor.rgb*.743;
      #include <opaque_fragment>
    `)
}

// A stamped polygon with a folded return. The bevel is separate from the
// broad face, allowing a worn metal edge and a dark recessed seam.
function stamp({quad},paint,pts,z,depth,r=.86,lip=iron){
  const n=pts.length,mean=(k)=>pts.reduce((v,p)=>v+p[k],0)/n
  const x=mean(0),y=mean(1)
  const area=pts.reduce((v,[x,y],i)=>v+x*pts[(i+1)%n][1]-y*pts[(i+1)%n][0],0)
  if(area>0)pts=pts.slice().reverse()
  const face=pts.map(([u,v])=>[x+r*(u-x),y+r*(v-y),z])
  const rim=pts.map(([u,v])=>[u,v,z+depth*.33])
  const base=pts.map(([u,v])=>[u,v,z+depth])
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    quad(lip,face[i],rim[i],rim[j],face[j])
    quad(iron,rim[i],base[i],base[j],rim[j])
  }
  for(let i=1;i<n-1;i+=2)quad(paint,face[0],face[i],face[i+1],face[Math.min(n-1,i+2)])
}
function crest(b,kind){
  const {add,box,tube,bar}=b,paint=shell(kind),trim=kind==='boss'?hazard:edge
  add(loft([[.168,0],[.147,.165,.159],[.06,.207,.196],[-.066,.195,.174],[-.136,.154,.151],[-.181,.126,.113],[-.188,0]],16,.67),iron)
  add(loft([[.192,0],[.19,.113,.111],[.167,.176,.157],[.123,.208,.19],[.084,.218,.204,-.007],[.067,.214,.205,-.011],[.06,.184,.177]],20,.66),paint)
  add(loft([[.077,.219,.205,-.012],[.066,.222,.209,-.013],[.05,.213,.197,-.009]],20,.66),nickel)
  stamp(b,seal,[[-.215,.087],[.215,.087],[.207,-.012],[.136,-.063],[-.136,-.063],[-.207,-.012]],-.222,.086,.93,nickel)
  stamp(b,glass,[[-.204,.063],[.204,.063],[.188,-.009],[.104,-.039],[-.104,-.039],[-.188,-.009]],-.228,.026,.94,black)
  stamp(b,paint,[[-.206,.118],[.206,.118],[.211,.076],[.049,.049],[-.049,.049],[-.211,.076]],-.226,.064,.93,shadow(kind))
  box(iron,0,.117,-.211,.099,.039,.038)
  for(let i=-1;i<=1;i++)box(bronze,i*.023,.118,-.232,.014,.021,.009)
  // Raised centre rail above the optical housing.
  for(const s of sides){
    const x=s*.038
    bar(nickel,[x,.117,-.187],[x,.167,-.154],.008,6)
    bar(iron,[x,.167,-.154],[x,.193,-.115],.008,6)
    bar(iron,[x,.193,-.115],[x,.194,.108],.008,6)
    for(let j=0;j<2;j++)box(iron,s*.119,.157,.07+j*.032,.067,.018,.019,0,0,0,-s*.295)
  }
  box(shadow(kind),0,.193,-.008,.069,.009,.214)
  for(let j=0;j<4;j++)box(nickel,0,.199,-.086+j*.033,.059,.005,.012)
  // Slanted red optical bar, with a concentric gimbal and a deep aperture.
  for(const s of sides){
    box(beacon,s*.107,.013,-.232,.136,.024,.012,0,0,0,s*.128)
    box(lit(0xff694a),s*.102,.016,-.239,.113,.006,.004,0,0,0,s*.128)
    for(let i=0;i<2;i++)tube(edge,s*(.165-i*.019),.099,-.229,.005,.008,half,0,.005,6)
  }
  for(const [c,r,d] of [[black,.058,.243],[nickel,.051,.248],[bronze,.045,.251],[black,.039,.253],[beacon,.033,.256],[hot,.021,.26]]){
    tube(c,0,.006,-d,r,.012,half,0,r,16)
  }
  stamp(b,iron,[[-.102,-.057],[.102,-.057],[.096,-.139],[.05,-.174],[-.05,-.174],[-.096,-.139]],-.214,.084,.9,nickel)
  for(let j=-2;j<=2;j++){
    const depth=.076-.009*Math.abs(j)
    box(black,.032*j,-.108,-.218,.019,depth,.01)
    box(nickel,.032*j,-.073-.005*Math.abs(j),-.224,.019,.005,.005)
  }
  for(const s of sides){
    stamp(b,shadow(kind),[[.095,-.055],[.187,-.025],[.182,-.101],[.105,-.146]].map(([x,y])=>[x*s,y]),-.194,.081,.84,paint)
    bar(nickel,[s*.12,-.115,-.197],[s*.165,-.08,-.196],.007,6)
    for(const [c,x,r,w] of [[seal,.196,.105,.054],[nickel,.224,.093,.019],[iron,.238,.079,.018],[shadow(kind),.249,.066,.016],[beacon,.26,.031,.009],[black,.267,.017,.008]]){
      tube(c,s*x,-.024,.028,r,w,0,half,r,14)
    }
    for(let j=0;j<6;j++){
      const a=j*pi/3
      tube(edge,s*.259,-.024+.053*Math.cos(a),.028+.053*Math.sin(a),.006,.008,0,half,.006,6)
    }
    if(kind!=='gunner'){
      bar(iron,[s*.165,.061,.061],[s*.235,.151,.004],.044,8,.069)
      bar(trim,[s*.223,.135,.019],[s*.286,.224,-.059],.013,8,.048)
      bar(hazard,[s*.234,.151,.005],[s*.243,.164,-.005],.04,8,.044)
    }
    for(let j=0;j<3;j++)box(black,s*.103,.032*j-.043,.182,.082,.014,.014)
  }
}
export function guardBody(body,head,mat,kind){
  if(kind!=='boss')return marineBody(body,head,mat,kind)
  const paint=shell(kind),dark=shadow(kind),heavy=kind!=='gunner'
  piece(head,kind+'-mask',mat,b=>crest(b,kind))
  piece(body,kind+'-harness',mat,b=>{
    const {add,box,tube,bar}=b
    add(loft([[.612,.158,.149],[.549,.284,.192],[.392,.303,.192],[.23,.223,.145],[.154,.165,.123],[.038,.211,.148],[.015,0]],14,.69),seal)
    for(let j=0;j<4;j++)tube(j===3?nickel:iron,0,.124+j*.036,0,.191+.007*j,.023,0,0,.177+.007*j,10)
    box(iron,0,.073,0,.496,.134,.338,.032)
    box(dark,0,.072,-.141,.267,.095,.087,.023)
    box(nickel,0,.076,-.189,.083,.052,.02)
    for(const s of sides){
      for(let j=0;j<3;j++)box(bronze,s*(.154+.023*j),.076,-.167,.011,.064,.011,0,0,0,-.228)
      const xy=pts=>pts.map(([x,y])=>[x*s,y])
      stamp(b,paint,xy([[.017,.518],[.201,.578],[.315,.496],[.273,.31],[.132,.254],[.027,.332]]),-.238,.123,.91,dark)
      stamp(b,nickel,xy([[.051,.531],[.193,.587],[.282,.541],[.259,.519],[.202,.545],[.052,.51]]),-.232,.078,.9,iron)
      for(let j=0;j<3;j++)box(iron,s*.21,.36+j*.031,-.242,.087,.015,.012,0,0,0,s*.166)
      for(const [x,y] of [[.246,.47],[.143,.298]])tube(edge,x*s,y,-.245,.009,.016,half,0,.009,6)
      bar(iron,[s*.17,.105,-.084],[s*.244,.288,-.11],.044,8)
      bar(edge,[s*.212,.182,-.111],[s*.259,.295,-.122],.019,8)
      if(heavy){
        box(dark,s*.322,.538,.047,.236,.265,.417,.043,0,0,-s*.22)
        for(let j=-1;j<=1;j++)box(iron,s*.358,.654,.049+j*.084,.137,.04,.049,0,0,0,-s*.22)
        if(kind==='boss')bar(hazard,[s*.347,.57,.16],[s*.502,.797,.247],.008,6,.087)
      }
      box(dark,s*.172,.43,.197,.137,.332,.146,.021)
      box(nickel,s*.173,.513,.273,.091,.043,.019)
    }
    // Interlocking diamond bezel around the vulnerable power unit.
    for(const [c,w,z] of [[iron,.199,.23],[edge,.172,.25],[black,.148,.261],[beacon,.112,.271],[lit(0xff5132),.081,.279]]){
      box(c,0,.383,-z,w,w,.022,0,0,0,pi/4)
    }
    for(const s of sides)for(const t of sides)tube(nickel,s*.074,.383+t*.041,-.277,.006,.008,half,0,.006,6)
    box(iron,0,.383,-.294,.051,.051,.011,0,0,0,pi/4)
    box(hot,0,.383,-.303,.028,.028,.009,0,0,0,pi/4)
    box(iron,0,.443,.23,.291,.321,.16,.035)
    box(black,0,.45,.314,.244,.264,.018)
    for(let j=0;j<6;j++)box(j===1?beacon:nickel,0,.552-j*.041,.326,.213,.014,.022,0,-.24)
  })
}

export function guardArm({shoulder,elbow,side:s},mat,kind){
  const paint=shell(kind),dark=shadow(kind),heavy=kind!=='gunner'
  if(kind!=='boss'){
    marineSleeve({shoulder,elbow,side:s},mat,kind)
    if(kind!=='brute')return
  }else piece(shoulder,kind+'-upper'+s,mat,({add,box,tube})=>{
    const w=heavy?.174:.142
    tube(iron,0,-.156,0,.101,.282,0,0,.081,10)
    add(loft([[.092,0],[.083,w*.72,.114],[.041,w,.144],[-.085,w,.156],[-.137,w*.88,.145],[-.142,0]],12,.65),paint)
    add(loft([[-.111,w*.962,.154],[-.126,w*.951,.152],[-.15,w*.934,.144]],12,.65),nickel)
    for(let j=0;j<3;j++)box(hazard,s*w,.01,.063*(j-1),.012,.071,.032,0,.41)
    tube(nickel,0,-.206,0,.095,.041,0,0,.092,10)
  })
  piece(elbow,kind+'-lower'+s,mat,({add,box,tube})=>{
    const brute=kind==='brute'
    const iron=alloy(brute?0x3e4240:0x273345),nickel=alloy(brute?0x59605d:0x596978)
    const edge=alloy(brute?0x63655f:0x8997a4),hazard=enamel(brute?0x994429:0xf09628)
    const bronze=alloy(brute?0x847054:0xb58147),black=brute?leather(0x171c1b):0x080f19,seal=brute?leather(0x292c29):0x101726
    const r=kind==='brute'?.106:heavy?.14:.094
    // Coaxial brake, rotating arm sleeve and a suspended wrist.
    if(brute){
      add(loft([[.084,0],[.06,.068,.065],[.037,.089,.081],[.008,.093,.091],
        [-.021,.095,.089,.003,.87,.004],[-.056,.094,.092,-.003,1,.006],[-.083,.092,.087],[-.093,.073,.077]],14,.854),canvas(0x353830))
      tube(iron,s*.084,-.02,0,r*.71,.031,0,half,r*.71,16)
      for(const k of [-1,1])pipe(add,black,[[k*.032,-.019,.08],[k*.037,-.083,.115],[k*.029,-.165,.109],[k*.023,-.195,.086]],.006,8,6)
      add(loft([[-.202,.069],[-.232,.083],[-.238,.086],[-.243,.073, .073,0,.67],
        [-.251,.09],[-.261,.088],[-.267,.079]],16,.721),leather(0x232725))
    }else tube(iron,0,-.02,0,r*.84,r*1.78,0,half,r*.84,12)
    tube(nickel,s*r*.914,-.02,0,r*.644,.031,0,half,r*.644,10)
    tube(black,s*r*1.04,-.02,0,r*.408,.018,0,half,r*.408,10)
    tube(bronze,s*r*1.127,-.02,0,r*.269,.017,0,half,r*.269,6)
    tube(iron,s*r*1.185,-.02,0,r*.128,.009,0,half,r*.128,6)
    for(let j=0;j<6;j++){
      const a=j*pi/3
      tube(edge,s*(r*.914+.017),-.02+r*.535*Math.cos(a),r*.535*Math.sin(a),.007,.008,0,half,.007,6)
    }
    tube(seal,0,-.164,0,r*.84,.246,0,0,r*.707)
    add(loft([[-.04,r*.766],[-.056,r],[-.081,r*1.061],[-.172,r*.997],[-.191,r*.88]],12,.8),paint)
    tube(iron,0,-.207,0,r*.989,.063,0,0,r*.873)
    tube(edge,0,-.198,0,r,.017,0,0,r)
    tube(hazard,0,-.225,0,r*.932,.009,0,0,r*.924)
    for(let j=-1;j<=1;j++)box(iron,j*r*.382,-.123,-r*.98,r*.134,.069,.016,0,-.09)
    // The knuckles are individual striking pads with recessed joints.
    box(dark,0,-.312,.006,r*1.626,.143,r*1.715,.027)
    box(paint,s*.073*r,-.313,.483*r,r*1.54,.145,r*.936,.02)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*r*.397,y=-.378+.009*Math.abs(j-1)
      box(iron,x,y,-.145*r,r*.377,.057,r*1.313,.012)
      box(nickel,x,y-.028,-.247*r,r*.313,.012,r*.738)
      box(edge,x,-.323,-.856*r,r*.359,.076,.031,.007)
      for(const q of sides)box(iron,x,y-.035,(-.247+q*.223)*r,r*.249,.004,.007)
      box(nickel,x,-.324,-.856*r-.017,r*.286,.01,.006)
    }
    box(paint,-s*r*.739,-.32,-.45*r,r*.453,.122,r*.894,.018,-.45,0,s*.256)
    for(let i=0;i<2;i++)box(hazard,s*r*.601,-.295-i*.037,r*.972,r*.368,.019,.011)
  })
}

export function guardLeg({thigh,shin,boot,side:s},mat,kind){
  if(kind!=='boss')return marineLeg({thigh,shin,boot,side:s},mat,kind)
  const paint=shell(kind),dark=shadow(kind)
  piece(thigh,kind+'-thigh'+s,mat,({add,box,tube})=>{
    tube(seal,0,-.197,0,.128,.376,0,0,.092,10)
    tube(iron,0,-.053,0,.119,.236,0,half,.119,12)
    add(loft([[-.108,.106,.105],[-.132,.133,.135],[-.218,.127,.126],[-.257,.111,.119],[-.264,.102,.104]],12,.69),dark)
    tube(nickel,0,-.251,0,.119,.021,0,0,.111,12)
    box(paint,.092*s,-.184,.022,.099,.182,.174,.019)
    box(iron,.136*s,-.13,.015,.024,.038,.126)
    box(iron,0,-.179,-.13,.115,.089,.021,.009)
    for(let j=0;j<3;j++)box(nickel,0,-.157-j*.022,-.142,.086,.009,.011)
    for(let j=0;j<2;j++)box(hazard,.143*s,-.185-j*.035,.024,.008,.017,.091,0,-.13)
    tube(iron,0,-.317,0,.106,.061,0,0,.099,10)
    tube(nickel,0,-.304,0,.108,.019,0,0,.107,10)
    tube(iron,0,-.377,0,.089,.201,0,half,.089,10)
    tube(edge,s*.104,-.38,0,.055,.014,0,half,.055,8)
  })
  piece(shin,kind+'-shin',mat,b=>{
    const {box,tube,bar}=b
    tube(iron,0,-.132,0,.085,.325,0,0,.059)
    stamp(b,paint,[[-.084,.052],[.084,.052],[.098,-.032],[.053,-.107],[-.053,-.107],[-.098,-.032]],-.13,.087,.84,dark)
    box(iron,0,-.034,-.132,.121,.045,.012)
    box(hazard,0,-.034,-.139,.085,.012,.005)
    for(const s of sides)tube(edge,s*.061,.016,-.132,.007,.008,half,0,.007,6)
    for(const s of sides)bar(edge,[s*.065,-.077,.048],[s*.065,-.244,.048],.016,7)
    tube(seal,0,-.301,0,.107,.211,0,0,.077)
    tube(paint,0,-.261,0,.105,.122,0,0,.096)
    tube(nickel,0,-.188,0,.109,.026,0,0,.106)
    tube(iron,0,-.351,0,.091,.041)
    box(dark,0,-.257,-.103,.083,.123,.027,.011)
    for(let j=0;j<3;j++)box(iron,0,-.228-j*.028,-.118,.061,.013,.009)
  })
  piece(boot,kind+'-foot',mat,({box})=>{
    box(iron,0,-.023,-.052,.194,.14,.318,.043)
    box(seal,0,-.092,-.052,.2,.054,.33,.019)
    box(nickel,0,-.029,-.159,.199,.083,.108,.021)
    box(dark,0,-.011,-.072,.184,.111,.123,.012)
    for(const s of sides)box(iron,s*.047,-.04,-.212,.042,.015,.005)
    for(let i=0;i<3;i++)box(iron,0,.043,-.1+i*.036,.146,.014,.016)
  })
}
