import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {CityKit,rgb,tau} from '../../../src/models/structures/kit.js'
import {walkMesh} from '../../../src/models/people/model.js'
import {bus,scooter} from '../vehicles.js'

const {cos,sin}=Math
const glass=0x203941,silver=0xa3adaf,red=0xce1d19,white=0xf1fcff,amber=0xe88425
const ink=0x172228,trim=0x1e343e,blue=0x0a5984,cream=0xf3f3ed,teal=0x00a0a1
const pole=0xffae13,rubber=0x15191d,floor=0x6a7878,cabin=0xede8d6
const treatments=new Map([[rubber,0],[teal,1],[blue,1],[glass,2],[silver,3],[red,4],[white,5],[amber,6],[cabin,14]])
const fixed=[0,0,0,0]

// Attributes are the shared fleet finish contract. Pivot W selects the
// axle or sliding panel. Treatment 7 samples a row of the print sheet.
class Body extends CityKit{
  trim=[];axes=[];pivot=fixed
  face(colour,a,b,c,d,k){
    // Body and skirt share one coach mesh and take the route colour
    // from the instance, leaving the stainless steel and glazing alone.
    super.face(colour===teal?0xffffff:colour===blue?0x9687ab:colour,a,b,c,d,k)
    for(let i=0;i<(d?4:3);i++){
      this.trim.push(treatments.get(colour)??this.light??0,0,0)
      this.axes.push(...this.pivot)
    }
  }
  sign(row,a,b,c,d){
    this.face(0xffffff,a,b,c,d)
    this.trim.splice(-12,12,7,0,row+.01,7,1,row+.01,7,1,row+.99,7,0,row+.99)
  }
  geometry(){
    const g=new T.BufferGeometry()
    for(const [name,values,n] of [['position',this.p,3],['color',this.c,3],['treatment',this.trim,3],['pivot',this.axes,4]]){
      g.setAttribute(name,new T.Float32BufferAttribute(values,n))
    }
    g.setIndex(this.ix);g.computeVertexNormals()
    return g
  }
}

export function taxi(body,m,yellow=false){
  const k=new Body(),y=m.roofY,z=m.roofZ
  k.box(ink,0,y-.009,z,.659,.055,.249)
  k.box(0xc6d8be,0,y+.015,z,.673,.032,.232)
  k.box(0xf1f8e4,0,y+.089,z,.656,.128,.202)
  k.box(0xdfeadd,0,y+.154,z,.61,.021,.186)
  for(const side of [-1,1]){
    const v=z+side*.104,x=side*.3
    k.sign(2,[-x,y+.018,v],[x,y+.018,v],[x,y+.143,v],[-x,y+.143,v])
    k.box(0x03dd86,side*.331,y+.092,z,.014,.074,.168)
    const u=side*(m.doorX-.009)
    k.sign(3,[u,m.doorY-.07,m.doorZ+side*.36],[u,m.doorY-.07,m.doorZ-side*.36],
      [u,m.doorY+.09,m.doorZ-side*.36],[u,m.doorY+.09,m.doorZ+side*.36])
  }
  const pod=k.geometry()
  pod.setAttribute('door',new T.Int8BufferAttribute(new Int8Array(pod.attributes.position.count),1))
  return cabPaint(mergeGeometries([body,pod]),yellow)
}

// Carry the stripe height in metres across the full-size and unit bodies.
// Paint panels have two free channels. Their signs identify the two cabs.
function cabPaint(g,yellow,scale){
  const {treatment}=g.attributes
  const length=scale?.length??1,height=scale?.height??1
  for(let i=0;i<treatment.count;i++){
    if(treatment.getX(i)===1)treatment.setXYZ(i,1,-length,yellow?height:-height)
  }
  return g
}

