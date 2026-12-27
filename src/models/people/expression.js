// Relief in millimetres on the original Blender skull. The cranium,
// eyeball, eyelid and matching neck seam retain their measured shapes.
// Sample before projecting either eyebrow onto its forehead.
const {abs,sign,exp}=Math
const gaussian=(d,width)=>exp(-(d*d)/(width*width))
export function contour(x,y,z,fitted,build,style){
 if(style===20||style===21){
   // Sculpt the two recognisable visitors as distinct adults. Reduce
   // the long point of the woman's chin and fill the lateral jaw. The
   // man's mandible turns earlier and his nose has a stronger radix.
   const h=1000*y,a=1000*abs(x),depth=1000*z
   const skull=Math.min(1,Math.max(0,(-depth+21)/49))
   const nose=gaussian(a,13.8)*gaussian(h+27.5,19.2)
   const tip=gaussian(a,11.6)*gaussian(h+35,10.2)
   const root=gaussian(a,8.61)*gaussian(h+8.7,16)
   const wing=gaussian(a-14,5.9)*gaussian(h+40,6.53)
   const notch=gaussian(a-8.6,3.67)*gaussian(h+42.5,3.1)
   const lower=gaussian(h+94,22.6)*gaussian(a-31,21.3)
   const chin=gaussian(h+115,29)*gaussian(a,37.9)
   const jaw=gaussian(h+71,21)*gaussian(a-48,19)
   const temple=gaussian(a-57,19)*gaussian(h+28,17)
   const smile=gaussian(a-17,9.271)*gaussian(h+68,8.2)
   const mouth=gaussian(a,25)*gaussian(h+68,10.9)
   const jawFront=Math.min(1,Math.max(0,(-h-45)*.022))*Math.min(1,Math.max(0,(-depth+18)*.024))
   if(fitted){
      x*=1+skull*(.054*lower+.011*jaw-.027*temple-.081*nose-.087*wing+.066*smile)
      y+=.001*skull*(5.64*chin+.938*lower+1.17*mouth+.871*tip+.771*wing+.792*smile)
      z+=.001*skull*(4.187*nose+1.772*root-.419*tip+.996*notch-.673*wing-.971*mouth-1.53*lower+1.28*temple)
      z-=.0015*jawFront*jaw
   }else{
      x*=1+skull*(.017*lower+.033*jaw-.058*temple+.058*nose+.053*wing-.039*smile)
      y+=.001*skull*(1.36*chin-.94*lower-.445*mouth-.13*tip-.431*wing+1.08*smile)
      z+=.001*skull*(-.938*nose-.643*root+.952*notch-1.034*wing-.249*mouth-.914*lower+.832*temple)
   }
 }
 if(z>-.038||y>.035||y<-.114)return [x,y,z]
 const d=sign(x),a=abs(x)*1000,h=y*1000
 const front=Math.min(1,(-z-.038)*28)
 const mask=(u,r,v,w)=>gaussian(a-u,r)*gaussian(h-v,w)*front
 const brow=mask(30,24,14,6.8),cheek=mask(41,21,-26,15)
 const bridge=mask(0,9.5,-21,24)
 const tip=mask(2.3,11.2,-34,9)
 const wing=mask(14.8,4.7,-39,5.3)
 const crease=mask(16.8-.416*(h+43),3.46,-58,13)
 const philtrum=mask(4.5,2.61,-54.2,6.9)
 const chin=mask(7,21,-98,12.7)
 const jaw=mask(44,20.6,-78,21.1)
 const below=mask(6,13.5,-82,4.8)
 const cheekbone=mask(55,19.6,-28,11.86)
 const opening=fitted?-67.8:-71.4
 const lip=mask(9,13.2,opening+4.42,3.9)
 const lower=mask(5,16.6,opening-4.8,4.1)
 const corner=mask(23.4,7.5,opening,6.7)
 const bow=mask(6.1,3.8,opening+1.1,6.01)
 const centre=mask(0,4.3,opening-1.2,5.87)
 const curl=mask(20.5,16.6,opening,8.3)
 const orbital=mask(34.2,14.6,-10.1,3.4)
 const dX=(fitted?1.827:-1.143)*jaw+(.986+.41*build)*cheekbone-.428*wing+.772*curl
 const dY=.489*bow-.329*centre+(.733+.279*d)*curl-.521*jaw+.383*brow*d+.39*tip
 const dZ=-(fitted?1.783:2.581)*brow-(fitted?2.49:1.65)*cheek-.89*cheekbone
    -(fitted?-.212:1.173+build*.837)*bridge-(fitted?-.753:.671)*tip-.933*wing-.456*philtrum+1.152*crease
    -(fitted?1.342:2.281)*chin+.71*below-1.347*lip-1.812*lower+.886*corner-.247*orbital
 return [x+d*dX*.001,y+dY*.001,z+dZ*.001]
}

