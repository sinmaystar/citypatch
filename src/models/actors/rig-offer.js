// Offering a single orchid. Distances are millimetres from the pinch
// point. X follows the stem, Y is the back of the hand, Z the wrist.
// This grip has an independent open shape, not a resized steering grip.
import * as T from 'three'
import {twill} from './gear-weave.js'
const {sin,cos,exp,sqrt,PI,max,min,abs}=Math
const {lerp:L,smoothstep:S}=T.MathUtils
const V=(x,y,z)=>new T.Vector3(x,y,z)
const G=(x,width=1)=>exp(-((x/width)**2))
const tau=PI*2
const wrist=V(.032,.023,.107)
const skin=[.433,.188,.107]
const swatch=(value,scale=1)=>value.map(c=>c*scale)
const mixTone=(power,warmth,nail=0)=>[
   power*(skin[0]+.026*warmth+.182*nail),
   power*(skin[1]-.014*warmth+.149*nail),
   power*(skin[2]-.008*warmth+.145*nail)
]
function quilt(){
 const position=[],alternate=[],colors=[],index=[],point=[],starts=[]
 function rows(n,m,fn,closed=true){
    starts.push(position.length)
    const count=closed?n:n+1
    for(let i=0;i<m;i++)for(let j=0;j<count;j++){
       const [a,b,c,tag=0,uv]=fn(i,tau*j/n,j)
       const k=position.length/3,l=closed&&(j===n-1)?k-n+1:k+1
       position.push(.001*a.x,.001*a.y,.001*a.z)
       alternate.push(.001*b.x,.001*b.y,.001*b.z)
       colors.push(...c)
       if(uv)point.push(...uv,tag)
       else point.push(.001*a.x,.001*a.y,.001*a.z,tag)
       if(i&&(closed||j<n))index.push(k-count,l,l-count,k-count,k,l)
    }
 }
 function finish(morph=false){
    const g=new T.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(position,3))
    g.setAttribute('skinData',new T.Float32BufferAttribute(point,4))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    if(morph){
       const spread=new T.BufferGeometry()
       spread.setIndex(g.index);spread.setAttribute('position',new T.Float32BufferAttribute(alternate,3))
       spread.computeVertexNormals()
       // The four fingers release in sequence. Their motion is indexed
       // by whole rings, so a web or nail never slides off its digit.
       starts.push(position.length)
       for(const name of ['position','normal']){
          const shape=g.morphAttributes[name]=[]
          for(let i=0;i<starts.length-1;i++){
             const shifted=g.attributes[name].clone()
             shifted.array.set(spread.attributes[name].array.subarray(starts[i],starts[i+1]),starts[i])
             shape.push(shifted)
          }
       }
    }
    return g
 }
 return {rows,finish}
}
// Cross-sections at the carpus, thenar and four metacarpal heads. The
// transverse arch is shallower on the little finger side.
function metacarpals(q){
 const form=[
    [107,32,23,32.1,24.2,.973],[101,31.7,23.2,32.1,23.8,.979],
    [95,31.4,23.5,32.4,23.66,.988],[87,31,24.1,33.2,23.4,.999],
    [79,30.2,24.7,34.6,23.1,1.],[70,29,25.4,36.8,22.5,1.],
    [62,27.9,26,39.3,21.2,.992],[53,27.5,27.3,41.4,19.4,.992],
    [46,27.7,28.7,42.3,17.9,.977],[39,28.1,30.3,42.7,16.9,.966],
    [33,28.1,31.5,42.4,15.6,.941],[27,27,32.5,41.9,13.1,.902],
    [23,26.4,32.9,40.1,11.1,.891],[20,26.3,33,37.9,9.3,.852],
    [17,25.8,33.2,36.2,7.7,.814],[15,25.5,33.5,35.2,5.2,.762],
    [13.66,25,33.6,33.4,3.1,.694],[13.18,25,33.6,32.1,.48,.51]
 ]
 q.rows(56,form.length,(i,a)=>{
    const [z,x,y,w,r,gain]=form[i]
    const s=sin(a),c=cos(a),p=S(101-z,0,83)
    const dx=w*Math.sign(c)*abs(c)**(1-.131*p)
    const u=dx+x,t=.077*(z-29)
    const high=max(0,s),low=max(0,-s)
    const surface=Math.sign(s)*abs(s)**(1-.33*p)
    let tendons=0,bulge=0,fold=0
    for(const [k,l] of [[.9,-4.2],[20.7,-1.8],[41,1.91],[59,4.12]]){
       tendons+=G(u-k-l*t*.714,2.49)*G(z-56,34)
       bulge+=G(u-k,8.38)*G(z-28,12.439)
       fold+=G(u-k-1,6.32)*G(z-22.9-.129*(u-k),1.384)
    }
    const vein=G(u-39+sin(z*.088)*2.12-.263*(z-55),1.67)*G(z-66,37)
    const valley=G(u-40+sin(z*.088)*2.12-.263*(z-55),2.16)*G(z-66,37)
    const dy=r*surface+p*high*(1.89*tendons+4.07*bulge+1.04*vein-.975*fold)
    const bend=S(u,33,69)*(1-S(z,26,73))
    const v=V(u,y+dy-3.09*bend-3.542*low*G(u+2,15)*p,z+8.143*bend)
    const relax=V(u+.793*p,y+dy-2.43*bend-3.325*low*G(u+2,15)*p+1.18*p,z+7.271*bend)
    const light=(.788+.213*high-.163*low)*gain+.127*tendons*high-.294*fold-.224*valley
    const rgb=mixTone(L(.973,light,S(107-z,0,19)),.934*high*bulge)
    rgb[0]*=1-.226*vein;rgb[2]*=1+.136*vein
    return [v,relax,rgb]
 })
}
// Index touches the stem from beneath. The middle, ring and little
// fingers curl progressively more loosely, then fan as the hand opens.
// Each row holds a centre, two radii and a measured release displacement.
const fingers=[
 [[1.8,32,38,9.894,10.61,0,1,0],[.1,34,27.5,10.136,11.91,0,1,0],
  [-2.1,35.1,18.1,9.61,10.17,-.4,2,-1.04],[-4.4,34.8,5.81,8.463,9.18,-2.17,2.01,-1.48],
  [-5.9,32.1,-3.41,9.274,9.336,-2.7,3.182,-1.82],
  [-6.1,29.2,-9.24,9.311,9.01,-3.051,4.09,-4.43],[-6.78,22.1,-15.52,8.602,8.595,-3.73,6.19,-8.74],
  [-7.3,14.8,-17.16,8.96,8.098,-4.67,8.35,-12.71],[-7.6,7.46,-16.32,8.025,8.169,-5.325,9.63,-17.231],
  [-7.81,2.62,-14.093,7.41,7.871,-5.82,10.61,-21.117],[-7.92,-.21,-12.41,6.417,6.237,-6.11,11.1,-22.917],
  [-8.17,-3.21,-10.405,2.971,3.109,-6.141,12.12,-24.036],[-8.28,-3.72,-10.173,.309,.313,-6.163,12.36,-24.256]],
 [[20.9,32.4,37.8,10.603,11.783,0,1,0],[20.83,34.1,26.41,11.041,12.179,.39,1,0],
  [19.2,35.7,15.1,9.714,10.89,.478,1.891,-.814],[17.8,36.7,-.473,8.731,9.614,.589,2.571,-1.012],
  [16.51,34.6,-12.51,9.535,9.683,.661,3.923,-1.864],
  [15.73,31.3,-19.824,9.755,9.71,.716,5.331,-3.982],[15.14,24.4,-26.52,8.886,8.9,.827,6.917,-8.275],
  [14.55,17.62,-29.337,8.792,8.619,.94,9.613,-11.756],[13.91,11.68,-29.83,8.143,8.753,1.16,12.27,-14.213],
  [13.23,5.52,-29.25,7.799,8.091,1.217,14.21,-16.275],[12.94,.855,-28.13,6.85,6.937,1.539,15.821,-17.312],
  [12.73,-2.76,-26.69,3.62,3.213,1.83,17.116,-18.318],[12.66,-3.459,-26.37,.34,.407,1.876,17.442,-18.441]],
 [[40.42,31.1,38,10.015,11.158,0,1,0],[41.1,33,26.72,10.341,11.373,.25,1.68,0],
  [41.9,34,17.68,9.04,9.852,1.1,2.39,-.241],[42.41,34.6,3.272,8.336,9.213,2.14,3.4,-.814],
  [42.74,32.7,-7.363,9.304,9.169,2.99,4.37,-1.441],
  [42.9,29.78,-14.291,9.345,9.297,3.87,5.372,-3.182],[43.16,23.55,-21.031,8.109,8.07,4.741,8.963,-6.214],
  [43.3,16.19,-24.183,8.344,8.224,5.614,11.658,-9.441],[43.4,10.26,-24.23,7.509,7.983,6.39,15.327,-11.387],
  [43.4,5.23,-22.21,7.13,7.225,6.625,18.261,-12.269],[43.47,1.43,-20.473,5.772,6.173,6.774,20.339,-13.078],
  [43.52,-1.161,-18.69,3.177,3.471,6.828,21.19,-13.618],[43.49,-1.679,-18.37,.302,.267,6.842,21.362,-13.721]],
 [[58.08,27.77,42.1,8.92,9.674,0,1,0],[59.33,29.787,32.7,9.331,10.65,.31,1,0],
  [61.1,30.15,24.719,8.136,8.779,1.71,2.261,-.179],[63.082,30.618,15.727,7.867,7.92,3.36,3.38,-.573],
  [64.78,28.793,6.243,8.059,8.199,5.2,4.574,-.746],
  [66.14,25.64,1.372,8.278,8.347,6.727,6.713,-3.464],[67.25,21.591,-3.813,7.54,7.263,7.519,8.774,-5.503],
  [67.831,16.129,-6.238,7.411,7.33,8.528,12.769,-7.537],[68.314,12.44,-6.23,6.889,7.196,9.33,15.063,-8.752],
  [68.611,7.627,-4.716,6.431,6.916,9.47,17.243,-8.89],[68.819,4.43,-3.429,5.308,5.683,9.76,19.315,-8.97],
  [68.956,2.29,-2.157,2.387,2.597,9.97,20.137,-9.122],[68.99,1.863,-2.07,.137,.219,10.16,20.336,-9.194]],
 [[4.3,19.412,79,10.683,11.731,0,0,0],[-1.37,19.62,68.683,13.425,14.027,0,0,0],
  [-5.336,19.311,57.6,14.143,14.712,-.715,1.934,.516],[-7.61,18.553,48.57,13.4,13.081,-1.174,2.124,.853],
  [-9.9,15.93,41.627,12.883,12.814,-2.463,2.242,1.431],
  [-11.48,12.42,35.627,12.726,12.314,-4.831,1.19,2.663],[-12.533,8.232,29.387,11.019,10.439,-6.326,.548,4.753],
  [-11.39,4.27,24.11,10.652,10.998,-8.06,.155,7.238],[-10.22,1.331,19.627,10.421,10.722,-8.311,-.218,9.823],
  [-8.61,-.456,16.214,9.496,9.721,-7.669,-1.176,12.563],[-7.21,-1.668,14.211,8.631,7.113,-7.247,-1.239,14.721],
  [-5.61,-2.687,12.415,5.176,3.561,-7.063,-1.71,16.34],[-5.23,-2.89,11.879,.152,.183,-6.82,-1.747,17.165]]
]


