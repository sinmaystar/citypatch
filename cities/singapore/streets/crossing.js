// Pushbutton feedback is tied to the same phase used by drivers and
// pedestrians. Requesting priority never releases two conflicting flows.
import * as T from 'three'
const {abs,min,max,ceil,sin,cos,hypot,sign}=Math
export const callPosition={value:new T.Vector2(1e6,1e6)}
// Four short rows keep the 200 mm instruction plate sharp without an
// extra per-pole material or draw call. Each icon is an original drawing.
export function drawInstruction(ctx,x,y,row){
 ctx.save()
 ctx.translate(x,y)
 if(row===11){
   ctx.translate(128,32);ctx.scale(4,1)
   const g=ctx.createConicGradient?.(1.03,0,0)||ctx.createLinearGradient(-29,-29,29,29)
   for(const [u,color] of [[0,'#717a77'],[.17,'#d4d8d1'],[.26,'#fbfaea'],[.36,'#a2aba7'],[.49,'#5b6562'],[.58,'#bac4c4'],[.71,'#e2e1d4'],[.91,'#989f98'],[1,'#717a77']])g.addColorStop(u,color)
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,30.7,0,Math.PI*2);ctx.fill()
   for(let r=3;r<31;r+=1.5){
     ctx.strokeStyle=r>29?'#deded7':'#48534f36';ctx.lineWidth=.42
     ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()
   }
   ctx.restore();return
 }
 ctx.fillStyle='#f2f0dd';ctx.fillRect(0,0,256,64)
 ctx.fillStyle='#192129'
 if(row===10){
   ctx.font='bold 26px Arial, sans-serif';ctx.fillText(/* on sign */'Press For Green Man',128,31,235)
 }else{
   ctx.fillRect(3,1,54,62)
   ctx.fillStyle=row===7?'#ec4536':'#05ec80'
   const walk=row!==7
   ctx.beginPath();ctx.arc(30,13,5.5,0,Math.PI*2);ctx.fill()
   ctx.lineCap='round';ctx.strokeStyle=ctx.fillStyle
   const limb=(x,y,a,b,w)=>{
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.stroke()
   }
   limb(30,21,30,35,8)
   for(const side of [-1,1]){
      limb(30+side*4,23,30+side*(walk?14:9),side>0&&walk?23:34,4)
      limb(30+side*1.9,36,30+side*(walk?11:4),50,5)
   }
   if(row===9){
     ctx.strokeStyle='#f2f0dd';ctx.lineWidth=1.9;ctx.setLineDash([5,4])
     ctx.strokeRect(5,3,50,58)
   }
   ctx.fillStyle='#17212a'
   if(row===9){
     ctx.font='bold 20px Arial, sans-serif';ctx.fillText(/* on sign */'DO NOT START',154,19,181)
     ctx.fillText(/* on sign */'TO CROSS',154,43,181)
   }else{
     ctx.font='bold 24px Arial, sans-serif';ctx.fillText(row===7?/* on sign */'DO NOT CROSS':/* on sign */'CROSS WITH CARE',154,31,185)
   }
 }
 ctx.restore()
}

