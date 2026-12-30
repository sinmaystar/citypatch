import {random,tau} from '../../../src/engine/sampling.js'

const {cos,sin,floor}=Math
const step=([x,y],a,d)=>[x+sin(a)*d,y-cos(a)*d]
// Seed each cell independently. A change to one shoot leaves the other species intact.
const blades={
  scholar:{green:[94,128,61],seeds:[3911,2616435570]},
  plane:{green:[95,126,58],seeds:[3395851066,1308822614]},
  ginkgo:{green:[106,144,64],seeds:[1779997705,2595456771]},
  willow:{green:[107,139,67],seeds:[1961913660,1868822517]},
  pine:{green:[84,109,63],seeds:[3828997441,956338206]},
  poplar:{green:[104,129,65],seeds:[3414526836,3427743917]},
  shrub:{green:[69,112,42],seeds:[1731926478,3297730831]},
  grass:{green:[152,158,65],seeds:[2337838778,3278120866]},
  oak:{green:[88,119,56],seeds:[813550218,505279099]},
  fruit:{green:[94,136,59],seeds:[2453741210,939265995]}
}
export function paint(){
  const lobes=new Path2D('M0 1 L-.17 .93 -.38 .94 -.52 .86 -.65 .89 -.59 .76 -.73 .74 -.85 .61 -.98 .51 -.7 .45 -.55 .47 -.57 .3 -.69 .24 -.67 .11 -.81 -.01 -.55 .04 -.49 .15 -.33 .18 -.3 -.09 -.21 -.13 -.19 -.27 -.09 -.28 0 -.54 .08 -.29 .19 -.25 .19 -.1 .29 -.02 .22 .22 .44 .15 .43 .04 .77 -.05 .6 .17 .66 .18 .54 .36 .67 .39 .82 .35 .94 .54 .79 .6 .73 .7 .64 .7 .61 .76 .67 .86 .41 .86 .23 .93 Z')
  const fan=new Path2D('M0 1 Q-.66 .46 -.96 -.04 Q-.91 -.15 -.81 -.18 L-.73 -.13 -.75 -.24 Q-.47 -.49 -.14 -.46 L-.04 -.18 .06 -.48 Q.41 -.52 .59 -.34 L.58 -.26 .66 -.29 Q.93 -.16 .98 -.06 Q.8 .36 0 1')
  const ovate=new Path2D('M0 1 Q-.91 .72 -.51 .15 L0 -.54 Q.53 -.05 .58 .29 Q.77 .77 0 1')
  const cordate=new Path2D('M0 1 Q-.71 1.12 -.77 .75 Q-.77 .41 0 -.61 Q.89 .25 .69 .83 Q.61 1.07 0 1')
  const serrate=new Path2D('M0 1 L-.22 .91 -.33 .81 -.39 .83 -.38 .69 -.51 .65 -.47 .56 -.61 .48 -.54 .39 -.63 .29 -.52 .22 -.56 .09 -.42 .05 -.44 -.12 -.28 -.14 -.27 -.27 -.16 -.27 0 -.55 .14 -.28 .25 -.29 .24 -.2 .42 -.12 .37 -.06 .55 .08 .46 .15 .59 .26 .51 .29 .56 .47 .48 .5 .51 .63 .41 .67 .39 .81 .34 .8 .2 .94 Z')
  const lance=new Path2D('M0 1 Q-.57 .69 0 -.53 Q.88 .73 0 1')
  const shapes={plane:lobes,ginkgo:fan,poplar:cordate,oak:serrate,willow:lance}
  const canvas=document.createElement('canvas')
  canvas.width=2304;canvas.height=2880
  const c=canvas.getContext('2d')
  c.scale(.9,.9)
  const rgb=(color,k)=>'rgb('+color.map(x=>Math.round(x*k)).join(',')+')'
  const stroke=(p,q,w,color)=>{
    c.beginPath();c.lineWidth=w;c.strokeStyle=color;c.moveTo(...p);c.lineTo(...q);c.stroke()
  }
  const dot=([x,y],radius,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,radius,0,tau);c.fill()
  }
  function cell(kind,alt){
    const {green,seeds}=blades[kind],r=random(seeds[alt])
    const broad=kind==='scholar'||kind==='plane'||kind==='ginkgo'||kind==='willow'||kind==='oak'
    const twig=()=>rgb([98,85,45],.7+.57*r())
    function leaf(p,a,len,w,light){
      const shape=shapes[kind]??ovate
      c.save()
      c.translate(...p);c.rotate(a);c.scale(w,len)
      const k=light*(broad?.42+r()*1.11:.58+r()*.72)
      const fill=c.createLinearGradient(-.74,1,.62,0)
      fill.addColorStop(0,rgb(green,k*.71))
      fill.addColorStop(.53,rgb(green,k*.96))
      fill.addColorStop(.56,rgb(green,k*1.08))
      fill.addColorStop(1,rgb(green,k*1.29))
      c.fillStyle=fill;c.fill(shape)
      if(len>12){
        c.clip(shape)
        const light=rgb([179,183,86],k)
        if(kind==='ginkgo'){
          // Branching veins spread through the fan from the stalk.
          for(let i=-2;i<=2;i++){
            const fork=[.21*i,.35+.04*Math.abs(i)]
            stroke([0,1],fork,.021,light)
            for(const side of [-1,1])stroke(fork,[.47*i+side*.12,-.5+.18*Math.abs(i)],.015,light)
          }
        }else{
          stroke([0,1.01],[0,-.42],.037,light)
          for(const side of [-1,1])for(let i=0;i<4;i++){
            const radial=kind==='plane'
            stroke([0,radial?1:.95-i*.24],[side*(radial?.28+i*.21:.59),radial?-.47+i*.12:.62-i*.29],.017,light)
          }
        }
      }
      c.restore()
    }
    // Keep the base of each petiole attached to its node.
    function blade(p,a,len,w,light){
      leaf(step(p,a,len),a,len,w,light)
    }
    function petiole(p,a,d){
      const q=step(p,a,d)
      stroke(p,q,1.42,twig())
      return q
    }
    function compound(p,a,size,light){
      // Opposite pairs along the rachis and one terminal leaflet.
      const bend=.7*(r()-.5)
      const pairs=4+floor(3*r())
      for(let j=0;j<pairs;j++){
        a+=bend/pairs
        p=petiole(p,a,size*(15+r()*5))
        for(const side of [-1,1]){
          const b=a+side*(1.17+.43*r()-.54*j/pairs)
          const l=(15+7*r())*size
          blade(petiole(p,b,3.1),b,l,l*(.27+.22*r()),light)
        }
      }
      blade(petiole(p,a,4),a,size*17,size*7,light)
    }
    function willow(p,a,count,spacing,light){
      const bend=.44*(r()-.5)
      for(let j=0;j<count;j++){
        const t=j/count
        const q=step(p,a,spacing*(.74+.42*r()))
        stroke(p,q,2.9-2.1*t,twig())
        const b=a+(j%2?-1:1)*(1.09-.41*t+.57*(r()-.5))
        const size=.78+.61*r()
        blade(q,b,(alt?12.2:22.6)*size,(7+4*r())*size,light)
        a+=bend/count+.1*(r()-.5)
        if(alt)a*=.95
        p=q
      }
    }
    function lateral(q,b,s,light){
      const size=.74+.53*r()
      const end=step(q,b,47+55*r())
      stroke(q,end,2.36,twig())
      if(kind==='scholar'){
        compound(end,b+.4*(r()-.5),size,light)
        compound(end,b-s*1.08,size*.84,light*.94)
      }else if(kind==='willow'){
        willow(q,b,14,11,light)
        willow(end,b-s*1.08,10,9,light*.92)
      }else if(kind==='plane'||kind==='oak'){
        const plane=kind==='plane'
        for(let k=0;k<(plane?3:4);k++){
          const angle=b+(plane?(k-1)*1.43:(k-1.5)*1.19)+.54*(r()-.5)
          const stalk=petiole(end,angle,19+24*r())
          const l=size*(23+16*r())
          blade(stalk,angle+.73*(r()-.5),l,l*(.42+.42*r()),light)
        }
      }else{
        // Several fans emerge from the same short spur.
        for(let k=0;k<6;k++){
          const angle=b+(k-2.5)*.83+.39*(r()-.5)
          const stalk=petiole(end,angle,14+22*r())
          const l=size*(16+10*r())
          blade(stalk,angle+.48*(r()-.5),l,l*(.54+.32*r()),light)
        }
      }
    }
    function shoot(){
      if(kind==='willow'&&alt){
        for(let i=0;i<13;i++){
          const x=(i-6)*.159
          willow([320+31*x,626],x+.18*(r()-.5),31+floor(14*r()),13,.73+.44*r())
        }
        return
      }
      const count=alt?4:5
      const drift=(r()-.5)*.42
      for(let i=0;i<count;i++){
        let p=[320,630],dir=((i+.18+r()*.6)/count-.5)*1.29+drift
        const bend=.74*(r()-.5)
        const reach=(.73+.35*r())*(1-.43*Math.abs(dir))
        let light=.74+.44*r()
        for(let j=0;j<7;j++){
          const a=dir*(j<2?.7:1)+.29*(r()-.5)
          dir+=bend/7
          const q=step(p,a,(55+22*r())*reach)
          stroke(p,q,5.2-.66*j,twig())
          if(j>0){
            const s=j%2===0?-1:1
            const b=a*.39+s*(.48+.81*r())
            lateral(q,b,s,light)
          }
          light*=1.033
          p=q
        }
        if(kind==='scholar'&&alt&&r()<.31)for(let j=0;j<12;j++){
          const tip=petiole(p,dir+.59*(r()-.5),3.7)
          dot(tip,1.8+1.3*r(),rgb([225,210,154],.9+.3*r()));p=tip
        }
        if(kind==='plane'&&alt&&r()<.58){
          const bottom=petiole(p,Math.PI+.47*(r()-.5),53)
          dot(bottom,8,'#957441')
          for(let j=0;j<41;j++)dot(step(bottom,r()*tau,r()*8),1.3+r(),rgb([170,121,66],.67+r()*.59))
        }
      }
    }
    if(broad)return shoot()
    const plume=kind==='pine'
    function stem(p,a,d,light){
      let q=p
      const n=plume?24:4
      const turn=(r()-.5)*1.01
      for(let i=0;i<n;i++){
        a+=turn/n
        const tip=step(q,a,d/n),t=i/n
        stroke(q,tip,2.4-1.9*t,twig())
        q=tip
        const length=(.59+.7*r())*(1.09-.29*t)
        for(const s of [-1,1]){
          const yaw=a+s*(.92+.72*r()-.59*t)
          if(plume){
            const end=step(q,yaw-s*.47,21*length)
            stroke(q,end,1.5+r(),rgb(green,light*(.68+.72*r())))
          }else{
            const end=step(q,yaw,6)
            stroke(q,end,1.3,twig())
            const len=({poplar:23,shrub:20,fruit:21})[kind]*length
            leaf(end,yaw,len,len*(.38+.55*r()),light)
          }
        }
      }
      if(kind==='shrub'&&alt&&r()<.48)for(let j=0;j<13;j++)
        dot(step(q,r()*tau,r()*12),2.2+1.7*r(),rgb([255,193,64],.72+.47*r()))
    }
    if(kind==='grass'){
      for(let i=0;i<104;i++){
        const x=320+72*(r()-.5)
        const a=(r()-.5)*1.23
        const d=310+r()*203-Math.abs(a)*247
        const leaf=step([x,631],a,d),tip=step(leaf,a*2.34,51+96*r())
        const shade=c.createLinearGradient(x,632,...tip)
        const k=r()*.68+.63
        shade.addColorStop(0,rgb([65,66,29],k));shade.addColorStop(1,rgb(green,k))
        c.fillStyle=shade;c.beginPath();c.moveTo(x-8,631);c.quadraticCurveTo(...leaf,...tip)
        c.quadraticCurveTo(leaf[0]+7,leaf[1],x+8,631);c.fill()
        if(alt&&i%9===0){
          for(let j=0;j<48;j++)dot(step(step(tip,a*2.34,-j*1.67),r()*tau,r()*6),2+r(),rgb([203,177,103],.68+.62*r()))
        }
      }
      return
    }
    const count=alt?(plume?6:5):(plume?13:9)
    for(let i=0;i<count;i++){
      const yaw=(i%2?1:-1)*(i/count)*.94+.24*(r()-.5)
      let p=[320,630]
      const light=(alt?.93:.84)+r()*.37
      for(let j=0;j<6;j++){
        const a=yaw*(j===0?.12:j===1?.86:1.38-.12*j)+.3*(r()-.5)
        const end=step(p,a,(63+21*r())*(1-.41*Math.abs(yaw)))
        stroke(p,end,4.7-.68*j,twig())
        if(j>0)for(const s of [-1,1]){
          const b=(.68*a+s*(.39+.55*r()))*(j===1?.68:1)
          if(alt&&j>2&&r()<.23)continue
          const reach=(87+r()*56)*(1-.47*Math.abs(yaw))
          if(plume){
            const mid=step(p,b,reach*.56)
            stroke(p,mid,2.7,twig())
            for(let l=-1;l<=1;l++)stem(mid,.69*b+l*.77,58+r()*33,light)
          }else stem(p,b,reach,light)
        }
        p=end
      }
      stem(p,yaw,95,light)
    }
  }
  // A short spur holds several pale, five-petalled flowers. Keep a
  // separate random stream so flowering never changes summer leaf shapes.
  function blossom(){
    const f=random(986411)
    const petal=new Path2D('M0 0Q-1 -.68 -.14 -1L0 -.87 .14 -1Q1 -.68 0 0')
    function flower(x,y){
      const a=tau*f(),size=9.1+9.6*f()
      const shade=.77+.31*f()
      c.save()
      c.translate(x,y);c.rotate(a);c.scale(.71,.67+.47*f())
      for(let i=0;i<5;i++){
        c.rotate(tau/5)
        c.fillStyle=rgb([248,232,227],shade*(.84+.19*f()))
        c.save();c.scale(size,size);c.fill(petal);c.restore()
      }
      dot([0,0],size*.24,'#bf8074')
      for(let j=0;j<8;j++){
        const q=step([0,0],j*tau/8,size*(.19+.22*f()))
        stroke([0,0],q,.85,'#fff1c2')
        dot(q,1.22,'#eab951')
      }
      c.restore()
    }
    for(let j=0;j<7;j++){
      let q=[320,630]
      const angle=(j-3)*.247
      for(let k=0;k<6;k++){
        const a=angle+.48*(f()-.5)
        const p=step(q,a,88*(1-.34*Math.abs(a))*(.77+.39*f()))
        stroke(q,p,4.1-.54*k,'#5a432b')
        if(k>0)for(const sign of [-1,1]){
          if(k===1&&f()<.6)continue
          const d=step(p,a+sign*(.63+.39*f()),33+43*f())
          stroke(p,d,2.2,'#70523c')
          for(let i=0;i<4;i++){
            const tip=step(d,a+sign*(i*.81-.66),11+22*f())
            stroke(d,tip,1.34,'#868247')
            flower(...tip)
          }
        }
        q=p
      }
    }
  }
  for(const [i,kind] of Object.keys(blades).entries())for(let j=0;j<2;j++){
    c.save();c.translate((i%2*2+j)*640,floor(i/2)*640)
    const orchard=kind==='fruit'&&j===1
    // Share the final cell between a leaf spray and a flower spur.
    if(orchard)c.scale(.5,1)
    c.beginPath();c.rect(6,6,628,628);c.clip()
    c.translate(320,626)
    c.scale(kind==='scholar'||kind==='pine'?.85:.96,.893)
    c.translate(-320,-630)
    cell(kind,j);c.restore()
    if(orchard){
      c.save();c.translate(2240,2560);c.scale(.5,1)
      c.beginPath();c.rect(6,6,628,628);c.clip()
      blossom()
      c.restore()
    }
  }
  return canvas.toDataURL('image/webp',.89)
}