const cross=(v,u)=>V().crossVectors(v,u)
function fingertip(q,path,digit){
 const thumb=digit===4
 const spline=new T.CatmullRomCurve3(path.map(a=>V(a[0],a[1],a[2])),false,'catmullrom',.428)
 const open=new T.CatmullRomCurve3(path.map(a=>V(a[0]+a[5],a[1]+a[6],a[2]+a[7])),false,'catmullrom',.428)
 const width=new T.CatmullRomCurve3(path.map(a=>V(a[3],a[4],0)),false,'catmullrom',.44)
 const edge=thumb?V(-.897,-.032,.433):V(1,0,0)
 const n=26,m=49
 function frames(curve){
    return Array.from({length:m},(_,i)=>{
       const p=curve.getPoint(i/(m-1)),t=curve.getTangent(i/(m-1))
       const u=thumb?cross(t,edge).normalize():edge.clone().addScaledVector(t,-edge.dot(t)).normalize()
       const v=cross(u,t)
       return {p,u,v}
    })
 }
 const grip=frames(spline),release=frames(open)
 q.rows(n,m,(i,a)=>{
    const t=i/(m-1),j=t*(path.length-1)
    const s=sin(a),c=cos(a)
    const {x:w,y:r}=width.getPoint(t)
    const nail=S(s,.57,.798)*S(j,7.66+.463*c*c,7.954+.474*c*c)*(1-S(j,10.33-.373*c*c,10.852-.478*c*c))
    const root=.236*G(j-7.74-.473*c*c,.179)*S(s,.51,.74)
    const fold=(G(j-4.71-.119*c*c,.183)+.54*G(j-4.213-.25*c*c,.174)+.87*G(j-7.102+.26*c*c,.163))*max(s,0)
    const joint=G(j-4.893,1.41)+.57*G(j-7.491,1.382)
    const surface=s*(r+(.448+.19*s)*nail-.529*fold)
    const at=({p,u,v})=>p.clone().addScaledVector(u,w*c).addScaledVector(v,surface)
    const tint=.717+.249*s-.292*fold-root+.096*joint-.211*G(j-1.5,1.385)+.054*nail
    const closed=at(grip[i]),extended=at(release[i])
    if(digit===0)closed.z+=2.663*S(j,5.17,9.572)
    if(digit===3)closed.y+=4.617*S(j,4.33,9.94)
    if(digit===4)closed.z-=3.556*S(j,5.117,9.667)
    return [closed,extended,mixTone(tint,joint,nail),nail]
 })
}

