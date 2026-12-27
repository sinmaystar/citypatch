// Both eyelid margins move with the existing blink, lid and squint
// deformation. The wet lower edge sits at the cornea, so it doesn't
// remain fixed in the socket while the eye looks about.
const {sqrt,abs,sin,cos,PI,max}=Math
export function eyelid({surface},side,X){
 const pigment=[0,.91,0x342221]
 const lip=[1,.798,0xffc9b4]
 function margin(u,lift,top){
    const a=(u-.5)*.02272
    const amount=max(0,sin(PI*u))**.72
    const corner=-.00142+.000753*(2*u-1)+.000578*sin(2*PI*u)
    const opening=top?.00414:-.00384
    const y=corner+amount*(opening+lift)
    const z=-.072-sqrt(max(.000003,.01239**2-a*a-y*y))
    return [X+a*side,y,z]
 }
 const point=(t,upper)=>upper===(side>0)?t:1-t
 // Roll each lid outward from the cornea, then tuck under the
 // orbital rim. A narrow floating margin left a second diagonal
 // sliver of sclera at three-quarter angles, especially in a blink.
 for(const top of [true,false]){
    surface([1,.984,0xfff4ee],36,7,(f,t)=>{
       const u=point(f,top),v=margin(u,top?.00014:-.00015,top)
       const spread=.00164*(2*u-1)*sin(PI*.57*t)
       v[0]+=side*spread
       v[1]+=t*(top?.00334:-.00372)*(.71+.29*sin(PI*u))
       const radius=.01238+.00016*sin(t*PI)
       const offset=sqrt(max(.000002,radius*radius-(v[0]-X)**2-v[1]*v[1]))
       v[2]=-.072-offset-.00034*sin(PI*t)+.00042*t**5
       return [...v,.791+.143*t+.037*sin(t*PI),undefined,-1.91,0]
    },false)
 }
 // The exposed globe is wider in profile than at the centre.
 // Close the upper and lower aprons at both canthi and blend into
 // the skin. A vanishing radius keeps the points at the tear duct.
 for(const outer of [true,false]){
    const end=outer?1:0,d=side*(outer?1:-1)
    const [x,y]=margin(end,0,true)
    surface([1,.934,outer?0xffede6:0xffb69f],11,6,(f,t)=>{
       const u=d>0?f:1-f
       const a=x+d*(.0026*u-.00038)
       const b=y+(t-.5)*(.00154+.0042*sqrt(u))
       const away=sqrt(max(.000002,.01257**2-(a-X)**2-b*b))
       return [a,b,-.072-away-.00027+.00055*u**3,.765+.138*u+.107*sin(t*PI),undefined,-1.91,0]
    },false)
 }
 surface(lip,32,5,(f,t)=>{
    const u=point(f,false),v=margin(u,-.00118*t,false)
    v[2]+=.00036*t*t-.00019
    return [...v,.813+.235*sin(t*PI),undefined,-2,0]
 },false)
 surface(pigment,36,3,(f,t)=>{
    const u=point(f,true),v=margin(u,.000961*t,true)
    v[2]-=.00041+.00086*t
    return [...v,.693+.64*t,undefined,-2,1]
 },false)
 for(let j=0;j<31;j++){
    const s=(j+.58)/31
    const u=.027+s*.945
    const shade=.582+.413*cos(j*5.37)**2
    const length=(.00183+.00152*sin(15*j)**2)*sin(PI*u)**.55
    const spread=.000031+.000254*(.27+.73*sin(j*7.1)**2)
    surface(pigment,1,4,(f,t)=>{
       const root=u+(point(f,true)-.5)*spread*(1-t*.928)*46
       const v=margin(root,.00068,true)
       v[0]+=side*t*length*(.024+.51*u)
       v[1]+=length*(.247*t+.187*t*t)
       v[2]-=.00061+length*t
       return [...v,shade,undefined,-2,1]
    },false)
 }
}
