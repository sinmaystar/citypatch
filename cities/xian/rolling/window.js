// A small figure at the end window. The spare strip below the fleet
// number holds the silhouette in RGB with transparent space around it.
export function passenger(g){
  g.save()
  g.translate(769,1514)
  g.beginPath()
  g.rect(-33,-20,66,40)
  g.clip()
  function fill(d,color){
    g.fillStyle=color
    g.fill(new Path2D(d))
  }
  fill('M-29 29L-26 16Q-22 11-8 9L7 8Q26 9 30 24Z','#3a4956')
  fill('M-6 6L-9 10L-1 19L7 10L5 4Z','#91675a')
  fill('M-9 11L-2 17L6 10L11 10L1 23H-6Z','#bbb7aa')
  fill('M-14 10Q-17 2-12-10C-11-19 4-22 11-13Q17-6 11 5L16 13L9 16L3 1L-10 15L-17 17Z','#242028')
  fill('M-9-4Q-4-5-1-13Q3-7 10-5L8 4L4 9L-2 9L-8 4Z','#be8771')
  fill('M1-9L9-5L8 3L5 7L2 6L-1 2L1-3Z','#e9b38e')
  fill('M-8-2L-2-2L-3 0L-8-1ZM2-2L8-3L7-1L3 0Z','#453946')
  fill('M-1-1L-2 3L2 3Z','#805247')
  fill('M-4 5L4 5L1 6L-3 6Z','#7a4240')
  fill('M-12-6Q-12-17 0-17L-6-12L-9-5Z','#3d3634')
  g.restore()
}
