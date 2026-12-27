// Close-up goods for the Pagoda Street stalls. All wares have volume;
// boards use an atlas of local typography. No photography is used.
import {random,tau,rgb} from '../../streets/kit.js'
import {produceCrate} from './market-produce.js'
const {sin,cos,PI,sqrt,hypot}=Math
const ebony=0x362c25,leather=0x805337,strap=0xb87b4f,brass=0xe4bb6b
const ivory=0xe9d7b5,opal=0xfbf7e4,ink=0x181f22,clay=0x9d4830
const print=[0x932c27,0x225351,0xcca656,0x23395a,0xf3f1e4,0x55544d,0x9d5025,0xcf482e,0xbb957d,0x977263]
const fabric=[0x384451,0xb6a674,0xa6050e,0x394538,0x9f6425,0x62242b,0xb09c77,0x5b4345]
export function wares(b,sign){
 const box=b.box.bind(b),rod=b.rod.bind(b),face=b.face.bind(b),rng=random(734568347)
 function turn(x,y,z,series,n=8,ratio=1){
  let last
  for(const [h,r,c] of series){
   const row=[]
   for(let j=0;j<n;j++){
    const a=j*tau/n
    row.push([x+r*cos(a),y+h,z+r*ratio*sin(a)])
   }
   if(last)for(let j=0;j<n;j++){
    const k=(j+1)%n
    if(!r)face(c,last[j],row[j],last[k])
    else if(last[0][0]===x)face(c,last[j],row[j],row[k])
    else face(c,last[j],row[j],row[k],last[k],.955+.045*cos(j*tau/n))
   }
   last=row
  }
 }
 // A soft leather handbag, tapered gussets and a curved strap.
 function bag(x,y,z,s,i,t){
   const body=fabric[i%8],trim=i%3===1?ebony:i%3===0?leather:strap
   const w=.181*t,h=.242*t
   const p=(u,v,d)=>[x+u*w,y+v*h,z+s*d*t]
   const a=[[-.84,.016,.066],[-1,.201,.077],[-.955,.918,.054],[-.84,1,.042],[.84,1,.042],[.955,.918,.054],[1,.201,.077],[.84,.016,.066]]
   const out=a.map(v=>p(...v)),back=a.map(([u,v,d])=>p(u,v,-d)),peak=p(0,.41,.098)
   for(let i=0;i<a.length;i++){
    let j=(i+1)%8
    face(body,out[i],out[j],peak,undefined,.98-.12*sin(i*2))
    face(body,back[j],back[i],p(0,.57,-.085))
    face(trim,out[i],back[i],back[j],out[j])
   }
   for(let v of [-1,1]){
    let last
    for(let j=0;j<=7;j++){
     const a=j*PI/7,c=p(cos(a)*.476,.848+.56*sin(a),v*.066)
     if(last)rod(trim,last,c,.013*t,.013*t,5)
     last=c
    }
    for(let d of [-1,1]){
     rod(brass,p(d*.477,.877,v*.066),p(d*.477,.772,v*.071),.018*t,.017*t,5)
     rod(trim,p(d*.477,.772,v*.071),p(d*.475,.582,v*.085),.012*t,.015*t,5)
    }
   }
   box(brass,x,y+h*.571,z+s*t*.099,.058*t,.023*t,.006)
 }
 function merch(x,z,s,w,i){
  for(let k=0;k<3;k++){
   const u=x+(k-1)*w*.316
   for(const side of [-1,1])box(ebony,u+side*w*.153,1.521,z,.035,1.239,.587)
   for(let j=0;j<=2;j++){
    let y=.941+.402*j
    box(leather,u,y,z,w*.308,.04,.613)
    for(let n=0;n<3;n++){
     const v=u+w*.101*(n-1)+.026*rng()
     bag(v,y+.018,z+.061*s,s,Math.floor(rng()*8),.758+.328*rng())
    }
   }
   const n=3+k%2
   for(let j=0;j<n;j++){
    const u0=u+(j-(n-1)*.5)*.313
    const h=.924+.064*rng()
    bag(u0,h,z+.482*s,s,i+k*3+j,.652+.15*rng())
    if(j===1)sign(7,u0+.181,1.024,z+.615*s,.192,.141,s<0?PI:0)
   }
  }
 }
 function gifts(x,z,s,w,i){
   for(let k=-2;k<=2;k++){
    const u=x+w*.188*k
    if((i+k)%2===0){
     // Sea-green and cobalt porcelain in shallow stacks. Hollow lip, foot
     // rings and a dark band under the glaze pick up the light in motion.
     for(const side of [-1,1]){
      const color=(i+k)%4===0?0x94b8ad:0xc7dadd
      const glaze=side<0?0x283964:0x34786e
      const t=2+Math.floor(5*rng()),v=u+side*.178
      for(let m=0;m<t;m++){
       let r=.109+side*.014
       turn(v,.925+m*.04,z-.095*s,[[0,.05],[.083,r,glaze],[.097,r+.007,opal],[.1,r-.006,glaze],[.019,0,color]],10)
      }
      for(let n=0;n<2;n++){
       const ox=z+s*(n===0?.173:.426),yy=.919
       turn(v,yy,ox,[[0,.063],[.021,.071,glaze],[.15,.083,color],[.162,.086,glaze],[.161,.071,ivory],[.032,0,0x827662]],10)
       rod(0x594a34,[v+.019,yy+.062,ox],[v+.048,yy+.283,ox+.039],.01)
       rod(0x75593c,[v,yy+.062,ox],[v-.036,yy+.297,ox-.039],.009)
      }
     }
    }else{
     // Folding paper fans with alternating facets and bamboo ribs
     for(let j=0;j<3;j++){
      let prev
      const v=u+.073*(j-1),y=.988+.076*(2-j),t=.335-j*.05,base=z+s*(j*.214-.062)
      const hub=[v,y,base],c=print[(i+j+k+10)%10]
      for(let n=0;n<=16;n++){
       const a=(n/16-.5)*2.689
       const pt=[v+t*sin(a),y+t*cos(a),base-s*(.117*t*cos(a)+.019*(n%2))]
       const mid=pt.map((q,k)=>hub[k]*.62+q*.38)
       if(prev){
        face(c,prev,pt,hub,undefined,n%2?.774:1)
        face(brass,prev,pt,pt.map((q,k)=>q*.915+hub[k]*.085),prev.map((q,k)=>q*.915+hub[k]*.085),.83)
       }
       if(n%2===0)rod(0xc69d64,[v,y-.044,base+s*.011],mid,.008,.004,4)
       prev=pt
      }
      rod(brass,[v,y-.054,base],[v,y-.041,base],.018,.029,6)
     }
    }
    sign(i%2?8:10,u,1.854,z-.481*s,.527,.374,s<0?PI:0)
   }
   // Embroidered cloth bags hung behind the display
   for(let j=-3;j<=3;j++){
    const u=x+j*w*.132
    const col=print[(i+j+10)%10],y=1.282+rng()*.126,d=z-.476*s
    box(col,u,y,d,.384,.472,.094)
    box(brass,u,y+.123,d+.051*s,.371,.049,.017)
    for(const side of [-1,1]){
     rod(ebony,[u+.114*side,y+.198,d],[u+.106*side,y+.348,d],.013)
     rod(ebony,[u+.106*side,y+.348,d],[u,y+.376,d],.012)
    }
   }
 }
 // Shared vertices make the curved skins round in the close foreground
 // without allocating any new meshes or textures. Tone varies across each
 // fruit, with a blush, recessed stem and dark contact between layers.
 function fruit(x,z,s,w,i,featured){
   const farm=random((x*21801|0)^405519)
   const varieties=[
    [0xec6915,0xffb324,1,.956], [0x92a624,0xf5b832,1.169,.933],
    [0x942628,0xf1472b,1.046,1], [0x6e9229,0xc4bf32,.948,.952],
    [0xdb4f09,0xffb113,.943,1]
   ]
   function fresh(u,h,v,r,kind,top){
     const [color,highlight,stretch,breadth]=varieties[kind]
     const warm=rgb(color),sun=rgb(highlight),a0=farm()*tau,ca=cos(a0),sa=sin(a0)
     const height=stretch*r,glow=.794+farm()*.346,apple=kind===2,mango=kind===1
     const lift=top?1:.834,shift=.124*(farm()-.5),n=top?12:9
     const point=(x,y,z)=>[u+r*(ca*x-sa*z+y*shift),h+height*y,v+r*(x*sa+z*ca)]
     function node(pos,m,l){
       const index=b.p.length/3
       b.p.push(...pos)
       b.c.push((warm.r+(sun.r-warm.r)*m)*l,(warm.g+(sun.g-warm.g)*m)*l,(warm.b+(sun.b-warm.b)*m)*l)
       return index
     }
     const low=node(point(0,-.981,0),.09,.218)
     let prev
     for(const [y,d] of [[-.773,.618],[-.321,.926],[.159,1],[.614,.812],[.888,.423],[.93,.167]]){
       const start=b.p.length/3
       for(let j=0;j<n;j++){
          const a=j*tau/n
          const q=d*(1+(apple?.086:mango?-.074:.006)*y+.024*sin(5*a)*y*y)
          const p=point(cos(a)*q+(mango?.173*y:0),y,sin(a)*q*breadth)
          const m=Math.min(1,Math.max(0,.348+.414*cos(a)+.131*y+.048*sin(4*a)))
          const dark=.586+y*.383+.116*cos(a+.36)
          node(p,m,glow*lift*dark)
       }
       for(let j=0;j<n;j++){
          const k=(j+1)%n
          if(prev==null)b.ix.push(low,start+j,start+k)
          else b.ix.push(prev+j,start+j,start+k,prev+j,start+k,prev+k)
       }
       prev=start
     }
     const stem=point(mango?.177:0,apple?.741:.886,0)
     const high=node(stem,.09,.28)
     for(let j=0;j<n;j++)b.ix.push(prev+j,high,prev+(j+1)%n)
     if(top&&farm()>.379){
        const end=point(.244,1.178,.026)
        rod(0x684623,stem,end,.0034,.0024,4)
        if(farm()<.582){
          const tip=point(1.33,1.24,.184),mid=point(.737,1.263,.127)
          face(0x537628,end,point(.691,1.073,-.267),mid)
          face(0x618a36,tip,mid,point(.691,1.073,-.267))
          face(0x41632b,mid,tip,point(.886,1.105,.429),end)
        }
     }
   }
   for(let j=0;j<5;j++){
    const u=x+(j-2)*w*.187,d=w*.175
    for(let k=0;k<3;k++){
     const y=.929+k*.155,v=z+s*(.338-k*.387),kind=(j+k+i)%5
     const openBay=featured&&(j===2&&k>0||j===1&&k===2)
     if(k&&!openBay){
       box(0x63442c,u,.921+k*.0775,v,d-.037,k*.155,.354)
       for(let t=0;t<k*2;t++)box(0x855435,u,.958+t*.074,v-s*.18,d-.058,.061,.012)
     }
     if(!openBay){
       if(featured)produceCrate(b,u,y,v,d,.36,[0x8d453a,0x496a54,0x917342][(2*j+k)%3])
       else{
         box(0x9e6234,u,y+.057,v-s*.173,d-.042,.118,.021)
         box(0x7e4d31,u,y,v,d,.057,.36)
         box(0xb28550,u,y+.047,v+s*.18,d,.127,.026)
         box(0x856040,u,y+.054,v+s*.194,d-.009,.006,.008)
         for(const a of [-1,1]){
           box(0xb97946,u+a*(d*.5-.012),y+.068,v,.025,.123,.378)
           box(0x884928,u+a*(d*.5-.027),y+.066,v+s*.196,.029,.112,.015)
           rod(0x938275,[u+a*(d*.5-.027),y+.09,v+s*.203],[u+a*(d*.5-.027),y+.09,v+s*.208],.004,.001,5)
         }
       }
     }
     const r=Math.min(.069,(d-.072)*.099),dx=(d-.082-2*r)/4,dz=r*.994
     for(let a=-2;a<=2;a++)for(let n=0;n<3;n++){
       // Preserve the deterministic stream used by the following stalls.
       const radius=r*(.973+rng()*.054),jitter=(rng()-.5)*.008
       if(openBay||n===2&&a===2)continue
       const top=n===2
       const px=u+(a+(top?.5:0))*dx+jitter,pz=v+(top?.007:n===1?dz:-dz)+(farm()-.5)*.01
       const rise=top?sqrt(Math.max(0,4*r*r-dx*dx*.25-dz*dz)):0
       fresh(px,y+.028+(.933*radius+.936*rise)*varieties[kind][2],pz,radius,kind,top)
     }
     if(!featured&&k===0&&!(j%2)){
       const px=u+.067
       box(0x523f30,px,y+.119,v+s*.212,.015,.166,.017)
       box(0xdfcfa1,px,y+.173,v+s*.222,.233,.129,.009)
       sign(7,px,y+.173,v+s*.231,.221,.118,s<0?PI:0)
     }
    }
   }
 }
 function shirts(u,z,s,id){
  const col=print[id%10],w=.223+.035*rng(),h=.704+.15*rng(),y=1.987-rng()*.054
  const p=(x,v,d=0)=>[u+x,y-v,z+s*d]
  const pt=(x,t)=>p(x*w,.026+.096*(1-Math.abs(x))*(1-t)+t*h,.044+.076*t+.018*sin(x*12+.256*t))
  // Loose sleeves, pleats and folded edges. Preserve the crack of daylight
  // through the collar of each garment.
  for(let k=0;k<10;k++){
   let x=k*.2-1,r=x+.2
   face(col,pt(x,0),pt(r,0),pt(r,1),pt(x,1),.904+.083*cos(x*6))
   face(col,pt(x,.95),pt(r,.95),pt(r,1),pt(x,1),.819)
  }
  const tag=id%2===0?8:5
  sign(tag,u,y-.291,z+s*.136,.233,.109,s<0?PI:0)
  for(let a of [-1,1]){
   rod(ink,p(a*w,.044,.046),p(0,-.039,.032),.01,.012,5)
   face(col,pt(a*.74,0),p(1.441*a*w,.164,.042),p(1.243*a*w,.337,.091),pt(a,.303),.916)
   face(col,p(1.277*a*w,.297,.094),p(1.243*a*w,.337,.096),pt(a,.303),p(a*w,.264,.071),.768)
   rod(col,p(0,.121,.055),p(a*w*.49,.023,.042),.016,.021,5)
  }
  rod(0xa4a5a2,p(0,-.036,.032),[u,2.108,z],.009)
 }
 return {merch,gifts,fruit,shirts}
}

