// Four narrow floor strips carry the floor material's metre coordinates
// across the leg or cabinet shadow, even without a screen-space pass.
export function contact(g,tone,u,v,w,d,h=0,pad=.17){
  const y=h+.0041
  const edge=(x,z,b)=>[u+x*(w*.5+b),y,v+z*(d*.5+b)]
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  if(w>.04&&d>.04)g.floor(u-w*.5+.011,v-d*.5+.011,u+w*.5-.011,v+d*.5-.011,y,tone,undefined,[.45,.45,.45,.45])
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4]
    g.quad(tone,edge(...a,-.011),edge(...b,-.011),edge(...b,pad),edge(...a,pad),
      undefined,[.45,.45,1,1])
  }
}
