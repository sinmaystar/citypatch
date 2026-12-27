// Lightweight hotel wardrobe. All pieces use the existing crowd mesh
// buffer, including the porcelain and the server's polished tray.
const {sin,cos,PI,pow,abs}=Math
const ivory=[0,1,0xf0ebdd],gilt=[0,1,0xc5a36a],navy=[0,1,0x222c3a],glaze=[0,1,0xe8e9de],tea=[0,1,0x894f28]
const shirt=3,hair=2
const bounded=(x,a,b)=>{const d=Math.min(1,Math.max(0,(x-a)/(b-a)));return d*d*(3-2*d)}
const shade=(k,f)=>[k,f,0xffffff]
function cup(b,x,y,z,drink=false){
 const {loft,surface,middle}=b
 loft(glaze,[[.075,.044],[.074,.047],[.048,.043],[.024,.036],[.013,.025],[.003,.02],[0,.023],[0,0]],x,y,z,21)
 loft(gilt,[[.075,.0475],[.072,.0476]],x,y,z,21)
 loft(glaze,[[.066,.041],[.075,.044]],x,y,z,21)
 loft(drink?6:tea,[[.066,0],[.066,.0385],[.0666,.0415,undefined,0,0,.862]],x,y,z,21)
 // A swept ceramic ear avoids the gaps of a segmented pipe. Its axis
 // follows the same analytic curve used in the finger contact test.
 surface(glaze,middle?5:9,middle?9:23,(u,t)=>{
    const a=t*PI,sa=sin(a),ca=cos(a)
    const dx=.024*ca-.007*sa,dy=-.022*sa,len=Math.sqrt(dx*dx+dy*dy)
    const radius=.0046+.00079*ca**6,side=radius*sin(2*u*PI)/len
    return [x+.037+.024*sa+.007*ca-dy*side,y+.042+.022*ca+dx*side,z+radius*cos(2*u*PI),1-.13*t-.21*ca**4]
 })
}
function teaspoon(b,x,z){
 const {surface,middle}=b
 const silver=[0,1,0xb8b8b0]
 // Handle rests at the lip of the saucer, bowl in the well.
 surface(silver,middle?4:8,middle?6:15,(u,t)=>{
    const a=2*PI*u,r=.0027+.0019*t+.001*bounded(t,.8,.935)
    return [x+.023-.089*t,.031+.0079*t+.00116*cos(a),z+.052-.003*t+r*sin(a),.71+.347*cos(a)]
 })
 surface(silver,middle?6:12,middle?6:13,(u,t)=>{
    const a=2*PI*u,h=sin(t*PI),r=.0118*h*(.92+.124*t),w=r*sin(a)
    return [x+.052-.036*t,.0301+.00423*(1-h*h)+.004*h*sin(a)**2+.00068*h*cos(a),z+.0515+w,.76+.272*cos(a)-.21*h]
 })
}
function service(b){
 const {loft,box,set}=b
 set(12)
 loft([0,1,0x6d6b61],[[.014,0],[.014,.195],[.027,.214],[.025,.218],[.007,.202],[0,.194],[0,0]],0,0,0,25)
 loft(gilt,[[.029,.218],[.024,.218]],0,0,0,25)
 loft(ivory,[[.015,0],[.015,.183]],0,0,0,23)
 for(const s of [-1,1]){
    const x=s*.092
    loft(glaze,[[.026,0],[.026,.059],[.036,.077],[.033,.078],[.015,.05],[.015,0]],x,0,0,21)
    cup(b,x,.026,0)
    teaspoon(b,x,0)
 }
}
function porter(b){
 const {surface,ell,set,loft,middle,box,rod}=b
 set(1)
 // Wraps go over the ears and cross above the forehead in a shallow V.
 // Their tips fold into the crown. The overlapping cloth is opaque.
 loft(shirt,[[.171,0],[.166,.041,.057],[.154,.061,.075],[.135,.084,.093],
   [.112,.101,.116],[.077,.104,.118],[.047,.092,.112],[.039,.083,.108],[.043,.065,.09]],0,0,.01,32)
 for(const s of [-1,1])for(let j=0;j<5;j++){
    surface(shade(shirt,.913+.064*((j+1)%2)),middle?13:33,middle?4:6,(u,t)=>{
       const a=s*((s>0?u:1-u)*3.323-.067)
       const q=sin(a*s*.958)
       const h=.044+.0142*j+.021*t+.066*q-.042*(1-cos(a))*.5
       const k=1-.226*pow(Math.max(0,(h-.107)/.084),2.7)
       const r=k*(1-.073*sin(.5*a)**2)+.019*sin(PI*t)+.0013*j
       const d=.0027*sin(PI*t)
       return [s*(.106*r+d)*sin(a*s),h-.005*abs(sin(a*2.092)),.009-(.126*r+d)*cos(a),
        .636+.418*sin(PI*t)+.041*cos(5*a)]
    },false)
 }
 ell(gilt,0,.096,-.119,.019,.021,.0037,15)
 ell(navy,0,.096,-.122,.016,.018,.0031,14)
 ell(gilt,0,.096,-.125,.0105,.008,.0021,10)
 // Section curves come from the jaw and lip of the actual head.
 // Continue under the chin so a turned head never exposes an open rim.
 for(const s of [-1,1]){
   function section(f,t){
      // At the edge the beard goes through a couple of millimetres of
      // intermediate stubble rather than a hard cutout on each cheek.
      const a=1.748*f,x=sin(a),c=cos(a)
      f=Math.max(0,f)
      const chin=.086-.017*bounded(x,.198,.428)-.035*pow(f,2.15)-.019*bounded(f,.618,.915)
      const end=.147-.035*pow(f,1.41)-.033*bounded(f,.331,.663)-.056*bounded(f,.649,1.002)
      const edge=chin+(end-chin)*t
      const curl=.0012*cos(81*f+t)+.0014*sin(21*f+1.5*t)+.0008*sin(146*f+3.5*t)
      const tip=.029*bounded(t,.791,1)
      const r=.073+.0039*sin(PI*t)-.0054*t*t+curl*1.056
      const z=-.014-(.094-.006*x+.0056*sin(PI*t)-tip+curl)*c
      const root=bounded(t,0,.193)
      return [s*x*r,-edge+curl*.7,z,1.03+.293*sin(39*f)+.156*t,undefined,1+s*f,2.273-root*.167-.67*t]
   }
   surface(hair,middle?10:53,middle?7:16,(u,t)=>section(s>0?1-u:u,t),false)
   function moustache(f,t){
      const arch=.0018*Math.exp(-f*f*158.)
      return [s*.033*f,-.052-.014*f*f-.0135*t+.0014*sin(f*4)-arch,-.105+.019*f*f-.0059*sin(PI*t)+arch,1.073+.231*sin(27*f),undefined,1+s*f,2.245-.59*t]
   }
   surface(hair,16,7,(u,t)=>moustache(s>0?1-u:u,t),false)
   if(!middle)for(const upper of [false,true]){
      const fn=upper?moustache:section,n=upper?21:61
      for(let j=0;j<n;j++){
         const c=(j+.49+.313*sin(37*j+s))/n
         const root=upper?-.151:-.049
         const d=upper?.024:.007,jitter=.7+.31*cos(j*71+s)
         const gain=j%23?1:.5+1.06*jitter
         surface(hair,1,5,(u,t)=>{
            const f=c+(s*.5-u*s)*d*(.36+.716*sin(PI*t))*jitter+.65*d*sin(PI*t+j)
            const q=fn(f,root*jitter+(.245+.67*jitter)*t)
            const arc=upper?f*.811:f*1.748
            const puff=(.0003+.0017*sin(t*PI))*(.896+.384*jitter)
            q[0]+=s*sin(arc)*puff; q[2]-=cos(arc)*puff
            q[3]*=gain*(.853+.47*jitter)
            q[6]=2.148-.776*t
            return q
         },false)
      }
   }
 }
 loft(hair,[[-.097,.051,.034],[-.12,.052,.039],[-.136,.034,.031],[-.142,.017,.018],[-.147,0]],0,0,-.056,22)
 set(0)
 // The jacket hem ends below the waist. Its weight and braid are
 // separate from the trouser tops, so the dark band remains continuous.
 loft(shirt,[[.177,.145,.098],[.152,.161,.112],[.067,.181,.126],[.026,.188,.129],[-.061,.194,.134],[-.116,.196,.135],[-.123,.188,.132]],0,0,0,24,.909)
 loft(navy,[[.171,.139,.091],[.163,.165,.116],[.094,.184,.129],[.092,.172,.121]],0,0,0,24,.91)
 for(const y of [.152,.122,.112]){
    const r=(.162-y)/.074
    loft(gilt,[[y+.002,.166+.02*r,.118+.013*r],[y-.002,.168+.02*r,.12+.013*r]],0,0,0,24,.91)
 }
 box(gilt,.109,.132,-.102,.041,.053,.008,.022,.48)
 box(navy,.108,.132,-.107,.029,.032,.006,.022,.48)
 for(let k=0;k<4;k++)box(gilt,.1+.006*k,.095,-.114,.0027,.042,.004,.114,.48)
 for(const s of [-1,1]){
    box(navy,s*.144,.513,-.015,.092,.012,.052,-.252*s)
    for(let i=0;i<3;i++)box(gilt,s*(.151+.009*i),.5178-i*.0024,-.015,.0034,.002,.053,-.252*s)
    ell(gilt,.109*s,.5278,-.015,.0047,.0026,.0047,8)
    set(s>0?9:8)
    loft(navy,[[-.479,.041,.046],[-.536,.039,.043]],0,0,0,16)
    for(let i=0;i<2;i++)loft(gilt,[[-.485-.015*i,.042,.046],[-.492-.015*i,.042,.047]],0,0,0,16)
 }
 set(0)
 for(let j=0;j<3;j++){
   for(let i=0;i<17;i++){
     const u=i/17,v=(i+1)/17
     const point=t=>[.012+.146*t+.03*sin(t*PI),.366+.129*t-(.088+.011*j)*sin(t*PI),-.132+.087*t*t]
     if(!middle||i%2===0)rod(gilt,point(u),point(middle?Math.min(1,(i+2)/17):v),.0027,.0027,4)
   }
 }
}
function lines(b,tint,from,to,width,depth,f){
 b.surface(tint,b.middle?2:5,b.middle?8:16,(u,t)=>{
   const y=from+(to-from)*t
   const [x,r]=f(t)
   const w=x+(u-.5)*(r??width)
   return [w,y,b.front(w,y)-depth,.824+.191*sin(PI*u)]
 },false)
}
export function hotelWear(b,k){
 const {set,box,loft,ell,middle,rod}=b
 const uniform=k===27||k===26||k===28,jacket=k===29,bow=k===26
 set(0)
 if(uniform){
   const band=k===27?navy:shirt
   loft(band,[[.573,.046,.053],[.572,.056,.063],[.56,.061,.066],[.535,.075,.079],[.523,.082,.084],[.512,.086,.085],[.501,.086,.076]],0,0,0,26)
   loft(gilt,[[.572,.057,.064],[.569,.059,.066]],0,0,0,26)
   if(k!==26){
     const tab=t=>.0635+.0231*(1-t)+.0031*sin(PI*t)
     b.surface([0,1,0x131b24],3,8,(u,t)=>[(u-.5)*.003,.569-.055*(1-t),-tab(t)-.0015],false)
     for(const y of [.526,.551]){
        const dz=-tab((y-.514)/.055)
        ell(gilt,0,y,dz-.00186,.0037,.0038,.002,9)
     }
   }
   const x=k===28?-.071:-.088
   const z=b.front(x,.405)-.007
   box(gilt,x,.405,z,.054,.02,.005,0,.323,-.095)
   box(ivory,x,.405,z-.003,.046,.015,.003,0,.323,-.095)
   if(!middle){
      // No personal names. A sprig on the left, small role marker on the right.
      const mark=(dx,dy,w,h,colour)=>box(colour,x+dx,.405+dy,z-.0054-.335*dx-.095*dy,w,h,.001,0,.323,-.095)
      mark(-.012,0,.0012,.009,gilt)
      for(const side of [-1,1])for(let j=0;j<2;j++)mark(-.012+side*.0027,-.0017+j*.0037,.0035,.00165,navy)
      for(const [i,n] of [.001,.001,.0024,.0018,.001,.0023,.0013,.0024].entries())mark(-.0023+i*.0029,0,n,i===0?.0039:.0028,navy)
   }
 }
 if(k===30||k===25){
   // A small linked necklace instead of the office lanyard.
   let last
   for(let j=0;j<=22;j++){
     const a=j/22*PI
     const x=.064*cos(a),y=.532-.081*sin(a)
     const p=[x,y,Math.min(-.045,b.front(x,y))-.006]
     if(last)rod(gilt,last,p,.0013,.0013,4)
     last=p
   }
   ell(ivory,0,.448,b.front(0,.448)-.009,.0045,.006,.0025,9)
   set(1)
   for(const s of [-1,1])ell(ivory,s*.081,-.039,-.003,.0041,.0045,.004,8)
   if(k===30){set(12);cup(b,0,0,0,true)}
   return
 }
 const y0=k===27?.182:.077
 lines(b,shade(shirt,.774),y0,.515,.025,.003,()=>[0])
 lines(b,shade(shirt,1.109),y0,.515,.017,.0045,()=>[0])
 for(let j=0;j<6;j++){
    const y=.484-.072*j
    if(y<y0||jacket&&y>.301)continue
    const z=b.front(0,y)-.0074
    ell(uniform?gilt:ivory,0,y,z,.0049,.0051,.0026,9)
 }
 if(!uniform||bow){
    const fabric=bow||jacket?ivory:shade(shirt,1.087)
    loft(fabric,[[.57,.049,.056],[.563,.058,.064],[.529,.071,.074],[.518,.069,.073]],0,0,0,18)
    for(const s of [-1,1]){
       b.surface(fabric,5,8,(u,t)=>{
          if(s<0)u=1-u
          const x=s*(.045+.011*u+(.063*u-.038)*t)
          const y=.474+.041*u+(.082-.041*u)*t
          return [x,y,-.099+.039*u+.012*t+.024*u*t-.012*sin(PI*t),.791+.222*sin(PI*u)]
       },false)
       if(bow)ell(navy,s*.021,.504,-.111,.019,.019,.009,9)
    }
    if(bow)box(navy,0,.504,-.115,.021,.024,.019)
    if(jacket||bow){
       lines(b,ivory,.304,.51,0,.009,t=>[0,.005+.107*t])
       for(const s of [-1,1])lines(b,shade(shirt,1.391),.302,.518,0,.012,t=>[s*(.009+.073*t),.023+.031*t])
    }
 }
 if(k===24||jacket){
   const offset=.087
   lines(b,shade(shirt,.818),.334,.406,.067,.004,t=>[offset,.068-.018*(1-t)**6])
   lines(b,shade(shirt,1.067),.337,.402,.062,.005,t=>[offset,.063-.015*(1-t)**6])
   if(jacket)lines(b,ivory,.397,.411,.058,.007,t=>[offset,.053-.018*t])
 }
 if(k===27)porter(b)
 if(k===26)service(b)
}
