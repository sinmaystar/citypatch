// Native forest floor species. Each fan segment and posterior lobe is a
// folded surface. The renderer supplies fine ribs that fade with distance.
import {random} from '../../engine/sampling.js'
const {sin,cos,abs,sqrt,PI,pow,hypot,max}=Math
const unit=(x,y,z)=>{const h=hypot(x,y,z)||1;return [x/h,y/h,z/h]}
const at=(p,a,r,h)=>[p[0]+r*cos(a),p[1]+h,p[2]+r*sin(a)]
export function alocasia(m){
 const r=random(82441)
 for(let i=0;i<7;i++){
   const a=i*2.399+.473*r(),dx=cos(a),dz=sin(a),t=i/7
   const d=r()*.169,O=[dx*d,-.084,dz*d],L=.492+r()*.313
   const reach=(.427+.36*r())*(1-.839*t*t),lift=.529+.717*t+.126*r()
   const stem=[O,at(O,a-.371,reach*.242,lift*.561),at(O,a+.046,reach*.769,lift*.876),at(O,a,reach,lift)]
   m.tag=.093
   m.limb(stem,[.022,.013,.009,.007],4,1.081)
   m.tag=.044
   const P=stem[3],rise=-.511+.851*t+.169*r()
   const breadth=.167+.088*r(),bend=(r()-.5)*.179,roll=(r()-.5)*.259
   const gloss=.71+.406*r()
   const k=m.p.length/3
   for(let j=0;j<=9;j++){
     const v=j/9,len=L*v
     const width=breadth*(.728+.532*pow(max(0,sin(v*PI)),.784))*pow(max(.008,1-v),.721)
     for(let b=-3;b<=3;b++){
       const u=b/3,c=abs(u),base=pow(1.-v,6)
       const lobe=L*[0,.079,.221,.301][abs(b)]*base
       const along=len-lobe,side=width*u+bend*v*v
       const ripple=.014*c*sin(v*16+u*1.791+i)+.013*c*c*cos(v*9+i)
       const vertical=rise*v+.186*sin(v*PI)+abs(side)*.372+roll*side-ripple+.104*base*c
       const p=[P[0]+dx*along-dz*side,P[1]+vertical,P[2]+dz*along+dx*side]
       const off=u*.54+roll+.078*sin(v*13+u*1.791+i)
       const n=unit(dx*(v-.266)-dz*off,.817,dz*(v-.266)+dx*off)
       const g=gloss*(.781+.191*t+.137*v)*(b===0?.866:b%2===0?.934:1.091)
       // Growth tag 2.057. The two coordinates hold blade-local position
       // from base to tip and across the folded lamina.
       m.put(p,n,[.064*g,.157*g,.052*g],u*.5+.5,v,v*.031,2.013)
       if(j&&b>-3){
         const q=k+j*7+b+3
         m.ix.push(q-8,q-7,q,q-8,q,q-1)
       }
     }
   }
 }
}

