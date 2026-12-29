import {Vector3,Vector4} from 'three'

export function retailFields(row){
  const fields={
    lineOfShops:{value:new Vector4(0,0,1,0)},
    storeHeights:{value:new Vector4(-300,-300,-300,-300)},
    storeWidths:{value:new Vector4()},tableOffset:{value:new Vector3()}
  }
  if(!row)return fields
  const {stores,row:{c,s,site}}=row
  fields.lineOfShops.value.set(site.x,site.z,c,s)
  fields.storeHeights.value.set(...stores.map(r=>r.y),site.y+row.head)
  fields.storeWidths.value.set(...stores.map(r=>r.l),row.end)
  fields.tableOffset.value.set(...stores.map(r=>r.fixtures.find(q=>q.kind==='table').w))
  return fields
}

export const shopFields=`
  uniform vec4 lineOfShops,storeHeights,storeWidths;
  uniform vec3 tableOffset;
  float shopLine(vec2 d,float blur){
    float along=min(abs(d.y-1.26),abs(d.y-4.31));
    float strip=exp(-abs(along)*blur);
    return strip*smoothstep(.0,.35,d.x);
  }
`

// Bounce light, pools beneath ceiling tracks and the reflection of those
// same tracks in polished floors, all evaluated in the surveyed edge frame.
export const insideLight=`
  vec2 deltaShop=shopPos.xz-lineOfShops.xy;
  vec2 axisShop=lineOfShops.zw;
  vec2 plan=vec2(dot(axisShop,deltaShop),dot(axisShop.yx*vec2(1.,-1.),deltaShop));
  if(plan.x>storeWidths.x&&plan.x<storeWidths.w&&plan.y>-.12&&plan.y<6.49
     &&shopPos.y<=storeHeights.w+.01){
    int id=plan.x<storeWidths.y?0:plan.x<storeWidths.z?1:2;
    float start=storeWidths[id],end=storeWidths[id+1];
    float side=min(plan.x-start,end-plan.x);
    float above=shopPos.y-storeHeights[id];
    float soffit=storeHeights.w-shopPos.y;
    float x=abs(plan.x-.5*(start+end));
    float d=plan.y;
    float window=1.-smoothstep(-.33,4.46,d);
    bool electronic=id==1;
    vec3 bounce=electronic?vec3(.993,1.,1.014):vec3(1.,.862,.697);
    float top=clamp(abs(geoNormal.y),.0,1.);
    float corners=min(min(above,soffit),min(side,6.46-d));
    float ao=.56+.44*smoothstep(-.042,.369,corners+.143*top);
    float width=tableOffset[id];
    float edge=electronic?2.14:id==0?1.87:1.75;
    vec2 table=max(vec2(.0),abs(vec2(x-edge-.5*width,d-2.654))-vec2(.5*width,.421));
    float shade=1.-.73*exp(-length(table)*4.6)*(1.-smoothstep(.02,.41,above));
    float back=.5+.5*smoothstep(.0,.47,min(side-.66,4.86-d));
    shade*=mix(back,1.,smoothstep(.0,.34,above));
    float focus=shopLine(vec2(side,d),.74);
    float accent=exp(-abs(d-5.66)*1.05)*(1.-smoothstep(.74,1.5,soffit));
    float peak=cos((plan.x-start)*4.437);
    float beam=pow(.5+.5*peak,6.)*focus;
    float pool=.24+.12*focus+.138*beam+.28*accent;
    pool+=.18*exp(-abs(side-.55)*2.);
    float business=smoothstep(7.,8.69,sgHour)*(1.-smoothstep(21.8,22.82,sgHour));
    float light=mix(.36,1.,business);
    if(shopProps.w>11.5&&shopProps.w<13.5){
      bool terrazzo=shopProps.w<12.5;
      vec2 grid=plan*(terrazzo?vec2(1.26):vec2(1.667));
      float join=joinery(grid,terrazzo?.003:.006);
      float fleck=grain.y*grain.x;
      float marble=texture2D(shopRock,plan*.22).r;
      float tile=randCell(floor(grid));
      diffuseColor.rgb*=.961+.063*tile+.58*fleck-.28*join;
      if(terrazzo)diffuseColor.rgb*=1.+.13*(marble-.5)+.133*grain.y;
    }
    if(lit||kind>=9.5){
      totalEmissiveRadiance*=lit?(.592+.51*business):(.59+.11*business);
      if(kind>=9.5)totalEmissiveRadiance+=dye*bounce*.32*light;
    }else{
      totalEmissiveRadiance=diffuseColor.rgb*bounce*shade*ao*pool*light;
    }
    diffuseColor.rgb*=shade*ao*(.388+.577*window);
  }
`

export const polishedFloor=`
 if(shopProps.w>11.5&&shopProps.w<12.5&&plan.y<6.56){
   float zcam=cameraPosition.y-shopPos.y;
   vec2 slope=(shopPos.xz-cameraPosition.xz)/max(.33,zcam);
   vec2 delta=vec2(dot(axisShop,slope),dot(axisShop.yx*vec2(1.,-1.),slope));
   vec2 ceiling=plan+delta*(storeHeights.w-shopPos.y);
   int id=plan.x<storeWidths.y?0:plan.x<storeWidths.z?1:2;
   float fromWall=min(ceiling.x-storeWidths[id],storeWidths[id+1]-ceiling.x);
   float blur=length(fwidth(ceiling));
   float line=shopLine(vec2(fromWall,ceiling.y),6.4/(1.+14.*blur));
   float glow=(.04+.129*smoothstep(.67,1.,abs(dot(normal,eye))))*line;
   vec3 tint=id==1?vec3(1.):vec3(1.,.88,.743);
   outgoingLight+=glow*tint*(1.-smoothstep(.21,1.,blur));
 }
`