// A unit car fits the actual model's width, height and length at draw
// time. Keep the rake of the glass and the estate's longer roof visible
// from above. At this scale the wheel wells read as one dark sill.
export function distantCar(estate,cab){
  const k=new Body()
  const nose=-.5,front=-.277,back=estate?.416:.327,tail=.5
  const belt=estate?.616:.651
  const points=(x,y,z)=>[[-x,y,z],[x,y,z]]
  const a=points(.441,.154,nose),b=points(.457,.502,nose)
  const c=points(.489,belt,front),d=points(.383,.975,-.087)
  const e=points(.386,1,estate?.331:.156),f=points(.482,belt+.038,back)
  const g=points(.456,.606,tail),h=points(.441,.152,tail)
  function coat(p,q,colour=0xffffff,shade=1){
    k.light=colour===0xffffff?1:0
    k.face(colour,p[0],p[1],q[1],q[0],shade)
  }
  coat(a,b,0xffffff,.82);coat(b,c)
  coat(c,d,glass);coat(d,e);coat(e,f,glass)
  coat(f,g);coat(g,h,0xffffff,.73)
  for(const i of [0,1]){
    const x=i?.5:-.5
    const left=[x,.117,front],right=[x,.117,back]
    k.face(0xffffff,a[i],b[i],c[i],left,.79)
    k.face(0xffffff,left,c[i],f[i],right,.76)
    k.face(0xffffff,right,f[i],g[i],h[i],.74)
    k.face(glass,c[i],d[i],e[i],f[i])
    k.face(rubber,[x,0,front],left,right,[x,0,back])
    for(const side of [-1,1]){
      const z=.502*side,y=side<0?.426:.547
      k.face(side<0?white:red,[x*.44,y-.049,z],[x*.854,y-.049,z],
        [x*.854,y+.049,z],[x*.44,y+.049,z])
    }
  }
  if(cab){
    k.light=0
    k.box(0xf1f8e4,0,1.04,.072,.345,.09,.061)
  }
  const gBody=k.geometry()
  return cab?cabPaint(gBody,!estate,cab):gBody
}

// Below about twenty pixels the roof pack, glazed band, skirt, lights
// and end signs carry more of the silhouette than wheels and handrails.
export function distantCoach(){
  const k=new Body()
  k.box(rubber,0,.371,0,2.12,.727,8.73)
  k.box(teal,0,.698,0,2.476,.933,10.46)
  k.box(blue,0,.326,0,2.486,.181,10.465)
  k.box(cream,0,1.137,0,2.49,.205,10.46)
  k.box(glass,0,1.939,0,2.448,1.458,10.412)
  k.box(teal,0,2.758,0,2.426,.351,10.259)
  k.box(0xd6dfde,0,3.032,.37,1.768,.203,4.39)
  k.box(trim,0,3.138,.37,1.266,.018,3.786)
  for(const side of [-1,1]){
    const z=side*5.229
    k.sign(31,[-side,2.369,z],[side,2.369,z],[side,2.728,z],[-side,2.728,z])
    for(const dir of [-1,1]){
      const x=dir*.824,t=side*5.245
      k.face(side<0?white:red,[x-.152,.56,t],[x+.152,.56,t],[x+.152,.77,t],[x-.152,.77,t])
    }
  }
  return {solid:k.geometry()}
}

function wheel(k,side,z,front,detail){
  const x=side*bus.track*.5
  k.pivot=[x,bus.radius,z,front?2:1]
  const n=detail?26:10
  const hub=(r,d=0,c=0)=>[x+d*side,bus.radius+r*cos(c),z+r*sin(c)]
  for(let j=0;j<n;j++){
    const a=j*tau/n,b=a+tau/n
    const band=(color,r,l,s,t)=>k.face(color,hub(r,l,a),hub(r,l,b),hub(s,t,b),hub(s,t,a))
    band(rubber,.478,-.149,.478,.149)
    band(0x25282c,.478,.149,.391,.173)
    band(ink,.391,.173,.304,.173)
    band(silver,.31,.176,.265,.174)
    band(0x505b60,.265,.17,.232,.155)
    band(0x9ea8ae,.232,.155,0,.155)
    if(detail&&j%2===0)k.rod(ink,hub(.206,.155,a),hub(.206,.159,a),.026,.027,6)
  }
  k.rod(silver,hub(0,.154),hub(0,.186),.129,.113,14)
  k.rod(0x76848b,hub(0,.184),hub(0,.187),.113,0,14)
  k.pivot=fixed
}