export function orchidPinch(){
 const q=quilt()
 metacarpals(q)
 for(let i=0;i<5;i++)fingertip(q,fingers[i],i)
 const hand=q.finish(true)
 fuseWebs(hand)
 return hand
}

// Blend the proximal phalanges into the back of the hand. A clamp on
// the dot product keeps opposing finger surfaces from sharing a normal.
function fuseWebs(g){
 const palm=56*18,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color
 const a=V(),b=V(),near=V(),far=V(),blend=V()
 for(let i=palm;i<p.count;i++){
    a.fromBufferAttribute(p,i)
    if(a.z<.014)continue
    let nearest=-1,r=.0067**2
    for(let j=0;j<palm;j++){
       const d=a.distanceToSquared(b.fromBufferAttribute(p,j))
       if(d<r){r=d;nearest=j}
    }
    const j=nearest
    if(j<0)continue
    near.fromBufferAttribute(n,i);far.fromBufferAttribute(n,j)
    const w=.694*(1-S(r,.00091**2,.0067**2))*S(near.dot(far),-.746,.716)
    blend.copy(near).lerp(far,w).normalize()
    n.setXYZ(i,blend.x,blend.y,blend.z)
    blend.copy(far).lerp(near,w*.518).normalize()
    n.setXYZ(j,blend.x,blend.y,blend.z)
    near.fromBufferAttribute(c,i);far.fromBufferAttribute(c,j)
    blend.copy(near).lerp(far,w*.741)
    c.setXYZ(i,blend.x,blend.y,blend.z)
    blend.copy(far).lerp(near,w*.356)
    c.setXYZ(j,blend.x,blend.y,blend.z)
 }
 for(const norm of [n,...g.morphAttributes.normal]){
    for(let i=0;i<56;i++){
       const t=tau*i/56
       a.set(cos(t)/32.1,sin(t)/24.2,.00173).normalize()
       norm.setXYZ(i,a.x,a.y,a.z)
    }
 }
}

