import {parkingNumbers,parkingPaint} from './parking-finish.js'
import {mountKerbs,walkwayPaint} from './kerbs.js'
import {crossingPaint} from './paint.js'
import {laneCount,busLane} from './survey.js'
import {junctionPaint} from '../world/junctions.js'
import {expressway} from './layout.js'
import {stripCount,stripOwner} from './path-grid.js'
import {naturePath} from './trail.js'
import {canopyShade} from '../places/plants/flora-shade.js'
import * as T from 'three'
import {surveyNormals,surveyBounds} from '../../../src/models/structures/buffer.js'
import {weatherUniforms} from '../render/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import {mesh,hash} from './kit.js'

const {max,min,hypot,floor,ceil,abs}=Math
const bridge=f=>!!(f.flags&1)
const pavements=new WeakMap()
function paving(sg){
 const pavement=pavements.get(sg)
 if(pavement)return pavement
 const m=new T.MeshLambertMaterial({side:T.DoubleSide})
 // Road paint is part of the paving, so oblique sightlines never resolve
 // the dash and tarmac in different depth buckets. Filter subpixel stripes.
 const asphalt=plate('asphalt'),roof=sg.roadOcclusion
 m.customProgramCacheKey=()=> 'sg-paving-'+!!asphalt+'-'+!!roof
 m.onBeforeCompile=shader=>{
   if(asphalt)shader.uniforms.asphalt={value:asphalt}
   if(roof)shader.uniforms.roadRoof={value:roof}
   Object.assign(shader.uniforms,weatherUniforms(sg))
   shader.vertexShader='attribute vec4 roadData; attribute vec2 painted; varying vec4 path; varying vec2 ends; varying vec3 pavingPoint;\n'+shader.vertexShader
     .replace('#include <begin_vertex>', `#include <begin_vertex>
       path=roadData;ends=painted;pavingPoint=position;`)
   shader.fragmentShader=`
    varying vec4 path;
    varying vec2 ends;
    varying vec3 pavingPoint;
    uniform sampler2D asphalt;
    uniform sampler2D roadRoof;
    uniform vec3 sgLightDir;uniform float sgDirect,sgNight;
    ${parkingNumbers}
    float ribbon(float x,float r,float aa){
      return min(1.,r/max(.001,aa))* (1.-smoothstep(max(.0,r-aa),r+aa,abs(x)));
    }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float w=path.z,a=abs(path.x),s=path.y,edge=w-a;
    float code=floor(path.w),mode=mod(code,100.),u=path.x;
    float eps=clamp(fwidth(u)*.67,.011,.65),dy=clamp(fwidth(s)*.61,.01,1.);
    float white=0.,yellow=0.,busRed=0.;
    vec3 tint=vec3(.097,.102,.108);
    if(mode<3.5){
      float given=mod(floor(code*.01+.0001),10.);
      float lanes=given>.5?given:max(1.,floor(w*.612+.34));
      if(mode==3.)lanes=1.;
      float lane=2.*w/lanes;
      float nearLine=min(mod(edge,lane),lane-mod(edge,lane));
      float dash=ribbon(mod(s,6.)-3.,1.06,dy);
      if(lanes>1.&&edge>.21)
        white=ribbon(nearLine,.068,eps)*dash;
      if(mode<.5){
        white=max(white,ribbon(edge-.28,.081,eps));
      }else if(mode<2.5){
        yellow=ribbon(edge-.17,.054,eps);
        if(mode<1.5)yellow+=ribbon(edge-.38,.054,eps);
      }else tint*=1.29;
      if(code>999.&&lanes>1.){
        float flags=floor(code*.001+.0001);
        float full=step(1.5,mod(flags,4.));
        float signedU=mod(floor(flags*.25),2.)>.5?-abs(u):u;
        float line=signedU+w-lane;
        // Full-day lanes carry a second red thermoplastic strip on the
        // bus side of the yellow line. Interrupt both for permitted turns.
        float toBreak=u>0.&&signedU!=u?s-ends.x:ends.y-s;
        float broken=mix(ribbon(mod(toBreak,2.)-1.,.502,dy),1.,smoothstep(26.-dy,26.+dy,toBreak));
        float busLine=ribbon(line,.147,eps);
        yellow=max(yellow,busLine*broken);white*=1.-busLine;
        busRed=full*ribbon(line+.404,.147,eps)*broken;
      }
      float tread=abs(nearLine-.271*lane);
      tint*=1.-.128*(1.-smoothstep(.09,.56,tread));
      tint*=1.-.34*(1.-smoothstep(.0,.74,edge));
      // Slight colour variation from one laid surface to the next.
      tint*=.949+.095*fract(path.w);
      float junction=smoothstep(-dy,dy,min(s-ends.x,ends.y-s));
      yellow*=junction;white*=junction;busRed*=junction;
      ${junctionPaint}
    }else if(mode>=20.){
      ${walkwayPaint}
    }else if(mode>=18.){
      ${crossingPaint}
    }else if(mode>=12.){
      ${parkingPaint}
    }else if(mode>=10.){
      // Eroded margins let the forest floor meet the compressed laterite.
      vec2 q=pavingPoint.xz;
      float r=.42+.34*sin(q.x*1.882+q.y*1.425)+.236*cos(q.x*3.347-q.y*5.11);
      if(mode==10.&&edge<.134*r+.027*sin(q.y*26.888)-.021)discard;
      float track=smoothstep(.012,w*.93,edge);
      tint=mode==10.?mix(vec3(.094,.062,.037),vec3(.332,.204,.112),track):vec3(.118,.072,.041);
      tint*=.851+.287*r;
    }else if(mode==9.){
      // Bedok Jetty. Basket-weave clay paving laid over the piled deck,
      // open concrete gutter along the anglers' rail and a tide of wear.
      vec2 grid=mat2(.9357,.3527,-.3527,.9357)*(pavingPoint.xz-vec2(6703.375,-3347.25));
      vec2 cell=floor(grid*3.125);
      vec2 tile=mod(grid,.32);
      if(mod(cell.x+cell.y,2.)>.5)tile=tile.yx;
      cell.y+=step(.16,tile.y)*.339;
      float wear=fract(sin(dot(cell,vec2(34.178,19.43)))*631.311);
      float mortar=max(ribbon(abs(tile.x-.16)-.16,.006,eps),ribbon(abs(mod(tile.y,.16)-.08)-.08,.006,eps));
      float near=1.-smoothstep(.075,.19,eps+dy);
      tint=mix(vec3(.247,.102,.072),vec3(.371,.172,.119),near*wear+.48*(1.-near));
      tint=mix(tint,vec3(.079,.067,.048),.771*mortar*near);
      tint=mix(tint,vec3(.387,.376,.332),1.-smoothstep(.281-eps,.281+eps,edge));
      tint*=1.-.606*ribbon(mod(s,8.7)-4.35,.022,dy);
    }else if(mode<4.5||mode==7.||mode==8.){
      tint=mode==7.?vec3(.349,.099,.065):vec3(.419,.413,.377);
      if(mode==7.)white=ribbon(edge-.089,.045,eps);
      if(mode==8.)white=ribbon(mod(s,.34)-.17,.026,dy);
      tint*=1.-.27*ribbon(mod(s,1.68)-.84,.013,dy)-.22*ribbon(edge-.095,.019,eps);
    }else if(mode<5.5){
      tint=vec3(.21,.207,.20);
      white=ribbon(edge-.40,.23,eps);
      if(w>15.)white=max(white,ribbon(a,.355,eps)*ribbon(mod(s,53.)-26.5,14.4,dy));
      else yellow=ribbon(a,.13,eps);
    }else{
      tint=vec3(.161,.147,.119);
      tint*=1.-.49*ribbon(mod(s,.63)-.315,.099,dy);
      white=ribbon(a-.718,.071,eps);
    }
    vec3 paint=mix(vec3(.777,.765,.699),vec3(.867,.585,.054),clamp(yellow,0.,1.));
    paint=mix(paint,vec3(.671,.044,.026),busRed);
    float marked=min(1.,yellow+white+busRed);
    vec3 base=mix(tint,paint,marked);
    ${asphalt?`
      // Large cracks in a repeating road scan are conspicuous on long
      // straights. Crossfade two dissimilar projections with a slow field.
      vec2 p=pavingPoint.xz;
      vec2 other=mat2(.824,.567,-.567,.824)*p;
      vec3 one=texture2D(asphalt,p*.092).rgb;
      vec3 two=texture2D(asphalt,other*.137+.89).rgb;
      float weather=.5+.26*sin(.33*p.x+.211*p.y)+.24*cos(.27*p.y-.34*p.x);
      float breakup=smoothstep(.16,.84,weather);
      float relief=mix(one.b,two.b,breakup)-.502;
      float worn=clamp(1.+relief*(mode==9.?.86:mode>=20.?.594:1.94),.51,1.63);
      base*=worn*(.959+.088*weather);
      base*=1.-.224*marked*smoothstep(.115,.38,abs(relief));
    `:''}
    ${roof?`
      vec2 st=(pavingPoint.xz+vec2(37892.,24580.))/vec2(61440.,40960.);
      float cover=0.;
      for(int i=1;i<=7;i++){
        float span=float(i*i)*2.26;
        float h=textureLod(roadRoof,st+sgLightDir.xz*span/max(.285,sgLightDir.y)/vec2(61440.,40960.),clamp(log2(span/16.),0.,2.5)).r*102.;
        cover=max(cover,smoothstep(span*.42,span+3.,h));
      }
      base*=1.-cover*(.313+.687*sgDirect)*(.123+.208*smoothstep(32.,64.,length(cameraPosition-pavingPoint)));
    `:''}
    diffuseColor.rgb=base;
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(pavingPoint.y< -1.2&&abs(pavingPoint.x-11714.)<29.&&abs(pavingPoint.z+8795.)<36.){
      vec2 delta=pavingPoint.xz-vec2(11714.375,-8795.813);
      float axial=dot(delta,vec2(-.39275,.919645))+2.381;
      float lateral=dot(delta,vec2(.919645,.39275));
      vec2 dLamp=vec2(mod(axial+3.788,5.05)-2.525,mod(lateral+1.766,3.531)-1.766);
      float screen=1.-smoothstep(21.,28.,abs(axial));
      float energy=.115+.164*exp(-dot(dLamp,dLamp)*.221);
      outgoingLight=mix(outgoingLight,outgoingLight*.457+diffuseColor.rgb*vec3(1.,.907,.756)*energy,screen);
    }
    if(pavingPoint.y< -3.3&&abs(pavingPoint.x-11106.)<44.&&abs(pavingPoint.z+7336.)<26.){
      vec2 delta=pavingPoint.xz-vec2(11106.6,-7336.28);
      float axial=dot(delta,vec2(.919645,.39275));
      float lateral=abs(dot(delta,vec2(-.39275,.919645)));
      vec2 e=vec2(mod(axial+5.16,6.439)-3.22,lateral-2.62);
      float baffle=1.-smoothstep(26.,39.,abs(axial));
      float power=.094+.216*exp(-dot(e,e)*.143);
      outgoingLight=mix(outgoingLight,outgoingLight*.46+diffuseColor.rgb*vec3(1.,.911,.736)*power,baffle);
    }
    #include <opaque_fragment>
   `)
   if(asphalt)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 bump=mix(one.rg-.502,mat2(.824,-.567,.567,.824)*(two.rg-.502),breakup);
      normal=normalize(normal+mat3(viewMatrix)*vec3(bump.x,0.,bump.y)*(mode>=20.?.29:1.25));
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=mode>=12.?.421:mode>=10.?.913:mode>=9.?.256:mode<4.?.421:.29;')
 }
 canopyShade(m,'pavingPoint')
 m.polygonOffset=true;m.polygonOffsetFactor=-.14;m.polygonOffsetUnits=-1
 const clipped=asphaltMaterial(m,sg,'tagged')
 pavements.set(sg,clipped)
 return clipped
}