function seated(k,x,y,z,shirt,driver=false,rider=false){
  const g=walkMesh(rider?23:driver?3:5,true)
  const {position:p,color,swatch,jointID,link}=g.attributes
  const palette=[0xffffff,0xcf946d,0x282322,shirt,0x25333e,0x181b1d,0x665248,0x199797].map(rgb)
  const start=k.p.length/3
  const shoulder=driver?.61:0,forearm=driver?1.89:Math.PI/2
  function joint(j,a,b,c){
    const side=j%2?1:-1
    if(!j)return [a,b,c]
    if(j===1)return [a,b+.697,c-.022]
    if(j<4)return [a+side*.084,-c,b]
    if(j<8)return [a+side*.084,j<6?b:b-.393,c-.418]
    const angle=j<10?shoulder:forearm
    const elbow=j<10?0:.292
    return [
      a+side*(driver?.189:.173),
      .472-elbow*cos(shoulder)+b*cos(angle)-c*sin(angle),
      -elbow*sin(shoulder)+b*sin(angle)+c*cos(angle)
    ]
  }
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
    const j=jointID.getX(i),weight=link.getW(i)
    let [a,b,c]=joint(j,u,v,w)
    if(weight>0){
      const [x,y,z]=joint(jointID.getY(i),u+link.getX(i),v+link.getY(i),w+link.getZ(i))
      a+=(x-a)*weight;b+=(y-b)*weight;c+=(z-c)*weight
    }
    const dye=palette[swatch.getX(i)]
    k.p.push(x+a,y+b,z+c)
    k.c.push(dye.r*color.getX(i),dye.g*color.getY(i),dye.b*color.getZ(i))
    k.trim.push(0,0,0);k.axes.push(...fixed)
  }
  // The standing office outfit carries a bag in a separate hand joint.
  const index=g.index.array
  for(let i=0;i<index.length;i+=3){
    if(jointID.getX(index[i])>=12)continue
    k.ix.push(start+index[i],start+index[i+1],start+index[i+2])
  }
}

// The courier, steering fork, wheel pivots and cargo share one instance.
// The rider grips sit on the same hand targets as the coach steering rim.
export function electricScooter(close){
  const k=new Body(),{radius,frontZ,rearZ}=scooter
  const n=close?14:6
  for(const z of [frontZ,rearZ]){
    k.pivot=[0,radius,z,z===frontZ?2:1]
    const hub=(x,r,a)=>[x,radius+r*cos(a),z+r*sin(a)]
    for(let j=0;j<n;j++){
      const a=tau*j/n,b=tau*(j+1)/n
      k.face(rubber,hub(-.049,radius,a),hub(-.049,radius,b),hub(.049,radius,b),hub(.049,radius,a))
      for(const side of [-1,1]){
        const h=(r,t)=>hub(side*.049,r,side*t)
        k.face(rubber,h(radius,a),h(radius,b),h(.157,b),h(.157,a))
        if(close&&j%2===0)k.face(silver,h(.175,a),h(.175,a+.18),h(.059,b),h(.059,b-.18))
      }
    }
    if(close)k.rod(trim,[-.064,radius,z],[.064,radius,z],.077,.077,8)
    k.pivot=fixed
  }
  k.box(ink,0,.289,-.069,.342,.115,.855)
  k.rod(teal,[0,.289,-.451],[0,.972,-.534],.081,.134,n)
  k.rod(teal,[0,.341,.155],[0,.69,.155],.202,.182,n)
  k.box(ink,0,.722,.137,.286,.081,.48)
  k.box(teal,0,.871,.59,.522,.399,.477)
  k.box(white,0,1.019,-.64,.164,.084,.062)
  k.box(red,0,.583,.784,.224,.074,.064)
  if(close){
    k.box(ink,0,.65,.536,.418,.056,.487)
    k.rod(ink,[-.312,1.142,-.352],[.312,1.142,-.352],.023,.023,9)
    k.rod(ink,[0,.937,-.531],[0,1.142,-.352],.038,.038,8)
    k.box(teal,0,1.024,-.512,.313,.16,.214)
    k.box(trim,0,1.081,.583,.543,.033,.493)
    k.box(cream,0,.908,.83,.438,.047,.009)
    for(const s of [-1,1]){
      k.rod(silver,[s*.082,radius,frontZ],[s*.082,.611,-.517],.024,.024,6)
      k.rod(trim,[s*.128,.51,.218],[s*.162,.65,.642],.029,.019,5)
      k.rod(ink,[s*.065,radius,rearZ],[s*.075,.574,.241],.031,.031,6)
      k.rod(ink,[s*.159,1.142,-.352],[s*.246,1.284,-.521],.009,.009,5)
      k.box(silver,s*.251,1.299,-.523,.106,.053,.032)
      k.box(cream,s*.262,.908,.59,.008,.047,.404)
      k.box(amber,s*.102,.967,-.624,.05,.035,.036)
    }
    seated(k,0,.829,.099,0x304564,true,true)
  }else{
    k.box(0x344764,0,1.087,.096,.398,.56,.269)
    k.rod(0xd19777,[0,1.366,.08],[0,1.546,.08],.092,.119,6)
    k.rod(cream,[0,1.556,.08],[0,1.69,.08],.124,.083,6)
    for(const s of [-1,1]){
      k.rod(0x344764,[s*.18,1.273,.059],[s*.21,1.142,-.352],.062,.034,4)
      k.box(trim,.101*s,.775,-.154,.122,.176,.432)
      k.box(trim,.101*s,.553,-.289,.129,.418,.145)
    }
  }
  return k.geometry()
}

