import * as T from 'three'
import {v,half,pi} from './actors-model.js'
import {loft,canvas,alloy,leather,lens,lit} from './rig-surfaces.js'
import {web,welting} from './gear-tailor.js'

const flesh=leather(0x3f403f),tan=leather(0x403d36),dark=leather(0x222326)
const suede=leather(0x302f2e),rubber=canvas(0x1e2123),yarn=canvas(0x968d7e)
const brass=alloy(0x898f90),iron=alloy(0x363e46)

// Bones extend along -Y. Shape the long muscles diagonally across the
// radius, preserving the bony edge of the ulna and the two wrist tendons.
function forearm(side){
 const n=24
 const g=loft([[.047,0],[.037,.031,.033],[.019,.045,.045,.003],[.004,.048,.05,.002,.96],
   [-.012,.05,.05,0,.94],[-.025,.052,.054,-.003,.97],[-.046,.055,.058,-.005],
   [-.067,.054,.057,-.005],[-.091,.05,.054,-.003],[-.117,.044,.05,-.001],
   [-.143,.039,.046,.001],[-.165,.036,.043,.001],[-.18,.034,.041,.001],
   [-.192,.034,.041,0,.94],[-.202,.035,.042,0,.78],[-.222,.036,.042,0,.68]],n,.957)
 const {position:p,occlusion:ao}=g.attributes
 for(let i=0;i<p.count;i++){
    const t=-p.getY(i)/.21,a=side*i*2*pi/n,s=Math.sin(a),c=Math.cos(a)
    const peak=(mid,span)=>Math.exp(-(((t-mid)/span)**2))
    const ridge=(angle,power)=>Math.exp((Math.cos(a-angle)-1)*power)
    const radial=ridge(2.48-1.08*t,6)*peak(.32,.32)
    const extensor=ridge(.49+.41*t,9)*peak(.43,.37)
    const flexor=ridge(-2.35-.47*t,5)*peak(.27,.32)
    const wrist=ridge(1.34,38)+ridge(1.96,48)*.83+ridge(-1.77,42)
    const relief=.006*radial+.0045*extensor+.005*flexor+.002*wrist*peak(.84,.19)+
                 .0042*ridge(.15,10)*peak(.9,.073)+.003*ridge(0,5)*peak(.09,.2)
    p.setX(i,p.getX(i)+side*(s*relief+.003*peak(.39,.36)))
    p.setZ(i,p.getZ(i)+c*relief)
    ao.setX(i,ao.getX(i)*(.962+.092*radial+.079*extensor+.041*flexor-.092*peak(.07,.12)*ridge(pi,5)))
 }
 g.computeVertexNormals()
 return g
}