export function licuala(m){
 const r=random(1528)
 for(let i=0;i<8;i++){
   const a=i*2.399+.619*r(),t=i/8
   const O=[.131*cos(a),-.113,.121*sin(a)]
   const h=.741+.561*r()+.821*t*t,d=(.681+r()*.481)*(1.-.94*t*t)
   const P=at(O,a,d,h)
   m.limb([O,at(O,a-.106,d*.441,h*.591),P],[.024,.014,.008],4,1.11)
   const groups=8+i%3,l=.521+r()*.442,open=1.648+.537*r()
   const pitch=.328+.811*t,drop=.287+.143*r(),shade=.774+.462*r()
   const twist=.293*(r()-.5)
   for(let b=0;b<groups;b++){
     const s=(b+.5)*2/groups-1,arc=s*open
     const long=l*(1.-.213*s*s)*(.866+.167*r())
     const spread=(open/groups)*(.853+.146*r())
     const tint=i===0?[.139,.157,.047]:[.082,.195,.046],gain=shade*(.761+.486*r())
     const k=m.p.length/3
     for(let j=0;j<=3;j++){
       const v=j/3
       for(let u=-1;u<=1;u++){
         const angle=arc+u*spread
         const rib=u===0?0:.046*v
         const D=.013+long*v*(u===0&&j===3?.938:1)
         const forward=D*cos(angle),right=D*sin(angle)
         const x=forward*cos(pitch)+.186*v*v
         const y=forward*sin(pitch)-drop*v*v+.091*sin(v*PI)+right*twist-rib
         const p=[P[0]+cos(a)*x-sin(a)*right,P[1]+y,P[2]+sin(a)*x+cos(a)*right]
         const off=.512*u+twist+.236*sin(angle)
         const normal=unit(cos(a)*(v*.511-pitch)+sin(a)*off,.74,sin(a)*(v*.511-pitch)-cos(a)*off)
         const lum=(.493+.651*v)*gain*(u===0?1:.71)
         m.put(p,normal,tint.map(c=>c*lum),u*.5+.5,v,.068*v,2.031)
         if(j&&u>-1){
           const q=k+3*j+u+1
           m.ix.push(q-4,q-3,q,q-4,q,q-1)
         }
       }
     }
   }
 }
}

// A low mat of crabgrass with clusters leaning outward from several nodes.
// Lowering most of the mat into the mown lawn avoids black, isolated tufts.
export function lawn(m){
 const r=random(4192)
 for(let i=0;i<34;i++){
   const a=i*2.399,b=a+.779*r(),d=.746*sqrt(r())
   const h=.092+.126*r(),bend=.114+.184*r(),w=.012+.016*r()
   const O=[d*cos(a),-.024,d*sin(a)]
   const A=at(O,b,bend*.39,h*.762),B=at(O,b+.224,bend,h)
   const dx=cos(b),dz=sin(b),N=unit(dx*.494,1,dz*.494)
   const g=.713+.492*r(),tint=[.112*g,.231*g,.046*g],j=m.p.length/3
   for(const u of [-1,1])m.solid(at(O,b+PI*.5,w*u,0),N,tint,.391,0)
   for(const u of [-1,1])m.solid(at(A,b+PI*.5,w*u*.634,0),N,tint,.821,.013)
   m.solid(B,N,tint,1.024,.032)
   m.ix.push(j,j+1,j+3,j,j+3,j+2,j+2,j+3,j+4)
 }
}


