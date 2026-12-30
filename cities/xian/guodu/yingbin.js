import {offset} from './campus.js'

const {PI,sin}=Math
const axis={x:-6272.36,z:13562.93,angle:-PI/2}

function pavilion(q,sign){
  const at=offset(axis,sign*41.4,0)
  const w=19.71,d=10.52
  const s=q.place('pavilion',at,w,d,{piers:[]})
  q.solid(s,0,13.26,0,w,2.33,d,'buff')
  q.solid(s,0,15.59,0,w+.76,.85,d+.76,'facing')
  for(const u of [-7.7,0,7.7])for(const v of [-3.38,3.38]){
    s.piers.push([u,v])
    q.block(s,u,v,2.83,2.83,.68)
    q.block(s,u,v,2.28,2.28,1.26)
    q.block(s,u,v,1.94,1.94,13.26)
  }
  q.path(q.point(s,-10.4,.36),q.point(s,10.4,.36),9.54)
  q.path(q.point(s,-4.03,-11.26),q.point(s,-4.03,9.11),10.42)
}

function fence(q,at,run){
  const s=q.place('gateFence',at,run,.26)
  q.block(s,0,0,run,.154,.87)
}

function booth(q,sign){
  const at=offset(axis,sign*28.44,-1.19)
  const round=sign<0
  const s=q.place('booth',at,3.38,3.38,{round})
  q.block(s,0,0,3.38,3.38,round?4.37:3.01)
  fence(q,offset(axis,sign*25.32,12.14,PI/2),23.2)
  fence(q,offset(axis,sign*17.6,15.76,PI/2),21.39)
  fence(q,offset(axis,sign*17.37,-4.48,PI/2),11.72)
  q.path(q.point(axis,sign*28.39,3.39),q.point(axis,sign*28.39,29.35),10)
}

function lamp(q,x,z){
  const s=q.place('steelLamp',offset(axis,x,z),.46,.46)
  q.block(s,0,0,.46,.46,6.56)
}

function square(q){
  const at=offset(axis,-1.44,-62.93)
  const s=q.place('fountainCourt',at,30.34,60.89,{height:q.grade})
  q.pad(at,33.9,68.8,'granite')
  for(const side of [-1,1]){
    for(const v of [-20.77,0,20.77]){
      q.hedge(offset(at,side*14.14,v),1.16,14.82,.53)
    }
    for(const v of [-29.7,-10.4,10.4,29.7]){
      const p=offset(s,side*14.27,v)
      lamp(q,-1.44+side*14.27,-62.93+v)
      q.plant(offset(p,-side*1.06,1.83),1.34,'shrub')
    }
    q.path(q.point(s,side*9.48,31.86),q.point(s,side*9.48,-37.46),11.92)
    q.path(q.point(s,-11.63,side*31.84),q.point(s,10.84,side*31.84),12.08).social=true
  }
}

export function yingbin(q){
  q.plot(offset(axis,0,-27),117.34,170.18)
  q.pad(offset(axis,0,21.17),34.68,49.14)
  q.pad(offset(axis,0,-15.92),34.26,25.55)
  const board=q.place('tablet',offset(axis,0,4.79),34.62,2.96,{inscription:'xisu'})
  q.block(board,0,0,34.62,2.96,4.25)
  q.hedge(offset(axis,0,7.58),32.68,1.47,.98)
  q.pad(offset(axis,0,11.73),31.71,4.42,'lawn',.024)
  for(const sign of [-1,1]){
    q.pad(offset(axis,sign*39.9,6.72),28.21,35.39)
    q.pad(offset(axis,sign*48.41,-57.27),29.36,69.52,'lawn',-.041)
    q.pad(offset(axis,sign*30.78,-51.68),3.14,81.79,'paving',.018)
    pavilion(q,sign)
    booth(q,sign)
    lamp(q,sign*27.23,-7.84)
    lamp(q,sign*26.84,-28.67)
    q.path(q.point(axis,sign*13.28,16.58),q.point(axis,sign*13.28,38.97),9.55)
    q.path(q.point(axis,sign*11.95,-28.07),q.point(axis,sign*11.95,1.54),11.84)
    for(let i=0;i<10;i++){
      const v=-11.35-i*8.34
      if(i!==1){
        const x=sign*(34.71+1.29*sin(i+sign))
        q.plant(offset(axis,x,v),11.51+1.26*sin(i*2.4),'pine')
        q.plant(offset(axis,x+sign*10.5,v+1.12),10.91+1.67*sin(i*3.71),'pine')
      }
      if(i%2===0)q.hedge(offset(axis,sign*28.15,v-2.81),1.81,6.82,.97)
    }
    q.path(q.point(axis,sign*30.78,-8.38),q.point(axis,sign*30.78,-88.63),11.48)
  }
  q.path(q.point(axis,-15.84,19.54),q.point(axis,15.84,19.54),12.22).social=true
  square(q)
}
