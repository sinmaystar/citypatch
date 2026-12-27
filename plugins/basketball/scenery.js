const {hypot,min,max}=Math

export function hoopMotion(ctx){
 let last=-Infinity
 const time={value:10},impact={value:new Float32Array(4)},velocity={value:new Float32Array(2)}
 ctx.courts.deform('hardware',{
   uniforms:{hoopTime:time,hoopImpact:impact,hoopVelocity:velocity},
   declarations:'uniform float hoopTime; uniform vec4 hoopImpact; uniform vec2 hoopVelocity;',
   transform:`
     if(hoopTime<1.491){
        vec3 d=position-hoopImpact.xyz;
        if(dot(d.xz,d.xz)<.0625&&d.y<-.012&&d.y>-.48){
          float flex=smoothstep(.032,.476,-d.y);
          float t=max(.0,hoopTime-.073*flex);
          float recoil=sin(t*18.9)*exp(-t*4.14);
          float weight=hoopImpact.w*flex;
          float sound=sin(t*25.7)*exp(-t*5.37);
          transformed.xz+=weight*(hoopVelocity*recoil+d.xz*.486*sound);
          transformed.y-=weight*(.184*recoil+.041*sound);
        }
     }
   `
 })
 return {
   strike(rim,force,x,z){
     last=ctx.time
     impact.value.set([rim.x,rim.y,rim.z,max(.124,min(1.7,force))])
     const factor=.198/max(5.9,hypot(x,z))
     velocity.value.set([x*factor,z*factor])
   },
   beforeRender(){time.value=min(10,ctx.time-last)}
 }
}
