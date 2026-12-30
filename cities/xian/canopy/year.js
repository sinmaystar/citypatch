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
// Most broad-leaved crowns are bare in winter. Oaks keep a scattering
// of dry leaves. Grasses and low shrubs thin without losing all cover.
export const deciduous=`
  float shed(float species){
    if(species==4.)return 0.;
    if(species==8.)return .895;
    if(species==6.||species==7.)return .21;
    return 1.;
  }
`
export const leafYear=`
  ${deciduous}
  uniform vec3 xaSeason;
  float dormant(vec3 root){
    float high=smoothstep(623.,2030.,root.y);
    float thaw=smoothstep(.09,.32,xaSeason.y)*xaSeason.z;
    return min(1.,smoothstep(.02,.90,xaSeason.y)+.79*thaw+high*(.38*xaSeason.x+.51*xaSeason.z));
  }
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
    if(species==8.)dry=vec3(2.97,1.016,.576);
    if(species==9.)dry=vec3(2.13,.84,.63);
    vec3 leaf=mix(vec3(1.),dry,autumn);
    leaf=mix(leaf,vec3(1.44,.69,.538),winter*(species==6.||species==7.?.51:1.));
    return leaf*mix(vec3(1.),vec3(1.089,1.246,.931),spring*heat);
  }
`
