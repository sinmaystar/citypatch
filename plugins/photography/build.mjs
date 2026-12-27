export function select({config,enabled,omit}){
 for(const [i,subject] of (config.landmarks??[]).entries()){
   if(subject.requires?.some(id=>!enabled(id)))omit(config.landmarks,i)
 }
}

export function check({config,layers}){
 const {landmarks=[],portraits=[],profiles=[],plateArea}=config
 if(portraits.length&&!layers.has('photo-art'))throw Error('Portrait entries require the photo-art scenery layer')
 if(plateArea&&!layers.has('photo-art'))throw Error('Exhibition plates require the photo-art scenery layer')
 const ids=new Set()
 for(const {id} of [...landmarks,...portraits]){
   if(ids.has(id))throw Error('Repeated photography subject ID '+id)
   ids.add(id)
 }
 const accepted=new Set(profiles)
 for(const subject of landmarks){
   for(const id of [...Object.keys(subject.profiles??{}),...subject.excludeProfiles??[]]){
     if(!accepted.has(id))throw Error('Photography subject '+subject.id+' references undeclared observation profile '+id)
   }
   if(subject.plateArea&&!plateArea)throw Error('Photography subject '+subject.id+' requires a plateArea')
   if(subject.light&&!layers.has('photo-art'))throw Error('Photography subject '+subject.id+' requires lighting scenery')
 }
}
