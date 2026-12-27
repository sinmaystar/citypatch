import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {newCity} from '../../tools/cities.mjs'

export const studioCity='practice-lane'

export function studioDistrict(base){
  const root=newCity(studioCity,'练习巷',base)
  cpSync('models/tide-house',join(base,'models/tide-house'),{recursive:true})
  const rows=[
    ['tide-house','潮汐小筑',0],
    ['blossom','花信',6.17],
    ['islander','海风客舍',12.34]
  ].map(([id,name,x])=>({id,name,x,model:'tide-house',y:0,z:0,yaw:0}))
  writeFileSync(join(root,'models.json'),JSON.stringify(rows))
  for(const [locale,title,names] of [
    ['en','Practice Lane',['Tide House','Blossom','Sea Breeze']],
    ['zh-CN','练习巷',rows.map(row=>row.name)],
    ['zh-TW','練習巷',['潮汐小築','花信','海風客舍']]
  ]){
    const file=join(root,'locales',locale+'.json')
    const catalog=JSON.parse(readFileSync(file,'utf8'))
    catalog.title=title
    rows.forEach(({id},index)=>{catalog['models.'+id+'.name']=names[index]})
    writeFileSync(file,JSON.stringify(catalog))
  }
  const lights=existsSync('plugins/homes/plugin.json')
  if(lights){
    mkdirSync(join(root,'plugins'))
    writeFileSync(join(root,'plugins/homes.json'),'{"enabled":true,"priority":6}')
  }
  return {lights}
}