// Carry the dorsal tendons from the wrist into a tapered forearm and
// carry the sleeve all the way to the shoulder, including the turned hem.
function sleeve(){
 const q=quilt()
 const arm=[
   [0,32.1,24.2,.973],[4,32.01,24.27,.987],[10,32.66,24.72,.992],
   [15,33.536,25.82,1.022],[20,33.847,26.417,1.01],[26,33.33,26.69,.978],
   [36,33.426,27.31,.994],[49,33.889,28.434,1.],
   [59,34.192,29.917,.999],[75,35.803,31.24,1.],
   [86,36.48,33.284,.997],[98,37.53,35.33,1.],[116,39.871,37.374,.991],
   [134,42.673,39.496,.987],[148,43.961,41.611,.991],
   [161,44.323,42.941,.995],[178,44.423,43.726,.994],
   [189,44.174,43.83,.978],[201,43.726,44.736,.973],
   [211,42.786,44.086,.964],[221,41.713,42.475,.957],[231,41.487,41.926,.943],
   [238,41.417,41.687,.921],[244,41.961,41.713,.94],[249,42.116,42.23,.932],
   [258,43.161,42.977,.971],[271,46.818,44.983,.962],[285,49.017,48.734,.974],
   [297,51.276,51.371,.958],[311,54.489,55.751,.897],
   [322,56.887,57.961,.853],[335,58.817,60.157,.692],[342,59.513,61.443,.331],[358,60.193,62.671,.198]
 ]
 // Angular origin runs outwards. Use -sin(a) for the increasing arm
 // coordinate, so the two contiguous cuffs share their face winding.
 q.rows(56,arm.length,(i,a)=>{
    const [h,w,r,sun]=arm[i],c=cos(a),s=-sin(a)
    const x=c*w
    const u=h*.001,b=S(h,3,26)
    const tendon=(G(x-7+.051*h,3.1)+.654*G(x+17-.093*h,3.916)+.73*G(x-19-.073*h,3.312))*G(h-41,55)*max(0,s)
    const vein=G(x-4+3*sin(h*.063)-.071*h,1.52)*G(h-54,59)*max(0,s)
    const valley=G(x-6.8+3*sin(h*.063)-.071*h,1.951)*G(h-54,59)*max(0,s)
    const ridge=G(a-3.641+u*1.463,.383)*G(h-152,79)
    const notch=G(a-4.075+.243*u,.131)*G(h-124,74)
    const elbow=G(h-236-3.174*c,7.619)*G(s+.847,.418)
    const muscle=G(a-4.02,.641)*G(h-182,53)
    const shape=b*(tendon*1.037+vein*.887+ridge*3.52-notch*1.832+muscle*2.709-2.141*elbow)
    const p=V(c*(w+shape)-5.617*G(h-167,61)*b,s*(r+shape)-5.118*G(h-235,63)*b,h)
    const color=mixTone(sun+.069*tendon+.081*muscle-.126*elbow-.121*notch-b*.163*valley,
      G(h-219,43)+.387*G(h-17,9))
    color[0]*=1-.173*vein; color[2]*=1+.109*vein
    return [p,p,color,0,[.001*p.x,.001*p.y,.201+.001*h]]
 })
 const fabric=[
    [336,55,53,.41],[334,60.948,60.277,.611],[334.6,64.234,63.893,.786],
    [335.36,65.86,65.27,.934],[336.847,66.361,65.979,1.012],
    [338.12,66.274,66.095,.969],[348.236,66.51,66.652,.978],
    [349.422,66.53,66.857,.865],[350.42,66.78,67.371,.985],
    [351.625,66.618,67.032,1.043],[355,66.931,67.396,.979],
    [359.14,67.351,67.637,.918],[374,68.334,68.751,1.01],
    [386,69.472,69.316,.987],[402,70.429,70.537,.961],
    [424,71.831,72.284,1.017],[445,73.115,73.656,.994],
    [463,73.514,73.336,.982],[481,74,73.39,.999],[507,76.449,75.028,.967],[543,79.479,78.736,.963],[581,71.31,72.687,.914]]
 q.rows(80,fabric.length,(i,a)=>{
    const [h,w,r,shade]=fabric[i],c=cos(a),s=-sin(a)
    const near=1-S(h,338,432)
    const fold=1.821*sin(5*a+.011*h)+1.747*cos(7*a-.021*h)+1.683*cos(11*a+.016*h)
    const hem=2.89*sin(3*a)+1.466*cos(7*a-.641)+1.061*cos(11*a)
    const gusset=G(a-5.41-.0013*h,.071)
    const gain=h<356?.731:1.251
    const rr=gain*(1.133*fold-2.74*gusset)
    const p=V(c*(w+rr),s*(r+rr),h+hem*near+(i===8?.69*sin(72*a):0))
    const light=shade*(.968+.071*fold-.137*gusset+.036*s)
    const tone=i===8?[.057,.154,.166]:i<7?[.021,.092,.098]:[.019,.065,.072]
    return [p,p,swatch(tone,light),2]
 })
 return q.finish()
}