function cabinFit(k){
  k.light=14
  k.box(floor,0,.363,.1,1.69,.09,10)
  for(const side of [-1,1]){
    for(const [a,b] of [[-4.93,-3.5],[-2.42,1.93],[3.01,5]]){
      k.box(floor,side*1.023,.363,(a+b)/2,.361,.09,b-a)
    }
    for(const z of [bus.frontZ,bus.rearZ]){
      k.box(trim,side*1.022,.994,z,.329,.054,1.131)
      k.box(ink,side*.831,.716,z,.033,.605,1.131)
    }
  }
  k.box(cabin,0,2.75,0,2.41,.032,10.06)
  for(const side of [-1,1]){
    k.box(white,side*.67,2.71,0,.115,.025,9.5)
    k.box(0x393f44,side*.96,2.717,0,.21,.026,9.5)
    k.rod(pole,[side*.47,2.29,-3.5],[side*.47,2.29,4.7],.022)
    for(let j=0;j<15;j++){
      const z=j*.5-2.83,x=side*.47
      if(j%4===0){k.rod(pole,[x,.408,z],[x,2.74,z],.024);continue}
      k.rod(ink,[x,2.29,z],[x,2.145,z],.017)
      for(const sign of [-1,1]){
        k.rod(pole,[x,2.145,z],[x,2.03,z+.075*sign],.012)
      }
      k.rod(pole,[x,2.03,z-.075],[x,2.03,z+.075],.014)
    }
    for(const z of [-2.35,-1.51,-.67,.17,1.01,1.85,2.69,3.53,4.37]){
      if(side>0&&z<.9&&z>-.78)continue
      for(const u of [.577,.998]){
        const x=u*side,h=z>1.45||z< -2?.29:0
        k.box(0x1b6c90,x,.871+h,z,.387,.126,.426)
        k.box(0x126a8c,x,1.182+h,z+.201,.391,.604,.076)
        k.box(0x3085a1,x,1.189+h,z+.152,.323,.483,.027)
        k.rod(silver,[x,.4,z],[x,.832+h,z],.049)
        k.rod(silver,[x-.109,1.507+h,z+.2],[x+.109,1.507+h,z+.2],.015)
        if(u>.8&&(z===3.53||z===1.01||z===.17&&side<0)){
          seated(k,x,.982+h,z,side<0?0xce6842:0x9392bf)
        }
      }
    }
  }
  k.box(trim,-.593,.476,-4.052,1.12,.187,1.872)
  k.box(ink,-.65,.768,-3.96,.279,.41,.301)
  k.box(ink,-.65,.96,-3.96,.53,.21,.53)
  k.box(ink,-.65,1.35,-3.72,.47,.716,.106)
  k.box(trim,-.62,1,-4.82,1.12,.634,.66)
  k.box(ink,-.63,1.314,-4.717,.846,.098,.447)
  k.box(0x586770,-.635,1.371,-4.779,.786,.068,.25)
  k.box(trim,-.657,1.412,-4.847,.715,.046,.248)
  for(const x of [-.812,-.494]){
    k.rod(0x8da9ad,[x,1.346,-4.496],[x,1.346,-4.491],.068,.068,14)
    k.rod(ink,[x,1.346,-4.489],[x,1.346,-4.481],.056,.056,14)
    k.rod(red,[x,1.346,-4.472],[x-.034,1.378,-4.472],.006)
  }
  k.rod(ink,[-.65,1,-4.7],[-.65,1.39,-4.41],.032)
  for(let j=0;j<16;j++){
    const rim=a=>[-.65+.193*cos(a),1.425+.12*sin(a),-4.412-.146*sin(a)]
    k.rod(ink,rim(j*tau/16),rim((j+1)*tau/16),.017)
  }
  const hub=[-.65,1.425,-4.412]
  k.rod(trim,[-.65,1.406,-4.437],[-.65,1.454,-4.39],.073)
  for(const a of [0,Math.PI,-Math.PI/2]){
    k.rod(ink,hub,[-.65+.193*cos(a),1.425+.12*sin(a),-4.412-.146*sin(a)],.025)
  }
  seated(k,-.65,1.098,-3.957,0x8cc7e7,true)
  k.rod(pole,[.235,.418,-3.52],[.235,2.75,-3.52],.028)
  k.box(ink,.22,1.31,-3.654,.289,.272,.148)
  k.box(0x3ab5ac,.22,1.31,-3.73,.208,.129,.01)
  k.box(amber,.22,1.21,-3.73,.159,.038,.012)
  for(const side of [-1,1])k.box(0x77868f,side*.71,1.15,4.989,1,.89,.21)
}

