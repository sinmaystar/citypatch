const {min,max}=Math

export function netMotion(ctx){
 let last=-Infinity
 const time={value:10},strike={value:new Float32Array(4)}
 ctx.courts.deform('netting',{
   uniforms:{racketNetTime:time,racketNetStrike:strike},
   declarations:'uniform float racketNetTime; uniform vec4 racketNetStrike;',
   transform:`
     if(racketNetTime<1.284){
        float d=length(racketNetStrike.xy-position.xz);
        float travel=max(0.,racketNetTime-.061*d);
        float bend=sin(travel*32.61)*exp(-5.144*travel);
        float wave=bend*lace.x*exp(-.75*d);
        transformed.xz+=racketNetStrike.zw*wave;
        transformed.y-=.019*wave;
     }
   `
 })
 return {
   strike(court,offset,force){
     last=ctx.time
     const p=court.point(max(-court.net.halfWidth,min(court.net.halfWidth,offset)),0)
     const strength=.031+.143*max(0,min(1,force))
     strike.value.set([p.x,p.z,strength*court.rz,-strength*court.rx])
   },
   beforeRender(){time.value=min(10,ctx.time-last)}
 }
}
