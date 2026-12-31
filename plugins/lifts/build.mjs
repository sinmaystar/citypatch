export function check({config,layers}){
  if(!config.banks.length&&!(config.layer&&layers.has('lift-landings'))){
    throw Error('Supply an authored bank in /config/banks or enable the lift-landings scenery layer with /config/layer')
  }
  for(const [i,bank] of config.banks.entries()){
    if(!bank.name&&bank.stops.some(stop=>!stop.button)){
      throw Error('Set /config/banks/'+i+'/name for a changing destination, or supply a button at each stop')
    }
  }
}
