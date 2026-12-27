// Smooth only the spun surfaces. Faceted drums, bottle bottoms and
// reflective trims must retain their individual hard creases.
export function burnish(pos,type,normals){
 const sum=new Map(),faces=[]
 for(let i=0;i<type.length;i++)if(type[i]===24){
    const j=i*3
    const key=pos[j]+' '+pos[j+1]+' '+pos[j+2]
    let r=sum.get(key)
    if(!r){r=[0,0,0];sum.set(key,r)}
    for(let k=0;k<3;k++)r[k]+=normals[j+k]
    faces.push([j,r])
 }
 for(const [j,r] of faces){
    const l=127/(Math.hypot(...r)||1)
    for(let k=0;k<3;k++)normals[j+k]=Math.round(l*r[k])
 }
}
export const gilding=`
   if(gilded){
      vec3 look=normalize(worldBlock-cameraPosition);
      vec3 r=reflect(look,globalNormal);
      float skydome=smoothstep(-.19,.077,r.y);
      float ground=.297+.139*sin(8.63*r.x+10.56*r.z);
      vec3 radiance=mix(vec3(ground*.609,ground*.583,ground*.559),vec3(.92,.984,1.141)*(.781-.452*r.y),skydome);
      float grazing=1.-clamp(abs(dot(globalNormal,look)),0.,1.);
      float hotspot=pow(max(.0001,dot(sgSolar,r)),59.);
      vec3 dye=mix(diffuseColor.rgb,vec3(.863,.875,.891),pow(grazing,4.7)*.807);
      vec3 shimmer=dye*radiance*sgDay+vec3(.639,.47,.268)*hotspot*sgDirect;
      float lit=.832+.37*max(.0,dot(globalNormal,sgLightDir));
      outgoingLight=.671*outgoingLight+shimmer*(.847+.189*skydome)
         +dye*lit*vec3(1.,.759,.51)*(.079+(.369-.303*smoothstep(-.47,.91,globalNormal.y))*sgNight);
   }
   if(worldBlock.x>-2615.&&worldBlock.x< -2512.&&worldBlock.z>-3067.&&worldBlock.z< -2956.){
      vec2 p=worldBlock.xz+vec2(2564.91,3012.271);
      float x=dot(p,vec2(.916316,.400449));
      float y=worldBlock.y-2.667;
      float b=dot(p,vec2(-.400449,.916316));
      float roof=1.-smoothstep(10.97,12.28,y);
      float interior=roof*(1.-smoothstep(15.218,16.398,abs(b)))*smoothstep(-15.92,-14.57,x)
                     *(1.-smoothstep(22.84,23.776,x));
      // The old panel shared an emitter with the brass pendants. Darken
      // the leaded panes above and below the frosted lights at night.
      float jamb=abs(b);
      if(abs(finishId-4.)<.5&&interior>.001){
         if(jamb>14.811&&y<5.787){
            float reveal=abs(fract((x+15.64)/3.783)-.5);
            float pane=(1.-smoothstep(.264,.391,reveal))*smoothstep(1.046,1.806,y);
            vec3 tint=mix(vec3(.417,.537,.563),vec3(.578,.706,.766),smoothstep(1.926,4.614,y));
            float line=sin((x+.11)*45.766)*sin(4.92*y);
            float direct=sgDay*(.561+.49*pane+.028*line);
            float veranda=.059+.047*sin(1.264*x+.744)+.116*exp(-2.*(y-2.2)*(y-2.2));
            outgoingLight=tint*direct+vec3(.964,.786,.535)*veranda;
         }else{
            // Keep an edge and a core to each individual lantern.
            float edge=abs(dot(globalNormal,normalize(cameraPosition-worldBlock)));
            outgoingLight=diffuseColor.rgb*mix(.483,1.286,edge)*(.853+.28*sgNight);
         }
      }
      if(interior>.001&&abs(finishId-4.)>.5){
         float aisle=sin((x+15.645)*.4153);
         float east=.56+.44*aisle*aisle;
         float lamp=exp(-.083*b*b)*east;
         float door=(1.-smoothstep(2.3,7.69,abs(b)))*smoothstep(15.,23.,x);
         vec3 sun=sgDay*vec3(.321,.354,.368)*(.767+.237*east+door);
         vec3 lampFill=vec3(1.075,.934,.791)*(.249+.317*lamp+.124*sgNight);
         if(abs(finishId-25.)<.5){
           vec3 pile=texture2D(sgGrain,mat2(.608,.794,-.794,.608)*p*2.91).rgb;
           diffuseColor.rgb*=.964+.23*(pile.r-.5)+.114*sin(1.481*x+.28*sin(b*.43));
           lampFill*=1.112;
         }
         vec3 cloth=diffuseColor.rgb*(sun+lampFill);
         float window=smoothstep(10.,15.4,jamb)*(.668+.33*east);
         vec3 indirect=vec3(.124,.151,.186)*(sgDay+.127)*window;
         // Borrow a little warm bounce from the illuminated crown, while
         // leaving the octagonal jambs distinctly darker on their returns.
         if(x< -11.578&&abs(b)<2.452){
            float face=.319+.681*max(0.,dot(globalNormal,normalize(vec3(.772,.581,.214))));
            float wall=exp(-.517*b*b-.19*(y-4.9)*(y-4.9));
            indirect+=vec3(1.,.736,.351)*wall*face*(.297+.066*sgNight);
         }
         float above=smoothstep(6.011,10.84,y);
         float detail=1.-.22*above-.22*window;
         vec3 interiorLight=.329*outgoingLight+cloth*.79*detail+diffuseColor.rgb*indirect;
         float hood=(1.-smoothstep(-12.69,-11.821,x))*(1.-smoothstep(1.458,2.286,abs(b)));
         interiorLight/=1.+hood*vec3(.446,.524,.571)*max(.0,interiorLight.x-.076);
         outgoingLight=mix(outgoingLight,interiorLight,interior);
      }
   }
`

