// One attribute keeps planted plots and adjacent courts in the same batch.
// Different spatial frequencies keep the soil and gravel legible on foot.
export const plotVertex='attribute float bedding; varying float xaBed;\n'
export const plotFragment='varying float xaBed;\n'
export const planting=`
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