function offeringSkin(paving){
 const skin=new T.MeshStandardMaterial({roughness:.663,vertexColors:true,side:T.DoubleSide})
 skin.onBeforeCompile=shader=>{
   shader.uniforms.orchidTexture={value:twill()}
   shader.uniforms.orchidStone={value:paving.y-.018}
   const vary='varying vec4 anatomy; varying float palmHeight;\n'
   shader.vertexShader='attribute vec4 skinData; uniform float orchidStone;'+vary+shader.vertexShader
      .replace('#include <project_vertex>',`
         anatomy=skinData;
         palmHeight=(modelMatrix*vec4(transformed,1.)).y-orchidStone;
         #include <project_vertex>
      `)
   shader.fragmentShader='uniform sampler2D orchidTexture;'+vary+shader.fragmentShader
      .replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 grain=anatomy.xz+anatomy.y*vec2(.886,.291);
         float nail=smoothstep(.01,.84,anatomy.w)*(1.-step(1.4,anatomy.w));
         float shirt=step(1.4,anatomy.w);
         vec4 weave=texture2D(orchidTexture,grain*7.315)-.502;
         vec4 tone=texture2D(orchidTexture,grain*1.19)-.502;
         float skinVariation=weave.a*.342+tone.a*.177;
         diffuseColor.rgb*=1.+mix(skinVariation,.637*weave.b+.294*weave.a,shirt);
         diffuseColor.rgb*=1.-.588*exp(-36.*max(0.,palmHeight));
         if(shirt<.5&&anatomy.z>.201){
            vec3 arm=anatomy.xyz*1e3;
            float along=arm.z-201.;
            float lateral=arm.x-.029*along;
            float shank=smoothstep(-3.,30.,along)*(1.-smoothstep(180.,298.,along));
            float grainMask=smoothstep(.12,.32,tone.a+weave.a*.3);
            float hair=cos(lateral*1.7-.336*along-.47*sin(.23*along)+weave.a);
            float sheen=grainMask*smoothstep(.681,.982,hair)*(1.-smoothstep(1.3,2.56,fwidth(lateral)));
            float cord=exp(-.26*abs(lateral-13.+.091*along+2.07*sin(.086*along)));
            float sun=1.-smoothstep(228.,366.,along);
            diffuseColor.rgb*=1.+vec3(-.241,-.157,-.084)*shank*cord;
            diffuseColor.rgb*=1.-shank*sheen*.099;
            diffuseColor.rgb*=1.+vec3(.142,.107,.103)*(sun-.786)*smoothstep(0.,16.,along);
         }
         vec2 p=fract(grain*346.)-.5;
         float size=length(fwidth(grain)*346.);
         vec3 q=fract(floor(grain.xyx*346.)*vec3(.117,.1021,.103));
         q+=dot(q,q.yzx+16.92);
         float mark=smoothstep(.057,.152,length(p));
         float speck=smoothstep(.957,.999,fract((q.y+q.x)*q.z))*(1.-mark)*(1.-smoothstep(.248,1.013,size));
         diffuseColor.rgb*=1.-(1.-shirt)*vec3(.424,.457,.473)*speck;
      `)
      .replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         roughnessFactor=clamp(.663-.231*nail+.173*shirt+.187*weave.a,.32,.97);
      `)
      .replace('#include <opaque_fragment>',`
         float rim=1.-max(0.,dot(normalize(vViewPosition),normal));
         vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
         float key=clamp(dot(worldNormal,vec3(.391,.784,.482)),-1.,1.);
         float skylight=.787+.333*key+.073*worldNormal.y;
         outgoingLight*=mix(skylight,1.,nail*.487);
         outgoingLight+=mix(vec3(.019,.012,.009),vec3(.017,.032,.038),shirt)*rim*rim;
         outgoingLight+=vec3(.076,.053,.043)*nail*max(0.,key);
         #include <opaque_fragment>
      `)
 }
 return skin
}
// Soft short-range contact beneath the fingers and the forearm. This
// pass stays on the plinth and fades before the arm rises back to the body.
function grounding(scene,paving){
 const uniforms={base:{value:V()},elbow:{value:V()},rise:{value:V()}}
 const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,uniforms,
    vertexShader:`varying vec2 st;
      void main(){
        st=vec2(position.x,-position.y)+vec2(0.,.118);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
       uniform vec3 base,elbow,rise;
       varying vec2 st;
       float patchShadow(vec3 a,vec3 b,float width){
          vec2 v=b.xz-a.xz;
          float k=clamp(dot(st-a.xz,v)/max(1.e-8,dot(v,v)),0.,1.);
          vec3 w=mix(a,b,k);
          vec2 dist=st-w.xz;
          float radius=width+w.y*.298;
          return exp(-.823*dot(dist,dist)/(radius*radius)-8.873*w.y);
       }
       void main(){
          float fingers=patchShadow(base,rise,.036);
          float cuff=patchShadow(rise,elbow,.046);
          float drop=max(fingers,cuff)+.152*min(fingers,cuff);
          gl_FragColor=vec4(.034,.022,.021,.414*drop);
       }`
 })
 const foot=new T.Mesh(new T.PlaneGeometry(.862,.822),mat)
 foot.position.y=paving.y-.012
 foot.rotation.x=-PI/2
 foot.visible=false;foot.name='Hand • diffuse contact';foot.renderOrder=4
 scene.add(foot)
 function update(origin,R,E){
   const h=origin.y-foot.position.y
   foot.visible=h<.328
   foot.position.x=origin.x;foot.position.z=origin.z+.118
   uniforms.base.value.set(.006,h+.013,-.009)
   uniforms.rise.value.set(R.x,R.y+h,R.z)
   uniforms.elbow.value.set(E.x,E.y+h,E.z)
 }
 return {foot,update}
}
export function offerRig(scene,paving){
 const skin=offeringSkin(paving)
 const shade=grounding(scene,paving)
 const palm=new T.Mesh(orchidPinch(),skin),arm=new T.Mesh(sleeve(),skin)
 palm.name='Hand • orchid stem';arm.name='Forearm • offering'
 palm.castShadow=arm.castShadow=arm.receiveShadow=palm.receiveShadow=true
 arm.frustumCulled=false
 scene.add(palm)
 scene.add(arm)
 const pos=arm.geometry.attributes.position,bind=pos.clone()
 const frame=new T.Matrix4(),X=V(),Y=V(),Z=V(),R=V(),upper=V(),E=V(),P=V()
 const D=V(),A=V(),B=V(),J=V(),dir=V(),side=V(),back=V()
 // The elbow and shoulder remain attached to a fixed-length forearm.
 // The broad arm taper and raised fabric follow the same bend but use
 // separate rings, so the turned seam casts its own rim shadow.
 function put(t,eye,turn,axis,centre,open,retreat,table=null){
    X.copy(axis)
    const release=min(1,max(0,open))
    Z.set(.292,.287-.112*release,.953).applyQuaternion(turn)
    if(table)Z.copy(table.wrist).applyQuaternion(turn)
    Y.crossVectors(Z,X).normalize()
    Z.crossVectors(X,Y)
    palm.quaternion.setFromRotationMatrix(frame.makeBasis(X,Y,Z))
    const pose=palm.morphTargetInfluences
    pose[0]=release;pose[1]=S(t,1.642,1.854)
    pose[2]=S(t,1.571,1.842);pose[3]=S(t,1.531,1.881)
    pose[4]=S(t,1.523,1.816);pose[5]=S(t,1.628,1.816)
    P.set(.004*release+.441*retreat,.011*release+.107*retreat,.014*release+.423*retreat).applyQuaternion(turn)
    palm.position.copy(centre).add(P)
    arm.position.copy(palm.position)
    R.copy(wrist).applyQuaternion(palm.quaternion)
    upper.set(.226,-.248,.041).applyQuaternion(turn).add(eye).sub(palm.position)
    if(table){
       // In a downward view both shoulder and elbow can be behind the eye.
       // Solve back from the pinch, allowing the torso to lean into a reach.
       E.copy(table.forearm).applyQuaternion(turn).multiplyScalar(.246).add(R)
       D.subVectors(upper,E)
       D.y=max(.215,D.y)
       D.normalize()
       upper.copy(E).addScaledVector(D,.311)
    }else{
    D.subVectors(upper,R)
    const d=max(.042,D.length())
    D.divideScalar(d)
    P.set(.941,-.463,.46).applyQuaternion(turn)
    P.addScaledVector(D,-P.dot(D)).normalize()
    const a=.246,b=.311
    const span=(d*d+a*a-b*b)/(2*d)
    const elbow=sqrt(max(.00118,a*a-span*span))
    E.copy(R).addScaledVector(D,span).addScaledVector(P,elbow)
    }
    shade.update(palm.position,R,E)
    A.subVectors(E,R).normalize()
    B.subVectors(upper,E).normalize()
    let last=-1
    for(let i=0;i<pos.count;i++){
       const h=bind.getZ(i)
       if(last!==h){
          const u=S(h,.166,.304)
          const k=L(0,.029,G(h-.236,.041))
          J.copy(R).lerp(E,h/.239).lerp(P.lerpVectors(E,upper,(h-.239)/.313),u)
          const bend=h*(1-S(h,.0,.105))
          J.addScaledVector(Z,bend).addScaledVector(A,-bend)
          dir.copy(A).lerp(B,u).normalize().lerp(Z,1-S(h,.001,.115)).normalize()
          side.copy(X).addScaledVector(dir,-X.dot(dir)).normalize()
          back.crossVectors(dir,side)
          J.addScaledVector(B,k*.421).addScaledVector(A,-k*.421)
          last=h
       }
       P.copy(J).addScaledVector(side,bind.getX(i)).addScaledVector(back,bind.getY(i))
       pos.setXYZ(i,P.x,P.y,P.z)
    }
    pos.needsUpdate=true
    arm.geometry.computeVertexNormals()
    for(let i=0;i<56;i++){
       const t=tau*i/56
       P.set(cos(t)/32.1,-sin(t)/24.2,.00173).normalize().applyQuaternion(palm.quaternion)
       arm.geometry.attributes.normal.setXYZ(i,P.x,P.y,P.z)
    }
 }
 return {arm,palm,put,joints:{wrist:R,elbow:E,shoulder:upper,axis:Z},hide(){shade.foot.visible=false}}
}

