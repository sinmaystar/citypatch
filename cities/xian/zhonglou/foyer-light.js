import {Vector4} from 'three'
import {firstSign,firstPrint} from './artwork.js'

export function hotelFields(foyer){
  const axis=new Vector4(),height=new Vector4(-1,-1,-1,-1)
  if(foyer){
    const {site,c,s}=foyer.frame
    axis.set(site.x,site.z,c,s)
    height.set(site.y+foyer.floor,site.y+foyer.ceiling,foyer.ramp,foyer.floor-foyer.threshold)
  }
  return {hotelAxis:{value:axis},hotelLevel:{value:height}}
}

// Evaluate the coves and pools of light in the same frame as the splayed
// entrance. The threshold rises gently to clear the higher land at the rear.
export const foyerLight=`
 vec2 hd=shopPos.xz-hotelAxis.xy;
 vec2 hotel=vec2(dot(hd,hotelAxis.zw),dot(hd,hotelAxis.wz*vec2(1.,-1.)));
 bool passageway=hotel.x>10.65&&hotel.x<38.62&&hotel.y>9.04&&hotel.y<13.91;
 bool inLobby=shopPos.y<=hotelLevel.y+.012&&shopPos.y>hotelLevel.x-.384&&
   (passageway||(abs(hotel.x)<10.764&&hotel.y>.025&&hotel.y<18.17));
 if(inLobby&&!glazing){
   float side=passageway?2.385-abs(hotel.y-11.475):10.71-abs(hotel.x);
   float above=shopPos.y-hotelLevel.x+hotelLevel.w*max(.0,1.-hotel.y/hotelLevel.z);
   float top=hotelLevel.y-shopPos.y;
   float corner=min(side,min(top,above));
   float rim=min(18.12-hotel.y,hotel.y-.53);
   corner=min(corner,passageway?38.5-hotel.x:rim);
   float ambient=.62+.38*smoothstep(-.1,.42,corner+.137*abs(geoNormal.y));
   float fromFront=(1.-smoothstep(-.32,10.53,hotel.y))*(1.-smoothstep(6.5,11.,abs(hotel.x)));
   float zLight=min(abs(hotel.y-4.527),abs(hotel.y-12.321));
   float nearChandelier=length(vec2(hotel.x,zLight));
   float fromLamp=exp(-nearChandelier*.37);
   float fromWall=abs(abs(hotel.y-11.475)-1.185);
   float xLight=abs(hotel.x);
   float cove=passageway?fromWall:min(abs(xLight-2.888),min(abs(xLight-7.193),abs(xLight-10.214)));
   float strip=exp(-cove*1.61)*(.387+.821*exp(-max(.0,top)*1.773));
   float picture=passageway?max(.0,cos(1.129*(hotel.x-14.88))):.0;
   float rear=exp(-abs(hotel.y-17.58)*.514)*(.82+.137*cos(2.416*hotel.x));
   float fill=.383+.431*fromLamp+.318*strip+.155*picture+.474*rear;
   if(shopProps.w>15.5){
     float weave=.156*grain.b+.087*grain.r;
     float shadow=exp(-cove*9.23)*(1.-smoothstep(.0,.28,top));
     float fringe=exp(-min(abs(side),abs(rim))*5.3);
     diffuseColor.rgb*=1.+weave-.337*shadow-.126*fringe;
     fill+=.084*strip+.108*fromLamp;
     if(!passageway&&top>.05&&side<.107){
       float sconce=length(vec2((hotel.y-5.376)*.67,above-2.972));
       fill+=.409*exp(-sconce*1.69);
     }
   }
   float vertical=smoothstep(.22,.87,abs(geoNormal.y));
   if(shopProps.w>13.5&&shopProps.w<15.5){
     if(shopProps.w<14.5){
       vec2 tile=hotel*1.244;
       float gap=joinery(tile,.0042);
       float slab=randCell(floor(tile));
       vec2 vein=hotel*.313+vec2(grain.r*.065,grain.g*.071);
       float marble=texture2D(shopRock,vein).b-.5;
       diffuseColor.rgb*=.957+.069*slab+.46*marble-.35*gap;
     }else{
       vec2 knot=abs(fract(hotel*vec2(1.32,1.41))-.5);
       float diamond=knot.x+knot.y;
       float band=1.-smoothstep(.03,.049,abs(diamond-.347));
       float fade=1.-smoothstep(.062,.16,length(fwidth(hotel)));
       diffuseColor.rgb*=.912+.183*grain.b+fade*band*.252;
     }
     vec2 pillar=vec2(abs(hotel.x)-5.04,min(abs(hotel.y-4.17),abs(hotel.y-12.56)));
     float shade=length(max(abs(pillar)-.366,.0));
     vec2 counter=abs(hotel-vec2(0.,15.65))-vec2(4.165,.52);
     shade=min(shade,length(max(counter,.0)));
     vec2 table=vec2(abs(hotel.x)-7.88,hotel.y-5.59);
     shade=min(shade,length(max(abs(table)-vec2(.393,1.23),.0)));
     vec2 sofa=vec2(abs(hotel.x)-9.57,hotel.y-5.59);
     shade=min(shade,length(max(abs(sofa)-vec2(.47,1.82),.0)));
     vec2 nearDoor=vec2(abs(hotel.x)-2.69,hotel.y-1.5);
     vec2 pots=vec2(abs(hotel.x)-9.54,min(abs(hotel.y-2.166),abs(hotel.y-8.23)));
     float pot=min(length(nearDoor),length(pots))-.224;
     shade=min(shade,max(.0,pot));
     vec2 tea=abs(hotel-vec2(-8.38,13.19))-vec2(1.583,.47);
     vec2 bags=abs(hotel-vec2(6.44,15.38))-vec2(1.267,.328);
     shade=min(shade,min(length(max(tea,.0)),length(max(bags,.0))));
     if(passageway){
       vec2 row=hotel.y<11.475?hotel:hotel-vec2(1.41,.0);
       float dx=min(abs(row.x-13.),min(abs(row.x-23.4),abs(row.x-32.21)));
       vec2 span=hotel.y<11.475?vec2(dx-1.12,row.y-9.96):vec2(dx-1.59,12.97-row.y);
       shade=min(shade,length(max(span,.0)));
     }
     ambient*=1.-.701*exp(-shade*3.719);
   }
   vec3 warm=vec3(1.,.814,.603);
   if(kind>=${firstSign}.&&kind<${firstPrint}.){
     float accent=.72+.179*night+.19*rear;
     totalEmissiveRadiance=diffuseColor.rgb*accent*warm*(.52+power*.527);
   }else if(lit&&!room||kind>7.5){
     totalEmissiveRadiance*=mix(1.,.72,night);
     totalEmissiveRadiance+=diffuseColor.rgb*warm*.336;
   }else{
     totalEmissiveRadiance=diffuseColor.rgb*warm*ambient*fill*(.83+.17*vertical);
   }
   diffuseColor.rgb*=ambient*(.164+.403*fromFront);
 }
`

