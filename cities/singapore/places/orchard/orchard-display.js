// Retail window displays. Furniture and merchandise fit behind the glass
// and move with the shop floor as it follows the longitudinal slope.
import {hash} from '../../streets/kit.js'
import {window,stone,polished,bronze,shutter,lamp,fabric,plant,black,brass,steel,lamplight,cream} from './orchard-kit.js'
const {sin,cos,PI,min,max,floor,round}=Math
const shade=[0x52352c,0x204236,0xb68536,0x292e33,0x933f29,0x473631,0x283947,0x522725]
const pastries=/bakery|cakebar|candy|dolcetto/i
const dining=/merc[iy]|binary|siam|french|mare|opus|restaurant|kitchen|lounge|jade|pita|tea |chui|coffee|café|^b i n/i
const fashion=/society|archive|atelier|t a i|gallery|scarlet|s i n g|silk|a u r a|haberdashery|maison|^s o c|fleurs/i
const jewellery=/jewel|écrin|optics|lacquer|j e w/i
function pendant(g,x,h,d,seed,type){
 const c=type%3===0?brass:type%3===1?0xd6c8a7:black
 const drop=min(h-.674,1.962+hash(seed,x)*.418)
 g.box(0x393633,x,(h+drop)*.5,d,.011,h-drop,.011)
 g.rod(c,[x,drop+.171,d],[x,drop+.051,d],.049,.168,8,bronze)
 g.rod(0xffdc95,[x,drop+.051,d],[x,drop-.034,d],.156,.082,8,lamp)
 if(type%4===2)g.rod(c,[x,drop+.176,d],[x,drop+.137,d],.052,.314,8,bronze)
}
function valance(g,w,h,seed){
 const c=shade[seed%shade.length]
 const count=round(w/.227)
 const proj=seed%2===0?1.783:1.644
 const top=h-.416,hem=h-1.007
 if(hem<2.637)return
 const pt=(i,y,d)=>g.pt((i/count-.5)*(w-.17),y,d)
 for(let i=0;i<count;i++){
    const color=i%2===1?c:0xf3e2bd
    const j=i+1
    g.batch.quad(color,fabric,pt(i,hem,proj),pt(j,hem,proj),pt(j,top,.933),pt(i,top,.933))
    g.batch.quad(color,fabric,pt(i,hem-.127,proj),pt(j,hem-.127,proj),pt(j,hem,proj),pt(i,hem,proj))
 }
 for(const i of [-.453,.453])g.rod(0x655644,[i*w,hem-.146,.916],[i*w,hem-.066,proj-.035],.019,.019,5,bronze)
}
function cafe(g,w,h,seed,bake){
 const dark=shade[(seed+1)%8]
 const count=max(2,round(w/1.656))
 if(bake){
    const len=w*.834
    g.box(dark,0,.435,.452,len,.774,.716,shutter)
    g.box(0xe2dac5,0,.825,.466,len+.052,.054,.75,stone)
    for(let k=0;k<2;k++){
       const base=.862+k*.286
       g.box(0xcead84,0,base,.481,len-.083,.02,.488,bronze)
       g.box(0xffd897,0,base+.26,.435,len-.21,.018,.033,lamp)
       const r=max(5,round(len/.328))
       for(let j=0;j<r;j++){
          const x=((j+.5)/r-.5)*len*.929
          const frosting=[0xf0d2a7,0x853424,0x50241c,0xf1e2cb][(k*5+j+seed)%4]
          g.rod(frosting,[x,base+.012,.523],[x,base+.114,.523],.102,.102,8,stone)
          g.rod(0xf8d296,[x,base+.112,.523],[x,base+.134,.523],.101,.083,8,stone)
          if(j%2===1)g.box(0xb43823,x+.021,base+.148,.54,.053,.035,.049)
       }
    }
    for(const a of [-.5,0,.5])g.box(brass,a*(len-.105),1.123,.731,.019,.592,.018,bronze)
    g.box(brass,0,1.413,.467,len-.031,.053,.584,bronze)
 }else{
    const dh=seed%2?.894:.719
    g.box(0x77533d,0,.386,.176,w-.521,.44,.209,fabric)
    g.box(dark,0,.773,.086,w-.521,.52,.093,shutter)
    for(let j=0;j<count;j++){
      const x=((j+.5)/count-.5)*w*.842
      g.rod(black,[x,.092,.491],[x,dh,.491],.047,.034,7)
      g.rod(0xcbb796,[x,dh,.491],[x,dh+.048,.491],.329,.329,12,stone)
      g.box(cream,x-.133,dh+.078,.456,.196,.019,.212)
      g.rod(cream,[x+.169,dh+.052,.586],[x+.169,dh+.156,.586],.037,.052,8,stone)
      g.rod(0x6a351c,[x+.169,dh+.155,.586],[x+.169,dh+.158,.586],.04,.042,8,stone)
      for(const side of [-1,1]){
         const v=x+.482*side
         g.box(0x8f6643,v,.319,.516,.033,.468,.046,stone)
         g.rod(dark,[v,.511,.516],[v,.575,.516],.155,.177,7,fabric)
         g.box(0x745132,v+.145*side,.725,.543,.034,.413,.22,fabric)
      }
    }
 }
 for(let j=0;j<count;j++){
    const x=((j+.5)/count-.5)*w*.832
    pendant(g,x,h,.513,seed,j+seed)
    if(!bake&&j%2===1){
       const w=.744
       g.box(0x9e8063,x,1.769,.112,w,.979,.022,bronze)
       g.box(0x222827,x,1.761,.134,w-.071,.894,.015,shutter)
       const col=0xe7decd
       g.sign(x,2.046,.158,.47,.116,'Menu',2,col)
       for(let i=0;i<6;i++){
           g.box(col,x-.071,1.924-i*.092,.166,w*(.342+.326*hash(x,i)),.013,.012,stone)
           g.box(col,x+w*.316,1.924-i*.092,.166,.077,.014,.012,stone)
       }
    }
 }
 if(seed%3===1||bake)valance(g,w,h,seed)
}
function fitting(g,w,h,seed){
 const wardrobe=[0xb8966d,0x34465b,0x75322e,0xe5d3b8,0x363731,0x73513b,0xe1e0d7,0xa8b5ad]
 const l=w*.782
 g.rod(brass,[-l*.5,2.088,.466],[l*.5,2.088,.466],.019,.019,6,bronze)
 for(const side of [-1,1]){
    g.rod(brass,[l*.5*side,.192,.466],[l*.5*side,2.101,.466],.026,.026,6,bronze)
    g.box(0x857661,l*.5*side,.151,.466,.27,.094,.466,polished)
 }
 const count=max(2,floor(l/.757))
 for(let i=0;i<count;i++){
    const x=((i+.5)/count-.5)*(l-.197)
    const c=wardrobe[(seed+i*3)%8]
    const d=.437+.112*hash(seed,i),length=.827+.462*hash(seed,i,1)
    const top=1.937
    const f=g.sub(x,top,d,-.224+.432*hash(i,seed,99))
    f.rod(brass,[0,.161,0],[0,-.013,0],.009,.009,5,bronze)
    for(const side of [-1,1]){
       f.rod(0x86694c,[0,.001,0],[.226*side,-.094,0],.016,.021,5,stone)
       f.rod(c,[.17*side,-.129,0],[.258*side,-.395,0],.09,.056,6,fabric)
    }
    // A folded linen form with broad shoulders and a draped hem.
    const levels=[[0,.082,.034],[-.083,.204,.069],[-.273,.188,.085],[-length*.617,.16,.063],[-length,.183+hash(seed,i,71)*.103,.101]]
    const N=10
    const ring=(a,j)=>{
       const [y,w,r]=a,t=j*PI*2/N
       const m=(1+.085*sin(t*3+y))
       return f.pt(cos(t)*w*m,y,sin(t)*r*m)
    }
    for(let k=0;k<4;k++)for(let j=0;j<N;j++)f.batch.quad(c,fabric,ring(levels[k+1],j+1),ring(levels[k+1],j),ring(levels[k],j),ring(levels[k],j+1))
    if(i%2===0)f.box(0xf4efe1,.081,-.181,.092,.054,.108,.012)
 }
}
function jewelleryCase(g,w,h,seed){
 const len=w-.52
 const color=seed%2?0x34534d:0x523837
 g.box(color,0,.507,.468,len,.724,.671,shutter)
 g.box(brass,0,.897,.468,len,.058,.727,bronze)
 g.box(0xede1cd,0,.968,.47,len-.058,.085,.606)
 const n=max(2,round(w/1.148))
 for(let j=0;j<n;j++){
   const p=((j+.5)/n-.5)*len*.912
   if(j%3===1){
      const t=seed%2?cream:0x383431
      g.rod(t,[p,1.013,.5],[p,1.164,.5],.087,.186,8,fabric)
      g.rod(t,[p,1.164,.5],[p,1.356,.5],.186,.094,8,fabric)
      for(const i of [-1,1])g.rod(brass,[p+i*.122,1.318,.583],[p,1.19,.688],.007,.007,4,bronze)
      g.box(0xb1d3d2,p,1.175,.69,.044,.043,.026,polished)
   }else{
      for(let k=0;k<3;k++){
         const x=p+(k-1)*.178
         g.box(color,x,1.039,.522,.131,.046,.162,fabric)
         g.rod(brass,[x-.029,1.104,.514],[x+.029,1.104,.514],.051,.051,8,bronze)
      }
   }
   if(j%2===1)pendant(g,p,h,.46,seed,1)
 }
}
export function display(f,g,w,h,seed,name){
 const bake=pastries.test(name)
 g.batch=f.ctx.trim
 if(bake||dining.test(name))cafe(g,w,h,seed,bake)
 else if(fashion.test(name))fitting(g,w,h,seed)
 else if(jewellery.test(name))jewelleryCase(g,w,h,seed)
 else return false
 return true
}
