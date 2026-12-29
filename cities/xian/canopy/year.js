// Senescence, dormant wood and spring growth. Calendar presets represent
// the nineteenth of the month. Higher slopes turn earlier than the plain.
const months=[
  [0,1,0],[0,.91,.03],[0,.29,.48],[0,.04,.98],
  [0,0,.56],[0,0,.12],[0,0,0],[.018,0,0],
  [.124,0,0],[.56,0,0],[1,.19,0],[.39,.92,0]
]
export function growthPhase(target,month){
  target.fromArray(months[month-1])
}

// The live leaf sheet and the distant sheet share a species number. Use
// the planted root for colour variation so changing models never recolours
// an individual. The two branching patterns of pagoda tree share a palette.
export const leafYear=`
  uniform vec3 xaSeason;
  vec3 foliage(float species,vec3 root){
    float cluster=.5+.27*sin(.0217*root.x+.031*root.z)+.23*cos(root.z*.094);
    float variation=fract(dot(root.xz,vec2(.1583,.2631)));
    float heat=clamp(.726+.388*variation+.287*cluster,0.,1.39);
    float autumn=min(1.,xaSeason.x*heat*(.77+.79*smoothstep(473.,1710.,root.y)));
    float winter=xaSeason.y;
    float spring=xaSeason.z;
    if(species==4.)return vec3(.824,.912,1.044)*vec3(1.,1.+.066*spring,1.-.054*winter);
    vec3 dry=vec3(1.89,.933,.712);
    if(species==1.)dry=vec3(2.58,1.012,.682);
    if(species==2.)dry=vec3(4.68,1.774,.575);
    if(species==3.)dry=vec3(1.76,1.093,.741);
    if(species==5.)dry=vec3(3.061,1.25,.544);
    if(species>=6.)dry=vec3(1.46,.938,.83);
    vec3 leaf=mix(vec3(1.),dry,autumn);
    leaf=mix(leaf,vec3(.986,.631,.727),winter*(species>=6.?.51:.89));
    return leaf*mix(vec3(1.),vec3(1.089,1.246,.931),spring*heat);
  }
`
