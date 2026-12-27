// Short filtered-water transients and discrete oxygen and sonar cues.
const water={
 stroke:[[2090,830,.664,.17,0],[4420,945,.689,.4,.043]],
 plunge:[[546,224,.837,.52,0],[1346,430,.505,.39,.02]],
 resurface:[[3648,710,.73,.29,.025],[1868,600,.82,.18,.26]],
 breathe:[[830,370,1.28,.129,0],[288,96,1.81,.22,.71]],
 snap:[[1762,614,.113,.105,0],[716,322,.16,.31,.04]]
}
const tones={
 ping:[[1167,1141,.567,.094,0],[580,562,.897,.047,.011]],
 echo:[[1651,1044,.19,.14,0],[1640,1401,.369,.08,.091]],
 urgent:[[81,38,.406,.159,0],[66,35,.234,.106,.2]],
 plunge:[[136,38,.47,.21,0]]
}
export function diveCue(sound,name,range=0){
 const level=1/(1+range*.018)
 for(const [from,to,length,gain,delay] of tones[name]??[])
   sound.pulse('sine',from,to,length,gain*level,delay)
 for(const pulse of water[name==='urgent'?'breathe':name]??[])sound.pulse('noise',...pulse)
 const bubbles=name==='plunge'?18:name==='urgent'||name==='breathe'?7:0
 for(let j=0;j<bubbles;j++){
   const h=198+736*Math.random(),delay=bubbles===18?.027+.556*Math.random():.617+.81*Math.random()
   sound.pulse('sine',h,h*1.43,.06,.013+.027*Math.random(),delay)
 }
}