// Junction masks are determined from the adjoining survey segments, not the
// arbitrary 256 m streaming seam. Keep lane paint and yellow edge lines out
// of a shared junction, including a crossing near the end of a short way.
function junctions(sg,f){
 if(!sg.lines||f.type>18||f.flags&1)return
 const a=f.pts,n=a.length/2
 const left=new Float32Array(n),right=new Float32Array(n)
 let length=0,last=-1e5
 for(let i=0;i<n;i++){
   const x=a[i*2],z=a[i*2+1],u=max(i-1,0)*2,v=min(i+1,n-1)*2
   if(i)length+=hypot(x-a[u],z-a[u+1])
   const dx=a[v]-a[u],dz=a[v+1]-a[u+1],d=hypot(dx,dz)
   const adjacent=sg.lines.get(floor(x/64)+floor(z/64)*4096)
   let radius=0
   if(adjacent&&d>.025)for(const g of adjacent){
     if(g===f||g.type>19||g.flags&3||x<g.left-.36||x>g.right+.36||z<g.top-.36||z>g.bottom+.36)continue
     const b=g.pts
     for(let j=2;j<b.length;j+=2){
       const X=b[j-2],Z=b[j-1],ox=b[j]-X,oz=b[j+1]-Z
       const m=ox*ox+oz*oz
       if(m<.001)continue
       const t=max(0,min(1,((x-X)*ox+(z-Z)*oz)/m))
       if((x-X-t*ox)**2+(z-Z-t*oz)**2>.1225)continue
       const angle=abs(dx*oz-dz*ox)/(Math.sqrt(m)*d)
       if(angle<(f.name&&f.name===g.name?.566:.326))continue
       radius=max(radius,min(17,g.h*.5/angle+.64))
     }
   }
   const mapped=sg.tile(x,z).points.find(p=>(p.type===25||p.type===26)&&abs(p.x-x)<.22&&abs(p.z-z)<.22)
   if(mapped&&mapped.type===25)radius+=6.293
   else if(mapped&&(mapped.crossMark&7)!==4)radius=max(radius,(mapped.crossMark&8)?3.742:1.744)
   if(radius)last=max(last,length+radius)
   left[i]=last;right[i]=radius?length-radius:1e5
 }
 for(let i=n-2;i>=0;i--)right[i]=min(right[i],right[i+1])
 return {left,right}
}

