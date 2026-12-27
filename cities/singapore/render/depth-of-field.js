export const glassFocus=`
 uniform vec4 glass;
 vec3 rackFocus(vec3 color,float z){
   // Measure on the actual centre sample so a nearby branch, character
   // or moving drone can be in focus without another simulation trace.
   float aim=zAt(vec2(.5));
   vec2 st=(coord-.5)*dims/min(dims.x,dims.y);
   float r=length(st);
   float fall=smoothstep(.23,.441,r);
   float blur=abs(z-aim)/max(2.,max(aim,z));
   float spread=smoothstep(.135,.92,blur)*mix(.68,1.,step(1.,aim-z));
   // A very small sharp centre preserves the true hit, even throughout
   // the focus pull. All samples use the existing HDR colour mip chain.
   float away=smoothstep(.012,.108,r);
   float lift=(1.-glass.y)*.924;
   float spread2=spread*(.93+.318*glass.z)*(.213+.787*away);
   float coc=min(1.,lift+spread2+fall*.53)*glass.x;
   float mip=clamp(log2(max(1.,dims.y/770.))+1.01+1.61*coc,1.,3.83);
   if(coc>.014){
     vec3 c0=textureLod(beauty,coord,mip).rgb;
     vec3 c1=textureLod(beauty,coord+st*vec2(.0041,.0032),mip-.17).rgb;
     color=mix(color,(c0+c1)*.5,min(.872,coc*.911));
   }
   // Subtle cooler perimeter coating. No image displacement at centre.
   vec3 lensCast=mix(vec3(.94,.994,1.061),vec3(.893,1.054,.968),glass.w);
   return color*mix(vec3(1.),lensCast,(.273+fall*.61)*glass.x);
 }
`
