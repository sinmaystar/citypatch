// 512 × 512 leaves of different architecture for the understorey and crown.
// The Samanea pinnae alternate along the twig. Unequal length at the base
// and tip, partial folding, fresher apexes and occasional copper growth make
// their shadow masks less regular than copies of one loose compound frond.
export function rainTree(ctx,leaf,dense){
 const {sin,cos,floor,PI}=Math
 let seed=dense?31628:12848
 function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function stick(a,b,u,v,w,col){
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v)
   ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
 }
 function color(v,l){return 'rgb('+floor(v[0]*l)+','+floor(v[1]*l)+','+floor(v[2]*l)+')'}
 function tip(x,y,t,L,lum){
   const n=4+floor(r()*3),g=.54+r()*.469,curve=(r()-.5)*.71
   let p=x,q=y
   const stickColor=color([93,102,46],lum)
   for(let i=0;i<n;i++){
     const f=(i+1)/n,a=t+f*curve
     const u=p+L*sin(a)/n,v=q-L*cos(a)/n
     stick(p,q,u,v,1.197-f*.69,stickColor)
     for(const s of [-1,1]){
       const b=t+(1.193-.524*f+.299*r())*s+f*curve
       const d=(5.34+5.281*f+4*r())*(L*.016+ .292)
       const w=d*(.534+.281*r())*g,j=floor(r()*8)
       const k=Math.min(3,Math.max(0,floor((lum-.312+r()*.558+f*.137)*3.7)))
       leaf(u,v,b,d,w,k,j)
     }
     p=u;q=v
   }
 }
 function pinnae(x,y,a,l,level){
   let p=x,q=y
   const n=3+floor(2*r()),bend=.66*(r()-.5)
   const scale=.85+.28*r(),g=.75+.472*r()
   const col=color([114,98,54],level)
   for(let i=0;i<n;i++){
     const f=(i+1)/n,b=a+bend*f
     const u=p+sin(b)*l/n,v=q-cos(b)*l/n
     stick(p,q,u,v,1.716-.842*f,col)
     for(const side of [1,-1]){
       if(r()>.961)continue
       const L=scale*(23+r()*26+11*f)
       const lum=level*g*(.813+.248*f+r()*.281)
       tip(u,v,b+side*(1.13-.387*f+r()*.294),L,lum)
     }
     p=u;q=v
   }
   tip(p,q,a+bend,29+21*r(),g*level)
 }
 const sprig=(x,y,d,L,count)=>{
    let X=x,Y=y,a=d
    for(let i=1;i<=count;i++){
      const p=i/count,b=a+.247*r()-.125
      const u=X+sin(b)*L/count,v=Y-cos(b)*L/count
      stick(X,Y,u,v,2.571-p*1.571,color([95,76,42],.88+.11*p))
      for(const h of [-1,1]){
        if((p<.37&&r()>.24)||r()>(dense?.927:.701))continue
        pinnae(u,v,b+h*(.716+r()*.703),49+r()*47,.332+.217*p+.361*r())
      }
      X=u;Y=v;a=b
    }
    pinnae(X,Y,a,73+r()*26,.67+.34*r())
 }
 stick(256,512,245,402,4.837,'#796340')
 sprig(251,462,-.884,139,3);sprig(242,396,.84,146,3)
 sprig(248,415,-.426,207,4)
 if(dense)sprig(251,447,.39,264,4)
 sprig(248,437,-.03,286,4)
}
// Fine drooping shoots of Casuarina. They have no broad lamina. Small side
// whorls are fanned and sagging, with a few traces of brown senescent tips.
export function sheOak(ctx){
 const {sin,cos,floor}=Math
 let seed=643252
 const r=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const color=(c,v)=>'rgb('+c.map(k=>floor(k*v)).join(',')+')'
 function stem(x,y,a,n){
   let X=x,Y=y
   for(let i=0;i<n;i++){
     const q=i/n
     const b=a+r()*.341-.176,u=X+sin(b)*39,v=Y-cos(b)*39
     ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(u,v);ctx.lineWidth=2.679-1.691*q
     ctx.strokeStyle='#65593e';ctx.stroke()
     const k=16+floor(r()*13)
     for(let j=0;j<k;j++){
       const yaw=b+1.842*(r()-.5)
       const reach=43+r()*97,chord=1.127+1.376*r()
       const sag=.45+r()*.53,hue=r()<.082?[167,136,69]:[112,148,77]
       const gain=.396+.544*r()+.211*q
       const mx=u+sin(yaw)*reach*.42,my=v-cos(yaw)*reach*.42
       const ex=u+sin(yaw)*reach*.73+sin(yaw*.243)*.16,ey=v-(cos(yaw)*.58+.427*sag)*reach
       const gr=ctx.createLinearGradient(u,v,ex,ey)
       gr.addColorStop(0,color(hue,gain*.671));gr.addColorStop(.81,color(hue,gain));gr.addColorStop(1,color(hue,1.274*gain))
       ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(mx,my,ex,ey)
       ctx.quadraticCurveTo(mx+chord*1.41,my,u+chord,v)
       ctx.fillStyle=gr;ctx.fill()
     }
     X=u;Y=v
   }
 }
 stem(256,514,-.12,9);stem(262,478,.49,8);stem(251,468,-.55,7)
 stem(245,366,.127,6);stem(222,317,-.3,4);stem(335,364,.36,3)
}

