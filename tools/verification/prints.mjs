// Decode the downloaded file independently of the album UI. Compare a
// downsampled version to the visible thumbnail to catch a stale original.
export async function comparePrint(p,bytes,selector){
  return p.locator(selector+' img').evaluate(async(img,data)=>{
    const original=new Image()
    original.src='data:image/jpeg;base64,'+data
    await Promise.all([original.decode(),img.decode()])
    const ctx=document.createElement('canvas').getContext('2d')
    const sample=source=>{
      ctx.drawImage(source,0,0,56,40)
      return ctx.getImageData(0,0,56,40).data
    }
    const a=sample(original),b=sample(img)
    let delta=0,sum=0,sq=0
    for(let i=0;i<a.length;i+=4){
      const y=(a[i]+a[i+1]+a[i+2])/3
      sum+=y;sq+=y*y
      for(let j=i;j<i+3;j++)delta+=Math.abs(a[j]-b[j])
    }
    const n=a.length/4
    return {width:original.width,height:original.height,thumbnail:[img.naturalWidth,img.naturalHeight],
      difference:delta/(n*3),contrast:Math.sqrt(sq/n-(sum/n)**2)}
  },bytes.toString('base64'))
}
