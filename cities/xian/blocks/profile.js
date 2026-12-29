// A nonzero height in a neighbourhood profile is a remote estimate.
// Measured elevations and floor tags keep their original flag and value.
const {abs,min,max,round}=Math
const mapped=[0,1,3,2,4,4,2,0]

export function landUse(f,zone){
  const kind=(f.profile>>>11)&7
  if(!kind||zone>=5&&zone!==10)return zone
  if(zone&&zone!==10&&kind!==2&&kind!==4&&kind!==5)return zone
  return mapped[kind]||zone
}

function storeys(height,step,parapet=.62){
  return max(1,round((height-parapet)/step))*step+parapet
}

export function revise(f,m,estimate){
  const code=f.profile
  const h=(code&2047)*.1
  if(!h||m.use||m.old||m.south||f.flags&4||f.bot||m.area<48)return estimate
  const model=(code>>>14)&3
  // At matched high rises, CBMF frequently reports the height of the
  // podium. Avoid flattening a skyline or raising small ancillary sheds.
  if(model===2&&h>=19&&m.width>=10&&m.area>=270&&m.zone!==3&&m.zone!==13){
    return storeys(h,m.zone===2?3.83:3.08)
  }
  if(h<5||estimate<5||estimate>33||m.zone===3||m.zone===13)return estimate
  if(h>29&&m.width>13&&m.area>=390&&m.length<108&&m.zone<3&&m.outer<1.13){
    return storeys(h,m.zone===2?3.84:3.1)
  }
  if(abs(estimate-h)>9||m.area<140)return estimate
  return estimate+(h-estimate)*.36
}

// Reserve the taller residential cohorts for deep slabs in developed
// districts. Small courtyards and workshops need separate floor modules.
export function neighbourhoodHeight(f,m){
  const h=(f.profile&2047)*.1
  const {area,width,length,old,wall,zone,r,group,outer}=m
  const lane=area<116||width<6
  const village=zone===9||zone===8||outer>1.16&&zone===0
  if(area<35||width<3.1)return 3.28+.74*r
  if(zone===3||f.type===4)return max(4.35,min(area<150?7.3:22,h||4.6+group*6.35))
  const step=zone===2?3.88:zone===4?3.56:3.13
  const floors=storeys(h||step*(1.4+group+min(3,area/440)),step,.41+r*.42)
  if(lane){
    const cap=area<55||village&&group>.74?1:2
    return min(floors,cap*3.12+.45+.84*r)
  }
  if(old)return min(floors,(wall<96||m.bazaar?3:5)*3.36+.61)
  if(village)return min(floors,area>330?15.6:10.32)
  if(m.south)return min(24,floors)
  if(width<9||area<245)return min(13.45,floors)
  if((f.profile>>>14&3)===2||floors>32||zone===4)return floors
  if(zone===1&&area>540&&width>15&&length<102&&floors>14){
    return storeys(max(17.86,h),3.11)
  }
  return floors
}