// Slice a strip on the SAME eight-metre lattice as the actual elevation
// mesh, including its NE–SW diagonal. Interpolate the paint coordinates
// across cuts. Even a sharply crowned hill cannot cover a painted edge.
function cut(poly,k,at){
 const A=[],B=[]
 let a=poly[poly.length-1],da=(k===2?a[0]+a[1]:a[k])-at
 for(let j=0;j<poly.length;j++){
   const b=poly[j],db=(k===2?b[0]+b[1]:b[k])-at
   if(da*db<0){
     const t=da/(da-db)
     const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]
     A.push(p);B.push(p)
   }
   if(db<=0)A.push(b)
   if(db>=0)B.push(b)
   a=b;da=db
 }
 return [A,B]
}

export class Paving{
  p=[];uv=[];ix=[];marks=[];layers=[]
  // Curbs and the main carriageway share the same road shader and shadow
  // field. A physical fascia closes the paving against uneven ground.
  footway(a,b,c,d,s,t,deck){
    if(deck?.slice){
      const w=.803,start=this.p.length/3
      deck.slice([[a[0],a[2],-w,s],[b[0],b[2],w,s],[c[0],c[2],w,t],[d[0],d[2],-w,t]],poly=>{
        const n=this.p.length/3
        for(const [x,z,u,v] of poly){
          this.p.push(x,deck.road(x,z)+.119,z)
          this.uv.push(u,v,w,4.68)
          this.marks.push(-1e4,1e4)
        }
        for(let j=2;j<poly.length;j++)this.ix.push(n,n+j-1,n+j)
      })
      this.layers.push([start,this.p.length/3,0])
      return
    }
    this.ribbon(a,b,c,d,s,t,.803,4.68)
  }
  ribbon(a,b,c,d,s,t,w,code){
    const n=this.p.length/3
    this.p.push(...a,...b,...c,...d)
    for(const [u,v] of [[-w,s],[w,s],[w,t],[-w,t]]){
       this.uv.push(u,v,w,code)
       this.marks.push(-1e4,1e4)
    }
    this.ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  face(sg,f,poly,w,code){
    if(poly.length<3)return
    const n=this.p.length/3
    for(const a of poly){
      const x=a[0],z=a[1],y=sg.roadY(f,x,z)+this.bias
      this.p.push(x,y,z);this.uv.push(a[2],a[3],w,code);this.marks.push(this.before,this.after)
    }
    for(let j=2;j<poly.length;j++)this.ix.push(n,n+j-1,n+j)
  }
  stamp(sg,f,q,w,code,step=8){
    if(bridge(f)){this.face(sg,f,q,w,code);return}
    let low=Infinity,high=-Infinity
    for(const a of q){low=min(low,a[0]);high=max(high,a[0])}
    for(let X=floor(low/step)*step;X<high;X+=step){
      let s
      if(X+step<high)[s,q]=cut(q,0,X+step);else s=q
      if(s.length<3)continue
      let l=Infinity,h=-Infinity
      for(const a of s){l=min(l,a[1]);h=max(h,a[1])}
      for(let Z=floor(l/step)*step;Z<h;Z+=step){
        let patch
        if(Z+step<h)[patch,s]=cut(s,1,Z+step);else patch=s
        if(patch.length<3)continue
        // Lake banks and residential courts refine the DEM locally.
        // Follow that exact triangulation so footways remain continuous.
        if(step===8&&sg.bankPatch?.(X,Z)){this.stamp(sg,f,patch,w,code,2);continue}
        const [a,b]=cut(patch,2,X+Z+step)
        this.face(sg,f,a,w,code);this.face(sg,f,b,w,code)
      }
    }
  }
  way(sg,f,level,block){
    if(f.flags&2||f.concourse||f.civic&&(f.civic!=='Coleman'||f.type===20))return
    const span=level===2,pt=f.pts,w=f.h*.5,startVertex=this.p.length/3
    if(pt.length<4||!w)return
    const inset=f.kerbShift||0,right=1-inset/w,half=w-inset*.5
    const seed=hash(f.x,f.z)
    const fishing=f.name==='Bedok Jetty'
    const reserve=naturePath(sg,f)
    const code=(f.type<=18?100*min(8,laneCount(f))+1000*busLane(f):0)+(reserve?(f.flags&17?11:10):fishing?9:f.type===16&&!expressway(f)?1:f.type!==20?f.type-16:(f.flags&8)?7:(f.flags&16)?8:4)+.01+seed*.97
    const junc=span?junctions(sg,f):null
    // Grade-separated paint. At a road crossing the automobile surface
    // supersedes a footway and a bike path, avoiding z-fighting triangles.
    this.bias=(f.type===20?(f.flags&8?-.022:-.028):f.type===22?-.011:.008-(f.type-16)*.005)+seed*.003
    if(!level&&!(f.flags&1))this.bias+=.17
    let prev=null,s=0,ux=0,uz=0
    for(let i=0;i<pt.length;i+=2){
      const x=pt[i],z=pt[i+1]
      let vx=ux,vz=uz
      if(i+3<pt.length){
        const dx=pt[i+2]-x,dz=pt[i+3]-z,d=hypot(dx,dz)
        if(d<.003)continue
        vx=-dz/d;vz=dx/d
      }
      if(!prev){ux=vx;uz=vz}
      // Miter the two edges at a shared bend. Clamp the acute tails of
      // switchbacks to prevent a single short way covering a whole park.
      const a=w/max(.75,1+ux*vx+uz*vz)
      const nx=(ux+vx)*a,nz=(uz+vz)*a
      const end=fishing&&z>-3348&&z<-3347&&abs(x-6703.375)<.125&&i+3>=pt.length
      const extra=end?-2.56:!prev?-.20:i+3>=pt.length?.20:0
      const cx=x+vz*extra,cz=z-vx*extra
      const start=s,steps=prev?(block!=null?stripCount(pt,i):max(1,ceil(hypot(cx-prev.x,cz-prev.z)/(f.civic?2.1:bridge(f)?6:span?75:16)))):0
      if(prev)s+=hypot(cx-prev.x,cz-prev.z)
      if(prev){
        this.before=junc?.left[i/2-1]??-1e5;this.after=junc?.right[i/2]??1e5
        let A=prev.A,B=prev.B
        for(let j=1;j<=steps;j++){
          const t=j/steps,X=prev.x+(cx-prev.x)*t,Z=prev.z+(cz-prev.z)*t
          const a=prev.nx+(nx-prev.nx)*t,b=prev.nz+(nz-prev.nz)*t,d=start+(s-start)*t
          const C=[X+a*right,Z+b*right,half,d],D=[X-a,Z-b,-half,d]
          if(block!=null&&stripOwner(pt,i,j,steps)!==block){A=D;B=C;continue}
          if(f.civicSlice)f.civicSlice([A,B,C,D],poly=>this.face(sg,f,poly,half,code))
          else if(span)this.stamp(sg,f,[A,B,C,D],half,code)
          else this.face(sg,f,[A,B,C,D],half,code)
          A=D;B=C
        }
      }
      prev={x:cx,z:cz,nx,nz,A:[cx-nx,cz-nz,-half,s],B:[cx+nx*right,cz+nz*right,half,s]}
      ux=vx;uz=vz
    }
    this.layers.push([startVertex,this.p.length/3,Number(!(bridge(f)||f.civicY||f.type===22))])
  }
  put(root,sg){
    if(!this.p.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('roadData',new T.Float32BufferAttribute(this.uv,4))
    g.setAttribute('painted',new T.Float32BufferAttribute(this.marks,2))
    const atGrade=new Uint8Array(this.p.length/3).fill(2)
    for(const [start,end,layer] of this.layers)atGrade.fill(layer,start,end)
    g.setAttribute('asphaltGrade',new T.BufferAttribute(atGrade,1))
    g.setIndex(this.ix);surveyNormals(g);surveyBounds(g)
    mountKerbs(sg,g,this.kerbCells,this.plates)
    return mesh(root,'Singapore • carriageways and paths',g,paving(sg))
  }
}
