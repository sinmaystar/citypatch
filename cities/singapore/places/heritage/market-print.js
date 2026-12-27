// Hand-drawn graphic system for the four joined premises. The mural is
// our own design. None of the store operator's lettering, packaging
// illustrations or photographs are present in the bundle.
import * as T from 'three'
import {random,tau} from '../../streets/kit.js'
import {weatherUniforms} from '../../render/weather.js'
import {directories,fascia,stations} from './market-plan.js'
import {t} from '../messages.js'
const {cos,sin,PI}=Math
const parchment='#f5dfb7',dark='#35291f',gold='#deb173',green='#254f45'
const family='"Songti SC", STSong, "Noto Serif CJK SC", Georgia, serif'
const sans='"Helvetica Neue", "PingFang SC", "Noto Sans CJK SC", sans-serif'
const brush='"Kaiti SC",KaiTi,"STKaiti","Songti SC",serif'
const path=(c,d,color,outline,line=1)=>{
 const p=new Path2D(d)
 if(color){c.fillStyle=color;c.fill(p)}
 if(outline){c.strokeStyle=outline;c.lineWidth=line;c.stroke(p)}
}
const step=(c,x,y,angle,s,draw)=>{
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore()
}
const stamp=(c,x,y,r,col)=>{
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
}
const word=(c,m,x,y,size,col,face=sans,bold=600,cap=1024)=>{
 c.font=bold+' '+size+'px '+face
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
 c.fillText(m,x,y,cap)
}
const outline=(c,x,y,w,h,col,n=2)=>{
 c.strokeStyle=col;c.lineWidth=n;c.strokeRect(x,y,w,h)
}
function flower(c,x,y,angle,mag,ivory=false){
 const ink=ivory?'#746449':'#6f4365',petal=ivory?'#fff5cb':'#d88baf',light=ivory?'#ffffea':'#f9ced1',magenta=ivory?'#f3bf57':'#b23f76'
 step(c,x,y,angle,mag,()=>{
    for(const [a,b] of [[0,1],[2.56,.86],[-2.56,.86],[1.32,1.08],[-1.32,1.09]]){
       step(c,0,0,a,b,()=>{
          path(c,'M-4,2 C-24,-23 -53,-21 -43,-63 C-44,-96 -17,-115 8,-104 C35,-111 57,-75 44,-46 C44,-29 6,-10 5,7 Z',petal,ink,3.2)
          path(c,'M-38,-51 C-50,-80 -25,-114 8,-101 C38,-107 49,-69 40,-50 C30,-70 31,-64 9,-49 Q2,-31 -2,-18 Q-10,-58 -23,-67 Q-33,-65 -38,-51',light)
          for(let j=-1;j<=1;j++){
             path(c,'M0,-12 Q'+j*12+',-52 '+(j*25-3)+',-81',null,ivory?'#dba049':'#a95e88',j===0?2.4:1.6)
          }
       })
    }
    path(c,'M0,-1 C-11,-16 -24,-9 -22,6 Q-44,26 -18,37 C-8,54 19,49 22,35 Q41,25 24,6 Q22,-13 10,-5 Z',magenta,ink,3)
    path(c,'M0,-1 Q-17,-25 -25,-15 Q-22,13 -12,12 L0,25 L16,10 Q24,7 23,-13 Q13,-19 0,-1 Z','#f6b238',ink,2.4)
    path(c,'M-5,-5 Q0,-17 10,-8 L8,4 Q-1,19 -5,-5',light,ink,1.7)
    for(let i=-1;i<=1;i++)stamp(c,i*8,27-3*i*i,2.4,light)
 })
}
function fennel(c,x,y,angle,mag,shade=0){
 const ink=['#3e7163','#24635a','#2d6b65','#396252'][shade]
 const green=['#9fae72','#64a09b','#6d9385','#7ca87c'][shade]
 const out='#345651'
 step(c,x,y,angle,mag,()=>{
    path(c,'M0,0 Q-122,-63 -6,-193 Q81,-100 0,0',green,out,3)
    path(c,'M0,0 Q81,-100 -6,-193 Q-17,-121 0,0',ink)
    for(let i=0;i<6;i++){
       let a=-25-19*i
       path(c,'M-5,'+a+' q-32,-17 -36,-35 M-4,'+a+' q25,-24 30,-51',null,'#c0c69a',2)
    }
    path(c,'M3,18 Q-10,-113 -6,-189',null,'#d7ce97',4)
 })
}
function medallion(c,x,y,scale){
 step(c,x,y,0,scale,()=>{
    stamp(c,0,0,138,'#304f54');stamp(c,0,0,128,'#ded49c')
    stamp(c,0,0,121,'#28585b')
    for(let i=0;i<34;i++)stamp(c,111*cos(i*tau/34),111*sin(i*tau/34),2.4,'#e4ca93')
    // An original white-bellied sea eagle rising from a curling tea leaf.
    path(c,'M84,-51 Q69,-44 63,-31 C43,-19 14,-66 -63,-74 Q-41,-54 -33,-48 L-74,-53 L-46,-35 L-86,-38 L-45,-16 L-74,-10 L-28,2 L-58,9 L-28,15 L-80,59 L-38,64 L-6,36 Q29,9 63,1 Q69,-22 84,-24 L94,-27 Z','#fff0ca','#a18960',2)
    stamp(c,72,-34,3,'#243c41')
    path(c,'M-71,-29 Q-26,-12 -8,-9 M-35,-52 Q-3,-18 23,-20 M-36,20 Q-12,7 19,6',null,'#b49768',2)
    path(c,'M80,12 Q28,15 9,65 Q63,72 80,12','#80b093','#d4cb88',2)
    path(c,'M-6,83 Q48,61 77,15',null,'#fff1bd',3)
 })
}
function mural(c){
 const rng=random(289641)
 c.fillStyle='#ead9ba';c.fillRect(0,0,2048,930)
 // Low hills and the arc of a terraced plantation.
 const s=['#abc7ce','#82b0af','#789e97','#69a190','#568276']
 for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(-44,909)
   for(let j=-5;j<=59;j++){
     const u=j*38,v=341+i*75+62*sin(u*.005+i*.716)+24*sin(u*.011+i)
     c.lineTo(u,v)
   }
   c.lineTo(2091,911);c.closePath();c.fillStyle=s[i];c.fill()
   c.strokeStyle='#e6d8b5';c.lineWidth=5;c.stroke()
 }
 // Clouds, saffron sun, islands and shallow concentric wave tracks.
 stamp(c,1029,247,177,'#efb982')
 for(const [x,y] of [[624,303],[1408,217],[1319,412],[700,515],[1748,396],[108,442],[950,515]]){
   step(c,x,y,0,.66+.663*rng(),()=>{
      path(c,'M-116,22 h202 c22,0 31,-36 0,-37 q-9,-39 -42,-14 q-27,-77 -89,-19 q-32,-9 -34,17 q-36,-7 -31,12 h-37 q-31,24 31,22 h141 q19,-18 -7,-19 h-29',null,'#f8e6b9',6)
   })
 }
 for(let i=0;i<7;i++)path(c,'M201,'+(563+i*13)+' Q710,'+(466+i*16)+' 1833,'+(616+i*19),null,'#cdc399',3.6)
 for(const [x,y] of [[26,823],[180,731],[370,470],[674,786],[915,581],[1196,775],[1439,468],[1743,736],[1997,685]]){
   for(let j=-2;j<=2;j++)fennel(c,x,y,.624*j-.562+rng(),.65+1.12*rng(),(j+6)%4)
 }
 for(let j=0;j<4;j++){
    step(c,326+j*487,659,0,1,()=>{
       path(c,'M-288,188 Q-228,-8 -1,-74 Q197,-114 171,-253 M18,-76 Q-57,-141 -64,-246',null,'#374f4d',9)
       for(let i=0;i<8;i++){
          const t=i*.126
          const x=-231+t*368,y=115-t*242-223*t*(1-t)
          fennel(c,x,y,-1.3+2.021*(i%2)+.488*t,.306+rng()*.436,i%3)
          if(i===1||i===6)flower(c,x,y,.233-.523*rng(),.474+.252*rng(),true)
       }
    })
 }
 for(const [x,y,s] of [[67,828,1.45],[343,683,.88],[436,420,1.22],[518,553,.77],[906,707,1.336],[1135,697,.831],[1456,446,1.307],[1528,675,1.23],[1770,807,.718],[2021,415,1.272]]){
    flower(c,x,y,rng()-.5,s)
 }
 medallion(c,1024,247,1.123)
 c.fillStyle='#895c4d';c.fillRect(0,875,2048,12)
 c.fillStyle='#ba9967';c.fillRect(0,889,2048,26)
 for(let j=0;j<58;j++){
    const x=18+35*j
    step(c,x,902,.7854,1,()=>{c.fillStyle=parchment;c.fillRect(-6,-6,12,12)})
 }
 // Stipple in the painted plaster. No synchronous texture readbacks.
 c.fillStyle='rgba(82,53,39,.085)'
 for(let i=0;i<12678;i++)c.fillRect(rng()*2048,rng()*911,rng()*3,.47+rng()*2.9)
}
export function stationery(c,i=0){
 c.fillStyle=['#ffedbe','#ebdfc7','#ffebca'][i];c.fillRect(0,0,512,352)
 outline(c,13,13,486,326,['#a4573f','#365d56','#a45239'][i],4)
 if(!i){
   for(let j=0;j<4;j++)fennel(c,234,303,j*.63-1.048,.841,j)
   flower(c,293,134,.233,.926)
   flower(c,171,161,-.157,.512,true)
 }else if(i===1)medallion(c,256,154,.891)
 else{
   c.fillStyle='#e9ac56';c.fillRect(101,54,318,144)
   for(let j=0;j<3;j++){
     const x=115+99*j
     c.fillStyle='#eac998';c.fillRect(x,67,82,176)
     for(let k=0;k<2;k++){
       c.fillStyle='#577867';c.fillRect(x+11+34*k,91,26,55)
       c.fillStyle='#304e49';c.fillRect(x+11+34*k,176,27,67)
     }
     c.fillStyle='#a44730';c.fillRect(x-7,62,96,17);c.fillRect(x-7,151,96,13)
     stamp(c,x+2,183,9,'#df5e45')
   }
 }
 const subject=['vanda','eagle','arcade'][i]
 word(c,t('pagoda.postcard.'+subject),256,324,22,green,family,700,426)
}
// Draw the arrowheads instead of using font-specific arrow glyphs. The
// directions come from each door's actual approach on the two streets.
function arrow(c,x,y,d,size,col){
 step(c,x,y,0,size,()=>{
    c.scale(d,1)
    path(c,'M-20 -4 h23 l-8 -8 6 -6 20 18 -20 18 -6 -6 8 -8 h-23 z',col)
 })
}
function directory(c,q){
 outline(c,4,4,130,263,gold,1.5)
 q.lines.forEach(({site,dir},i)=>{
    const y=48+86*i
    if(i){c.fillStyle=gold;c.fillRect(14,y-44,110,1.3)}
    arrow(c,69,y-17,dir,.721,'#ffe6ab')
    word(c,t('pagoda.direction.'+site.id),69,y+17,24,parchment,family,700,107)
 })
}
function printAtlas(){
 const el=document.createElement('canvas')
 el.width=el.height=2048
 const c=el.getContext('2d')
 const teas=[['jasmine',4],['oolong',6],['osmanthus',5]]
 const tiles={}
 const rect=(id,x,y,w,h,bg,fn)=>{
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    fn();c.restore()
    tiles[id]=[x+1,2048-y-h+1,w-2,h-2].map(n=>n/2048)
 }
 rect('mural',0,0,2048,913,parchment,()=>mural(c))
 for(const [i,name] of fascia.entries()){
    rect('board'+i,(i%2)*896,933+98*Math.floor(i/2),896,96,'#483123',()=>{
       outline(c,6,6,884,84,gold,1.4);outline(c,11,11,874,74,'#a68354',1.7)
       word(c,name.zh,214,49,56,parchment,family,700,358)
       c.fillStyle=gold;c.fillRect(407,27,2,43)
       word(c,name.en,643,50,35,'#ffebca',sans,600,411)
    })
 }
 rect('road',0,1137,320,458,'#27514c',()=>{
    outline(c,11,11,298,436,'#d3ba82',2)
    word(c,t('pagoda.menu.title'),160,49,37,parchment,brush,700,270)
    flower(c,162,163,.2,.618,true)
    for(const [i,[id,price]] of teas.entries()){
       const name=t('pagoda.menu.'+id)
       word(c,t('pagoda.menu.item',{name,price}),160,263+i*44,29,'#f9e8bc',brush,600,258)
    }
    word(c,t('pagoda.menu.directions'),160,415,23,parchment,sans,600,270)
 })
 for(const [i,q] of directories.entries()){
    rect('directions'+i,329+149*i,1137,138,271,'#20463c',()=>directory(c,q))
 }
 // Four narrow enamelled signs occupy the border below the stationery
 // tiles. They share the original texture and instancing batches.
 const {gift,bar,press}=stations
 for(const [i,s] of [gift,press,bar].entries()){
    rect('station'+s.id,386*i,1964,378,78,'#244a41',()=>{
       outline(c,5,5,368,68,gold,1.8)
       word(c,t('pagoda.direction.'+s.id),189,40,39,parchment,family,700,331)
    })
 }
 // Rotated in the atlas to use the remaining sliver below the cards.
 rect('behind',1158,1964,132,78,'#20463c',()=>{
    step(c,66,39,PI/2,1,()=>{
       outline(c,-35,-62,70,124,gold,1.5)
       step(c,0,-36,-PI/3,1,()=>arrow(c,0,0,1,.846,parchment))
       word(c,t('pagoda.direction.press'),0,24,25,parchment,family,700,62)
    })
 })
 rect('bar',629,1137,804,361,'#213931',()=>{
    outline(c,10,10,784,341,gold,3)
    word(c,t('pagoda.menu.subtitle'),402,58,42,parchment,family,600,738)
    for(const [i,[id,price]] of teas.entries()){
       const y=132+i*72
       word(c,t('pagoda.menu.'+id),321,y,38,parchment,brush,600,491)
       word(c,'$ '+t.number(price),684,y,38,'#f7d486',family)
    }
 })
 rect('gifts',1441,1137,601,362,'#794738',()=>{
    outline(c,11,11,579,340,gold,2)
    medallion(c,300,112,.55)
    // Two original shop marks on the gift-box design.
    word(c,/* on sign */'花 间 茶 集',301,235,43,parchment,family)
    word(c,/* on sign */'PAGODA  HOUSE',301,300,28,gold)
 })
 rect('cards',329,1423,291,172,green,()=>{
    word(c,t('pagoda.direction.press'),145,86,38,parchment,family,700,250)
 })
 // Preserve the lettering printed on the shop's miniature tins and tags.
 const minis=['PAGODA HOUSE','花 间','茉莉','乌龙','桂花','茶 器',t('pagoda.order'),t('pagoda.pickup')]
 for(let i=0;i<8;i++){
    rect('tag'+i,630+i*176,1507,167,87,i<3?'#efdbb8':green,()=>{
       word(c,minis[i],83,44,i===0?18:i>5?27:39,i<3?dark:parchment,i>5?sans:family,600,148)
    })
 }
 for(let i=0;i<3;i++)rect('print'+i,i*515,1604,512,352,'#f5ebc7',()=>stationery(c,i))
 for(let i=0;i<3;i++)rect('label'+i,1550+i*165,1604,159,357,['#7e3727',green,'#aa6528'][i],()=>{
   outline(c,8,7,142,343,gold,3)
   step(c,79,76,.07,.443,()=>flower(c,0,0,.039,.927,true))
   // Lettering on the tea tins is part of their packaging artwork.
   const name=['茉莉','乌龙','桂花'][i]
   for(let j=0;j<2;j++)word(c,name[j],80,166+j*66,56,parchment,family)
   word(c,/* on sign */'南 洋',80,306,24,gold)
 })
 for(let i=0;i<4;i++)rect('no'+i,1797,925+i*49,117,45,'#294b46',()=>{
    outline(c,2,2,113,41,parchment,1.3)
    word(c,''+fascia[i].no,58,24,35,parchment,sans)
 })
 rect('reader',1555,1965,469,73,'#202820',()=>{
    word(c,/* on sign */'92 °C   •   9 BAR   •   PG 51',234,38,31,'#ffd893','monospace',500)
 })
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return {map,tiles}
}
export function painted(sg){
 const {map,tiles}=printAtlas()
 const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x73654c,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,weatherUniforms(sg))
   s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(.392,.271,.159)*sgNight;
      #include <opaque_fragment>`)
 }
 return function folio(){
   const pts=[],uv=[],ix=[]
   function polygon(tag,corners,coords){
      const n=pts.length/3,[x,y,w,h]=tiles[tag]
      for(let i=0;i<corners.length;i++){
         const p=corners[i],t=coords[i]
         pts.push(...p);uv.push(x+w*t[0],y+h*t[1])
         if(i>=2)ix.push(n,n+i-1,n+i)
      }
   }
   function plaque(tag,x,y,z,w,h,a=PI,tilt=0){
     const point=(s,t)=>[x+cos(a)*w*s+sin(a)*sin(tilt)*h*t,y+cos(tilt)*h*t,z+sin(a)*w*s-cos(a)*sin(tilt)*h*t]
     polygon(tag,[point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5)],[[0,0],[1,0],[1,1],[0,1]])
   }
   function put(parent,name){
     if(!pts.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
     const o=new T.Mesh(g,mat)
     o.name='Pagoda House • '+name;parent.add(o);o.receiveShadow=true
     return o
   }
   return {plaque,polygon,put}
 }
}
export function gable(folio,group){
 const ink=folio()
 const low=3.818,top=10.534,span=14.934
 const t=(8.282-low)/(top-low),split=(8.069-low)/(top-low)
 const paint=(uv,x)=>ink.polygon('mural',uv.map(([u,v])=>[x,low+v*(top-low),-.021+span*u]),uv)
 paint([[0,0],[1,0],[1,split],[0,split]],-.086)
 paint([[0,split],[1,split],[1,t],[.5,1],[0,t]],-.141)
 for(const [i,[x,w]] of [[2.973,5.212],[8.276,3.978],[12.884,3.712],[17.791,4.558]].entries()){
    ink.plaque('board'+i,x,3.342,-.109,w,.386)
    ink.plaque('no'+i,[.026,5.91,10.63,15.12][i],2.389,-.051,.318,.132)
 }
 return ink.put(group,'orchid and eagle • painted gable')
}

