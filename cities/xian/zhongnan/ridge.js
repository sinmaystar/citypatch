import {crossing} from './zizhulin.js'
import {climb,trail} from './flights.js'

// OSM 835738485 crosses the shoulder west of Yuanguang, traverses the
// saddle below Wenshu, then passes the east wall of Lingying.
export function traverse(area){
  const crest=trail(area.data,[2855.5,30242.875],[3626,29321.25])
  const anchors=[
    [0,area.data.grade(...crest[0])+.065],[24,1621.86],[26,1617.8],[36,1664.2],[37,1668.8],
    [40,1656.1],[47,1644.8],[55,1631.35],[66,1637.1],[67,1647],
    [crest.length-1,area.data.grade(...crest.at(-1))+.065]
  ]
  for(const [i,h] of anchors)crest[i][2]=h
  crest[36][3]=3.65
  crest[37][3]=7.2
  crest[55][3]=4.3
  for(let i=1;i<anchors.length;i++){
    const from=anchors[i-1][0],to=anchors[i][0]
    const main=from>=26&&to<=67
    climb(area,crest.slice(from,to+1),main?2.04:1.63,main?2:0)
  }
  return crest
}

// No surveyed centreline between the parking court and the fork. Fit
// the two reported ascents to the contour breaks and gaps between halls.
export function approach(area,crest,parking){
  const {marker,lower,right,left}=crossing(area)
  const y=parking+.05
  climb(area,[[2724,29674.625,y,4.14],[2719.4,29682.6],[2708,29682.5],
    [2684.5,29689.4],[2661,29692],[2641,29693],[2637.1,29698.1],
    [2638,29709.6],[2651,29724],[2668.5,29732],[2676,29747],[2674,29764],
    [2676,29788],[2682,29814],[2686,29831.5],[2686.8,29848.25],
    [2681,29857],[2681.5,29865],[2690.5,29866.6],[2700,29868.8],
    [2701.5,29878],lower],2.65)
  climb(area,[right,[2708,29900],[2717,29921],[2715.7,29931],
    [2700,29949],[2694,29962],[2699,29968],[2721,29967.5],[2733,29973],
    [2737,29986],[2728,30006],[2729.5,30021],[2745,30030],[2753,30046],crest[26]])
  climb(area,[left,[2725,29884],[2745,29874],[2765,29869],[2788,29863],
    [2804,29847],[2817.5,29844],[2858,29855],[2873,29865],[2892,29867],
    [2908,29878],[2925,29872],[2944,29870],[2967,29859],[2997,29856],
    [3022,29844],[3041,29842],[3052,29846],crest[55]])
  return marker
}