export const foyerFloor=`
 if(inLobby&&shopProps.w>13.5&&shopProps.w<14.5){
   vec3 delta=shopPos-cameraPosition;
   vec2 slope=vec2(dot(delta.xz,hotelAxis.zw),dot(delta.xz,hotelAxis.wz*vec2(1.,-1.)))/max(.31,-delta.y);
   vec2 mirror=hotel+slope*(hotelLevel.y-shopPos.y-.23);
   float blur=length(fwidth(mirror));
   float valid=(1.-smoothstep(18.,19.,mirror.y))*smoothstep(.02,.51,mirror.y);
   float wall=abs(abs(mirror.y-11.475)-1.185);
   float xLight=abs(mirror.x);
   float cove=mirror.x>10.71?wall:min(abs(xLight-2.888),min(abs(xLight-7.193),abs(xLight-10.214)));
   float footprint=.142+blur*.49+abs(grain.r)*.188;
   float streak=exp(-cove/footprint)*.18/footprint;
   vec2 ceiling=mirror-.406*slope;
   float depth=min(abs(ceiling.y-4.527),abs(ceiling.y-12.321));
   float dome=length(vec2(ceiling.x,depth));
   float lamp=1.-smoothstep(.67,1.466+blur,dome+grain.g*.24);
   float glow=valid*(streak*.117+.204*lamp)*(1.-smoothstep(.157,.76,blur));
   outgoingLight+=glow*vec3(1.,.814,.59);
 }
`
