import {palm} from './guardian.js'
import {metal as M} from './cast.js'

// Silhouette only at the far end of a block. Keep the arched horse neck,
// raised leg and seated pose rather than replacing the whole group by a box.
export function reliefFigure(m,y,role,tone,shift){
  const {upright,line,far}=m
  const horn=role==='horn',rider=role==='ride',lady=role==='lady'||role==='bearer'
  const n=far?4:5
  if(!rider){
    upright([[0,.017,-.06,.314,.219],[0,.214,-.047,.276,.176],
      [0,y+.087,0,.163,.137]],tone,n)
  }
  upright([[0,y,0,.16,.136],[0,y+.379,shift,.216,.129],
    [0,y+.51,shift,.227,.126],[0,y+.582,shift,.071,.069]],tone,n)
  upright([[0,y+.551,shift,.041,.052],[0,y+.697,shift+.017,.121,.128],
    [0,y+.78,shift+.03,.109,.117],[0,y+.861,shift,.046,.087]],M.skin,n)
  upright([[0,y+.758,shift-.02,.145,.134],[0,y+.888,shift-.061,.106,.098],
    [0,y+(lady?.983:.908),shift-.078,.023,.061]],M.old,n)
  if(horn)line([[0,y+.649,shift+.118],[0,y+.986,shift+.486],
    [0,y+1.54,shift+1.01]],.039,M.bronze,.117)
  for(const s of [-1,1]){
    const elbow=[s*.231,y+(horn?.46:.271),shift+.106]
    const hand=role==='bearer'?palm(s):[s*.047,y+(horn?.991:.326),shift+(horn?.497:.283)]
    line([[s*.143,y+.484,shift],elbow,hand],.104,tone,.063)
    if(rider)line([[s*.137,y,0],[s*.354,y-.293,.216],[s*.348,y-.661,-.022]],.113,tone,.069)
  }
}

export function reliefHorse(m,p){
  const {upright,line,far}=m
  const n=far?5:6
  const coat=p?.coat??M.coat
  upright([[0,.849,.041,.083,.429],[0,1.002,.037,.319,.738],
    [0,1.227,0,.352,.899],[0,1.489,0,.283,.797],[0,1.532,0,.147,.581]],coat,n)
  upright([[0,1.103,.539,.226,.164],[0,1.421,.548,.283,.311],
    [0,1.731,.678,.186,.271],[0,2.059,.871,.108,.163]],coat,n)
  upright([[0,1.611,1.219,.089,.139],[0,1.712,1.183,.089,.142],
    [0,1.941,1.04,.164,.199],[0,2.091,.964,.086,.104]],coat,n)
  for(const s of [-1,1]){
    const x=s*.18
    line([[x,1.268,-.538],[x,.838,-.452],[x,.508,-.721+s*.1]],.147,coat,.071,4)
    line([[x,.508,-.721+s*.1],[x,.194,-.652+s*.1],[x,0,-.574+s*.107]],.047,coat,.082,4)
    const knee=[x,s>0?.873:.559,s>0?.944:.536]
    line([[x,1.33,.47],[x,.961,.494],knee],.126,coat,.061,4)
    line([knee,[x,s>0?.482:.136,s>0?.886:.542],[x,s>0?.359:0,s>0?.765:.621]],.051,coat,.081,4)
    line([[s*.068,2.021,.967],[s*.127,2.244,.971]],.052,coat,.006)
  }
  line([[.029,1.353,-.713],[.087,1.09,-1.028],[.196,.497,-1.219]],.119,coat,.043,4)
}
