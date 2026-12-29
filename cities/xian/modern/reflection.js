import {Vector2,Vector4} from 'three'

// Bound the extra material to terrain tiles touching the pond. The
// circular check in the shader keeps other water in those tiles clear.
const x=-10836,z=13500,radius=161
export function besideTheatre(coords){
  const end=coords.length-3
  return coords[0]<x+radius&&coords[end]>x-radius&&coords[2]<z+radius&&coords[end+2]>z-radius
}

// Five chords per hall preserve its ridge and the end of the pier. Use
// the same ripple sample as the surrounding water and trace only a
// reflected skyline. The normal water shader retains the sky and waves.
export function theatreReflection({edges,y}){
  const walls=[],tops=[]
  for(const [a,b] of edges){
    walls.push(new Vector4(a[0]-x,a[1]-z,b[0]-a[0],b[1]-a[1]))
    tops.push(new Vector2(a[2],b[2]))
  }
  const uniforms={
    lakeWalls:{value:walls},lakeRoofs:{value:tops},lakeBase:{value:y}
  }
  const code=`
    uniform vec4 lakeWalls[${walls.length}];
    uniform vec2 lakeRoofs[${walls.length}];
    uniform float lakeBase;
    float det2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
    vec3 lakeReflection(vec3 color,vec3 water,vec3 eye,vec2 motion){
      vec2 pos=water.xz-vec2(${x}.,${z}.);
      float mip=clamp(log2(42.*length(fwidth(pos))+.1),1.57,5.03);
      if(dot(pos,pos)>${radius*radius}.||eye.y>.87)return color;
      vec2 drift=vec2(.016,-.023)*sgTime;
      float a=textureLod(xaCurrent,pos*vec2(.032,.103)+drift,mip).r-.5;
      float b=textureLod(xaCurrent,pos.yx*vec2(.052,.031)-drift,mip+.13).g-.5;
      vec2 waves=vec2(a,b)+motion*.79;
      vec3 ray=reflect(-eye,normalize(vec3(waves.x*.084,1.,waves.y*.099)));
      ray.xz+=waves.yx*.157;
      if(ray.y<-.024||ray.x>.19)return color;
      float range=490.,h=0.,top=0.,side=0.,portal=0.;
      for(int i=0;i<${walls.length};++i){
        vec4 wall=lakeWalls[i];
        vec2 to=wall.xy-pos;
        float det=det2(ray.xz,wall.zw);
        float along=det2(to,ray.xz);
        if(along<0.||along>det||det<.0001)continue;
        float t=det2(to,wall.zw)/det;
        if(t<=.01||t>=range)continue;
        float y=water.y-lakeBase+t*ray.y;
        float height=mix(lakeRoofs[i].x,lakeRoofs[i].y,along/det);
        if(y>height)continue;
        range=t;
        h=y;
        top=height;
        side=abs(normalize(wall.zw).x);
        int lane=i%5;
        float u=along/det;
        portal=lane==2?1.:(lane==1&&u>.73||lane==3&&u<.27?.46:0.);
      }
      if(range>=490.)return color;
      float angle=pow(max(.0,1.-eye.y),2.2);
      float wave=clamp(.49+waves.x*3.76,.012,.98);
      float depth=(1.-smoothstep(86.,357.,range))*(.129+.63*angle);
      vec2 point=pos+range*ray.xz;
      float glow=cos(point.x*.672+point.y*.69)*.36+.61;
      vec3 theatre=mix(vec3(.011,.062,.066),vec3(.028,.126,.121),side);
      theatre*=.26+.74*sgDay+glow*sgNight;
      float pier=1.-smoothstep(.52,2.37,h);
      float halls=(1.-smoothstep(3.72,5.04,h))*portal;
      float cornice=1.-smoothstep(.08,.75,top-h);
      vec3 entrance=mix(vec3(.054,.073,.08),vec3(.356,.179,.038)*glow,sgNight);
      theatre=mix(theatre,entrance,max(cornice*.61,halls));
      theatre=mix(theatre,vec3(.029,.035,.037)*(.16+.78*sgDay),pier);
      theatre+=vec3(.31,.129,.03)*sgNight*(1.-smoothstep(.08,.34,abs(h-1.06)));
      float cutoff=1.-smoothstep(.08,.82,sgRain);
      return mix(color,theatre*(.42+.83*wave),depth*cutoff*(.52+.61*wave)*smoothstep(-.025,.023,ray.y));
    }
  `
  return {uniforms,code}
}
