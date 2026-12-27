// Build a filtered 4 by 3 cutout atlas. The individual scanned leaflets
// are mounted at the actual rachis and petiole positions of each branch.
// Rendering works from this atlas only, also when played from a file URL.
import {rainTree,sheOak} from './crown.js'
function card(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 return canvas
}
async function plate(files,level){
 const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
 const [color,alpha]=await Promise.all([load(files.color),load(files.alpha)])
 const sheet=card(1024,1024),ctx=sheet.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(alpha,0,0);const mask=ctx.getImageData(0,0,1024,1024)
 ctx.drawImage(color,0,0);const src=ctx.getImageData(0,0,1024,1024)
 const output=[]
 for(const l of [.78,1.,1.188,1.377]){
   const layer=card(1024,1024),c=layer.getContext('2d')
   const dst=c.createImageData(1024,1024)
   for(let i=0;i<src.data.length;i+=4){
     dst.data[i]=src.data[i]*level[0]*l
     dst.data[i+1]=src.data[i+1]*level[1]*l
     dst.data[i+2]=src.data[i+2]*level[2]*l
     dst.data[i+3]=mask.data[i]*1.112-14
   }
   c.putImageData(dst,0,0);output.push(layer)
 }
 return output
}
export async function paint(scans){
 const {PI,sin,cos,floor}=Math
 const canvas=card(4096,3072)
 const c=canvas.getContext('2d')
 const puk=await plate(scans.periwinkle_plant,[1.022,1.077,1.241])
 const blade=new Image();blade.src=scans.anthurium_botany_01.color;await blade.decode()
 const grove=await plate(scans.island_tree_01,[1.127,1.342,1.44])
 const fern=await plate(scans.fern_02,[1.27,1.39,1.21])
 c.scale(2,2);c.imageSmoothingQuality='high'
 let seed=316492
 const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const col=(r,g,b,l)=>'rgb('+Math.round(l*r)+','+Math.round(l*g)+','+Math.round(l*b)+')'
 const branch=(x,y,u,v,w,k)=>{c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const vec=(x,y,t,d)=>[x+d*sin(t),y-d*cos(t)]
 const tile=(i,fn)=>{
   c.save();c.translate(i%4*512,floor(i/4)*512)
   c.beginPath();c.rect(3,3,506,506);c.clip()
   fn();c.restore()
 }
 const broad=[
   [14,19,137,396],[165,17,181,392],[367,23,129,351],[528,22,146,355],
   [705,20,139,404],[17,589,178,416],[215,589,153,426],[427,598,161,417]
 ]
 // A leaf is rooted at the bottom and points upwards. Scale the width
 // independently to foreshorten leaflets that are rolling away from view.
 function leaf(x,y,a,L,w,level,id){
   const [u,v,s,t]=broad[id]
   c.save();c.translate(x,y);c.rotate(a);c.drawImage(grove[level],u,v,s,t,-.5*w,-L,w,L*1.024);c.restore()
 }
 function twig(x,y,a,L,depth,dense){
   const [u,v]=vec(x,y,a,L)
   const m=depth?1.18+depth*1.213:.989
   branch(x,y,u,v,m,col(114,102,66,.78+.433*r()))
   if(!depth){
     const n=5
     for(let j=0;j<n;j++){
       const h=.137+.86*(j+r()*.57)/n,[X,Y]=vec(x,y,a,L*h)
       for(const side of [-1,1]){
         const light=floor(3.99*r())
         const yaw=a+side*(.74+.62*r()-.315*h)
         const len=(27+25*r())*(.877+.267*h)
         leaf(X,Y,yaw,len,len*(.317+.207*r()),light,floor(r()*8))
       }
     }
     leaf(u,v,a,36,13,2,2)
     return
   }
   for(const side of [-1,1]){
     for(let i=0;i<2;i++){
       if(r()>dense)continue
       const f=.333+.397*i+.144*r(),[p,q]=vec(x,y,a,L*f)
       twig(p,q,a+side*(.476+.52*r()),L*(.646+.242*r()),depth-1,dense)
     }
   }
   twig(u,v,a+(r()-.5)*.673,L*(.69+.154*r()),depth-1,dense)
 }
 for(const k of [0,1,2]){
   if(k<2){tile(k,()=>rainTree(c,leaf,k===1));continue}
   tile(k,()=>{
     c.save();c.translate(256,509)
     c.scale(.863,.93)
     for(const sign of [-1,1])
       twig(0,-57,sign*(.517+.303*r()),134,1,.796)
     twig(0,0,r()*.241-.127,151,2,.771)
     c.restore()
   })
 }
 function bed(flowers){
   for(let j=0;j<13;j++){
     const yaw=r()*1.173-.597,a=432+r()*66,b=186+r()*138
     const L=284+r()*142
     branch(b,a,...vec(b,a,yaw,L),2.91,col(102,87,45,.79+.452*r()))
     const turn=flowers&&r()<.612
     for(let i=0;i<9;i++){
       const h=.117+i*.097,[x,y]=vec(b,a,yaw,L*h)
       for(const s of [-1,1]){
         const angle=yaw+s*(.61+.746*r())
         const width=18+21*r()
         leaf(x,y,angle,37+58*r(),width,floor((.58+.417*h)*4*r()),floor(r()*8))
       }
     }
     if(turn){
       const [x,y]=vec(b,a,yaw,L*.941)
       for(let q=0;q<4;q++){
         const d=16+r()*21
         c.save();c.translate(x+r()*32-16,y+r()*28-14);c.rotate(6.28*r())
         c.drawImage(puk[floor(r()*3)],292,248,246,258,-d*.5,-d*.5,d,d*.88)
         c.restore()
       }
     }
   }
 }
 tile(3,()=>bed(false))
  // Palm leaflets span one side of a folded frond. The model uses curved,
  // separate ribbons for its two sides and a solid rachis down the middle.
  for(const k of [4,5]){
    tile(k,()=>{
      for(let i=0;i<130;i++){
        const t=i/130,root=502-482*t
        const length=472*(.15+.85*Math.pow(sin((t*.934+.051)*PI),.42))*(.694+.323*r())
        const rise=(72+69*r())*(1.-t*.45)*(k===4?.94:.77)
        const y=root-11*r(),w=2.5+5.93*r()
        const lum=.52+.62*r()+.24*t
        const shade=c.createLinearGradient(0,y,length,y-rise)
        shade.addColorStop(0,col(63,91,36,lum))
        shade.addColorStop(.23,col(117,145,52,lum))
        shade.addColorStop(.64,col(108,151,74,lum))
        shade.addColorStop(.97,col(189,195,87,lum))
        c.fillStyle=shade
        c.beginPath();c.moveTo(3,y)
        const bend=rise*(.47+r()*.66)
        c.quadraticCurveTo(length*.44,y-bend,length,y-rise)
        c.quadraticCurveTo(length*.26,y-bend+w,3,y+w);c.fill()
        c.beginPath();c.moveTo(3,y+w*.45)
        c.quadraticCurveTo(length*.44,y-bend+w*.42,length,y-rise)
        c.lineWidth=1.2;c.strokeStyle='rgba(232,229,135,.4)';c.stroke()
      }
      branch(4,507,4,14,6,'#d2bf73')
    })
  }
 tile(6,()=>{
   const masks=[[75,103,182,885],[309,18,174,783],[717,91,166,847]]
   for(let i=0;i<masks.length;i++)c.drawImage(fern[i===2?2:1],...masks[i],i*512/3+3,6,164.4,498)
 })
 tile(7,()=>{
   for(let j=0;j<25;j++){
     let a=r()*1.426-.713
     leaf(226+58*r(),508,a,247+r()*207,33+52*r(),floor(4*r()),floor(r()*8))
   }
 })
 tile(8,()=>bed(true))
 tile(9,()=>{
   // Rachis centred on the Alocasia midrib, sides bent to follow the
   // natural contour of the specimen rather than a rectangular UV stamp.
   const sections=[
     [261,824,891,954],[309,802,886,962],[351,788,881,978],[395,763,877,985],
     [435,747,875,997],[476,752,875,993],[514,763,876,984],[558,777,879,967],
     [599,799,883,952],[641,821,888,942],[682,850,894,928],[714,884,899,908]
   ]
   for(let y=0;y<505;y++){
     const pos=y/505*(sections.length-1),i=floor(pos),t=pos-i
     const [X,A,M,B]=sections[i].map((v,j)=>v+(sections[i+1][j]-v)*t)
     c.drawImage(blade,X*2,(A+2)*2,2,(M-A-2)*2,3,3+y,250,1.01)
     c.drawImage(blade,X*2,M*2,2,(B-M-2)*2,252,3+y,255,1.01)
   }
 })
 tile(10,()=>{
   for(let i=0;i<8;i++){
     const yaw=r()*1.14-.57
     c.save();c.translate(221+74*r(),507);c.rotate(yaw)
     const h=363+171*r(),w=73+72*r()
     c.drawImage(fern[floor(4*r())],75,103,182,885,-w*.5,-h,w,h)
     c.restore()
   }
 })
 tile(11,()=>sheOak(c))
 const raster=card(2048,1536),ctx=raster.getContext('2d')
 ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,2048,1536)
 return raster
}