// A trimmed avenue crown, modelled after the compact spindle-shaped trees
// beside Cecil Street. The strongest inner shoots grow upward, outer tips
// turn out and down. Width and height are normalised separately below.
export function avenue(m){
  const r=random(159661)
  m.tag=.172
  const core=[[0,-.227,0],[0,.046,0],[.017,.817,.016],[.046,1.521,.014],
    [.069,2.494,-.036],[.01,3.879,.026],[-.043,4.988,.063],[.012,6.151,.013]]
  m.limb(core,[.109,.087,.068,.057,.041,.034,.022,.009],8,1.13)
  for(let j=0;j<46;j++){
    const t=(j+.43*r())/46,a=j*2.399+.403*r(),y=1.434+4.083*t
    const start=[.029*sin(y*1.347),y,.025*cos(2.64*y)]
    const radius=.318+1.013*pow(max(0,sin(PI*t)),.236)-.041*t
    const offset=(.187+.824*r())*.155
    const elbow=at(start,a-.181,radius*.223,.163+.149*t)
    const tip=at(elbow,a+.107,radius*.329,.113+.151*t)
    m.limb([start,elbow,tip],[.023-.006*t,.013,.004],4,.841)
    const gain=.838+.338*t+.246*r()
    for(let i=0;i<6;i++){
      const b=a+(i-2.5)*.475+.272*r(),inner=i===2||i===3
      const node=inner?elbow:tip
      const reach=radius*((inner?.479:.294)+.244*r())
      const turn=i%3===0?-.541+.233*r():-.127+.562*r()
      const lift=turn*(1.-t*t)+(.076+r()*.197)*t*t
      const spread=.572+r()*.433+.169*radius
      const kind=i%3===0?2:i===5?1:3
      m.spray(kind,node,b,reach,lift,spread,(r()-.5)*1.916,gain*(inner?.715:.913),2,.042,offset)
    }
  }
  for(let i=0;i<16;i++)m.spray(i%2?2:3,[.01,5.73,.011],i*2.399,.417+.629*r(),.143+.312*r(),.696,.233*r(),1.109,2,.035,.166)
  let w=0,h=0
  for(let i=0;i<m.p.length;i+=3){w=max(w,hypot(m.p[i],m.p[i+2]));h=max(h,m.p[i+1])}
  for(let i=0;i<m.p.length;i+=3){m.p[i]*=1.384/w;m.p[i+1]*=6.412/h;m.p[i+2]*=1.384/w}
}
// Strap foliage for road verges. Each curled leaf has a fold down the
// midrib, a slight twist and fine lengthwise veins in the close shader.
export function spiderLily(m){
  const r=random(68192)
  m.tag=.044
  // Allow neighbouring rosettes to overlap. A single radial origin reads
  // as a row of regularly spaced flowerpots at kerb height.
  const roots=[]
  for(let n=0;n<4;n++){
    const a=n*2.512+.339*r()
    roots.push([.144*cos(a),.144*sin(a)])
  }
  for(let i=0;i<39;i++){
    const turn=i*2.399+.888*r(),t=pow((i+.523*r())/39,1.637)
    const reach=(.341+.228*r())*(1.-.619*t)
    const peak=.378+.26*t+.142*r()
    const droop=(.324+.147*r())*(1.-.884*t)
    const width=.011+.014*r(),stem=.014+.08*r(),twist=(r()-.5)*2.184
    const a=turn+.427*r(),dx=cos(a),dz=sin(a)
    const u=roots[i%4][0]+cos(turn)*stem,v=roots[i%4][1]+sin(turn)*stem
    const rise=.772+.529*r()
    const c=i%9===0?[.144,.289,.044]:i%5===0?[.076,.208,.047]:[.053,.171,.036]
    const start=m.p.length/3,cols=i%4?2:3
    for(let j=0;j<=8;j++){
      const s=j/8
      const h=peak*(1.-pow(1.-s,2.47))-droop*s*s*s
      const dist=reach*(.713*s*s+.371*s-.084*s*s*s)
      const roll=a+twist*s,across=width*(.841+sin(s*PI)*.322)*(1.-.946*pow(s,6))
      const tangent=peak*2.47*pow(1.-s,1.47)-3.*droop*s*s
      const radial=reach*(1.426*s+.371-.252*s*s)
      for(let side=0;side<cols;side++){
        const k=2*side/(cols-1)-1,b=across*k
        const p=[u+dx*dist-sin(roll)*b,h+abs(b)*.346+b*twist-.042,v+dz*dist+cos(roll)*b]
        const n=unit(-dx*tangent+sin(roll)*.248*k,radial,-dz*tangent-cos(roll)*.248*k)
        const g=rise*(.391+.661*s)*(k?1.1:.923)
        m.put(p,n,[c[0]*g,c[1]*g,c[2]*g],.5+.5*k,s,.022*s*s,2.211)
        if(j&&side){
          const q=start+j*cols+side
          m.ix.push(q-cols-1,q-cols,q,q-cols-1,q,q-1)
        }
      }
    }
  }
  let w=0,h=0
  for(let i=0;i<m.p.length;i+=3){w=max(w,hypot(m.p[i],m.p[i+2]));h=max(h,m.p[i+1])}
  for(let i=0;i<m.p.length;i+=3){m.p[i]*=.603/w;m.p[i+1]*=.694/h;m.p[i+2]*=.603/w}
}

