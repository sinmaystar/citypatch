// x = signed metres from centre, y = station in the original way.
// Signed lane counts distinguish two-way centre lines from lane dividers.
export const layers=`
 varying vec4 run;
 varying vec4 clearPaint;
`

export const surfacePaint=`
 vec2 p=xaPoint.xz;
 vec2 grainUV=mat2(.958,-.287,.287,.958)*p;
 vec3 grains=texture2D(xaFine,grainUV*.162).rgb-.501;
 float crack=texture2D(xaFine,p*.055+vec2(.48,.09)).b-.5;
 float chips=texture2D(xaChip,p*.345).b-.5;
 float wear=clamp(1.+grains.b*1.88+crack*1.17+chips*.38,.64,1.41);
 float width=run.z,lanes=max(1.,abs(run.w));
 float scale=width/lanes,across=run.x,dist=run.y;
 float field=across+.5*width;
 float edge=.5*width-abs(across);
 float track=mod(field,scale)-.5*scale;
 vec2 cover=max(vec2(.001),.62*fwidth(run.xy));
 float fade=1.-smoothstep(.28,1.8,cover.x);
 float streak=smoothstep(.06,.3,abs(track))*(1.-smoothstep(.46,.95,abs(abs(track)-.78)));
 float tar=texture2D(xaFine,vec2(.37*across+.004*dist,.016*dist)).b-.5;
 float shoulder=smoothstep(.11,.59,edge);
 float old=smoothstep(.12,.28,abs(track))*(1.-smoothstep(.26,.71,abs(track)));
 diffuseColor.rgb*=wear*(.86+.14*shoulder)*(1.-.17*streak*fade+.082*old+.64*tar);
 float stripe=abs(abs(track)-.5*scale);
 float withoutMedian=step(-.5,run.w);
 float side=across<0.?clearPaint.x:clearPaint.y;
 float solid=xaLine(edge-.275,.073)*side;
 float dash=1.-smoothstep(1.51-cover.y,1.51+cover.y,abs(mod(dist+2.,9.)-4.5));
 float aa=max(.001,cover.x);
 float divider=(1.-smoothstep(.075-aa,.075+aa,stripe))*dash*step(.54,edge)*clearPaint.z;
 divider*=max(withoutMedian,step(.4,abs(across)));
 float median=xaLine(abs(across)-(width>10.5?.156:0.),.075)*(1.-withoutMedian)*clearPaint.z;
 float white=max(solid,divider);
 if(run.w>0.&&clearPaint.w<lanes)white*=step(width-scale*clearPaint.w+.53,field);
 if(run.w>10.5){
   white=max(xaLine(edge-.72,.17),xaLine(across,.365)*step(17.,mod(dist,43.)));
   median=0.;
 }
 float paint=max(white,median)*fade*step(.1,abs(run.w));
 vec3 ink=mix(vec3(.714,.7,.611),vec3(.905,.524,.055),step(white+.001,median));
 float scar=smoothstep(.045,.174,.43*chips-grains.b-crack*.78);
 ink*=.94+grains.z*1.85;
 diffuseColor.rgb=mix(diffuseColor.rgb,ink,paint*(.96-.68*scar));
 diffuseColor.rgb*=1.-.237*sgWet;
 totalEmissiveRadiance+=sgNight*diffuseColor.rgb*vec3(.086,.069,.061);
`