// Each style is shared by many instances. Additional slow changes in
// side-to-side symmetry, hair slope, jaw width and nose bridge prevent
// a street full of people wearing precisely the same expression.
export const identity=`
   if(swatch==1.){
     float faceFront=smoothstep(.039,.076,-position.z);
     float cheekZone=1.-smoothstep(.007,.034,abs(position.y+.038));
     float cheekSide=smoothstep(.018,.052,abs(position.x));
     float chinZone=1.-smoothstep(.005,.029,abs(position.y+.092));
     float middle=1.-smoothstep(.007,.018,abs(position.x));
     float bridge=smoothstep(.001,.021,-position.y)*(1.-smoothstep(.041,.057,-position.y))*middle;
     float jawSide=smoothstep(.012,.039,abs(position.x));
     float shape=texelFetch(districtRigs,ivec2(paletteOffset+3,gl_InstanceID),0).a;
     transformed.x+=faceFront*(.0017*shape*bridge+.0024*brow*cheekZone*cheekSide);
     transformed.x*=1.+faceFront*chinZone*jawSide*.116*shape;
     transformed.y+=faceFront*(.0024*jaw*bridge-.0021*brow*chinZone);
     transformed.z+=faceFront*(.0039*brow*bridge-.0036*shape*cheekZone*cheekSide+.0026*jaw*chinZone);
   }
`

// Retain colour and relief down to portrait distance. The gradient is
// expressed relative to the local surface area, so a closer camera does
// not increase the height of the pores.
export const relief=`
  vec3 slopeU=dFdx(-vViewPosition),slopeV=dFdy(-vViewPosition);
  vec3 crossU=cross(slopeV,normal),crossV=cross(normal,slopeU);
  float signedArea=dot(slopeU,crossU);
  vec3 microSlope=crossU*dFdx(skinHeight)+crossV*dFdy(skinHeight);
  if(surfaceKind>.5&&surfaceKind<1.5){
     normal=normalize(normal-sign(signedArea)*microSlope/max(1.e-11,abs(signedArea)));
  }
`

export const cheeks=`
    float philtrum=exp(-pow(abs(x-4.5)*.363,2.)-pow(abs(y+54.2)*.137,2.));
    float lowerLip=exp(-pow(abs(y+mix(76.,72.4,fitted))*.312,2.)-pow(x*.057,2.));
    float outerLip=exp(-pow(abs(x-22.4)*.247,2.)-pow(abs(y+mix(70.,66.7,fitted))*.227,2.));
    float orbit=exp(-pow(abs(x-32.4)*.052,2.)-pow(abs(y-1.81)*.063,2.));
    float sideNose=exp(-pow(abs(x-15.41)*.271,2.)-pow(abs(y+39.1)*.117,2.));
    float bridge=exp(-pow(x*.058,2.)-pow(abs(y+35.)*.082,2.));
    float tinge=exp(-pow(abs(x-38.)*.038,2.)-pow(abs(y+31.)*.041,2.));
    float broad=texture2D(follicles,uvSkin*2.747+vec2(.76,.23)*age).g-.481;
    diffuseColor.rgb*=1.+fore*(vec3(.061,-.022,-.036)*(tinge+.83*bridge)
        +vec3(.067,-.058,-.048)*lowerLip+vec3(.126,.218,.267)*broad
        -.196*sideNose-.123*orbit-.242*outerLip+.132*philtrum);
    vec2 lips=vec2(x,y+mix(71.2,67.8,fitted));
    float top=5.972+1.984*exp(-pow(abs(x-6.08)/3.327,2.))-.0118*x*x;
    float bottom=-7.941+.0167*x*x;
    float mouth=(1.-smoothstep(18.041,24.863,x))*smoothstep(bottom-1.69,bottom+1.76,lips.y)
       *(1.-smoothstep(top-1.88,top+1.674,lips.y));
    float center=1.-smoothstep(.513,1.679,abs(lips.y-1.166*sin(.165*x)));
    vec3 colorShift=mix(vec3(.917,.965,1.04),vec3(.98,.898,.962),fitted);
    diffuseColor.rgb*=mix(vec3(1.),colorShift-.137*center,fore*mouth);
    diffuseColor.rgb*=1.-fore*mouth*vec3(.064,.149,.116)*smoothstep(10.,21.,x);
    float glaze=fore*sharp*(1.-smoothstep(-.063,-.057,rawGarment.y));
    skinHeight=sharp*(.000147*(dermis.g-.462)-.000062*dermis.r+.000038*thread.b-.000093*dermis.a);
    skinHeight+=glaze*.000066*sin(q.x*3.18+.357*q.y)*lowerLip;
`

