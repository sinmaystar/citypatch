// Facade sections at Orchard / Claymore. Footprints keep their actual
// projected directions. Storeys, pilasters, sun shades, soffits, bay
// glazing and displays are modelled separately from the roof volumes.
import earcut from 'three/src/extras/lib/earcut.js'
import {plantFloor,hotelPool,oriel,lobbyShade} from './orchard-roofs.js'
import {display} from './orchard-display.js'
import {hash} from '../../streets/kit.js'
import {Span,street,stone,window,polished,lamp,bronze,tile,basalt,shop,shutter,fabric,plant,ink,cream,porcelain,slate,black,brass,steel,lamplight} from './orchard-kit.js'
const {min,max,cos,sin,abs,hypot,atan2,ceil,floor,round,PI}=Math
const green=0x364f40,glass=0x55757d,charcoal=0x282728,chalk=0xd8d6cb
function volume(ctx,index,y,base,h,c){
 const f=ctx.sg.buildings[index],p=f.pts,L=p.length
 const roof=ctx.shell
 const out=[]
 f.flags|=1
 f.baseY=y;f.h=h;f.bot=max(0,base)
 const top=y+h,lo=y+base
 for(let i=0;i<L;i+=2){
   const j=(i+2)%L
   const a=[p[i],lo,p[i+1]],b=[p[j],lo,p[j+1]]
   const A=[a[0],top,a[2]],B=[b[0],top,b[2]]
   roof.quad(c,stone,a,b,B,A)
   const front=new Span(ctx,[a[0],a[2]],[b[0],b[2]],y)
   out.push(front)
 }
 const points=earcut(p)
 roof.code=stone
 for(let i=0;i<points.length;i+=3){
    const P=points.slice(i,i+3).map(k=>[p[k*2],top,p[k*2+1]])
    roof.face(0x999991,P[0],P[2],P[1],null)
 }
 return out
}
function cap(f,height,width,depth,x,y){
 const k=f.sub(f.length*.5+x,height,-y),c=0xd4d3ca
 k.batch=k.ctx.shell
 k.box(c,0,1.316,0,width,2.624,depth)
 k.box(0x7b8181,0,2.706,0,width+.283,.188,depth+.177)
 k.batch=k.ctx.main
 const w=width-.427
 for(let i=-1;i<=1;i+=2)k.panel(0x767d7e,0,1.29,(depth+.044)*.5*i,w,1.958,shutter)
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j++){
   const q=[i*(width*.5+2.41),.012,j*2.366]
   k.rod(0xb3b5ae,q,[q[0],1.47,q[2]],1.095,1.011,9)
   k.rod(0x444e50,[q[0],1.476,q[2]],[q[0],1.534,q[2]],.75,.719,9)
   k.box(0x4a5654,q[0],1.494,q[2],1.05,.025,1.051)
 }
}
function office(sides,lo,hi,floors,style){
 const rise=(hi-lo)/floors
 const tint=[0x587678,0x2c4046,0x477d92,0x476976,0x334746][style]
 const cast=[0xb8c8c0,0xebe8dc,0x679397,0xc3c4bf,0xeae6d9][style]
 for(let j=0;j<sides.length;j++){
   const f=sides[j],w=f.length,n=max(2,round(w/(style===0?3.212:style===4?3.731:style===1?2.13:2.94)))
   const cell=w/n
   f.batch=f.ctx.shell
   f.panel(tint,w*.5,(hi+lo)*.5,.045,w-.084,hi-lo-.094,window,n*2,floors)
   f.box(cast,w*.5,hi+.033,0,w,.763,.49)
   f.box(0x7a8585,w*.5,hi+.463,0,w+.12,.139,.563,polished)
   f.batch=f.ctx.main
   if(style===4&&w>40)for(let j=0;j<n;j++)oriel(f.sub((j+.5)*cell,0,0),lo,hi,cell,floors)
   for(let i=0;i<floors;i++){
     const Y=lo+i*rise
     if(style===0){
       // Orchard Towers. Broad white horizontal ribbons, deep mint-grey
       // spandrels and a rhythm of recessed balconies on the street face.
       f.box(cast,w*.5,Y+.671,.056,w-.01,1.092,.348)
       f.box(porcelain,w*.5,Y+.231,.121,w+.032,.395,.581)
       f.box(0x788886,w*.5,Y+rise-.157,.15,w-.01,.264,.373)
     }else if(style===1){
       f.box(0x393b3a,w*.5,Y+.113,.078,w,.383,.241)
       f.box(0x6c675e,w*.5,Y+.459,.078,w,.175,.254,bronze)
     }else if(style===2){
       f.box(0x264049,w*.5,Y+.061,.083,w,.177,.241,polished)
     }else{
       f.box(cast,w*.5,Y+.462,.096,w,.817,.46)
       f.box(style===4?0xb0a795:0x7d8682,w*.5,Y+.116,.153,w,.249,.577,polished)
     }
   }
   for(let i=0;i<=n;i++){
     const x=cell*i
     if(style===1){
       f.box(0x837567,x,(hi+lo)*.5,.155,.343,hi-lo,.368)
       f.box(cast,x,(hi+lo)*.5,.362,.21,hi-lo,.327)
     }else if(style===4){
       f.box(cast,x,(hi+lo)*.5,.244,.29,hi-lo,.526)
       f.box(0xe5dfd4,x-.067,(hi+lo)*.5,.495,.092,hi-lo,.203)
     }else if(style===0||style===3){
       f.box(cast,x,(hi+lo)*.5,.089,.219,hi-lo,.245)
       if(style===0&&i%3===0){
         f.box(cream,x,(hi+lo)*.5,.231,.361,hi-lo,.549)
         for(let k=0;k<floors;k++){
            const y=lo+k*rise
            if(x+cell>w+.001||j===2)continue
            f.box(0xb6c8c1,x+cell*.5,y+.894,.788,cell-.124,.942,.135)
            f.box(porcelain,x+cell*.5,y+.286,.483,cell+.019,.34,.807)
            f.box(cast,x+cell-.086,y+.753,.456,.126,1.11,.781)
         }
       }
     }else f.box(0x476778,x,(hi+lo)*.5,.127,.066,hi-lo,.152,polished)
   }
 }
}
const signs=['COFFEE   •   BAR','MAISON','TIMES','THE GALLERY','FLEURS','T A I L O R S','ARCHIVE','ATELIER','Café','J E W E L S','BAKERY','S O C I E T Y']
function boutique(f,start,end,high,entry,style,seed,label=null){
 const w=end-start,g=f.sub((end+start)*.5,0,.048)
 const pale=style===2||style===4,brown=style===1
 const edge=brown?0x827254:pale?0x777873:0x353535
 const stoneColor=brown?0xcfbfa6:pale?porcelain:0x313532
 const door=entry?1.042:.876
 const name=label||signs[seed%signs.length]
 const tone=[0x415141,0x87382c,0x303b42,0x61472c,0x99764f,0x454241][(seed*7+style)%6]
 g.batch=f.ctx.main
 g.panel(tone,0,high*.493,.011,w-.082,high*1.04,shop,1,1,seed)
 g.box(0x817467,0,-.136,door*.503,w,.445,door+.111)
 g.box(0x4a443a,0,high-.182,door*.505,w,.361,door+.09)
 for(const i of [-1,1]){
    g.box(edge,i*(w*.5-.039),high*.5,door*.493,.084,high,door)
    g.box(stoneColor,i*(w*.5-.063),high*.5,door,.142,high,.106,polished)
 }
 g.batch=f.ctx.trim
 g.box(lamplight,0,high-.383,.462,w-.49,.035,.062,lamp)
 if(entry){
    const n=w>6?4:2,d=min(1.212,w/(n+.31))
    const across=n*d
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*d
      g.box(0x344447,u,1.48,.227,d-.051,2.866,.037,window)
      g.box(steel,u-d*.49,1.548,.306,.041,2.95,.106,polished)
      const a=u+(i%2?-.316:.316)
      g.rod(brass,[a,.749,.513],[a,1.762,.513],.019,.019,7)
      for(const y of [.852,1.662])g.rod(steel,[a,y,.226],[a,y,.518],.014,.014,6)
      g.box(0xb0c2ba,u,1.173,.276,d-.026,.053,.006,polished)
    }
    g.box(steel,0,2.934,.286,across+.197,.184,.13,polished)
    g.box(0x746b58,0,.089,.65,across-.083,.034,.653,shutter)
    for(const side of [-1,1])g.box(brass,side*across*.5,1.521,.34,.13,3.104,.232,polished)
 }else{
    const n=display(f,g,w,high,seed,name)?0:max(1,floor(w/1.843))
    for(let i=0;i<n;i++){
      const v=((i+.5)/n-.5)*w*.808
      const h=.448+.368*hash(seed,i,512)
      const c=i%3===0?0xbeaa8d:0x8b877e
      g.box(c,v,h*.5,.463,min(.872,w/n*.658),h,.61)
      g.box(0xe2d3be,v,h+.022,.464,min(.892,w/n*.687),.043,.644)
      const q=hash(i,seed,124)
      if(q<.393){
        // Table-top leather bag and handle.
        const color=[0x372a23,0x783323,0xb18347,0x242729][floor(q*10)]
        g.box(color,v,h+.194,.463,.411,.296,.169,fabric)
        g.box(brass,v,h+.206,.551,.073,.064,.015,bronze)
        for(let j=0;j<6;j++){
           const a=j*PI/6,b=a+PI/6
           g.rod(color,[v+cos(a)*.107,h+.31+sin(a)*.154,.481],[v+cos(b)*.107,h+.31+sin(b)*.154,.481],.012,.012,5)
        }
      }else if(q<.791){
        const color=[0x575d5e,0xd2cec1,0xdfb594,0xedebe0][floor((q-.393)*10)]
        g.rod(color,[v,h+.031,.449],[v,h+.219,.449],.093,.131,12,stone)
        g.rod(color,[v,h+.218,.449],[v,h+.304,.449],.131,.061,12,stone)
        g.rod(color,[v,h+.302,.449],[v,h+.394,.449],.061,.072,12,stone)
        for(let j=0;j<4;j++){
           const a=j*1.553
           g.rod(green,[v,h+.37,.46],[v+cos(a)*.186,h+.659+.16*sin(a*1.418),.46+sin(a)*.154],.012,.048,5,plant)
        }
      }else{
        for(let j=0;j<3;j++){
          const a=v+(j-1)*.156,dy=.176+hash(j,i)*.123
          g.box(0x755339,a,h+dy*.5+.04,.497,.118,dy,.094,polished)
          g.box(brass,a,h+dy+.064,.497,.071,.046,.08,bronze)
        }
      }
    }
    const bars=max(2,round(w/1.367))
    for(let i=1;i<bars;i++)g.box(edge,(i/bars-.5)*w,high*.5,door,.044,high,.079,polished)
    for(let i=0;i<bars;i++)g.box(0xffe1ad,((i+.5)/bars-.5)*w,high-.397,.648,.094,.051,.109,lamp)
    g.batch=f.ctx.panes
    g.panel(0x77929b,0,high*.488,door-.023,w-.179,high*.931,window,bars)
 }
 g.batch=f.ctx.main
 g.box(style===2?0xe0dad1:seed%3===0?0x28272a:tone,0,high-.089,door+.023,w-.111,.696,.128,bronze)
 if(!entry&&seed%3===1){
   g.box(brass,0,high-.391,door+.103,w-.169,.018,.033,bronze)
   g.box(brass,0,high+.202,door+.103,w-.169,.018,.033,bronze)
 }
 if(!entry)g.sign(0,high-.104,door+.091,min(w*.77,4.141),.498,name,seed%3,style===2?0x392e26:0xf5eddf)
 g.solid(0,1.633,.449,w,3.641,.924)
}
function canopy(f,x,y,w,d,c,thin=.41){
 f.batch=f.ctx.main
 f.box(c,x,y,d*.476,w,thin,d,polished)
 f.box(black,x,y-thin*.519,d*.485,w-.21,.042,d-.2)
 f.box(steel,x,y+thin*.437,d*.982,w-.048,.056,.154,polished)
 f.box(lamplight,x,y-thin*.456,d*.974,w-.132,.046,.079,lamp)
 f.batch=f.ctx.trim
 const n=ceil(w/2.12)
 for(let i=0;i<n;i++){
   const u=x-w*.5+(i+.5)*w/n
   f.box(0x9d9482,u,y-thin*.561,d*.502,.045,.058,d-.291,bronze)
   if(i%2===0){
      f.box(lamplight,u,y-thin*.618,d*.697,.168,.026,.144,lamp)
      if(i%8===0)f.light(u,y-thin*.618-.02,d*.697,.584)
   }
 }
 f.batch=f.ctx.main
}
function towerMalls(ctx){
 const pod=volume(ctx,127682,27.411,-1.66,17.617,0xe1dbcd)
 const offices=volume(ctx,127694,27.411,17.564,83.827,0x858e87)
 office(offices,17.589,83.71,20,0)
 cap(offices[0],83.825,15.8,13.5,0,16.4)
 plantFloor(pod[1],12.616,17.624,16.64,16.022,8.19)
 plantFloor(pod[1],31.833,17.624,17.41,11.052,6.419,2)
 const f=pod[1],w=f.length
 for(const t of pod){
   const d=t.length
   t.batch=ctx.shell
   t.box(chalk,d*.5,17.626,0,d+.192,.797,.981)
   t.box(0x7b756a,d*.5,5.106,.042,d,.622,.419,polished)
   t.batch=ctx.main
 }
 for(const t of [pod[0],f,pod.at(-1)]){
   const d=t.length
   const n=Math.max(1,round(d/6.221)),cell=d/n
   const side=t===pod.at(-1)
   for(let i=0;i<n;i++){
     const x=cell*i,m=x+cell*.5
     const entry=(t===f&&i===3)||(side&&i===3)
     const [tx,,tz]=t.pt(m,0,1)
     const rise=ctx.sg.land(tx,tz)+.106-t.y
     boutique(t.sub(x,rise,0),.031,cell-.031,4.101-rise,entry,0,10+i+(side?6:0))
     t.batch=ctx.main
     t.box(0xeee9dc,x+.036,10.963,.138,.432,11.766,.481)
     if(i%4===0||i%4===3){
       t.box(0x524e48,m,10.438,.192,cell-.67,9.992,.176)
       t.panel(i%2?0x826d52:0x57544a,m,10.438,.296,cell-.78,9.812,shutter,2,6)
       if(i%4===0){
          t.sign(m,10.793,.311,cell-.961,1.507,'400',2,0xece4ce)
          t.sign(m,9.536,.311,cell-.963,.502,'O R C H A R D',1,0xece4ce)
       }else{
          const hand=cell*.273
          for(let j=-6;j<=6;j++){
             const u=Math.sin(j*.216),v=Math.cos(j*.216)
             t.rod(0xc9a76c,[m+.08*u,8.2+.14*v,.351],[m+u*hand,10.7+v*1.56,.351],.023,.063,5,bronze)
          }
          t.box(brass,m,8.18,.339,cell*.251,.144,.096,bronze)
       }
     }else{
       for(let j=0;j<3;j++){
         const y=7.112+j*3.473
         t.panel(0x466067,m,y,.192,cell-.381,2.793,window,4,1,i*4,j)
         t.box(cream,m,y-1.49,.19,cell-.036,.403,.661)
       }
     }
     t.box(0x847459,x,2.121,.933,.241,4.265,.426,polished)
   }
   if(side)continue
   canopy(t,d*.5,4.658,d+.057,t===f?2.947:1.735,0xb6a58e,.646)
 }
 canopy(f,w*.446,5.117,12.726,3.887,0xcfc6b2,.719)
 f.sign(w*.446,5.09,3.903,11.372,.487,'ORCHARD  TOWERS',0,0x3c3b37)
 f.box(0x383128,w*.462,16.403,.342,23.8,1.506,.394,bronze)
 f.sign(w*.462,16.412,.553,21.647,1.066,'O R C H A R D   T O W E R S',1,0xe1cea2)
 for(let i=0;i<8;i++){
    const x=(i+.5)*w/8
    f.box(0x86704f,x,4.174,2.517,.692,.132,.138,bronze)
 }
}