const doors=[-4.05,.02]
function passengerSide(k,g){
  for(const z of doors){
    k.box(amber,1.142,.426,z,.217,.033,1.22)
    for(const dir of [-1,1]){
      const u=z+dir*.289
      k.pivot=g.pivot=[0,0,dir,-1]
      k.box(ink,1.235,.623,u,.037,.442,.566)
      for(const end of [-1,1])k.box(ink,1.233,1.439,u+end*.26,.05,2.157,.044)
      k.box(ink,1.233,2.454,u,.049,.103,.56)
      k.box(ink,1.233,1.211,u,.051,.047,.56)
      k.rod(pole,[1.175,1.035,u],[1.175,1.65,u],.015)
      g.box(glass,1.221,1.618,u,.008,1.592,.47)
      k.pivot=g.pivot=fixed
    }
  }
}

function condenser(k,detail){
  // Roof pack, fan guards, fresh-air intake and two emergency hatches.
  k.box(trim,0,2.951,.37,1.654,.047,4.53)
  k.box(0xd6dfde,0,3.035,.37,1.782,.183,4.38)
  for(const z of [-3.503,3.869]){
    k.box(ink,0,2.947,z,.853,.031,.672)
    k.box(cream,0,2.969,z,.802,.039,.621)
  }
  k.box(ink,0,3.135,1.708,1.512,.028,1.166)
  for(let j=0;j<7;j++){
    const z=1.207+.164*j
    k.face(silver,[-.77,3.156,z],[.77,3.156,z],[.77,3.169,z+.076],[-.77,3.169,z+.076])
  }
  for(const z of [-.946,.386]){
    const n=detail?20:10
    const hub=(a,r)=>[r*cos(a),3.155,z+r*sin(a)]
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n
      k.face(trim,hub(a,0),hub(a,.512),hub(b,.512))
      k.face(0xa9b6b5,hub(a,.512),hub(a,.568),hub(b,.568),hub(b,.512))
    }
    if(!detail)continue
    for(let j=-4;j<=4;j++){
      const x=j*.102,l=Math.sqrt(.51**2-x*x)
      k.face(silver,[x-.012,3.158,z-l],[x+.012,3.158,z-l],[x+.012,3.158,z+l],[x-.012,3.158,z+l])
    }
    k.rod(silver,[0,3.161,z],[0,3.176,z],.122,0,10)
  }
}

