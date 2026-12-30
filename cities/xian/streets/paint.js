import {characters,reservedLane,labelOffset} from './bus-paint.js'
import {arrows,directions,marks,zebraReach} from './arrows.js'
import {kerbSection} from '../../../src/engine/survey/kerbs.js'

// x = signed metres from centre, y = station in the original way.
// Signed lane counts distinguish two-way centre lines from lane dividers.
export const layers=`
 ${arrows}
 ${characters}
 varying vec4 run;
 varying vec4 guide;
 varying vec4 clearPaint;
 varying vec2 litRow;
`

// At equal-height junctions, lift the marked asphalt by up to 5 mm
// in the render. End the taper a centimetre before the nearest
// unmarked section can start.
const taperEnd=Math.round(100*(zebraReach-.5*kerbSection))-1
export const roadVertex=`
 run=ribbon;
 clearPaint=gaps;
 litRow=lampRow;
 guide=waymarks;
 if((int(abs(waymarks.w))&${marks.stripe|marks.midblock})!=0){
   float coat=1.-smoothstep(140.,${taperEnd}.,abs(waymarks.z));
   transformed.y+=.005*coat*(1.-smoothstep(184.,264.,distance(cameraPosition,position)));
 }
`

// Mix aggregate at two scales. Rotate the second height sample and
// its normal back together so highlights stay on the same cracks.
export const asphaltGrain=`
 vec2 p=xaPoint.xz;
 mat2 rotate=mat2(.824,.567,-.567,.824);
 vec3 first=texture2D(xaFine,p*.134).rgb-.5;
 vec3 second=texture2D(xaFine,rotate*p*.192+.83).rgb-.5;
 second.xy=second.xy*rotate;
 float binder=texture2D(xaChip,p*.028).b;
 float mask=smoothstep(.37,.647,binder);
 vec3 grains=mix(first,second,mask);
 float crack=mix(second.b,first.b,mask);
 float chips=texture2D(xaChip,p*.358).b-.5;
 float wear=clamp(1.+grains.b*1.08+chips*.635+.38*crack,.62,1.38);
 wear*=mix(.955,1.048,mask);
 vec3 bitumen=mix(vec3(1.227,1.166,1.084),vec3(1.338,1.253,1.168),mask);
 float dust=sgDirect*sgDay*(1.-smoothstep(.16,.57,sgSolar.y));
 bitumen*=1.+dust*vec3(.022,.058,.084);
`

export const surfacePaint=`
 ${asphaltGrain}
 diffuseColor.rgb*=bitumen;
 // Off-street rows share the graded asphalt. Their side stripes and
 // rear line use the same antialiasing, wear and wet-light response.
 bool yard=run.w< -105.;
 bool bay=!yard&&run.w< -90.;
 float width=run.z,lanes=bay?1.:max(1.,abs(run.w));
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
 diffuseColor.rgb*=wear;
 if(!yard&&guide.w>=0.)diffuseColor.rgb*=(.89+.11*shoulder)*(1.-.122*streak*fade+.052*old+.28*tar);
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
 if(yard||bay){
   float surface=(yard?-110.:-100.)-run.w;
   if(yard){
     median=0.;
     white=0.;
   }else{
     // Dark tyre paths and deposits under the engine bay. The grain
     // follows the world through the open aisle between facing rows.
     float oil=1.-smoothstep(.08,.76,abs(across)+.38*abs(dist-3.93)+.65*crack);
     diffuseColor.rgb*=1.-.27*oil*smoothstep(.36,.6,binder);
   }
   if(surface>1.5){
     // The source distinguishes sawn concrete from individual setts.
     vec2 size=surface>2.5?vec2(.56,.28):vec2(4.65,4.1);
     vec2 joint=(.5-abs(fract(p/size)-.5))*size;
     vec2 stepSize=max(fwidth(p),vec2(.003));
     vec2 seam=1.-smoothstep(vec2(.007)-stepSize*.5,vec2(.007)+stepSize*.5,joint);
     seam*=min(vec2(1.),.019/stepSize);
     diffuseColor.rgb*=1.-.48*max(seam.x,seam.y);
   }
 }
 if(bay){
   float tail=xaLine(dist-.066,.051);
   float bars=xaLine(edge-.032,.031);
   float ends=(1.-smoothstep(.05,.164,abs(dist-.31)))*(1.-smoothstep(.35,.46,edge));
   white=max(max(bars,tail),ends);
   median=0.;
 }
 white*=step(.1,abs(run.w));
 median*=step(.1,abs(run.w));
 float litSpan=length(cameraPosition-xaPoint);
 // Fade before even the nearest corner of a coarse 256 m tile.
 bool service=run.w>0.&&abs(guide.y)>${labelOffset/2}.;
 if((guide.w!=0.||service)&&litSpan<264.){
   vec2 base=vec2(white,median);
   ${directions}
   ${reservedLane}
   float fog=smoothstep(184.,264.,litSpan);
   white=mix(white,base.x,fog);
   median=mix(median,base.y,fog);
 }
 float paint=max(white,median)*fade;
 vec3 ink=mix(vec3(.714,.7,.611),vec3(.905,.524,.055),step(white+.001,median));
 float scar=smoothstep(.045,.174,.43*chips-grains.b-crack*.78);
 ink*=.94+grains.z*1.85;
 diffuseColor.rgb=mix(diffuseColor.rgb,ink,paint*(.96-.68*scar));
 diffuseColor.rgb*=1.-.237*sgWet;
 totalEmissiveRadiance+=sgNight*diffuseColor.rgb*vec3(.086,.069,.061);
 // Beyond the footprint lights, retain their spacing on both sides
 // of the carriageway. Integrate the pools when they become subpixel.
 float turn=abs(fract(litRow.x+.5)-.5);
 float pool=max(0.,1.-2.7*turn);
 float repeatWidth=fwidth(litRow.x);
 float wet=sgWet*.29;
 float bright=mix(pool*pool,.247,smoothstep(.123,.79,repeatWidth));
 float verge=1.-smoothstep(0.,width*.61,edge);
 float core=bright*(.37+.63*verge);
 vec3 glow=mix(vec3(.96,.748,.582),vec3(1.,.586,.246),smoothstep(.88,.98,litRow.y));
 glow*=.042+.226*core+.021*verge;
 if(litRow.y<0.){
   float depth=smoothstep(1.,2.,-litRow.y);
   float fill=.68+.52*bright+.32*verge;
   totalEmissiveRadiance=diffuseColor.rgb*vec3(.264,.239,.187)*mix(.72,fill,depth);
   diffuseColor.rgb*=mix(.71,.22,depth);
 }else{
   totalEmissiveRadiance+=sgNight*litRow.y*glow*smoothstep(71.,205.,litSpan)*(1.+wet);
 }
`
