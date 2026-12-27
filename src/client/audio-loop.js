export function audioLoop(bus,type,hz,cut,buffer){
  const c=bus.ctx,sampled=type==='noise'||buffer
  const src=sampled?c.createBufferSource():c.createOscillator()
  if(sampled){src.buffer=buffer||bus.noise;src.loop=true}
  else {src.type=type;src.frequency.value=hz}
  const f=c.createBiquadFilter();f.frequency.value=cut;f.Q.value=.3
  const gain=c.createGain();gain.gain.value=0
  src.connect(f).connect(gain).connect(bus.master)
  if(bus.waiting)bus.waiting.push(src);else src.start()
  return {src,f,gain:gain.gain,dispose(){
    const index=bus.waiting?.indexOf(src)??-1
    if(index>=0)bus.waiting.splice(index,1)
    else src.stop()
    src.disconnect();f.disconnect();gain.disconnect()
  }}
}
