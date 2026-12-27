// Visible portions of the brachialis, the elbow and the forearm. The
// neutral skeleton runs straight down Y. Dorsal radius/ulna orientation
// twists around that axis on the way from the ulna to the hand.
import * as T from 'three'
import {loft} from './rig-surfaces.js'
const {sin,cos,exp,PI}=Math
const {smoothstep:S}=T.MathUtils
const gaussian=(x,c,w)=>exp(-((x-c)**2)/(w*w))
const arc=(a,centre,r)=>exp(-(1-cos(a-centre))/(r*r*.5))
export function forearmShape(side){
 const rows=[
   // Location, transverse radii, anteroposterior offset, sleeve shadow,
   // lateral lean. The olecranon lies just behind the joint at -308 mm.
   [154,59,60,0,.54,0],[171,61.3,61,-2,.52,0],[181,61,61,-3.2,.586,0],
   [189,60.3,62.6,-3.9,.737,0],[201,59,63.3,-5.3,.888,0],
   [223,54.5,60.8,-6.9,.963,-.7],[241,49.6,56.1,-6.6,.995,-1.2],
   [258,45.1,50.1,-4.6,.99,-1.4],[272,42.4,45.9,-2.3,.983,-1.7],
   [283,41.9,42.1,.7,.968,-1.5],[292,42.6,41.5,2.9,.963,-1],
   [303,43.7,42.8,4.6,.956,0],[311,43.9,43.1,4.8,.948,1],
   [318,43.6,43,4.6,.936,2],[328,43.3,44.3,3.5,.939,3.9],
   [337,43.8,46.7,1.6,.96,5.8],[351,45.1,48.9,-1.6,.985,7.1],
   [369,46,49.3,-4.1,.996,7.5],[389,44.6,47.1,-5.3,.997,7.1],
   [409,42.1,43.6,-5.1,.998,6.2],[431,38.5,40.1,-4.2,.995,5.2],
   [448,35.1,37.5,-3.4,.989,4.3],[471,31.6,35.1,-2.4,.991,3.1],
   [493,29,33.8,-1.6,.991,1.75],[509,27.3,33.1,-.8,.982,.78],
   [520,26.6,33.2,-.17,.981,.13],[525,26.4,33.34,.09,.983,.02],
   [530,26.18,33.2,0,.974,0],[535,26.02,33.04,0,.969,0],[538,26,33,0,.97,0]
 ]
 const n=32
 const g=loft(rows.map(([d,w,h,o,c,x])=>[-.001*d,.001*w/.916,.001*h/.931,.001*o,c,0,.001*x*side]),n)
 const {position:p,occlusion:t}=g.attributes
 for(let i=0;i<p.count;i++){
    const k=Math.floor(i/n),a=side*(i%n)*2*PI/n
    const y=rows[k][0],u=(y-310)/230
    const biceps=gaussian(y,219,49),ulna=gaussian(y,313,21)
    const extensors=gaussian(y,379,63),shaft=gaussian(y,421,83)
    const thumb=arc(a,2.38-.81*u,.44),dorsal=arc(a,1.142-.499*u,.37)
    const hollow=arc(a,1.72-.71*u,.14),valley=arc(a,.42+.24*u,.121)
    const wrist=gaussian(y,512,10)*(arc(a,.27,.35)+arc(a,2.926,.319))
    const limit=1-S(y,499,530)
    const vein=arc(a,1.58-.457*u+.103*sin(.067*y),.083)*shaft
    const turn=arc(a,1.566,.34)*gaussian(y,305,14)
    const ext=arc(a,.035,.366)*ulna
    const crease=arc(a,3.135,.83)*gaussian(y-5.7*sin(a),302,6.8)
    const groove=biceps*arc(a,1.611-.006*(y-215),.247)
    const tone=limit*(.033*thumb*extensors+.017*ext+.042*turn-.057*groove-
       .105*crease-.044*shaft*hollow-.031*shaft*valley-.081*vein)
    const skin=limit*((2.71*thumb+1.58*dorsal)*extensors+3.33*turn+3.1*ext+
       .886*vein-(1.513*hollow+1.06*valley)*shaft-2.37*groove-2.77*crease)+1.22*wrist*limit
    p.setXYZ(i,p.getX(i)+.001*skin*sin(a)*side,p.getY(i),p.getZ(i)+.001*skin*cos(a))
    t.setX(i,t.getX(i)*(1+tone))
 }
 g.computeVertexNormals()
 {
    // The hand workshop's 32 point cuff shares position and tangent.
    const normal=g.attributes.normal,v=new T.Vector3()
    for(let i=0;i<n;i++){
       const a=i*PI/16
       v.set(.916*sin(a)/26,.0033,.931*cos(a)/33).normalize()
       normal.setXYZ(normal.count-n+i,v.x,v.y,v.z)
    }
 }
 return g
}
export function tintArm(g,palm){
 const {position:p,color:c,finish}=g.attributes
 for(let i=0;i<p.count;i++){
    if(finish.getX(i)!==7)continue
    const y=-p.getY(i)*1000,x=Math.abs(p.getX(i))*1000,z=p.getZ(i)*1000
    const contact=palm?gaussian(y,317,21):0
    const elbow=palm?0:gaussian(y,309,39)*S(z,-21,28)
    const underside=palm?0:gaussian(y,414,80)*(1-S(z,-31,6))
    const dorsal=palm?0:gaussian(y,411,91)*S(x,16,46)
    const warmth=contact*.88+elbow
    const red=1+.033*warmth+.053*underside-.041*dorsal
    const green=1-.119*warmth+.084*underside-.022*dorsal
    const blue=1-.092*warmth+.169*underside+.019*dorsal
    c.setXYZ(i,c.getX(i)*red,c.getY(i)*green,c.getZ(i)*blue)
 }
}
