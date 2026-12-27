import * as T from 'three'
import {orchardPlan} from './orchard-plan.js'
import {X,Z} from './orchard-kit.js'
import {blockUniforms,blockVertex,blockWorld,blockFragment} from '../buildings/glass.js'
import {canopyShade} from '../plants/flora-shade.js'
import {weatherUniforms} from '../../render/weather.js'
function finish(sg,pane=false){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:pane,depthWrite:!pane,forceSinglePass:true})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>pane?'orchard-shop-02':'orchard-plaster-02'
 m.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.vertexShader=blockVertex+'attribute vec3 store; varying vec3 storeUV,storeN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstoreUV=store;storeN=normal;\n'+blockWorld)
   const retail=pane?1:0
   s.fragmentShader=blockFragment+`
    varying vec3 storeUV,storeN;
    float grout(float u,float r,float a){
       float q=abs(fract(u+.5)-.5);
       a=clamp(a*.586,.00001,.5);
       return (1.-smoothstep(max(.0,r-a),r+a,q))*min(1.,r/a);
    }
   `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=worldBlock,N=normalize(storeN),E=normalize(cameraPosition-p);
    float mode=storeUV.z,d=length(cameraPosition-p);
    vec2 uv=storeUV.xy;
    vec2 dd=fwidth(uv);
    vec2 rel=p.xz-vec2(-5935.640477,-3510.737622);
    vec2 st=mat2(.901957344,-.431825138,.431825138,.901957344)*rel;
    vec2 coord=abs(N.y)>.716?st:vec2(dot(vec2(N.z,-N.x),rel),p.y);
    vec3 dye=diffuseColor.rgb;
    float afterDark=.0;
    if(abs(mode-1.)<.49){
      vec2 r=fract(uv);
      vec2 b=floor(uv);
      float frame=max(grout(uv.x,.018,dd.x),grout(uv.y,.024,dd.y));
      float a=lot(b+floor(p.xz*.02)),lit=lot(b.yx+71.21);
      float mask=smoothstep(.593,.733,lit);
      vec3 ray=reflect(-E,N);
      vec3 env=reflectedGlazing(ray,p,d,a);
      float grazing=pow(1.-abs(dot(N,E)),3.13);
      float blinds=(1.-smoothstep(.716,.774,r.y))*smoothstep(.59,.66,a);
      float metal=.049+grazing*.381;
      vec3 interior=dye*vec3(.591,.658,.636)*(.221+.351*a+.467*blinds);
      interior+=vec3(.243,.174,.086)*mask*(1.-.577*blinds)*sgNight;
      dye=mix(interior,dye*.331,frame);
      totalEmissiveRadiance+=env*vec3(.808,.904,.973)*(.284+metal)*(.98-.882*frame);
      totalEmissiveRadiance+=mask*sgNight*vec3(.442,.303,.158)*(.41+.82*a)*(1.-.942*frame)*(1.-.45*blinds);
      #if ORCHARD_RETAIL == 1
        diffuseColor.a=.171+.45*grazing;
        dye*=.075;
        totalEmissiveRadiance=env*(.701+.255*grazing);
      #endif
    }else if(abs(mode-3.)<.47){
      totalEmissiveRadiance+=dye*(.134+3.217*sgNight);
    }else if(abs(mode-5.)<.47||abs(mode-6.)<.47){
      bool streetTile=mode<5.5&&abs(N.y)>.84;
      vec2 t=coord*vec2(1.32,2.6);
      if(streetTile)t=coord*vec2(1.537,2.486);
      vec2 fw=fwidth(t);
      t.x+=.5*mod(floor(t.y),2.);
      float line=max(grout(t.x,.0048,fw.x),grout(t.y,.009,fw.y));
      float seed=lot(floor(t));
      float fleck=texture2D(sgGrain,coord*.463).b;
      vec3 pale=vec3(.495,.431,.36),dark=vec3(.227,.193,.168);
      if(streetTile){
        float cross=grout(st.x/7.821,.056,fwidth(st.x)*.128);
        float reach=st.y-.04944*max(0.,st.x-13.)+.024*max(0.,st.x-77.8);
        float gutter=1.-smoothstep(.123,.159,abs(abs(reach)-13.586));
        float course=grout(reach/3.72,.017,fwidth(reach)*.2688);
        float weave=grout((st.x+3.91)/7.821,.013,fwidth(st.x)*.128);
        dye=mix(pale,dark,max(max(.44*cross,.296*course),max(gutter,weave*.537)));
        dye=mix(dye,vec3(.313,.272,.217),cross*course*.371);
        dye*=1.-.22*sgWet;
      }
      dye*=.857+.239*seed+.328*(fleck-.472)-.488*line;
      dye*=1.+grout(t.y-.026,.008,fw.y)*.111;
      afterDark=.072;
    }else if(abs(mode-7.)<.47){
       // Display backing behind a second, clear reflective pane.
       float timber=lot(floor(uv*vec2(13.,1.)));
       float slat=grout(uv.x*13.,.049,dd.x*13.);
       float mood=lot(vec2(floor(uv.x),12.389));
       float cove=pow(max(.0,sin(uv.y*3.14159)),.72);
       float spotlight=pow(max(.0,sin(uv.x*3.14159*6.)),2.)*.383+.623;
       vec3 wood=mix(vec3(.072,.035,.026),vec3(.273,.16,.085),mood);
       dye=mix(dye*.857,wood,step(.376,mood))*(.622+.727*timber-.516*slat)*(.559+cove*.76);
       totalEmissiveRadiance+=mix(dye,vec3(.307,.211,.133),.336)*(.339+.716*sgNight)*(.517+.383*timber)*cove*spotlight;
    }else if(abs(mode-8.)<.47){
       float slat=grout(coord.y*10.,.165,fwidth(coord.y)*10.);
       dye*=.874-.361*slat;
       afterDark=.118;
    }else if(abs(mode-9.)<.47){
       vec2 q=coord*vec2(.218,1.206);
       dye*=.751+.47*texture2D(sgGrain,q).b;
       afterDark=.107;
    }else if(abs(mode-13.)<.47){
       totalEmissiveRadiance+=dye*sgNight*.841;
    }else if(abs(mode-12.)<.47){
       float wave=texture2D(sgGrain,p.xz*.071).g;
       float lap=texture2D(sgGrain,p.zx*.27).b;
       vec3 ray=reflect(-E,normalize(N+vec3((wave-.5)*.218,.0,(lap-.5)*.174)));
       float ridge=clamp(ray.y*.916+.31,.0,1.);
       dye*=.849+.627*wave+.183*lap;
       totalEmissiveRadiance+=dye*.596*sgNight+.128*mix(sgAir,sgZenith,ridge)*sgDay;
       totalEmissiveRadiance+=sgSunTint*pow(max(.0,dot(ray,sgLightDir)),147.)*.818*sgDirect;
    }else if(abs(mode-10.)<.47){
       dye*=.66+.731*texture2D(sgGrain,coord*1.719).b;
    }else if(abs(mode-4.)<.47||abs(mode-2.)<.47){
       float fres=pow(1.-abs(dot(N,E)),3.);
       vec3 ray=reflect(-E,N);
       float ridge=clamp(ray.y*.916+.31,.0,1.);
       vec3 sky=mix(vec3(.061,.053,.039),mix(sgAir,sgZenith,ridge),.611*ridge);
       totalEmissiveRadiance+=sky*(.063+fres*.276)*(.07+.905*sgDay);
       totalEmissiveRadiance+=sgSunTint*pow(max(.0,dot(ray,sgLightDir)),49.)*.418*sgDirect;
       if(mode>3.5)afterDark=.198;
    }else{
       if(abs(N.y)>.978&&p.y>34.){
        vec2 t=st*.245;
        vec2 f=fwidth(t);
        float seams=max(grout(t.x,.005,f.x),grout(t.y,.005,f.y));
        dye*=.979-.137*seams+.046*(lot(floor(t))-.5);
      }
       if(d<236.){
         float flake=surfaceFleck(p,N);
         dye*=.62+.392*flake;
         vec2 bw=coord*vec2(.817,1.56),fw=fwidth(bw);
         dye*=1.-.164*max(grout(bw.x,.002,fw.x),grout(bw.y,.0037,fw.y));
       }
       afterDark=.075;
    }
    totalEmissiveRadiance+=dye*sgNight*afterDark;
    diffuseColor.rgb=dye*exposureAbove(p);
   `)
   ;(s.defines??={}).ORCHARD_RETAIL=retail
 }
 canopyShade(m,'worldBlock')
 return m
}
function lettering(sg,ctx,scene){
 const canvas=document.createElement('canvas'),s=2048
 canvas.width=s;canvas.height=s
 const g=canvas.getContext('2d')
 const written=new Map(),vertices=[],uv=[],colour=[],index=[]
 let x=0,y=0
 const height=96
 for(const q of ctx.signs){
   const label=q.text+'/'+q.style
   let stamp=written.get(label)
   if(!stamp){
     const family=q.style===2?'Georgia,serif':q.style===0?'Helvetica,Arial,sans-serif':'Arial,sans-serif'
     g.font=(q.style===0?'600 ':'400 ')+'80px '+family
     const width=Math.min(1536,Math.ceil(g.measureText(q.text).width)+16)
     if(x+width>s){x=0;y+=height}
     if(y+height>s)throw Error('Orchard type atlas exhausted')
     g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle'
     g.fillText(q.text,x+width*.5,y+height*.545,width-10)
     stamp=[x+1,y+1,x+width-1,y+height-1]
     written.set(label,stamp);x+=width
   }
   const [l,t,r,b]=stamp,c=new T.Color(q.color),n=vertices.length/3
   // Preserve stroke weight when a wide fascia holds a short name.
   const [p0,p1,p2]=q.pts
   const dist=(a,b)=>Math.hypot(...a.map((t,i)=>t-b[i]))
   const ratio=(r-l)/(b-t)*dist(p2,p1)/Math.max(.01,dist(p0,p1))
   const widen=Math.min(1.,ratio*1.24),tall=Math.min(1.,1.227/Math.max(.01,ratio))
   for(let i=0;i<4;i++){
      const p=q.pts[i]
      for(let j=0;j<3;j++)vertices.push(j===1?p[1]+(p2[1]+p1[1]-2*p[1])*(1-tall)*.5:p[j]+(p1[j]+p0[j]-2*p[j])*(1-widen)*.5)
      colour.push(c.r,c.g,c.b)
   }
   uv.push(l/s,1-b/s,r/s,1-b/s,r/s,1-t/s,l/s,1-t/s)
   index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=8
 const m=new T.MeshLambertMaterial({vertexColors:true,map:tex,transparent:true,depthWrite:false,side:T.FrontSide})
 m.customProgramCacheKey=()=> 'Claymore-letters-02'
 m.onBeforeCompile=s=>{
   s.uniforms.sgNight=weatherUniforms(sg).sgNight
   s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*(.173+1.538*sgNight);
      #include <opaque_fragment>
   `)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 geo.setIndex(index);geo.computeVertexNormals()
 const obj=new T.Mesh(geo,m)
 obj.name='Singapore • Orchard Road shop lettering';obj.renderOrder=2
 scene.add(obj)
 return obj
}
export function installOrchard(sg,scene){
 const ctx=orchardPlan(sg)
 let model=null
 return p=>{
   const d=(p.x-X-22)**2+(p.z-Z-7)**2+.344*(p.y-29)**2
   if(!model&&d<2290**2){
      const mat=finish(sg)
      const create=(id,name,material=mat,cast=true)=>{
        const group=ctx[id].put(scene,'Singapore • '+name,cast,material)
        delete ctx[id]
        return group
      }
      model={
        shell:create('shell','Orchard • towers'),
        main:create('main','Claymore • galleries'),
        details:create('trim','Claymore • leather, brass and linen',mat,false),
        glass:create('panes','Claymore • shopfronts',finish(sg,true),false),
        letters:lettering(sg,ctx,scene)
      }
   }
   if(!model)return
   model.shell.visible=d<2290**2
   model.main.visible=d<725**2
   model.details.visible=d<225**2
   model.glass.visible=d<418**2
   model.letters.visible=d<474**2
 }
}
