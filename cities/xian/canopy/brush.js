import {random,tau} from '../../../src/engine/sampling.js'

const {cos,sin,floor}=Math
const step=([x,y],a,d)=>[x+sin(a)*d,y-cos(a)*d]
const blades={
  scholar:[101,129,54],
  plane:[113,132,52],
  ginkgo:[143,158,47],
  willow:[127,151,75],
  pine:[84,109,63],
  poplar:[104,129,65],
  shrub:[69,112,42],
  grass:[152,158,65],
  oak:[108,134,63],
  fruit:[94,136,59]
}
export function paint(){
  const lobes=new Path2D('M0 1 L-.56 .92 -.54 .73 -.97 .52 -.58 .46 -.74 .06 -.34 .22 -.3 -.12 0 -.49 .19 -.13 .23 .24 .72 -.05 .61 .39 .97 .54 .58 .71 .63 .83 Z')
  const fan=new Path2D('M0 1 Q-.81 .49 -.92 .03 Q-.67 -.49 -.19 -.46 L-.04 -.17 .04 -.43 Q.53 -.6 .98 -.06 Q.91 .4 0 1')
  const ovate=new Path2D('M0 1 Q-.91 .72 -.51 .15 L0 -.54 Q.53 -.05 .58 .29 Q.77 .77 0 1')
  const cordate=new Path2D('M0 1 Q-.71 1.12 -.77 .75 Q-.77 .41 0 -.61 Q.89 .25 .69 .83 Q.61 1.07 0 1')
  const serrate=new Path2D('M0 1 L-.22 .91 -.33 .81 -.39 .83 -.38 .69 -.51 .65 -.47 .56 -.61 .48 -.54 .39 -.63 .29 -.52 .22 -.56 .09 -.42 .05 -.44 -.12 -.28 -.14 -.27 -.27 -.16 -.27 0 -.55 .14 -.28 .25 -.29 .24 -.2 .42 -.12 .37 -.06 .55 .08 .46 .15 .59 .26 .51 .29 .56 .47 .48 .5 .51 .63 .41 .67 .39 .81 .34 .8 .2 .94 Z')
  const shapes={plane:lobes,ginkgo:fan,poplar:cordate,oak:serrate}
  const canvas=document.createElement('canvas')
  canvas.width=2304;canvas.height=2880
  const c=canvas.getContext('2d'),r=random(3911)
  c.scale(.9,.9)
  const rgb=(color,k)=>'rgb('+color.map(x=>Math.round(x*k)).join(',')+')'
  const stroke=(p,q,w,color)=>{
    c.beginPath();c.lineWidth=w;c.strokeStyle=color;c.moveTo(...p);c.lineTo(...q);c.stroke()
  }
  const dot=([x,y],radius,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,radius,0,tau);c.fill()
  }
  function cell(kind,alt){
    const green=blades[kind]
    const twig=()=>rgb([98,85,45],.7+.57*r())
    function leaf(p,a,len,w,light){
      const shape=shapes[kind]??ovate
      c.save()
      c.translate(...p);c.rotate(a);c.scale(w,len)
      const k=light*(.58+r()*.72)
      const fill=c.createLinearGradient(-.74,1,.62,0)
      fill.addColorStop(0,rgb(green,k*.71))
      fill.addColorStop(.53,rgb(green,k*.96))
      fill.addColorStop(.56,rgb(green,k*1.08))
      fill.addColorStop(1,rgb(green,k*1.29))
      c.fillStyle=fill;c.fill(shape)
      if(len>12){
        c.clip(shape)
        const light=rgb([179,183,86],k)
        stroke([0,1.01],[0,-.42],.037,light)
        for(const side of [-1,1])for(let i=0;i<4;i++){
          const radial=kind==='ginkgo'||kind==='plane'
          stroke([0,radial?1:.95-i*.24],[side*(radial?.28+i*.21:.59),radial?-.47+i*.12:.62-i*.29],.017,light)
        }
      }
      c.restore()
    }
    const plume=kind==='scholar'||kind==='pine'
    const hanging=kind==='willow'&&alt
    function stem(p,a,d,light){
      let q=p
      const n=kind==='pine'?24:plume?5:kind==='willow'?13:4
      const turn=(r()-.5)*1.01
      for(let i=0;i<n;i++){
        a+=turn/n
        const tip=step(q,a,d/n),t=i/n
        stroke(q,tip,2.4-1.9*t,twig())
        q=tip
        const length=(.59+.7*r())*(1.09-.29*t)
        for(const s of [-1,1]){
          const yaw=a+s*(.92+.72*r()-.59*t)
          if(kind==='scholar')leaf(q,yaw,10*length,4.2+3*r(),light)
          if(kind==='pine'){
            const end=step(q,yaw-s*.47,21*length)
            stroke(q,end,1.5+r(),rgb(green,light*(.68+.72*r())))
          }
          if(kind==='willow'){
            const b=hanging?yaw:Math.abs(yaw)<1.6?yaw:s*2.21
            leaf(q,b,21*length,2.5+3*r(),light)
          }
          if(!plume&&kind!=='willow'){
            const end=step(q,yaw,kind==='ginkgo'?14:6)
            stroke(q,end,1.3,twig())
            const len=({plane:29,ginkgo:20,poplar:23,shrub:20,oak:27,fruit:21})[kind]*length
            leaf(end,yaw,len,len*(.38+.55*r()),light)
          }
        }
      }
      if(kind==='scholar'){
        leaf(q,a,12,6,light)
        if(alt&&r()<.09)for(let i=0;i<11;i++){
          const tip=step(q,a+.52*(r()-.5),3.6)
          stroke(q,tip,1.1,twig())
          dot(tip,1.8+1.3*r(),rgb([225,210,154],.9+.3*r()));q=tip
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
    if(hanging){
      for(let i=0;i<19;i++){
        let p=[320+(r()-.5)*45,624]
        const light=.78+.48*r()
        const yaw=(i-9)*.055
        for(let j=0;j<5;j++){
          const a=yaw*(1.3-.28*j)+.14*(r()-.5)
          const end=step(p,a,78+29*r())
          stroke(p,end,3.2-.46*j,twig())
          stem(p,a,97,light);p=end
          if(j>1&&r()>.79)break
        }
      }
      return
    }
    const count=kind==='willow'?8:alt?(plume?6:5):(plume?13:9)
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
      if(kind==='plane'&&alt&&r()<.6){
        const bottom=step(p,Math.PI+.47*(r()-.5),49)
        stroke(p,bottom,1.55,twig());dot(bottom,8,'#957441')
        for(let j=0;j<41;j++)dot(step(bottom,r()*tau,r()*8),1.3+r(),rgb([170,121,66],.67+r()*.59))
      }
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
