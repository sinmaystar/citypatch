export function check({config,layers}){
  if(!config.banks.length&&!(config.layer&&layers.has('lift-landings'))){
    throw Error('Supply an authored bank in /config/banks or enable the lift-landings scenery layer with /config/layer')
  }
}