function arcPanel(span,y,h,radius,depth,mid,w,n,color,kind){
 const half=w*.5
 const base=Math.sqrt(radius*radius-half*half)
 const at=i=>{
   const X=(i/n-.5)*w
   return [mid+X,depth+Math.sqrt(radius*radius-X*X)-base]
 }
 for(let i=0;i<n;i++){
   const [x,a]=at(i),[X,b]=at(i+1)
   const angle=atan2(b-a,X-x)
   const face=span.sub((x+X)*.5,0,(a+b)*.5,angle),s=hypot(X-x,b-a)
   face.panel(color,0,y,.051,s+.006,h,kind,1,1,i,0)
   if(kind===window){
     face.box(0xc9b48e,-s*.5,y,.119,.101,h,.192,bronze)
     face.box(0x4a443b,0,y-h*.39,.108,s,.086,.158,polished)
   }
 }
}
function palais(ctx){
 const base=27.445,pod=volume(ctx,127708,base,-.751,15.821,0xe5ded3)
 const offices=volume(ctx,127681,base,15.738,61.483,0x50483e)
 office(offices,15.86,61.31,13,1)
 cap(offices[0],61.451,19.24,26.5,.145,29)
 plantFloor(pod[0],8.316,15.826,22.13,8.373,17.106,2)
 const f=pod[0],w=f.length
 for(const g of pod){
    g.box(0xc7b697,g.length*.5,15.923,0,g.length+.186,.423,.483,bronze)
    g.box(0x817462,g.length*.5,4.313,0,g.length,.692,.657)
 }
 for(let i=0;i<8;i++){
    const a=w*i/8,b=w*(i+1)/8,span=b-a,x=(a+b)*.5
    boutique(f,a+.017,b-.017,4.112,i===4,1,i*7,['B I N A R Y','Merci Marcel','Siam Smith','FRENCH FOLD',null,'L’ÉCRIN','CAKEBAR','Mare Hachikyo'][i])
    f.batch=ctx.main
    if(i>=4){
      f.panel(0x594e42,x,9.618,.127,span,10.469,window,4,2,i*4)
      f.box(0x938775,x,9.394,.173,span,.221,.287,bronze)
      for(let j=0;j<7;j++){
        const u=a+(j+.5)*span/7
        f.box(0xb09872,u,10.772,.386,.151,10.057,.666,bronze)
        f.box(0xe6d6b4,u-.037,10.772,.746,.073,10.057,.123,bronze)
      }
    }
    for(let j=0;j<2;j++)f.rod(0xc7b799,[a+j*.278,0,1.11],[a+j*.278,4.861,1.11],.111,.111,12,bronze)
 }
 // The bowed upper restaurant enclosure is a sequence of radial panes,
 // sandstone eyebrows and individually pitched brass uprights.
 for(let j=0;j<2;j++){
   const cy=7.157+j*4.854
   arcPanel(f,cy,4.87,36,.165,w*.25,w*.501,27,0x8a7357,window)
   arcPanel(f,cy-2.187,.613,36,.448,w*.25,w*.501,27,0xebdfc1,stone)
   arcPanel(f,cy+2.313,.312,36,.382,w*.25,w*.501,27,0xd1c29f,bronze)
   arcPanel(f,cy+2.184,.075,36,.378,w*.25,w*.501,27,0xffdd9c,lamp)
 }
 arcPanel(f,14.945,1.522,36,.484,w*.25,w*.501,27,0xdbc6a6,stone)
 arcPanel(f,15.685,.217,36,.526,w*.25,w*.501,27,0xb29c77,bronze)
 const m=w*.637
 f.box(0xf1ebdf,m,9.945,.715,12.612,11.589,.676)
 f.box(0x5d5041,m,9.788,1.109,11.427,10.694,.206,bronze)
 f.panel(0x4c4034,m,9.789,1.23,10.891,10.143,window,7,2)
 f.box(0xd7c6a2,m,12.441,1.41,12.427,2.271,.516,13)
 f.sign(m,12.829,1.678,9.745,.931,'P A L A I S',2,0x342a23)
 f.sign(m,11.898,1.678,9.548,.558,'R E N A I S S A N C E',1,0x342a23)
 for(let j of [-1,1]){
   f.box(0xece9dc,m+j*5.768,5.756,1.327,.645,11.588,1.042)
   f.solid(m+j*5.768,5.756,1.327,.645,11.588,1.042)
   for(let i=0;i<4;i++)f.box(brass,m+j*5.534+j*i*.138,5.913,1.891,.053,11.139,.052,bronze)
 }
 canopy(f,w*.5,4.53,w+.046,2.625,0x6f604e,.264)
 canopy(f,m,4.739,14.933,3.613,0xdccfb6,.382)
 f.box(0x30332c,m,4.831,3.657,10.15,.816,.155,polished)
 f.sign(m,4.822,3.744,9.014,.422,'PALAIS RENAISSANCE',2,0xffe3ae)
 for(let i=0;i<5;i++){
   const x=6.456+i*3.437
   f.box(0xb9a079,x,4.523,2.677,.694,.063,.096,bronze)
 }
}
function forum(ctx){
 const base=27.76,pod=volume(ctx,127665,base,-2.324,19.628,0x756e69)
 const offices=volume(ctx,127669,base,19.517,61.16,0x4f7a82)
 office(offices,19.601,60.826,12,2)
 cap(offices[0],61.149,12,14,.27,13.2)
 plantFloor(pod[6],44.184,19.638,23.56,18.112,7.72)
 plantFloor(pod[6],56.072,19.637,37.823,16.843,10.917,4)
 const f=pod[6],w=f.length
 for(const g of pod){
   const l=g.length
   g.batch=ctx.shell
   g.box(0xcfc9bf,l*.5,19.538,0,l+.115,.916,.684)
   g.batch=ctx.main
   if(g===f||l<7)continue
   g.panel(0x33484c,l*.5,9.213,.115,l-.24,8.769,window,ceil(l/1.736),2)
   g.box(0x544f48,l*.5,6.189,.196,l,.674,.761)
   g.box(0xaba7a0,l*.5,13.76,.196,l,.513,.668)
 }
 for(let i=0;i<12;i++){
   const a=i*w/12,b=(i+1)*w/12
   const [x,_,z]=f.pt((a+b)*.5,0,1)
   const h=ctx.sg.land(x,z)+.119-base
   boutique(f.sub(a,h,0),.019,b-a-.019,4.871-h,i===5||i===6,2,i+3,['Jade Palace','SCARLET & EBONY','S I N G O R A','W OPTICS','M+ PILATES',null,null,'JEWELS GALLERIA','Pita Tree','ACCLARO','Tea Room','CHUI ER GE'][i])
 }
 f.batch=ctx.shell
 f.box(0x3f3b37,w*.5,11.741,.33,w+.061,13.442,.657,basalt)
 f.panel(0x405d69,w*.5,12.085,.706,w-.368,11.379,window,39,3)
 f.batch=ctx.main
 const m=w*.53
 for(let i=0;i<26;i++){
    const d=w/26,x=(i+.5)*d
    f.box(0x343637,x,11.86,.823,.218,12.474,.542,bronze)
    if(i<8||i>17){
      f.box(0x312f2c,x,14.746,.916,d-.159,7.506,.411,basalt)
      f.panel(0x514c47,x,14.75,1.16,d-.227,7.444,shutter)
    }
 }
 for(const r of [6.014,10.827,15.674])f.box(0x54504a,w*.5,r,.937,w,.266,.553,bronze)
 f.box(0x44403c,m,13.618,1.403,19.351,4.287,.798,basalt)
 f.sign(m,14.072,1.834,15.567,1.88,'F  O  R  U  M',1,0xfff8ee)
 f.sign(m,12.417,1.834,13.23,.827,'T H E   S H O P P I N G   M A L L',1,0xf8e8d5)
 for(const [x,width,h] of [[.15*w,18.879,10.144],[m,21.006,11.028],[.842*w,16.881,8.459]]){
   for(const side of [-1,1]){
     const u=x+side*width*.5
     f.box(chalk,u,h*.5-.758,1.461,1.161,h+1.516,2.651,tile)
     f.box(porcelain,u+side*.238,h*.5-.745,2.831,.47,h+1.49,.156)
     f.solid(u,h*.5-.752,1.465,1.161,h+1.504,2.656)
     f.box(lamplight,u-side*.524,h*.5-.712,2.823,.075,h+1.424,.052,lamp)
   }
   f.box(porcelain,x,h,1.493,width+1.143,1.139,2.611,tile)
   f.box(lamplight,x,h-.536,2.824,width,.046,.121,lamp)
 }
 canopy(f,w*.5,5.317,w+.097,3.01,0x403e38,.541)
 canopy(f,m,5.803,20.3,6.866,0x8a8478,.436)
 for(let i=0;i<7;i++){
   const x=m+(i-3)*2.604
   f.rod(steel,[x,8.391,1.197],[x,6.034,6.148],.046,.035,8)
 }
 f.box(0x423f39,m,5.674,6.811,10.916,1.174,.292)
 f.sign(m,5.674,6.981,8.574,.733,'F O R U M',1)
}
function delfi(ctx){
 const y=26.883,sides=volume(ctx,127664,y,-3.374,14.673,0x9e9b96)
 const homes=volume(ctx,127673,y,14.572,37.313,0x938c85)
 office(homes,14.67,37.102,7,3)
 const a=sides[0]
 // A long concertina curtain wall with deep dark blue mullions on the
 // west block. Fit the shop sill to the downhill tangent of each bay.
 const points=sides[9].pt(0,0,0)
 const guide=new Span(ctx,[a.x,a.z],[points[0],points[2]],y),f=guide.sub(0,0,.876)
 const w=f.length=guide.length
 for(const t of [f,sides[9],sides[10]]){
   const d=t.length
   t.batch=ctx.shell
   t.box(0x676967,d*.5,14.754,.271,d,.735,.865,polished)
   t.batch=ctx.main
   const count=max(1,round(d/6.407))
   for(let i=0;i<count;i++){
     const width=d/count,u=width*i
     const [x,_,z]=t.pt(u+width*.5,0,1.414)
     const floor=ctx.sg.land(x,z)-y+.114
     boutique(t.sub(u,floor,.491),0,width,4.401-floor,i===count-2,3,23+i)
     for(let j=0;j<3;j++){
       const a=t.sub(u+j*width/3,0,1.288,-.134)
       a.panel(0x335b66,width/6,9.761,.102,width/3+.094,9.446,window,2,3,(i*3+j)*2)
       a.box(0x335663,0,9.764,.225,.214,9.494,.755,polished)
     }
   }
   for(const h of [5.24,8.258,11.442,14.521])t.box(0x586b70,d*.5,h,1.453,d+.03,.112,.576,polished)
   canopy(t,d*.5,4.84,d+.07,3.124,0x45616a,.417)
 }
 f.box(0x313937,w*.813,5.02,3.046,16.046,1.483,.399)
 f.sign(w*.813,5.056,3.27,14.743,1.077,'DELFI   ORCHARD',2,0xf2f1ea)
}
function hotel(ctx){
 const base=29.3,pod=volume(ctx,127693,base,-3.7,12.734,0xa48966)
 const floors=volume(ctx,127702,base,12.675,67.581,0xe9e8df)
 office(floors,12.726,67.484,19,4)
 plantFloor(pod[2],27.518,12.739,6.045,19.513,6.437,4)
 const roof=volume(ctx,127695,base,66.93,74.329,0xb8b4ad)
 cap(roof[0],74.31,27.323,15.715,-14.062,15.52)
 hotelPool(roof[0])
 ctx.sg.buildings[127703].flags|=1
 const f=pod[4],w=f.length
 for(const r of roof){
   r.panel(0x383a39,r.length*.5,70.76,.087,r.length-.441,5.776,shutter)
   r.box(0xb8b3a8,r.length*.5,74.285,.19,r.length,.553,.932)
 }
 roof[2].sign(roof[2].length*.674,70.764,.14,17.22,4.928,'voco',2,0xffde87)
 for(let i=0;i<12;i++){
   const a=i*w/12,b=(i+1)*w/12
   const [x,_,z]=f.pt((a+b)*.5,0,1)
   const h=ctx.sg.land(x,z)+.115-base
   boutique(f.sub(a,h,0),.029,b-a-.029,4.457-h,i===6,4,i+2,['TEA SALON','Lacquer','A U R A','HABERDASHERY','OPUS','DOLCETTO',null,'Orchard Lounge','The Quarter','G I F T S','SILK','C O F F E E'][i])
   f.box(0x816747,a,6.122,1.133,.536,13.429,2.433,bronze)
   f.solid(a,6.122,1.133,.535,13.429,2.431)
 }
 f.panel(glass,w*.5,8.718,.149,w-.256,7.392,window,35,2)
 f.box(0x705f50,w*.5,12.574,1.15,w,.361,2.563,bronze)
 canopy(f,w*.5,4.81,w,2.961,0x846a4c)
 canopy(f,w*.531,5.426,18.476,8.44,0xa48558,.56)
 lobbyShade(f)
 f.box(0x534a3d,w*.531,5.598,8.463,17.491,1.286,.113)
 f.sign(w*.531,5.577,8.542,13.815,.809,'5 8 1    •    O R C H A R D    R O A D',1,0xf5deac)
}
export function orchardBlocks(ctx){
 towerMalls(ctx)
 palais(ctx)
 forum(ctx)
 delfi(ctx)
 hotel(ctx)
}
