// Soft tissue and sleeve use different cross-sections, while the elbow
// blend shares one centre. Progress toward the cuff varies around the
// circumference so the folds are not horizontal ridges.
const {sin,cos,PI,max,min,abs,exp}=Math
const tau=PI*2
const skin=1,shirt=3
const shade=(slot,gain=1,c=0xffffff)=>[slot,gain,c]
const curve=(a,x,r)=>exp(-(((a-x)/r)**2))
export function daySleeve(b,side,fitted,style,pole){
 const {surface}=b,greeting=pole==='greet'||pole==='peace'
 const special=style===31||style===18||style===19||pole==='show'||pole==='kitchen'
 const section=[
    [92,34,31],[129,49,52],[154,51,53],[176,51,54],[193,49,53],
    [217,46,51],[244,43,47],[261,42,44],[274,43,44],[286,45,44],
    [296,44,43],[309,43,42],[328,43,44],[349,42,45],[373,40,42],
    [402,36,38],[433,31,34],[456,29,32],[479,27,30],[498,26,29],
    [511,26,28],[521,25,27],...(special?[[527,18,19],[531,0,0]]:[[542,22,25]])
 ]
 if(greeting)section.splice(18,section.length,[471,28,31],[482,27,30])
 const scale=fitted?.886:.999
 surface(skin,greeting?22:16,section.length,(u,t,i,j)=>{
   const [y,xx,zz]=section[j]
   const a=tau*u,s=sin(a),c=cos(a),m=s*side
   const bicep=curve(y,202,48)*max(0,-c)
   const point=curve(y,293,17)*max(0,c)
   const hollow=curve(y,297,11)*max(0,-c)
   const bulk=curve(y,344,50)*max(0,m)
   const vein=curve(y,427,68)*curve(c,.34+.324*sin(9*t),.171)*max(0,m)
   const tendons=curve(y,487,41)*max(0,-m)*max(0,cos(8*a))**2
   const out=3.7*bicep+5.8*point-4.26*hollow+1.87*bulk+.77*vein+1.14*tendons
   const reach=scale+(.977-scale)*curve(y,514,44)
   const X=(xx+out)*reach*s-1.71*side*curve(y,402,63)
   const Z=(zz+out)*reach*c+2.36*curve(y,289,22)-1.73*curve(y,166,56)
   const shade=.984-.38*curve(y,155,21)-.312*hollow-.114*point-.133*curve(y,514,16)
   if(!greeting)return [X*.001,-y*.001,Z*.001,shade]
   const fold=curve(y,293+4.5*sin(2*a),5.2)*max(0,-c)
   const hollowSide=curve(y,268,18)*curve(m,.614,.262)
   const ridge=curve(y,331,46)*max(0,s*side)*max(0,-c+.34)
   const extensor=curve(y,395,59)*curve(c,-.137+.481*t,.163)*max(0,m)
   const muscle=1.31*ridge-1.54*hollowSide-1.69*fold+.88*extensor
   return [(X+s*muscle)*.001,-y*.001,(Z+c*muscle)*.001,shade-.142*fold-.031*extensor,undefined,1.75,side]
 })
 if(greeting)(b.forearm??=[])[+(side>0)]=b.pos.length/3-22
 const rings=[
   [52,0,0,-71],[47,31,38,-48],[36,55,62,-33],[17,65,69,-17],
   [1,68,71,-9],[-19,69,72,-3],[-44,68,71,-1],[-65,66,69,0],
   [-86,65,68,0],[-106,64,67,0],[-123,64,66,0],[-136,63,65,0],
   [-148,62,64,0],[-154,64,66,0],[-159,63,66,0],[-166,64,66,0],
   [-170,64,66,0],[-173,62,64,0],[-171,51,52,0]
 ]
 surface(shirt,19,rings.length,(u,t,i,j)=>{
   const [y,rx,rz,m]=rings[j],a=u*tau,s=sin(a),c=cos(a)
   const under=max(0,-s*side)
   const f=1-(1-scale)*(.13+.87*min(1,max(0,(-y+11)/63)))
   const hang=curve(y,-91,68)
   const gather=hang*(2.97*sin(4*a+.051*y)+1.97*cos(7*a-.012*y+.23*style))
   const axilla=(under**2)*hang
   const wave=.52+.48*sin(.946*a+.18*style)
   const tuck=3.73*axilla*sin(y*.192+sin(a))-.81*wave*hang
   const fold=gather+tuck
   const h=y+1.38*fold+5.58*under*min(1,max(0,-y/132))+1.6*t*sin(a*2+.21*style)
   const shade=(.967+.026*fold-.179*axilla)*(j===18?.49:j===17?.711:j===13?.807:j===14?1.037:1)
   return [((rx*f+fold)*s+m*side)*.001,h*.001,((rz*f+fold)*c)*.001,shade]
 })
}

export function wristWatch({loft,ell,box},fitted){
 const band=shade(2,.831),face=shade(0,1,0x23282d),edge=shade(0,1,0x857e72)
 const rx=fitted?.0302:.0318
 loft(band,[[-.192,rx-.003,.031],[-.193,rx,.034],[-.195,rx,.034],[-.212,rx,.034],[-.214,rx-.002,.031]],0,0,0,16)
 ell(edge,rx-.001,-.202,.002,.0068,.017,.017,10)
 ell(face,rx+.0012,-.202,.002,.0072,.0156,.0156,12)
 box(edge,rx+.0084,-.203,.005,.0014,.013,.0019,.21,0,.6)
 box(edge,rx+.0086,-.203,.002,.0011,.002,.017,0,0,-.52)
}

// The greeting IK transports the forearm without twist at the elbow.
// Rotate each cross-section between the two directions. Its centre
// follows the normal skin blend, while the radius survives deep flexion.
export const skinFrame=`
mat4 skinFrame(){
 mat4 a=jointAt(jointID.x);
 if(link.w<=0.)return a;
 mat4 b=jointAt(jointID.y);
 b[3].xyz+=mat3(b)*link.xyz;
 mat4 basis=a*(1.-link.w)+b*link.w;
 #ifdef DISTRICT_PORTRAIT
 if(comb.x==1.75&&(jointID.x==8.||jointID.x==9.)&&link.y<.37){
   vec3 tangent=normalize(basis[1].xyz);
   vec3 previous=a[1].xyz;
   vec3 rotation=cross(previous,tangent);
   vec3 r=cross(rotation,a[0].xyz);
   b[0].xyz=a[0].xyz+r+cross(rotation,r)/max(.061,1.+dot(previous,tangent));
   vec3 right=normalize(b[0].xyz);
   vec3 back=cross(right,tangent);
   float flex=1.-length(basis[1].xyz);
   basis[0].xyz=right*(1.+.082*flex);
   basis[2].xyz=back*(1.-.088*flex);
 }
 #endif
 return basis;
}`
