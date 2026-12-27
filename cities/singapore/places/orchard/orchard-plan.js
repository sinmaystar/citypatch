import {Batch,Span,street,local,stone,lamp,polished,bronze,tile,basalt,fabric,plant,cream,steel,lamplight,C,S,X,Z} from './orchard-kit.js'
import {orchardBlocks} from './orchard-blocks.js'
import {Paving} from '../../streets/paving.js'
import {hash,occupied} from '../../streets/kit.js'
import {streetLayout,obstructs} from '../../streets/layout.js'
const {min,max,abs,ceil,PI,sin,cos}=Math
const limit=(a,u,b)=>min(b,max(a,u))
const datum=u=>limit(0,u-13,64.8)*.04944+max(0,u-77.8)*.02547
const square=(u,v)=>{
 if(v<0)return u>=-82&&u<=1.55&&v>=-26.86&&v<=-9.82||
   u>=17.128&&u<=123.8&&v>=-18.37&&v<=datum(u)-9.85
 return u>=-17.7&&u<=73.28&&v>=datum(u)+9.92&&v<=38.93||
   u>=80.934&&u<=151.337&&v>=datum(u)+9.92&&v<=41.13
}
function plaza(ctx,ua,ub,va,vb){
 const p=new Paving(),k=ctx.main
 p.bias=.073
 const rise=u=>typeof va==='function'?va(u):va
 const first=street(ua,rise(ua)),last=street(ub,rise(ub)),d=street(ub,vb),c=street(ua,vb)
 p.stamp(ctx.sg,{flags:0},[[...first,0,0],[...last,0,0],[...d,0,0],[...c,0,0]],1,1)
 k.code=tile
 const pt=i=>[p.p[i*3],p.p[i*3+1],p.p[i*3+2]]
 for(let i=0;i<p.ix.length;i+=3)k.face(0xad9b88,pt(p.ix[i]),pt(p.ix[i+1]),pt(p.ix[i+2]))
 // A plinth closes the edge beside access drives.
 for(const [a,b] of [[first,c],[c,d],[d,last]]){
    const dx=b[0]-a[0],dz=b[1]-a[1]
    const n=ceil(Math.hypot(dx,dz)/1.742)
    const at=(i,h)=>{const x=a[0]+i*dx/n,z=a[1]+i*dz/n;return [x,ctx.sg.land(x,z)+h,z]}
    for(let i=0;i<n;i++)k.quad(0x887e70,stone,at(i,-.087),at(i+1,-.087),at(i+1,.139),at(i,.139))
 }
}
function plantBed(ctx,a,b,c,w,specific,tall=false){
 const sg=ctx.sg
 const n=max(2,ceil((b-a)/1.26))
 const side=Math.sign(c),P=(u,v)=>street(u,c+datum(u)+v)
 const center=(a+b)*.5
 const [X,Z]=P(center,0)
 if(occupied(sg,X,Z,w*.49,false))return
 const q=tall?.493:.272,cap=tall?.085:.054
 const color=tall?0xa7a096:0x9b9081
 const at=(u,v,h)=>{const [x,z]=P(u,v);return [x,sg.land(x,z)+h,z]}
 const k=ctx.main
 for(let j=0;j<n;j++){
   const a0=a+(b-a)*j/n,b0=a+(b-a)*(j+1)/n
   for(const i of [-1,1]){
      const y=i*w*.5
      k.quad(color,stone,at(a0,y,.119),at(b0,y,.119),at(b0,y,q+.1),at(a0,y,q+.1))
      k.quad(cream,stone,at(a0,y-i*.154,q+.1+cap),at(b0,y-i*.154,q+.1+cap),at(b0,y+i*.037,q+.1+cap),at(a0,y+i*.037,q+.1+cap))
      k.quad(0x8d8277,stone,at(a0,y+i*.037,q+.1),at(b0,y+i*.037,q+.1),at(b0,y+i*.037,q+.1+cap),at(a0,y+i*.037,q+.1+cap))
   }
   k.quad(0x554331,stone,at(a0,-w*.5,q+.118),at(b0,-w*.5,q+.118),at(b0,w*.5,q+.118),at(a0,w*.5,q+.118))
 }
 for(const t of [a,b])k.quad(color,stone,at(t,-w*.5,.123),at(t,w*.5,.123),at(t,w*.5,q+.1+cap),at(t,-w*.5,q+.1+cap))
 if(tall){
    const x=new Span(ctx,P(a,0),P(b,0),sg.land(X,Z))
    x.solid(x.length*.5,.31,0,x.length,.678,w)
 }
 // An evergreen structure remains in the middle LOD. Seasonal colour
 // comes from the individual three-dimensional understory clusters.
 for(let i=a+.42;i<b-.22;i+=.82){
   const r=hash(i,c,18)
   const p=at(i,0,q+.116)
   const q0=new Span(ctx,[p[0],p[2]],[p[0]+C,p[2]+S],p[1])
   const dark=[0x454d28,0x374a25,0x45542b,0x53602e][Math.floor(r*4)]
   for(const side of [-1,1]){
      const lean=hash(i,side,c)-.5,t=side*(w*.225+lean*.078)
      q0.rod(dark,[-.056,-.033,t],[.106*lean,.119+r*.144,t],w*.278,w*.154,6,plant)
   }
   for(let j=0;j<(w>1.3?2:1);j++){
      const v=(w>1.3?.68*(j-.5):0)+.16*(hash(i,j)-.5)
      const [x,y,z]=at(i,v,q+.128)
      const size=.761+.34*hash(c,i,j)
      ctx.beds.push([x,y,z,j===1?23:specific,PI*2*hash(i,c,j),size,size*.857,Math.floor(r*4.2),tall?79:58])
   }
 }
}
function tree(ctx,u,v,kind,size){
 const {sg}=ctx
 const [x,z]=street(u,v+datum(u))
 if(sg.inside(x,z)||occupied(sg,x,z,.689,false))return
 const layout=streetLayout(sg,sg.tile(x,z))
 if(obstructs(layout,x,z,.57))return
 ;(sg.landscape??=[]).push([x,z,kind,kind===3?size:size*(kind>=13?.731:v<0?.69:.755)])
 const y=sg.land(x,z)
 const f=new Span(ctx,[x,z],[x+C,z+S],y)
 const r=kind===3?.644:1.021
 f.batch=ctx.main
 f.box(0x584535,0,.129,0,r*2,.063,r*1.9)
 f.batch=ctx.trim
 for(const side of [-1,1]){
    f.box(0x84796a,r*side,.154,0,.083,.074,r*1.97,polished)
    f.box(0x84796a,0,.154,r*.958*side,r*2.078,.074,.085,polished)
    for(let j=0;j<13;j++){
       const x0=(j-6)*r*.14,l=abs(x0)<.45?max(.05,r-.448):r
       f.box(0x544f49,x0,.182,(r-l*.5)*side,r*.074,.042,l,polished)
    }
 }
}
function lampPost(ctx,u,v){
 const [x,z]=street(u,v+datum(u)),{sg}=ctx
 if(occupied(sg,x,z,.278,false)||sg.inside(x,z))return
 const y=sg.land(x,z)
 const g=new Span(ctx,[x,z],[x+C,z+S],y)
 const c=0x474b4d
 g.rod(c,[0,.023,0],[0,5.346,0],.097,.074,10)
 g.rod(0x5f625e,[0,.111,0],[0,.553,0],.159,.131,10)
 for(const side of [-1,1]){
    const rod=(a,b,t=.055)=>g.rod(c,[a[0]*side,a[1],0],[b[0]*side,b[1],0],t,t,7)
    rod([0,4.619],[.31,5.26]);rod([.31,5.26],[.795,5.26]);rod([.796,5.262],[.796,5.07],.037)
    g.rod(c,[.796*side,5.087,0],[.796*side,4.891,0],.089,.233,9)
    g.rod(lamplight,[.796*side,4.895,0],[.796*side,4.584,0],.175,.12,9,lamp)
    g.rod(c,[.796*side,4.561,0],[.796*side,4.605,0],.118,.139,9)
 }
 g.light(0,4.579,0,1.278)
 g.solid(0,1.391,0,.178,2.73,.178)
}
function rest(ctx,u,v){
 const [x,z]=street(u,v+datum(u)),{sg}=ctx
 const g=new Span(ctx,[x,z],[x+C,z+S],sg.land(x,z))
 for(const t of [-1,1]){
    g.box(0x666760,.923*t,.36,0,.263,.47,.573,basalt)
    g.box(0x554939,.923*t,.582,0,.337,.063,.629,polished)
 }
 for(let i=-2;i<=2;i++)g.box(0x855434,0,.632,i*.127,2.586,.064,.112,fabric)
 g.solid(0,.417,0,2.58,.482,.6)
 ;(sg.bankSeats??=new Map()).set(x+','+z,{x,y:g.y+.137,z,yaw:g.angle+(v>0?0:PI),height:.525})
}
function streetScene(ctx){
 plaza(ctx,-82,1.55,-9.82,-26.86)
 for(const [a,b] of [[17.128,77.8],[77.8,123.8]])plaza(ctx,a,b,u=>datum(u)-9.85,-18.37)
 for(const [a,b] of [[-17.7,13],[13,73.28]])plaza(ctx,a,b,u=>datum(u)+9.92,38.93)
 plaza(ctx,80.934,151.337,u=>datum(u)+9.92,41.13)
 for(const [u,v,k,h] of [
    [-75.33,-11.483,0,1.33],[-60.558,-11.674,1,1.241],[-25.782,-11.681,0,1.267],[-11.118,-11.928,1,1.128],
    [26.711,-10.621,1,1.095],[50.147,-10.699,0,1.294],[61.441,-10.744,1,1.172],[75.281,-10.692,13,.851],[117.002,-10.891,0,1.243],
    [-15.034,12.874,1,1.348],[4.731,13.187,13,1.121],[22.143,13.651,0,1.489],[46.427,12.728,1,1.216],
    [64.352,13.621,14,1.057],[84.616,13.264,1,1.365],[100.842,13.633,13,1.128],[122.965,13.064,1,1.418],[138.114,13.72,0,1.363],
    [-11.432,24.84,3,1.211],[14.867,26.918,3,1.214],[39.255,27.558,3,1.191],[61.318,26.997,3,1.142],
    [84.24,23.054,3,1.18],[141.163,23.675,3,1.177]
 ])tree(ctx,u,v,k,h)
 for(const [a,b] of [[-12.6,-4.48],[7.346,15.437],[25.425,39.141],[49.745,60.971],[86.918,96.98],[104.082,119.78],[126.369,135.227]])plantBed(ctx,a,b,11.943,1.426,9)
 for(const [a,b] of [[-9.213,9.742],[41.452,59.256],[82.392,98.888],[122.302,139.637]])plantBed(ctx,a,b,24.072,1.874,23,true)
 for(const [a,b] of [[-74.831,-54.833],[-28.633,-23.587],[-17.26,-6.333]])plantBed(ctx,a,b,-16.313,1.272,23)
 for(const u of [-9,13.4,42.136,63.928,87.122,117.297,144.119])lampPost(ctx,u,19.336)
 for(const u of [-4.4,6.871,45.543,56.352,92.64,126.5])rest(ctx,u,22.012)
}
export function orchardPlan(sg){
 if(sg.orchard)return sg.orchard
 const ctx=sg.orchard={sg,lamps:[],signs:[],beds:[],shell:new Batch(),main:new Batch(),trim:new Batch(),panes:new Batch()}
 ctx.clear=(x,z)=>{
   const [u,v]=local(x,z)
   return u> -85&&u<154&&v> -22&&v<39
 }
 const old=sg.plazaY
 sg.plazaY=(x,z,limit)=>{
   if(abs(x-X)<155&&abs(z-Z)<123){
     const [u,v]=local(x,z)
     if(square(u,v))return max(sg.stopY?.(x,z)??-Infinity,sg.land(x,z)+.138)
   }
   return old?.(x,z,limit)
 }
 orchardBlocks(ctx)
 streetScene(ctx)
 return ctx
}
