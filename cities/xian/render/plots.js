import {courtX,squareZ,strip,plinth} from '../cien/axis.js'

// One attribute keeps planted plots and adjacent courts in the same batch.
// Different spatial frequencies keep the soil and gravel legible on foot.
export const plotVertex='attribute float bedding; varying float xaBed;\n'
export const plotFragment='varying float xaBed;\n'
export const planting=`
 vec2 axis=p-vec2(${courtX},${squareZ});
 float crossway=max(abs(axis.x),abs(axis.y));
 float wing=min(abs(axis.x)-4.16,crossway-8.17);
 bool court=p.y>4652.23&&p.y<4756.8&&xaBed<.5;
 if(court)diffuseColor.rgb*=vec3(.88,.983,1.129);
 if(court&&wing<0.){
   float side=abs(axis.x);
   float cut=step(${strip},side);
   float edgeStone=1.-smoothstep(.086,.093,abs(side-${strip}));
   vec2 run=axis*mix(vec2(1./.9,1./.60),vec2(1./.38,1./.19),cut);
   run.x+=floor(run.y)*.5*cut;
   vec2 inset=.5-abs(fract(run)-.5);
   float s=min(inset.x*mix(.9,.38,cut),inset.y*mix(.6,.19,cut));
   s=mix(s,min(abs(abs(side-${strip})-.091),.78*(.5-abs(fract(axis.y/.78)-.5))),edgeStone);
   float gap=1.-smoothstep(.001,.0052,s);
   float bevel=smoothstep(.002,.006,s)*(1.-smoothstep(.006,.011,s));
   float close=focus;
   vec3 slate=mix(vec3(.944,1.013,1.084),vec3(.681,.773,.86),cut);
   slate=mix(slate,vec3(.786,.891,1.024),edgeStone);
   float shift=xaNoise(floor(run))-.5;
   float joint=(.095*bevel-.426*gap)*close;
   float pore=.982+1.124*grains.b+.735*fleck-.172*sgWet;
   float wear=.019*cos(axis.x*3.74)+.129*shift*(.6+.4*close);
   float edge=.088*close*(step(wing,-.114)-step(wing,-.158))-.231*close*step(-.013,wing);
   float contact=smoothstep(${plinth}-.01,${plinth}+.143,crossway);
   diffuseColor.rgb=bedColour*slate*(pore+wear+joint+edge)*(.31+.69*contact);
 }
 float earth=smoothstep(.5,.9,xaBed);
 float coarse=smoothstep(1.2,1.9,xaBed);
 vec3 clods=texture2D(xaChip,p*.083+grains.xy*.071).rgb-.5;
 vec3 fineBed=texture2D(xaChip,p*mix(1.685,2.64,coarse)+clods.xy*.133).rgb-.5;
 float mineral=texture2D(xaChip,p*.011).b-.5;
 float moss=clamp(.95+1.62*clods.b+1.43*grains.b+.794*fineBed.z+.869*mineral,.29,1.77);
 float loose=clamp(.94+2.38*fineBed.z+.56*grains.b+.83*fleck,.29,1.74);
 vec3 turf=vec3(1.+.48*clods.z,1.,1.-.33*grains.z)*moss;
 vec3 roots=bedColour*mix(turf,vec3(loose),coarse);
 diffuseColor.rgb=mix(diffuseColor.rgb,roots*(1.-.217*sgWet),earth);
 grains=mix(grains,grains*.63+clods*.41+fineBed*mix(.59,1.32,coarse),earth);
`
