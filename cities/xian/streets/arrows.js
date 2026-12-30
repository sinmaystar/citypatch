import {stencils,diagonal,waiting,pitch} from './stencils.js'

// Low six bits for traffic along a surveyed way and the next six
// for traffic against it. A zebra serves both directions.
export const marks={bar:1,through:2,left:4,right:8,first:16,repeat:32,stripe:4096,midblock:8192}
export const firstRow=7,secondRow=27,zebraReach=4
const {through,left,right,first,repeat,stripe,midblock}=marks

// The coverage of a subpixel stripe must fall with its projected width.
// Use the road derivatives before wrapping or reflecting a lane coordinate.
export const arrows=`
 float xaBand(float d,float halfWidth,float blur){
   float a=max(halfWidth,blur),b=min(halfWidth,blur);
   return (1.-smoothstep(a-b,a+b,abs(d)))*halfWidth/a;
 }
 // A 45-degree arm and two independently sloped wings. The tip is
 // 1.35 m from the stem axis, at a height of 5 m on a turn-only arrow.
 float xaBranch(float x,float y,vec2 blur){
   float diag=blur.x+blur.y;
   float upper=min((y-x-.75)/diag,(1.507143-x-.410714*y)/(blur.x+.41*blur.y));
   float lower=min((x-y-.25)/diag,(.95-x)/blur.x);
   float wing=max((x+1.075*y-3.5)/diag,(x-.210526*y-.928947)/(blur.x+.21*blur.y));
   float edge=max(max(upper,lower),max(wing,-x/blur.x));
   return 1.-smoothstep(-1.,1.,edge);
 }
 float xaArrow(float x,float y,vec2 blur,bool straight,bool toLeft,bool toRight){
   float side=float(toRight)-float(toLeft);
   x+=side*(straight?.3:.6);
   float stem=straight?.9:.75+(side==0.?abs(x):side*x);
   float ink=xaBand(x,.15,blur.x)*xaBand(y+.5*(3.-stem),.5*(3.+stem),blur.y);
   if(straight){
     // The triangular head is 90 cm wide and 2.4 m high.
     float edge=(abs(x)+.1875*(y-3.))/(blur.x+.1875*blur.y);
     float head=max(edge,(.6-y)/blur.y);
     ink=max(ink,1.-smoothstep(-1.,1.,head));
   }
   float t=y+(straight?2.5:0.);
   if(toRight)ink=max(ink,xaBranch(x,t,blur));
   if(toLeft)ink=max(ink,xaBranch(-x,t,blur));
   return ink;
 }
 ${stencils}
`

export const directions=`
 int flags=int(abs(guide.w)+.5);
 bool reverse=run.w<0.&&across<0.;
 int approach=reverse?(flags>>6)&63:flags&63;
 float metres=(reverse?guide.y:guide.x)*.01;
 float count=round(run.w>0.?clearPaint.w:.5*lanes);
 float outside=reverse?field:width-field;
 float inside=count*scale-outside;
 float crossing=0.,erase=0.;
 if((flags&${stripe|midblock})!=0){
   float depth=(flags&${stripe})!=0?1.04:1.55;
   float pitch=(width-.21)/max(1.,floor((width-.14)/.907));
   float bar=mod(field-.105,pitch)-.5*pitch;
   erase=xaBand(.01*guide.z,depth,cover.y);
   crossing=erase*xaBand(bar,.227,cover.x);
   median*=1.-erase;
 }
 if(approach>0&&metres<.16&&inside>.54&&outside>.54)white=0.;
 if(approach>0&&inside>.115&&outside>.115){
   float bays=run.w>0.&&!service?round(abs(guide.y)):0.;
   float gap=guide.y<0.?4.:0.;
   float queue=bays*${pitch}.+gap;
   bool pocket=bays>0.&&inside<scale;
   float stop=xaBand(metres-.243,.187,cover.y);
   white=max(white,stop);
   if(metres>.1&&metres<max(32.,queue)&&inside>.54&&outside>.54){
     white=max(white,xaBand(stripe,.075,aa));
   }
   bool lead=(approach&${first})!=0&&abs(metres-${firstRow}.)<3.7;
   bool next=(approach&${repeat})!=0&&abs(metres-${secondRow}.)<3.7;
   ${waiting}
   if(pocket){
     if(next&&metres>queue)white=max(white,xaReturn(track,${secondRow}.-metres,cover));
   }else if(lead||next){
     bool toLeft=(approach&${left})!=0&&(inside<(bays>0.?2.:1.)*scale||(approach&${through|right})==0);
     bool toRight=(approach&${right})!=0&&(outside<scale||(approach&${through|left})==0);
     bool straight=(approach&${through})!=0&&!(count>=3.&&toLeft);
     float x=reverse?-track:track;
     float y=(lead?${firstRow}.:${secondRow}.)-metres;
     if(service&&guide.y<0.&&(approach&${right})!=0){
       float symbol=inside<scale?xaArrow(x,y,cover,true,false,true):xaCycle(x,y+1.63,cover);
       white=max(white,symbol);
     }else if(straight||toLeft||toRight)white=max(white,xaArrow(x,y,cover,straight,toLeft,toRight));
   }
 }
 white=max(white*(1.-erase),crossing);
 ${diagonal}
`
