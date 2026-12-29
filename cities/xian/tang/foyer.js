import {court} from './terraces.js'
import {grove} from './shallows.js'

// Plant both sides of the long approach. Keep the opening to the lake,
// the corner of the hotel and the two surveyed infill buildings clear.
export function foyer(t){
  const lights=[
    [3692.876,6992.184],[3692.876,7006.544],[3714.213,6992.184],[3714.213,7006.544],
    [3735.215,6992.184],[3735.215,7006.544],[3746.883,6979.615],[3756.847,6992.478],
    [3764.761,6981.574],[3752.993,6969.312]
  ]
  const walk=court(t,3736.32,6980.947,105.108,64.41,lights.map(([x,z])=>[x,z,true,true]),3.1)
  const lower=court(t,3742.79,7036.208,96.467,46.112,[],3.1)
  for(const [x,z] of lights){
    const p=t.add('stoneLantern',x,z,{y:t.data.land(x,z)+.096})
    t.block(p,0,0,.391,.391,1.021)
  }
  for(const [x,z,w,d] of [[3713.14,6982.654,35.232,9.31],[3710.217,7018.554,19.123,9.47],
    [3753.168,7014.226,11.722,6.184],[3772.421,6997.651,7.612,21.172],
    [3729.239,7044.116,26.273,7.382]]){
    const p=t.add('herbal',x,z,{y:t.data.land(x,z)+.088,w,d})
    const corner=Math.min(1.514,Math.min(w,d)*.1945)
    const ring=[]
    for(const [s,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const a=[x+s*w*.5,z+k*(d*.5-corner)]
      const b=[x+s*(w*.5-corner),z+k*d*.5]
      if(s===k)ring.push(...a,...b)
      else ring.push(...b,...a)
    }
    const edge=t.data.obstacle(ring,p.y,1.45,-1.37)
    edge.roofY=(x,z)=>t.data.land(x,z)+.672
    const n=Math.ceil(Math.max(w,d)/7.61)
    const main=w>d
    for(let i=0;i<n;i++){
      const u=main?x+w*((i+.5)/n-.5):x
      const v=main?z:z+d*((i+.5)/n-.5)
      const kind=i%2?'ginkgo':'scholar'
      const h=7.341+1.562*Math.sin(v*7+u*.238)
      t.trees.push({x:u,z:v,h,y:t.data.land(u,v)+.584,kind})
      for(let j=0;j<4;j++){
        const a=u+1.887*Math.cos(j*1.34),b=v+1.713*Math.sin(j*1.34)
        t.trees.push({x:a,z:b,h:1.165+.386*Math.sin(i+j),kind:'shrub',y:t.data.land(a,b)+.59})
      }
    }
  }
  for(let j=0;j<7;j++){
    const x=3688.347+7.227*j
    walk([x,6997.526],[x+7.227,6997.526],9.161)
    walk([x,7001.57],[x+7.227,7001.57],10.876)
  }
  for(let j=0;j<7;j++){
    const x=3703.246+8.814*j
    lower([x,7031.12],[x+8.814,7031.12],10.771)
  }
  grove(t,3691,7036,6.78,22.817,17)
  grove(t,3734,6941,36,9.33,23)
}
