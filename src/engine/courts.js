// Survey-independent court frame in metres. The local +v axis faces
// the far hoop, exactly the basis used by the ball and shuttle solvers.
const {cos,sin,min,max}=Math

export function courtFrame(osm,kind,x,z,yaw,d){
 const rx=cos(yaw),rz=sin(yaw),w=d.padWidth*.5,l=d.padLength*.5
 const q={osm,kind,x,z,yaw,w,l,rx,rz,...d,hoops:[]}
 q.point=(u,v,h=0)=>({x:x+rx*u+rz*v,y:q.y+h,z:z+rz*u-rx*v})
 q.local=(a,b)=>({u:(a-x)*rx+(b-z)*rz,v:(a-x)*rz-(b-z)*rx})
 return q
}

export function dimensions(kind,w,l){
 if(kind==='basketball'){
    if(w<8.85||l<12.7)return
    const half=l<22.31||l/w<1.281
    const width=min(15,max(10.2,w-.214)),length=min(half?14:28,max(half?13.1:22,l-.256))
    return {half,width,length,padWidth:max(width+.361,w),padLength:max(length+1.124,l),arc:min(6.75,width*.493)}
 }
 if(kind==='badminton'){
    if(w<5.12||l<11.9)return
    return {doubles:true,width:6.1,length:13.4,singlesWidth:5.18,padWidth:max(6.56,min(11.28,w)),padLength:max(14.03,min(18.4,l))}
 }
 if(kind==='tennis'&&w>9.1&&l>19.1){
    return {doubles:true,width:10.97,length:23.77,singlesWidth:8.23,padWidth:max(13.26,w),padLength:max(24.49,l)}
 }
 if(kind==='play'||kind==='fitness'){
   if(w<3.97||l<5.88)return
   w=min(w*.779,13.86);l=min(l*.743,19.65)
 }else if(kind==='tennis'||w<7.12||l<11.7)return
 return {width:w-.128,length:l-.128,padWidth:w,padLength:l}
}

// Hooks receive local centre, width, depth, top and optional bottom.
export function fixtures(q,obstacle){
 const {kind,width,length,point}=q,base=length*.5
 if(kind==='basketball'){
    for(const side of q.half?[1]:[1,-1]){
       const board={...point(0,side*(base-1.2),3.425),nx:-q.rz*side,nz:q.rx*side,width:1.8,height:1.05}
       const pole={...point(0,side*(base+.225)),radius:.102}
       const rim=point(0,side*(base-1.575),3.05)
       q.hoops.push({side,board,pole,rim,radius:.225,wire:.009})
       obstacle(0,side*(base+.225),.204,.204,3.284)
       obstacle(0,side*(base-1.175),1.8,.05,3.95,2.9)
       obstacle(0,side*(base-.482),.136,1.426,3.382,2.837)
    }
    q.spawn={...point(0,base-min(6.816,length*.442)),yaw:q.yaw}
 }else if(kind==='badminton'||kind==='tennis'){
    const tennis=kind==='tennis',w=width*.5+(tennis?.914:0),mid=tennis?.914:1.524,end=tennis?1.07:1.55
    q.net={left:point(-w,0),right:point(w,0),height:mid,postHeight:end,halfWidth:w,
      top:u=>mid+(end-mid)*min(1,u*u/(w*w)),bottom:tennis?0:.764}
    for(const side of [-1,1])obstacle(side*w,0,.076,.076,end)
    obstacle(0,0,2*w,.024,mid,tennis?0:.766)
    if(!tennis)q.spawn={...point(0,-length*.319),yaw:q.yaw}
 }else if(kind==='fitness'||kind==='play'){
    const {w,l}=q
    obstacle(0,.184*l,min(w*.763,1.368),min(1.467,l*.622),kind==='fitness'?1.358:3.23)
 }
}