// A sparse ring on the original cheek scan made a hard two-segment
// line from the ear to the chin. Relax only the outer masseter and
// jaw, never the sockets, nostrils, lips, ear or open neck boundary.
export function smoothJaw(b,first,count,faceIndex){
 const points=b.pos,ids=b.idx,last=first+count
 const set=new Set(),links=[]
 const envelope=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)))
 for(let i=first;i<last;i++){
   const x=Math.abs(points[i*3]),y=points[3*i+1],z=points[3*i+2]
   const shape=envelope(x,.024,.051)*envelope(-y,.011,.029)*envelope(y,-.122,-.101)
   const profile=envelope(-z,-.025,-.006)
   const mask=shape*profile
   if(mask>.001){links[i]={mask,near:new Set()};set.add(i)}
 }
 for(let i=faceIndex;i<ids.length;i+=3){
   for(let q=0;q<3;q++){
     const a=links[ids[i+q]]
     if(a){a.near.add(ids[i+(q+1)%3]);a.near.add(ids[i+(q+2)%3])}
   }
 }
 for(const amount of [.578,.492,.286]){
   const old=points.slice()
   for(const i of set){
      const {near,mask}=links[i]
      if(!near.size)continue
      for(let k=0;k<3;k++){
        let q=0
        for(const v of near)q+=old[v*3+k]
        const j=3*i+k
        points[j]=old[j]+(q/near.size-old[j])*mask*amount
      }
   }
 }
}


// Curvature at the lips must survive the smile blend. Only subdivide
// the labial patch. Neighbouring triangles share each inserted midpoint
// and the outermost ring is left untouched, so no T junctions form.
export function lipRings(b,start,count,first){
 const {pos,idx,colors}=b
 const inside=i=>{
    const k=3*i
    return Math.abs(pos[k])<.033&&pos[k+1]<-.051&&pos[k+1]>-.092&&pos[k+2]<-.084
 }
 const last=start+count
 const selection=new Set()
 for(let i=start;i<last;i++)if(inside(i))selection.add(i)
 const lines=new Map(),neighbors=new Map(),affected=[]
 const key=(a,c)=>a>c?c*65536+a:a*65536+c
 const keep=(a,c,d)=>{
    if(!selection.has(a)||!selection.has(c))return
    const id=key(a,c)
    if(!lines.has(id)){
       const connect=(a,c)=>{let r=neighbors.get(a);if(!r)neighbors.set(a,r=[]);r.push(c)}
       connect(a,c);connect(c,a)
       lines.set(id,{a,c,d})
    }else lines.get(id).e=d
 }
 for(let i=first;i<idx.length;i+=3){
    const a=idx[i],c=idx[i+1],d=idx[i+2]
    if((selection.has(a)?1:0)+(selection.has(c)?1:0)+(selection.has(d)?1:0)<2)continue
    affected.push(i)
    keep(a,c,d);keep(c,d,a);keep(d,a,c)
 }
 for(const edge of lines.values()){
    const {a,c,d,e}=edge
    const midpoint=k=>{
      const ends=pos[3*a+k]+pos[3*c+k]
      if(e==null)return ends*.5
      return .404*ends+.096*(pos[3*d+k]+pos[3*e+k])
    }
    const v=edge.v=pos.length/3
    b.dye(1,[midpoint(0),midpoint(1),midpoint(2)],1)
    for(let k=0;k<3;k++)colors[3*v+k]=.5*(colors[3*a+k]+colors[3*c+k])
 }
 // Relax only fully surrounded points. The lips retain their volume
 // while the old long horizontal edges gain real curvature.
 const patches=[]
 for(const [i,near] of neighbors){
    if(near.length<4)continue
    const k=i*3
    const weight=.267*gaussian(pos[k],.023)*gaussian(pos[k+1]+.069,.013)
    for(let j=0;j<3;j++){
       let sum=0
       for(const n of near)sum+=pos[n*3+j]
       patches.push(k+j,pos[k+j]*(1-weight)+weight*sum/near.length)
    }
 }
 for(let i=0;i<patches.length;i+=2)pos[patches[i]]=patches[i+1]
 for(const i of affected){
    let a=idx[i],c=idx[i+1],d=idx[i+2]
    let A=lines.get(key(a,c))?.v,B=lines.get(key(c,d))?.v,C=lines.get(key(d,a))?.v
    if(A==null){[a,c,d]=[c,d,a];[A,B,C]=[B,C,A]}
    if(A==null){[a,c,d]=[c,d,a];[A,B,C]=[B,C,A]}
    if(C==null){
       idx[i]=a;idx[i+1]=A;idx[i+2]=d
       if(B==null)idx.push(A,c,d)
       else idx.push(A,c,B,B,d,A)
    }else if(B==null){
       idx[i]=a;idx[i+1]=A;idx[i+2]=C
       idx.push(A,c,d,d,C,A)
    }else{
       idx[i]=a;idx[i+1]=A;idx[i+2]=C
       idx.push(c,B,A,d,C,B,A,B,C)
    }
 }
}
