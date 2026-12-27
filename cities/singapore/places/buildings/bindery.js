// Original printed matter for the book arcade, from one 2048² press
// sheet shared by Cycles and the game. Nothing is fetched at runtime.
import * as T from 'three'
import {t} from '../messages.js'
const inks=['#1c4152','#b74739','#e1bb68','#284b43','#e6d6b2','#363734','#672d47','#b36e37']
// Fixed bilingual lettering on the covers, spines and posters in the arcade.
const list=[
 ['The Last Bumboat','河上岁月',0,2,0],['Concrete Gardens','花园之城',3,4,1],
 ['Tide Tables','南海潮汐',4,0,2],['Postcards','老街明信片',1,4,3],
 ['Tropical Birds','林间飞羽',2,3,1],['Back Lanes','五脚基',0,4,3],
 ['A Port of Call','南洋来信',6,2,0],['Field Notes','植物笔记',4,3,1],
 ['The Waterline','水岸线',7,4,2],['Friday Markets','周五集市',3,2,3],
 ['Paper Lanterns','灯火',1,4,1],['A Day at Sea','帆影',4,6,0],
 ['Island Currents','潮流',0,2,2],['Limestone','石灰岩',5,4,3],
 ['The Green Room','绿室',2,5,1],['Ferries','渡船',6,4,2]
]
const chapters=['bumboat','gardens','tides','postcards']
function chapterCopy(index){
 const key='book.'+chapters[index]
 return {title:t(key+'.title'),heading:t(key+'.heading'),lines:t(key+'.body').split('\n')}
}
const px=2048
const field=i=>i<16?[i%8*256,Math.floor(i/8)*334,256,334]:
    i<48?[(i-16)*64,668,64,322]:
    i<52?[(i-48)*512,990,512,654]:[(i-52)*512,1644,512,404]

// Functions are isolated from DOM layout. Recreate the packed offline
// sheet with node cities/singapore/art/sg-resort/book-press.mjs after changing art.
export function printSheet(singleCover){
 const canvas=document.createElement('canvas')
 canvas.width=singleCover==null?px:768
 canvas.height=singleCover==null?px:1002
 const g=canvas.getContext('2d')
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const line=(s,x,y,size,c,f='Georgia, serif',w=222,a='center',bold=500)=>{
   g.font=bold+' '+size+'px '+f;g.fillStyle=c;g.textAlign=a;g.textBaseline='middle'
   g.fillText(s,x,y,w)
 }
 const photo=(pts,c,fill=true,width=2)=>{
   g.beginPath()
   for(const [x,y] of pts)g.lineTo(x,y)
   if(fill){g.closePath();g.fillStyle=c;g.fill()}
   else {g.lineWidth=width;g.strokeStyle=c;g.stroke()}
 }
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const sans='Arial, sans-serif',zh='"Songti SC","Noto Serif CJK SC",Georgia, serif'
 function illustration(i,ink,paper){
   const theme=list[i][4]
   g.save();g.beginPath();g.rect(18,82,220,157);g.clip()
   box(18,82,220,157,ink);dot(72+i*6,132,24,paper)
   if(theme===0){
     for(let j=0;j<6;j++){
       const x=38+j*34
       box(x,168-13*Math.sin(j*3.72),17,39,paper)
       box(x+7,144-5*(j%3),4,38,paper)
     }
     box(18,186,220,54,paper)
     for(let j=0;j<12;j++){
       const x=26+(j*73)%182
       box(x,190+(j*37)%47,26,1.8,ink)
     }
     photo([[42,186],[183,181],[215,168],[199,199],[68,206]],'#c6663e')
     box(124,138,4,54,paper)
     photo([[120,101],[70,172],[120,169]],paper)
     photo([[132,121],[164,168],[132,170]],'#d8a744')
   }
   if(theme===1){
     for(let j=0;j<17;j++){
       g.save()
       g.translate(127,244)
       g.rotate(-1.49+j*.179)
       const r=113+47*Math.cos(j*7.42+i)
       const c=j%4===1?'#b36e35':paper
       g.fillStyle=c;g.beginPath();g.moveTo(0,0)
       g.bezierCurveTo(-8,-48,-18,-r*.72,0,-r)
       g.bezierCurveTo(18,-r*.72,8,-48,0,0)
       g.fill();box(0,-r+17,1.3,r-21,ink)
       g.restore()
     }
   }
   if(theme===2){
     for(let r=0;r<8;r++){
       const arc=[]
       for(let j=0;j<50;j++)arc.push([j*5,147+r*14+Math.sin(j*.304+r*.4+i)*11])
       photo(arc,r%3===1?'#bd8247':paper,false,6)
     }
     for(let j=0;j<19;j++)box(25+11*j,87,1.6,j%5?4:9,paper)
   }
   if(theme===3){
     for(let j=0;j<4;j++){
       const x=19+j*54
       box(x,132,49,109,paper)
       photo([[x,132],[x+23,102+i%4*4],[x+49,132]],paper)
       for(let k=0;k<3;k++)box(x+6+k*14,149,10,27,ink)
       box(x+6,182,35,4,ink)
       box(x+14,212,21,47,ink);dot(x+24.5,212,10.5,ink)
       box(x-3,190,56,4,'#b55b3f')
     }
   }
   g.restore()
 }
 function cover(i){
   const [title,cn,a,b]=list[i],ink=inks[b],paper=inks[a]
   box(0,0,256,334,paper)
   box(11,2,2,330,ink)
   line('S T R A I T S     P R E S S',128,25,9,ink,sans,189,'center',700)
   line(title,128,56,29,ink,'Georgia, serif',213,'center',700)
   illustration(i,ink,paper)
   line([...cn].join('　'),128,266,22,ink,zh,217)
   line('S I N G A P O R E    ·    '+String(i+1).padStart(2,'0'),128,307,8,ink,sans,174)
   box(21,291,214,1.6,ink)
 }
 function spine(i){
   const [a,b,j,k]=list[i%16],fg=inks[k],bg=inks[j]
   box(0,0,64,322,bg)
   for(const y of [11,16,266])box(4,y,56,2,fg)
   if(i<16){
      g.save();g.translate(32,141);g.rotate(Math.PI*.5)
      line(a,0,0,26,fg,'Georgia, serif',213,'center',700)
      g.restore()
   }else{
      const letters=[...b]
      for(let l=0;l<letters.length;l++)line(letters[l],31,143+39*(l-(letters.length-1)*.5),30,fg,zh,44)
   }
   line(String(i+1).padStart(2,'0'),32,290,21,fg,sans,37,'center',700)
 }
 function poster(i){
   const ids=[3,1,12,11],id=ids[i],item=list[id]
   const paper=inks[item[2]],ink=inks[item[3]]
   box(0,0,512,654,paper)
   box(27,33,458,3,ink)
   line('B R A S     B A S A H     /     '+(i+1),255,68,18,ink,sans,399)
   line(['书城小景','南洋植物','潮汐速写','河上帆影'][i],256,126,51,ink,zh,436)
   g.save();g.translate(0,20);g.scale(2,2);illustration(id,ink,paper);g.restore()
   line(['Bain Street','City in Bloom','Tidal Rhythms','River Traffic'][i],256,546,48,ink)
   line('P A P E R    ·    I N K    ·    B I N D I N G',255,602,16,ink,sans,381)
   box(27,627,458,3,ink)
 }
 function spread(i){
   box(0,0,512,404,'#f2e6c5')
   const {title,heading,lines}=chapterCopy(i)
   line(title,30,51,23,inks[0],zh,194,'left',700)
   line(heading,30,91,21,inks[0],zh,169,'left')
   g.save();g.translate(264,-31);g.scale(.91,1.01)
   illustration(i,inks[list[i][2]],inks[list[i][3]]);g.restore()
   for(const [j,text] of lines.entries())
      line(text,j<5?30:281,j<5?144+j*38:241+(j-5)*39,18,'#503b2c',zh,201,'left')
   const gutter=g.createLinearGradient(239,0,271,0)
   gutter.addColorStop(0,'#77675500');gutter.addColorStop(.51,'#57423097');gutter.addColorStop(1,'#77675500')
   box(239,0,32,405,gutter)
   line('0'+(2*i+1),34,374,15,inks[0],sans)
   line('0'+(2*i+2),479,374,15,inks[0],sans)
 }
 if(singleCover!=null){
    // At reading distance rerun the vector plate at print resolution.
    g.scale(3,3)
    cover(singleCover)
    return canvas
 }
 for(let i=0;i<56;i++){
    const [x,y,w,h]=field(i)
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    if(i<16)cover(i)
    else if(i<48)spine(i-16)
    else if(i<52)poster(i-48)
    else spread(i-52)
    g.restore()
 }
 return canvas
}

