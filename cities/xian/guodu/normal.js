import {offset} from './campus.js'
import {fountainSquare,alumni} from './groves.js'
import {hip} from './hip.js'
import {academicWings} from './wings.js'

const {PI}=Math
const axis={x:-4963.8,z:11653.25,angle:PI+.0407}

function hall(q,s){
  const foyer=q.place('lobby',offset(s,0,2.81),31.7,19.98,{y:s.y})
  for(const sign of [-1,1]){
    q.solid(foyer,sign*10.02,0,9.83,11.66,6.12,.32,'glass')
    for(const x of [5.46,12.94]){
      q.solid(foyer,x*sign,0,3.37,.69,6.12,.69,'cream')
      q.solid(foyer,x*sign,0,-4.81,.69,6.12,.69,'cream')
    }
    for(const z of [-2.09,1.38,5.76]){
      q.solid(foyer,sign*9,.012,z,4.26,.71,1.27,'walnut')
      q.solid(foyer,sign*9,.722,z,4.33,.104,1.35,'beech')
    }
    q.solid(foyer,sign*8.36,0,-7.65,7.48,1.02,.96,'oak')
    q.solid(foyer,sign*8.36,1.02,-7.65,7.68,.07,1.08,'sand')
    const lane=q.path(q.point(foyer,sign*6.23,-6.43),q.point(foyer,sign*10.86,-6.43),7,true)
    lane.spectator=true
    lane.browse=[s.angle,s.angle]
  }
  q.solid(foyer,0,3.79,9.83,8.38,2.33,.32,'glass')
  q.path(q.point(foyer,-13.86,7.63),q.point(foyer,13.86,7.63),8.99,true)
  q.path(q.point(foyer,-13.92,-.37),q.point(foyer,13.92,-.37),9.17,true)
}

function library(q){
  const s=q.place('snnu',axis,178.73,57.08,{y:q.grade(axis.x,axis.z)+2.94,hips:[]})
  q.deck(offset(s,0,.88),100.68,38.58,s.y)
  q.flight(offset(s,0,24.89),46.6,9.44,s.y,2,10,1.84)
  q.pad(offset(s,0,30.07),101,3.22)
  q.solid(s,0,-5,-12.79,31.7,11.12,11.22,'sand')
  q.solid(s,0,6.12,.08,31.7,31.1,36.96,'cream',true)
  q.solid(s,0,37.22,.08,32.36,2.51,31.23,'cream')
  hip(q,s,0,.08,43.73,40.44,36.6,3.23,28.3)
  hip(q,s,0,.08,39.83,34.17,39.73,6.75,20.1)
  for(const sign of [-1,1]){
    const x=sign*70
    q.solid(s,sign*33.13,-5,.08,34.56,36.71,36.96,'sand')
    q.solid(s,sign*18.32,31.71,0,5.1,5.51,36.8,'cream')
    const z=sign>0?.44:.94,d=sign>0?55.84:57.08
    q.solid(s,x,-5,z,39.18,23.77,d,'sand')
    q.solid(s,sign*48.41,0,9.03,13.2,35.97,20.4,'cream')
    q.solid(s,sign*48.41,0,-10.3,13.2,31.6,18.26,'cream')
    q.solid(s,sign*48.41,35.97,9.03,12.63,1.88,18.63,'cream')
    hip(q,s,sign*48.41,9.03,19.59,24.2,37.85,3.54,6.2)
    for(const j of [-1,1]){
      const a=x+j*13.28,b=z+(d-11.38)*.5
      q.solid(s,a,18.77,b,11.38,2.86,11.38,'cream')
      hip(q,s,a,b,14.32,14.32,21.63,3.48,1.23)
    }
    for(const a of [6.93,10.64,13.89]){
      q.solid(s,sign*a,0,17.72,1.2,6.12,1.67,'cream')
    }
    for(const a of [26.04,31.32,36.6]){
      q.solid(s,sign*a,0,18.61,1.17,31.6,.82,'cream')
    }
    q.lamp(offset(s,sign*21.4,18.88),s.y)
    q.path(q.point(s,sign*24.61,19.44),q.point(s,sign*3.2,19.44),9.7)
    q.path(q.point(s,sign*13.84,30.41),q.point(s,sign*13.84,19.05),7.81)
  }
  q.pad(offset(s,0,49.22),93.61,23.46)
  q.pad(offset(s,0,49.22),74.17,18.16,'granite',.015)
  for(const sign of [-1,1]){
    const u=sign*22.98
    const pole=q.place('mast',offset(s,u,52.39),1.44,1.44)
    q.block(pole,0,0,1.44,1.44,.63)
    q.block(pole,0,0,.236,.236,13.65)
    for(const x of [36.39,44.67])q.hedge(offset(s,x*sign,49.19),2.96,14.36,.68)
    q.path(q.point(s,sign*20.69,47),q.point(s,sign*33.15,47),10.19)
  }
  hall(q,s)
}

export function normalUniversity(q){
  library(q)
  academicWings(q)
  fountainSquare(q)
  alumni(q)
}
