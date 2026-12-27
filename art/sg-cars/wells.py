"""Trim seats, carpets and door cards to the four wheel tubs.

Surface clipping happens once in the workshop. A shallow inboard shell
follows the same polygonal arch as the painted body. Intersections get
fresh normals and UVs. Rebuilding the index table also eliminates vertices
belonging to discarded sections of cloth.
"""
from skin import *
def shell(m,h,axle,s):
    start=m.F if axle<0 else m.R
    x=m.narrow-.369
    planes=[(s,0,0,x),(0,0,1,start-m.arch-.019),(0,0,-1,-start-m.arch-.019)]
    outline=h.cuts(axle)[1:-1]
    for (z,y),(b,f) in zip(outline,outline[1:]):
       # Follow the angular profile only on an SUV with squared-off arches.
       if 'angular' not in m.option:break
       ny,nz=unit((z-b,f-y,0))[:2]
       planes.append((0,ny,nz,ny*y+nz*z-.006))
    if 'angular' not in m.option:
       for a in linspace(0,pi,12)[1:-1]:
          ny,nz=-sin(a),cos(a)
          planes.append((0,ny,nz,m.height*ny+start*nz-m.arch-.007))
    return (s,x,start,m.arch+.026,m.height+m.arch+.023,planes)

def cutCabin(k,h):
    m=h.m
    slabs=[shell(m,h,a,s) for a in (-1,1) for s in (-1,1)]
    out=Part(k.name,k.level)
    points=[(*mul(v,.0001),*mul(v[3:6],1/32767),v[8]/255,v[9]/127) for v in k.v]
    def mask(row,planes):
       poly=row
       exterior=[]
       for x,y,z,t in planes:
          d=[x*p[0]+y*p[1]+z*p[2]-t for p in poly]
          if max(d)<0:return [row]
          if min(d)>=0:continue
          inside=[];off=[]
          for i,v in enumerate(poly):
              if (d[i]>=0)!=(d[i-1]>=0):
                 q=d[i-1]/(d[i-1]-d[i])
                 hit=tuple(mix(a,b,q) for a,b in zip(poly[i-1],v))
                 inside.append(hit);off.append(hit)
              (inside if d[i]>=0 else off).append(v)
          if len(off)>=3:exterior.append(off)
          poly=inside
          if len(poly)<3:return [row]
       return exterior
    for j,(idx,label) in enumerate(k.pieces):
       out.use(label)
       end=k.pieces[j+1][0] if j+1<len(k.pieces) else len(k.i)
       for t in range(idx,end,3):
           a,b,c=k.i[t:t+3]
           col,out.pivot=k.v[a][6:8]
           tri=points[a],points[b],points[c]
           polys=[tri]
           for side,x,z,r,y,planes in slabs:
              if not polys:break
              if tri[0][1]>y and tri[1][1]>y and tri[2][1]>y:continue
              if side*tri[0][0]<x and side*tri[1][0]<x and side*tri[2][0]<x:continue
              if min(tri[0][2],tri[1][2],tri[2][2])>z+r or max(tri[0][2],tri[1][2],tri[2][2])<z-r:continue
              polys=[part for row in polys for part in mask(row,planes)]
           for patch in polys:
              f=[out.vertex(p[:3],unit(p[3:6]),col,p[6:]) for p in patch]
              for n in range(1,len(f)-1):out.tri(f[0],f[n],f[n+1])
    k.v=out.v;k.i=out.i;k.map=out.map;k.pieces=out.pieces;k.pivot=0

