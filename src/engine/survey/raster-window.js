// A camera-centred view into a survey raster. Keep the original texel size
// and align every upload with whole cells so moving the window cannot shift
// the shoreline. Coordinates here are in grid cells, not world metres.
export function rasterWindow(source,columns,rows,limit){
  const width=Math.min(columns,limit),height=Math.min(rows,limit)
  if(width===columns&&height===rows)return {data:source,width,height,x:0,y:0,move:()=>false}
  const data=new Uint8Array(width*height)
  const start=(cell,previous,size,extent)=>{
    const next=Math.max(0,Math.min(extent-size,Math.round(cell-size/2)))
    return Math.abs(next-previous)<=size/16?previous:next
  }
  return {data,width,height,x:NaN,y:NaN,
    move(cx,cy){
      const x=start(cx,this.x,width,columns),y=start(cy,this.y,height,rows)
      if(x===this.x&&y===this.y)return false
      for(let j=0,k=y*columns+x;j<height;j++,k+=columns){
        data.set(source.subarray(k,k+width),j*width)
      }
      this.x=x
      this.y=y
      return true
    }
  }
}