// Cross sections in millimetres. Sweep across the actual digit bends so
// the cut edge, skin and pads share a contour on both sides of the hand.
// Each row gives the centre, radial thickness, lateral span and shading.
function sweep(side,rows,axis=[0,0,1],n=10){
 const path=rows.map(([x,y,z])=>v(side*x,y,z)),guide=v(...axis)
 const position=[],shade=[],index=[]
 for(let i=0;i<path.length;i++){
   const [,,,r,w=r,ao=1]=rows[i]
   const along=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
   const out=guide.clone().cross(along).normalize().multiplyScalar(side)
   const across=out.clone().cross(along)
   for(let j=0;j<n;j++){
      const a=j*2*pi/n,c=Math.cos(a),s=Math.sin(a),k=i*n+j,l=i*n+(j+1)%n
      const point=path[i].clone().addScaledVector(out,r*c).addScaledVector(across,w*s)
      position.push(point.x*.001,point.y*.001,point.z*.001)
      shade.push(ao*(1-.34*s**6-.19*Math.max(0,-c)))
      if(i&&r)index.push(k-n,k,l)
      if(i&&rows[i-1][3])index.push(l,l-n,k-n)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(shade,1))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

// Follow the thumb's existing cross-sections up to the fingertip.
// Reuse both outer facets so the nail bed never cuts into the skin.
function nailBed(thumb,side){
 const {position:p}=thumb.attributes,points=[],ix=[]
 const n=12,top=3
 for(const [i,w] of [[4,.47],[5,.92],[6,.94],[7,.68]]){
    const j=i*n+top
    for(const t of [-1,0,1]){
       const k=points.length/3
       const point=v().fromBufferAttribute(p,j).lerp(v().fromBufferAttribute(p,j+t),w)
       point.x-=side*(t?.00015:.00049)
       points.push(...point.toArray())
       if(k>=3&&t!==-1)ix.push(k-4,k-1,k,k,k-3,k-4)
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}

function fingers(add,side){
 // Stagger the knuckles in an arc. The little finger sits below the
 // others in the guard, and all tips converge towards the palm heel.
 for(const [z,y,w,x] of [[-41,-346,14.6,0],[-12,-350,15.1,2],[17,-346,14.4,0],[43,-336,12.9,-6]]){
   const k=(dx,dy,r,s=1,zScale=1,ao=1)=>[dx+x,y+dy,z*zScale,r,w*s,ao]
   add(sweep(side,[k(21,51,12,.83,.85,.61),k(30,26,16,1.06,.98,.77),
      k(31,8,17.5,1.04),k(30,1,17.1,1.02),k(25,-8,15.7,1),
      k(15,-13,14,.98),k(10,-14,13.4,.97,1,.85),
      k(8,-14,14.5,1),k(6,-14,14.4,1,1,1.23),k(5,-14,11.3,.83,1,.49)]),suede)
   add(sweep(side,[k(40,27,0,0,.95,.51),k(44,21,5.4,.71,.98,.84),
      k(46,14,6.4,.8),k(46,11,6,.8,1,.82),k(46,9,6.8,.81),
      k(45,0,6.9,.82),k(41,-8,5.8,.73),k(35,-12,0,0,1,.69)],undefined,8),rubber)
   add(sweep(side,[k(10,-14,11,.8,1,.46),k(3,-14,12,.88,1,.79),
      k(-9,-14,12.3,.89,.99),k(-17,-13,13.2,.95,.98),
      k(-22,-11,13,.94,.98,.96),k(-26,-7,13,.94,.98,.9),
      k(-29,-2,12.8,.93,.97),k(-31,8,11.6,.87,.95,.98),
      k(-31,14,11.5,.84,.94,.94),k(-30,19,11.3,.84,.93,.9),
      k(-27,25,11,.85,.91,.99),k(-23,31,9.5,.79,.87,.78),
      k(-18,34,6,.61,.84,.61),k(-13,36,0,0,.81,.42)]),flesh)
 }
 // The thumb crosses the proximal index and middle fingers, with a
 // broad leather saddle above the thumb web and a free distal joint.
 add(sweep(side,[[-13,-249,-13,14,19,.68],[-23,-268,-23,22,26],
    [-31,-279,-30,23,23],[-39,-293,-38,20,20],[-43,-303,-40,18,19],
    [-45,-309,-39,19,19],[-45,-311,-39,15,15,.52]],[1,0,0],12),suede)
 const thumb=sweep(side,[[-44,-304,-41,16,15,.54],[-47,-313,-38,15.4,16,.85],
    [-49,-322,-32,15,16],[-50,-326,-27,14,15,.91],[-50,-329,-23,14,15],[-50,-334,-14,13,14],
    [-49,-337,-8,12,13],[-48,-338,-4,9,11],[-47,-339,0,5,6],[-46,-339,1,0,0]],[1,0,0],12)
 add(thumb,flesh)
 add(nailBed(thumb,side),leather(0x514e45))
}

export function glove({add,bar,box,tube},side,marine=false){
 add(forearm(side),canvas(0x55574e))
 const outer=loft([[.049,0],[.034,.039,.043],[.022,.052,.056],[0,.06,.064,0,.91,.002],[-.021,.061,.068,0,1,.005],[-.049,.067,.069,-.004,.82,.004],[-.073,.064,.067,-.003,1,.006],[-.098,.06,.063,-.002,.95,.004],[-.128,.057,.06,-.001,.93,.004],[-.139,.057,.06,0,.84,.005],[-.154,.054,.057,0,.93,.004],[-.171,.051,.055,0,1,.002],[-.185,.049,.053,0,.94,.004],[-.19,.051,.054,0,1,.002],[-.197,.051,.053,0,.86,.002],[-.204,.047,.051],[-.212,.042,.044]],24,.944,side)
 add(outer,marine?[0x535e54,8]:canvas(0x77776c))
 for(const j of (side>0?[2,10]:[22,14]))welting(add,outer,24,j,tan,-.177,-.031,.005)
 add(loft([[-.17,.051,.054],[-.174,.054,.057],[-.199,.053,.056],[-.206,.046,.052]],18,.92),dark)
 box(dark,.061*side,-.059,.004,.019,.12,.073,.009,0,0,-side*.02)
 for(let i=0;i<4;i++)box(rubber,.071*side,-.019-.023*i,.004,.006,.015,.059-.002*i,.002)
 box(canvas(0xb3b7ab),.054*side,-.183,0,.004,.009,.043,.001)
 // Cupped heel and metacarpals around the existing grip centre (0,-.319,0).
 const palm=loft([[-.224,.038,.042],[-.252,.04,.049,0,.72],[-.27,.042,.055],
    [-.284,.041,.059,0,1,0,side*.002],[-.295,.037,.06,0,1,0,side*.006],
    [-.307,.033,.06,0,.9,0,side*.009],[-.318,.03,.059,0,.84,0,side*.009],
    [-.33,.026,.055,-.003,.68,0,side*.006],[-.341,.021,.05,-.005,.48,0,side*.002],
    [-.349,.013,.045,-.008,.42],[-.354,0,0,-.011,.34]],22,.733)
 add(palm,dark)
 for(const j of side>0?[3,8]:[19,14])welting(add,palm,22,j,tan,-.332,-.25,.004)
 fingers(add,side)
 // Low profile wrist closure and stitched leather reinforcement.
 add(loft([[-.202,.035,.042,0,.48],[-.204,.04,.046],[-.211,.043,.048],
    [-.24,.044,.05],[-.248,.043,.051],[-.251,.041,.049,0,.74]],20,.9),rubber)
 add(loft([[-.208,.042,.046],[-.211,.046,.052],[-.214,.047,.053],
    [-.237,.047,.053],[-.24,.046,.052],[-.242,.042,.048]],20,.9),tan)
 for(const y of [-.215,-.235])add(loft([[y+.0008,.0475,.0536],[y-.0008,.0475,.0536]],20,.9),leather(0x988a78))
 const strip=(tint,points,w,d,thread)=>web(add,tint,points.map(([x,y,z])=>[x*side*.001,y*.001,z*.001]),w,d,[0,0,-side],thread,points.length+1)
 strip(suede,[[41,-242,-5],[42,-257,-4],[44,-272,0],[45,-288,5],[42,-306,7]],.042,.005,yarn)
 if(side<0){
   tube(iron,side*.046,-.224,0,.036,.025,0,half,.036,20)
   tube(brass,side*.06,-.224,0,.032,.012,0,half,.032,20)
   tube(lens(0x034458),side*.066,-.224,0,.026,.004,0,half,.026,20)
   for(let j=0;j<12;j++){
      const a=j*pi/6
      box(j%3?iron:brass,side*.068,-.224+.021*Math.cos(a),.021*Math.sin(a),.0015,j%3?.003:.006,.002,0,a)
   }
   bar(lit(0x9afad4),[side*.07,-.232,-.004],[side*.07,-.207,.008],.0018)
   bar(brass,[side*.07,-.224,0],[side*.07,-.219,-.013],.0015)
 }else{
   strip(dark,[[46,-207,0],[48,-218,0],[48,-236,0],[45,-244,0]],.047,.005,yarn)
   tube(iron,.051,-.226,0,.011,.004,0,half,.011,12)
   tube(brass,.053,-.226,0,.008,.003,0,half,.008,12)
 }
}
