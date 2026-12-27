const count=value=>Number.isSafeInteger(value)&&value>=0?value:0
const color=value=>Number.isInteger(value)&&value>=0&&value<=0xffffff

export function progress(save,fleet){
  const data=save.read()
  const ids=new Set(fleet.map(v=>v.id))
  const selected=ids.has(data.favourite)?data.favourite:fleet[0].id
  const paint=Object.fromEntries(Object.entries(data.paint??{}).filter(([id,value])=>ids.has(id)&&color(value)))
  const bays=Object.fromEntries(Object.entries(data.bays??{}).filter(([,value])=>count(value)>0&&value<=100))
  const trips={metres:count(data.trips?.metres),count:count(data.trips?.count),last:count(data.trips?.last),
    model:typeof data.trips?.model==='string'?data.trips.model:''}
  const record={favourite:selected,paint,bays,trips}
  return {
    record,
    paint:v=>Object.hasOwn(paint,v.id)?paint[v.id]:v.paint,
    select(spec,value){
      record.favourite=spec.id
      paint[spec.id]=value
      save.write(record)
    },
    complete(vehicle){
      const distance=Math.round(vehicle.mileage-vehicle.startDistance)
      delete vehicle.startDistance
      if(!Number.isSafeInteger(distance)||distance<1)return 0
      trips.metres+=distance
      trips.count++
      trips.last=distance
      trips.model=vehicle.spec.id
      save.write(record)
      return distance
    },
    park(id,score){
      const previous=Object.hasOwn(bays,id)?bays[id]:0
      if(score<=previous)return 0
      const prize=n=>n>0?15+(n>=75?15:0)+(n>=90?15:0)+(n>=96?15:0):0
      const coins=prize(score)-prize(previous)
      const next={...record,bays:{...bays,[id]:score}}
      if(!(coins?save.award(coins,next):save.write(next)))return 0
      bays[id]=score
      return coins
    }
  }
}