export function printedMatter(root,sg,items){
 if(typeof document==='undefined'||!items?.length)return
 let art
 return p=>{
   const near=(p.x+3141.38)**2+(p.z+2417.72)**2+(p.y-4.13)**2<58**2
   if(near&&!art){
      const position=[],uv=[],index=[]
      for(const [id,...corners] of items){
         const i=position.length/3,[x,y,w,h]=field(id)
         const a=(x+3)/px,b=(x+w-3)/px,c=1-(y+h-3)/px,d=1-(y+3)/px
         uv.push(a,c,b,c,b,d,a,d)
         position.push(...corners)
         index.push(i,i+1,i+2,i,i+2,i+3)
      }
      const binding=new T.BufferGeometry()
      binding.setAttribute('position',new T.Float32BufferAttribute(position,3))
      binding.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      binding.setIndex(index);binding.computeVertexNormals()
      const map=new T.CanvasTexture(printing())
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
      const ink=new T.MeshBasicMaterial({map,side:T.DoubleSide})
      art=new T.Mesh(binding,ink)
      art.name='Bras Basah / printed paper'
      root.add(art)
   }
   if(art){
      art.visible=near
      art.material.color.setScalar(.799-.203*(sg.weather?.night||0))
   }
 }
}

export function binderyStairway(p){
   if(p.y<1.913||p.y>18.314||p.x< -3162||p.x> -3148||p.z< -2408||p.z> -2394)return false
   const dx=p.x+3192.125,dz=p.z+2416.6625
   const u=dx*.785681+dz*.618632,v=-dx*.618632+dz*.785681
   if(v< -15.29||v> -4.691)return false
   const east=Math.abs(u-40.114)<1.304
   if(!east&&Math.abs(u-37.117)>=1.304)return false
   const t=T.MathUtils.clamp((v+14.787)/9.576,0,1)
   const f=2.142+3.968*((east?0:1)+Math.ceil(24*(east?t:1-t))/24)
   return Math.min(Math.abs(f-p.y),Math.abs(f+7.936-p.y))<.424
 }

let sharedArt=null
function printing(){return sharedArt??=printSheet()}

export function boundPages(){
 return chapters.map((_,index)=>{
    const [,,background,foreground]=list[index]
    return {...chapterCopy(index),
       background:inks[background],foreground:inks[foreground],
       illustration:()=>printSheet(index)}
 })
}