export function coach(detail){
  const k=new Body(),g=detail?new Body():k
  const pigment=0xd9e6dc
  k.box(ink,0,.368,.03,1.73,.337,10.125)
  k.box(teal,0,2.848,0,2.427,.184,10.16)
  condenser(k,detail)
  for(const side of [-1,1]){
    const x=side*1.215
    k.box(teal,x,2.757,0,.063,.277,10.056)
    k.box(ink,x,2.547,0,.063,.149,10.056)
    k.box(cream,x,2.778,0,.071,.052,9.946)
    for(const z of [-4.996,-3.45,-1.916,-.595,.641,2.185,3.758,4.995]){
      k.box(trim,x,1.893,z,.067,1.24,.093)
    }
    const panels=side===1?[[-5,-4.635],[-3.465,-.57],[.61,5]]:[[-5,5]]
    for(const [a,b] of panels){
      const mid=(a+b)*.5,l=b-a
      g.box(glass,side*1.218,1.912,mid,.008,1.204,l)
      k.box(ink,x,1.272,mid,.068,.139,l)
      k.box(pigment,x,1.105,mid,.066,.199,l)
      k.box(teal,x,.967,mid,.067,.087,l)
      k.box(blue,x,.899,mid,.068,.051,l)
      k.box(ink,x,2.251,mid,.07,.024,l)
      const strips=[[a,bus.frontZ-.548],[bus.frontZ+.548,bus.rearZ-.552],[bus.rearZ+.552,b]]
      for(const [low,high] of strips){
        const l=Math.min(b,high)-Math.max(a,low)
        if(l<=0)continue
        const z=Math.max(a,low)+l/2
        k.box(teal,x,.56,z,.061,.66,l)
        k.box(blue,x,.31,z,.068,.16,l)
      }
    }
    for(const z of [bus.frontZ,bus.rearZ]){
      wheel(k,side,z,z<0,detail)
      k.box(ink,side*.766,.764,z,.187,.702,1.198)
      for(let j=0;j<12;j++){
        const u=j*Math.PI/12,v=(j+1)*Math.PI/12
        const point=(angle,r)=>[side*1.252,.452+sin(angle)*r,z+cos(angle)*r]
        k.face(ink,point(u,.508),point(v,.508),point(v,.554),point(u,.554))
        k.face(teal,point(u,.554),point(v,.554),[side*1.246,1.04,z+cos(v)*.554],[side*1.246,1.04,z+cos(u)*.554])
      }
    }
    const s=side*1.253
    k.sign(4,[s,.584,-1.426+side*.823],[s,.584,-1.426-side*.823],
      [s,.841,-1.426-side*.823],[s,.841,-1.426+side*.823])
    for(const z of [-3.58,.89,4.72])k.box(amber,side*1.254,.497,z,.012,.061,.145)
    for(let j=0;j<7;j++)k.box(trim,side*1.25,.494+j*.05,4.201,.012,.019,1.15)
    k.rod(ink,[x,2.491,-4.842],[side*1.456,2.386,-5.09],.041)
    k.box(ink,side*1.454,2.121,-5.108,.196,.566,.141)
    k.box(silver,side*1.454,2.119,-5.036,.169,.494,.022)
    for(const dir of [-1,1]){
      const a=1.07*side,b=1.244*side,y=dir*5.224,z=dir*5.005
      const edge=(c,h,H)=>k.face(c,[a,h,y],[b,h,z],[b,H,z],[a,H,y])
      edge(teal,.25,.998);edge(ink,.998,2.701);edge(teal,2.701,2.886)
    }
  }
  passengerSide(k,g)
  k.box(ink,1.235,2.365,-2.677,.038,.274,1.424)
  k.sign(31,[1.263,2.25,-2],[1.263,2.25,-3.354],[1.263,2.48,-3.354],[1.263,2.48,-2])
  for(const side of [-1,1]){
    const z=side*5.161
    k.box(teal,0,.572,z,2.147,.674,.116)
    k.box(blue,0,.291,z+side*.054,2.141,.098,.023)
    k.box(ink,0,.995,z,2.15,.203,.123)
    k.box(ink,0,2.565,z,2.15,.483,.124)
    k.box(trim,0,2.324,z+side*.056,2.148,.044,.031)
    k.box(silver,0,.882,z+side*.059,2.139,.023,.022)
    k.box(teal,0,2.844,z,2.14,.104,.126)
    k.sign(31,[-side,2.368,side*5.23],[side,2.368,side*5.23],[side,2.732,side*5.23],[-side,2.732,side*5.23])
    k.sign(0,[-side*.252,.393,side*5.23],[side*.252,.393,side*5.23],[side*.252,.538,side*5.23],[-side*.252,.538,side*5.23])
    for(const dir of [-1,1]){
      k.box(ink,dir*.87,.655,side*5.22,.344,.348,.042)
      k.box(amber,dir*.974,.758,side*5.246,.094,.085,.012)
      k.box(side<0?white:red,dir*.824,.654,side*5.246,.219,.088,.012)
      k.box(side<0?white:red,dir*.869,.526,side*5.247,.26,.031,.012)
    }
    const rows=side<0?3:5
    for(let j=0;j<rows;j++)k.box(trim,0,.615+j*.055,side*5.228,1.13,.026,.018)
    if(detail)for(const dir of [-1,1]){
      k.box(silver,dir*.863,.579,side*5.246,.251,.014,.012)
      k.box(ink,dir*.9,.378,side*5.225,.207,.055,.021)
      k.box(side<0?white:red,dir*.9,.38,side*5.24,.153,.027,.012)
    }
  }
  g.box(glass,0,1.707,-5.188,2.146,.028+1.235,.012)
  g.box(glass,0,1.704,5.18,2.144,1.25,.012)
  for(const x of [-.695,.296]){
    k.rod(ink,[x+.447,1.01,-5.232],[x,1.159,-5.232],.011)
    k.rod(ink,[x-.216,1.128,-5.231],[x+.269,1.198,-5.231],.014)
  }
  if(detail)cabinFit(k)
  return {solid:k.geometry(),glass:detail?g.geometry():null}
}
