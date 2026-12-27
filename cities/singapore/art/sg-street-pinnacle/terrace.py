"""Editable Cycles counterpart to the shared in-game sports fixture.

The terrace is surveyed as one piece in the architecture scene. A game
visitor gets the same court through sg-street-court-model and can shoot.
"""
from math import cos,sin,pi,acos

def install(data,frame,materials,paint,collection):
 x,z,a,y=data['court']
 b=frame()
 ca,sa=cos(a),sin(a)
 def p(u,v,h=0):return (x+ca*u+sa*v,y+.015+h,z+sa*u-ca*v)
 def box(i,u,v,h,w,l,t):
  b.box(i,p(u,v,h),w,t,l,(ca,sa))
 def add(name,hex):
  materials.append(paint(name,hex,11))
  return len(materials)-1
 red=add('Run-off','a04f3b')
 green=add('Acrylic main court','4e805f')
 blue=add('Acrylic key','3b6d88')
 white=add('Court enamel','f1f0e4')
 orange=add('Enamel rim','df4722')
 mesh=add('Twine','e8e6d5')
 box(red,0,0,-.006,17.217,30.482,.012)
 box(green,0,0,.0007,15,28,.0014)
 def line(u,v,w,d):box(white,u,v,.005,w,d,.002)
 def tick(cx,cz,r,u,v,k=48,dash=False):
  for j in range(k):
   if dash and j%2==0:continue
   a=u+(v-u)*j/k
   d=u+(v-u)*(j+1)/k
   b.face(white,[p(cx+rr*cos(t),cz+rr*sin(t),.005) for t,rr in [(a,r-.025),(d,r-.025),(d,r+.025),(a,r+.025)]])
 line(0,0,15,.05)
 tick(0,0,1.8,0,2*pi,64)
 centre=[p(1.8*cos(j*pi/36),1.8*sin(j*pi/36),.0031) for j in range(72)]
 b.face(blue,centre)
 for sign in [-1,1]:
  line(0,sign*14,15.05,.05)
  line(sign*7.5,0,.05,28.05)
  box(blue,0,11.1*sign,.0024,4.9,5.8,.0016)
  line(0,8.2*sign,4.9,.05)
  corners=7.5-.534*1.635
  d=acos(corners/6.75)
  rim=12.425
  end=rim-6.75*sin(d)
  tick(0,rim*sign,6.75,-sign*d,-sign*(pi-d),112)
  tick(0,8.2*sign,1.8,0,-sign*pi)
  tick(0,8.2*sign,1.8,0,sign*pi,32,True)
  tick(0,rim*sign,1.3,0,-sign*pi)
  for side in [-1,1]:
   line(2.45*side,sign*11.1,.05,5.8)
   line(corners*side,sign*(14+end)/2,.05,14-end)
   line(1.3*side,sign*(rim+.192),.05,.384)
   for t in [1.75,2.65,3.55,4.45]:
    line(2.51*side,sign*(14-t),.121,.05 if t!=2.65 else .109)
  def block(i,u,h,v,w,t,d):box(i,u,sign*v,h,w,d,t)
  def tube(i,start,end,r,n=8):
   b.pipe(i,p(start[0],sign*start[2],start[1]),p(end[0],sign*end[2],end[1]),r,n)
  board=12.8
  post=14.225
  block(16,0,.032,post,.372,.061,.391)
  block(20,0,1.652,post,.196,3.301,.183)
  block(20,0,3.26,13.526,.151,.143,1.502)
  tube(20,[0,2.139,post],[0,3.219,board+.148],.058)
  block(white,0,3.425,board+.025,1.8,1.05,.05)
  for u in [-.869,.869]:block(1,u,3.425,board-.003,.051,1.041,.009)
  for h in [2.93,3.92]:block(1,0,h,board-.003,1.77,.049,.009)
  for u in [-.27,.27]:block(1,u,3.275,board-.004,.049,.45,.009)
  for h in [3.075,3.475]:block(1,0,h,board-.004,.58,.049,.009)
  block(orange,0,3.03,board-.08,.166,.062,.155)
  block(orange,0,3.02,board-.023,.209,.148,.044)
  for side in [-1,1]:
   block(20,.521*side,3.414,board+.071,.048,.875,.056)
   for v in [-1,1]:tube(20,[0,3.254,13.626],[.521*side,3.417+.375*v,board+.077],.029)
   tube(orange,[.071*side,2.969,board-.055],[.116*side,3.041,rim+.202],.013)
  def q(j):return [.234*cos(j*pi/24),3.041,rim+.234*sin(j*pi/24)]
  for j in range(48):tube(orange,q(j),q(j+1),.009,8)
  radii=[.23,.199,.159,.136,.133,.146]
  heights=[3.028,2.94,2.828,2.74,2.657,2.606]
  def knot(i,j):
   a=(i+(j%2)*.5)*pi/6;r=radii[j]
   return [cos(a)*r,heights[j],rim+sin(a)*r]
  for i in range(12):
   for j in range(5):
    tube(mesh,knot(i,j),knot(i,j+1),.0036,5)
    tube(mesh,knot(i,j),knot(i+(1 if j%2 else -1),j+1),.0036,5)
   tube(mesh,knot(i,5),knot(i+1,5),.0036,5)
 b.make('Court • acrylic, steel and knotted nets',collection)