export function pushbutton(kit,lights,labels,q,site,frame){
 const {x,y,z,ux,uz,side,l}=site
 // Angle the face into the walking line, towards the dropped kerb.
 const fw=sign(l)||1
 const dx=ux*side*.51-uz*fw*.86,dz=uz*side*.51+ux*fw*.86
 const {p,box}=frame(kit,x+dx*.101,y,z+dz*.101,dz,-dx)
 box(0x303837,0,1.334,.004,.181,.246,.034)
 for(let j=0;j<4;j++){
    const h=1.449-.0575*j
    labels.label('Pushbutton',7+j,p(-.084,h-.0575,-.014),p(.084,h-.0575,-.014),p(.084,h,-.014),p(-.084,h,-.014))
 }
 // Narrow case, curved flanges and stainless actuator. The call lamp is
 // keyed by position so two buttons in the same batch can differ.
 box(0x414b4c,0,1.079,.004,.141,.229,.035)
 for(const i of [-1,1]){
    box(0x586364,i*.069,1.078,-.084,.008,.197,.018)
    box(0x586364,0,1.078+i*.098,-.084,.133,.006,.018)
    const point=(u,h)=>p(i*u,1.078+h,-.0954)
    for(const j of [-1,1]){
       const y=j*.083
       kit.face(0x99a09b,point(.052,y+.005),point(.061,y+.005),point(.061,y-.005),point(.052,y-.005))
       kit.face(0x27343a,point(.054,y+.002),point(.061,y+.0007),point(.061,y-.002),point(.054,y-.0007))
    }
 }
 box(0x172025,0,1.079,-.042,.154,.215,.081)
 box(0x303d40,0,1.078,-.082,.147,.206,.014)
 const endcap=(c,h,r,a)=>{
   const center=p(0,h,a)
   let d=p(r,h,a)
   for(let i=1;i<=20;i++){
     const angle=i*Math.PI/10,u=p(cos(angle)*r,h+sin(angle)*r,a)
     kit.face(c,center,d,u);d=u
   }
 }
 kit.rod(0x869391,p(0,1.041,-.087),p(0,1.041,-.108),.054,.049,20)
 endcap(0x394243,1.041,.049,-.1082)
 kit.rod(0x788788,p(0,1.041,-.1084),p(0,1.041,-.121),.043,.037,20)
 endcap(0x9aa598,1.041,.0371,-.1214)
 labels.label('Brushed piston',11,p(-.0382,1.003,-.1222),p(.0382,1.003,-.1222),p(.0382,1.079,-.1222),p(-.0382,1.079,-.1222))
 const c={r:1,g:0,b:4+q.phase/16}
 lights.face(c,p(-.027,1.14,-.0904),p(.027,1.14,-.0904),p(.027,1.156,-.0904),p(-.027,1.156,-.0904))
 const a=fw*side
 kit.face(0x97ceef,p(a*.023,1.119,-.091),p(-a*.021,1.13,-.091),p(-a*.021,1.108,-.091))
}

export function digits(lights,q,face){
 const bar=(x,y,u,v,s,d)=>{
   const c={r:d,g:s,b:6+q.phase/16}
   const p=(a,b)=>face.p(x+a*u,y+b*v,-.0783)
   lights.face(c,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
 }
 for(const tens of [0,1]){
   const x=tens?-.05:.05,y=2.284
   bar(x,y+.089,.029,.0069,0,tens)
   bar(x+.034,y+.045,.0069,.034,1,tens)
   bar(x+.034,y-.045,.0069,.034,2,tens)
   bar(x,y-.089,.029,.0069,3,tens)
   bar(x-.034,y-.045,.0069,.034,4,tens)
   bar(x-.034,y+.045,.0069,.034,5,tens)
   bar(x,y,.029,.0069,6,tens)
 }
}

export const displayShader=`
      if(code>5.5){
         if(phase>16.&&phase<30.42){
           int value=int(ceil(30.42-phase));
           int digit=diffuseColor.r>.5?value/10:value%10;
           int pattern=digit==0?63:digit==1?6:digit==2?91:digit==3?79:digit==4?102:digit==5?109:digit==6?125:digit==7?7:digit==8?127:111;
           int bit=1<<int(diffuseColor.g+.5);
           if((diffuseColor.r<.5||digit>0)&&(pattern&bit)!=0)rgb=vec3(.041,1.568,.27);else rgb=vec3(.006,.009,.008);
         }else discard;
      }else if(code>3.5){
         rgb=length(buttonXZ-activeButton)<.42?vec3(2.1,.052,.012):vec3(.135,.018,.012);
      }else if(code>1.5){
`

