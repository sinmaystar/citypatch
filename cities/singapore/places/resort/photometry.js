const receivers=new WeakMap(),empty=Object.freeze([])

export function terminalReceivers(scene){return receivers.get(scene)??empty}

// Optional scenery can contribute a local receiver in airport coordinates.
// The shader returns vec2(intensity, floorHeight) inside its volume.
export function addTerminalReceiver(scene,fragment,onDispose){
 const receiver={fragment}
 receivers.set(scene,[...terminalReceivers(scene),receiver])
 onDispose(()=>{
   const remaining=terminalReceivers(scene).filter(item=>item!==receiver)
   if(remaining.length)receivers.set(scene,remaining)
   else receivers.delete(scene)
 })
}

// Low frequency return light for actors and luggage under the continuous
// terminal strips. The marble and light wells already have their own
// diffuse / reflected energy in the architectural bake. Reject receivers
// at that surface. Keep this field in the half-resolution normal buffer.
export const terminalIrradiance=fields=>`
  uniform sampler2D beauty;
  vec2 airportExtraReceiver(vec3 p,vec2 q){
    ${fields.map(({fragment})=>`{${fragment}}`).join('\n')}
    return vec2(0.);
  }
  float airportStrip(vec2 p,vec2 start,vec2 end){
    vec2 d=end-start;
    vec2 offset=p-(start+d*clamp(dot(p-start,d)/dot(d,d),0.,1.));
    return dot(offset,offset);
  }
  vec3 airportBounce(vec3 p,vec3 n,vec2 uv){
    if(sgNight<.005||world[3].x<11565.||world[3].x>12279.||
       world[3].z< -9732.||world[3].z> -8865.)return vec3(0.);
    vec3 rel=p-world[3].xyz;
    float d2=dot(rel,rel);
    if(d2>10609.||p.y<4.195||p.y>19.76)return vec3(0.);
    vec2 w=p.xz-vec2(11986.86,-9412.2);
    vec2 axis=vec2(.91964527,.39275002);
    vec2 back=vec2(-axis.y,axis.x);
    vec2 q=vec2(dot(w,axis),dot(w,back));
    vec2 an=vec2(dot(n.xz,axis),dot(n.xz,back));
    float side=abs(q.x),v=q.y;
    float a=min(62.24-side,min(v+179.25,-129.15-v));
    bool t3=q.x<0.;
    float b=min((t3?149.45:142.55)-side,369.64-v);
    b=min(b,max(min(side-(t3?86.92:82.72),v-329.84),
                min(side-(t3?122.15:102.9),v-(t3?292.22:238.73))));
    float c=min(15.694-abs(q.x+121.617),25.36-abs(v-270.561));
    float inside=max(max(a,b),c);
    float through=0.;
    float span=0.;
    if(v>12.85&&v<296.&&side>74.&&side<151.&&p.y>10.1&&p.y<14.82){
       float delta;
       if(t3){
         delta=min(airportStrip(q,vec2(-80.146,19.31),vec2(-146.461,63.446)),
                   airportStrip(q,vec2(-146.461,63.446),vec2(-145.39,292.56)));
       }else{
         delta=min(min(airportStrip(q,vec2(80.146,20.454),vec2(128.951,53.341)),
                       airportStrip(q,vec2(128.951,53.341),vec2(80.418,130.339))),
                   min(airportStrip(q,vec2(80.418,130.339),vec2(82.391,243.807)),
                       airportStrip(q,vec2(82.391,243.807),vec2(103.17,243.768))));
       }
       span=1.-smoothstep(8.5,10.1,delta);
       through=.94*span;
    }
    // T1 passes under two road decks, between the dome and the
    // arrivals hall. Keep the stairs and the open drop-off outside.
    if(p.y<8.72){
       float vestibule=min(9.16-side,min(v+132.36,-v-76.45));
       through=max(through,.92*smoothstep(-.061,.644,vestibule));
    }
    float atrium=1.-smoothstep(.885,1.,length((q+vec2(.0,12.3))/vec2(103.12,78.43)));
    float reception=smoothstep(-.16,.46,inside);
    vec2 extra=airportExtraReceiver(p,q);
    through=max(max(through,extra.x),max(reception,atrium));
    if(through<=.001)return vec3(0.);
    float feet=p.y-(extra.x>0.?extra.y:p.y>15.975?15.98:p.y>10.09?10.1:4.18);
    float reach=smoothstep(.035,.177,feet)*(1.-smoothstep(2.13,3.58,feet));
    reach*=1.-smoothstep(2510.,10609.,d2);
    if(a>0.&&p.y>10.05)reach=0.;
    if(reach<.001)return vec3(0.);
    // Strongest on faces tipped up to the cove. A weak horizontal
    // component comes from the shopfront and the adjacent white wall.
    float row=clamp(17.295-v,-2.1,2.1);
    float wall=sign(q.x)*clamp(136.-side,-2.1,2.1);
    float face=dot(an,vec2(.248,.432));
    if(inside>.0)face=a>.0?-.513*an.y:an.x*wall*.33;
    else if(span<.01)face=-row*an.y*.317;
    float angle=clamp(.768+.403*n.y+.286*face,.313,1.058);
    float warm=.17+.72*max(reception,atrium);
    vec3 tint=mix(vec3(.89,.961,1.),vec3(1.,.878,.723),warm);
    // Already illuminated surfaces should not acquire a second milky
    // coating. Resolve the matching full-resolution colour texel, after
    // the distance and terminal gates above. Nothing outside the lit
    // buildings needs an extra tap.
    vec3 raw=textureLod(beauty,uv,0.).rgb;
    float exposed=dot(raw,vec3(.214,.713,.073));
    float diffuse=1.-.976*smoothstep(.008,.082,exposed);
    return tint*angle*through*reach*diffuse*.294*smoothstep(.0,.56,sgNight);
  }
`
