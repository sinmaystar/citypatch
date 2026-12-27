import * as T from 'three'
import {pi,sides} from '../../../src/models/actors/actors-model.js'

export const shell=[0xffffff,1],fin=[0xffffff,2],flap=[0xffffff,5]
export const alloy=c=>[c,3],lamp=c=>[c,4]
export const bezel=alloy(0x394656),titanium=alloy(0xb5babb),graphite=0x192735,rubber=0x0d1118

// Cross-sections along the fuselage. Positive and negative camber are
// independent. Normals wrap across the seam, including under the radome.
export function fair(rows,count=24,arch=false){
 const points=[],indices=[],ao=[]
 const stride=arch?count+1:count
 for(let k=0;k<rows.length;k++){
   const [z,y,w,h,b=h,x=0,power=1,shade=1,rake=0]=rows[k]
   for(let j=0;j<stride;j++){
     const a=(arch?pi:2*pi)*j/count,s=Math.sin(a),c=Math.cos(a)
     const curve=n=>Math.sign(n)*Math.pow(Math.abs(n),power)
     points.push(x+w*curve(c),y+(s>=0?h:b)*curve(s),z+rake*curve(s))
     ao.push(shade*(1-.19*Math.max(0,-s)))
     if(!k||arch&&j===count)continue
     const i=(k-1)*stride+j,n=(k-1)*stride+(j+1)%stride
     indices.push(i,n,i+stride,i+stride,n,n+stride)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}

const nose=[
 [-5.84,1.539,.009,.009],[-5.69,1.552,.117,.105],
 [-5.31,1.58,.247,.217],[-4.93,1.617,.338,.329],
 [-4.64,1.65,.389,.392,.393,0,.86],
 [-4.1,1.697,.447,.454,.456,0,.78],
 [-3.77,1.71,.483,.461,.488,0,.74],
 [-3.24,1.728,.511,.446,.535,0,.71],
 [-2.51,1.733,.544,.43,.563,0,.68],
 [-1.76,1.734,.617,.448,.568,0,.67],
 [-1.34,1.74,.697,.522,.56,0,.69],
 [-.83,1.739,.833,.576,.55,0,.76],
 [-.1,1.728,.946,.57,.539,0,.76],
 [1.15,1.718,1.16,.47,.522,0,.81],
 [2.6,1.688,1.26,.397,.45,0,.76],
 [3.98,1.68,1.14,.293,.32,0,.87],
 [4.63,1.688,.66,.208,.25,0,.74],
 [5.16,1.69,.212,.13,.13],
 [5.38,1.702,.044,.039,.039],[5.39,1.7,.001,.001]
]

function nacelle(side){
 return [
   [-1.8,1.536,.354,.329,.433,side*.831,.46,1,-.162],
   [-1.48,1.54,.414,.372,.483,side*.865,.52],
   [-.74,1.548,.489,.477,.518,side*.873,.61],
   [.09,1.602,.55,.531,.567,side*.825,.66],
   [1.39,1.635,.566,.584,.571,side*.754,.76],
   [2.72,1.645,.6,.565,.572,side*.717,.92],
   [3.57,1.653,.595,.56,.558,side*.679],
   [4.13,1.661,.563,.537,.537,side*.649],
   [4.51,1.661,.508,.506,.502,side*.637],
   [4.72,1.661,.469,.478,.478,side*.637]
 ]
}
// Each rib runs around its local chord with a rounded leading edge.
const foil=(rows,s,vertical=false,n=18)=>{
 const geo=fair(rows.map(([x,y,a,b,h])=>[s*x,y,(b-a)/2,h,h,(a+b)/2]),n)
 geo.applyMatrix4(new T.Matrix4().set(0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,1))
 if(vertical){
   // Tip cants outboard as the rudder tapers.
   geo.applyMatrix4(new T.Matrix4().set(.35,1,0,s*.49,1*s,0,0,1.79,0,0,1,0,0,0,0,1))
 }
 if(!vertical&&s>0){
   const idx=geo.index.array
   for(let i=0;i<idx.length;i+=3){
     const tmp=idx[i];idx[i]=idx[i+1];idx[i+1]=tmp
   }
 }
 geo.computeVertexNormals()
 return geo
}
const wing=[
 [.422,1.853,-3.41,2.21,.122],[.516,1.85,-3.43,2.21,.222],[.674,1.84,-2.98,2.21,.204],
 [.95,1.834,-2.32,2.21,.174],[1.28,1.84,-1.37,2.21,.149],
 [1.539,1.842,-.86,2.21,.138],[1.95,1.83,-.4,2.21,.116],
 [3.31,1.797,1.065,2.21,.079],[4.005,1.785,1.66,2.21,.052],
 [4.08,1.782,1.788,2.21,.041],[4.092,1.782,1.81,2.21,.001]
]
const tail=[
 [.77,1.649,2.49,5.16,.095],[1.27,1.671,3.02,5.29,.105],
 [2.54,1.719,4.27,5.53,.059],[2.68,1.725,4.443,5.48,.04],[2.71,1.728,4.53,5.39,.004]
]
const rudder=[
 [0,0,2.25,5.19,.12],[.3,0,2.79,5.235,.106],[.65,0,3.28,5.236,.091],
 [1.71,0,4.237,5.353,.047],[1.84,0,4.392,5.32,.04],[1.852,0,4.447,5.26,.007]
]
export function aileron(s,low=false){
 return foil([[1.4,1.834,-.03,.565,.012],[1.47,1.831,-.032,.606,.082],
 [2.84,1.798,-.034,.542,.067],[3.997,1.78,-.033,.459,.039],[4.074,1.778,-.02,.404,.005]],s,false,low?8:14)
}
export function body({add,bar,ball,box,ring},accent,low=false){
 const hull=fair(nose,low?12:36)
 if(!low){
   const a=hull.attributes.position
   for(let i=0;i<a.count;i++){
     if(a.getZ(i)<-1.46&&a.getZ(i)>-3.5&&a.getY(i)>1.92&&Math.abs(a.getX(i))<.384){
       a.setY(i,Math.abs(a.getX(i))<.314?1.714:1.917)
     }
   }
   hull.computeVertexNormals()
 }
 add(hull,[0xffffff,6])
 for(const s of sides){
   const x=.637*s
   add(fair(nacelle(s),low?12:32),shell)
   add(foil(wing,s,false,low?10:22),shell)
   add(foil(tail,s,false,low?8:18),shell)
   add(foil(rudder,s,true,low?8:16),fin)
   add(fair([
     [-1.805,1.536,.36,.335,.44,s*.831,.46,1,-.162],
     [-1.825,1.536,.336,.308,.409,s*.831,.46,1,-.162],
     [-1.804,1.536,.313,.282,.39,s*.831,.47,.66,-.162]
   ],low?10:24),bezel)
   add(fair([
     [-1.804,1.536,.314,.283,.391,s*.831,.47,1,-.162],
     [-1.73,1.534,.29,.251,.345,s*.831,.5,.74,-.154],
     [-1.51,1.52,.01,.01,.01,s*.831,.51,.4,-.05]
   ],low?10:22),rubber)
   bar(bezel,[x,1.661,4.41],[x,1.661,4.916],.504,low?12:32,.47)
   if(low){
     bar(graphite,[x,1.661,4.81],[x,1.661,5.53],.458,12,.367)
     add(aileron(s,true).translate(0,0,2.2),shell)
     continue
   }
   for(const z of [4.52,4.74,4.871])ring(titanium,x,1.661,z,.495-(z-4.51)*.063,.012,0,0,28)
   // Leading-edge strips, tip rails and inset navigation lamps.
   const at=([x,y,z])=>[s*x,y,z]
   for(let i=2;i<wing.length-2;i++)
     bar(i>5?bezel:titanium,at(wing[i]),at(wing[i+1]),.021,7)
   bar(graphite,[4.056*s,1.78,1.452],[4.056*s,1.78,2.8],.058,10,.036)
   ball(lamp(s>0?0x09ffa2:0xff2724),4.056*s,1.784,1.489,.057,.058,.147)
   bar(accent,[1.128*s,3.648,4.219],[1.128*s,3.648,5.375],.036,10,.039)
   ball(lamp(0xffdfc2),1.126*s,3.646,5.34,.032,.032,.087)
   for(let k=0;k<6;k++)bar(bezel,[(.62+.083*k)*s,1.701,-1.754],[(.62+.083*k)*s,1.277,-1.562],.015,6)
   // Racks sit slightly below each station's cambered surface.
   for(const [x,z] of [[1.98,.55],[2.96,1.45]]){
     box(0x7e919d,x*s,1.603,z,.104,.338,.73,.035)
     box(graphite,x*s,1.433,z,.163,.09,1.023,.026)
     box(titanium,x*s,1.408,z,.192,.038,.933)
   }
 }
 if(low){
   ball(0x255071,0,2.25,-2.428,.463,.713,1.31,12)
   return
 }
 bar(bezel,[0,1.535,-6.062],[0,1.542,-5.759],.009,9,.029)
 // Air data probe, dorsal antenna and a central arrestor fairing.
 bar(titanium,[0,1.537,-5.937],[0,1.546,-5.8],.013,9,.02)
 add(fair([[-.523,2.165,.31,.182],[-.234,2.213,.23,.154],[1.601,2.043,.138,.171],[3.241,1.996,.048,.042]]),graphite)
 box(bezel,0,2.364,.472,.049,.271,.232,.018,.33)
 box(accent,0,2.485,.517,.055,.057,.231,.016,.33)
 bar(titanium,[0,1.38,3.42],[0,1.54,5.31],.032)
 bar(bezel,[0,1.54,5.32],[0,1.48,5.187],.051)
}
