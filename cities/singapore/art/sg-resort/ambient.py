"""Bake short-range contact onto three horizontal terraces.

A vertical BVH probe finds the distance to the lower surface of actual
furniture, planters, structure and roofs. Contact darkens near the object
and disperses with height. Game sunlight and moving leaves remain live.
"""
from workshop import *
import numpy as np
from mathutils.bvhtree import BVHTree
def blur(values,n):
    out=values
    for i in range(2):
        for a in (0,1):
            q=np.swapaxes(out,a,0)
            padded=np.pad(q,((n+1,n),(0,0)),mode='edge')
            acc=np.cumsum(padded,axis=0,dtype=np.float64)
            out=np.swapaxes((acc[2*n+1:]-acc[:-2*n-1])/(2*n+1),a,0)
    return out
def bake(fields=None):
    vertices=[];ids=[]
    for b in batches:
        if not b.export or not hasattr(b,'ob'):continue
        data=b.ob.data
        k=len(vertices)
        vertices.extend(v.co.copy() for v in data.vertices)
        ids.extend(tuple(j+k for j in p.vertices) for p in data.loop_triangles)
    bvh=BVHTree.FromPolygons(vertices,ids,all_triangles=True)
    maps=[]
    for key,x,z,y,w,h,scale,far in fields or [
      ('deck',-168,-39,207.231,352,76,.20,5.1),
      ('roof',-358,-261,24.989,584,218,.458,8.1),
      ('walk',-341,-311,.274,609,245,.473,10.1)]:
        W=ceil(w/scale);H=ceil(h/scale)
        trace=bvh.ray_cast
        found=np.full((H,W),20.,dtype=float)
        out=np.empty((H,W),dtype='uint8')
        ray=Vector((0,0,1))
        for j in range(H):
            J=-(z+(j+.5)*scale)
            for i in range(W):
                point=(x+(i+.5)*scale,J,y)
                hit=trace(point,ray,far)[3]
                if hit is not None:found[j,i]=hit
        near=np.exp(-found*.81)
        mid=np.exp(-found*.427)
        occluded=.44*blur(near,1)+.37*blur(mid,max(1,int(.61/scale)))+.24*blur(mid,max(2,int(1.39/scale)))
        # A small shadow halo remains under planting even when the much
        # higher, moving leaf canopies are rendered in another draw.
        for X,Y,Z,kind,d,k in palms:
            if abs(y-Y)>1:continue
            u=round((X-x)/scale);v=round((Z-z)/scale)
            r=ceil(3.71/scale)
            ux=max(0,u-r);vx=max(0,v-r)
            ax=min(W,u+r+1);bx=min(H,v+r+1)
            if ux>=ax or vx>=bx:continue
            U=np.arange(ux-u,ax-u)*scale
            V=np.arange(vx-v,bx-v)*scale
            occluded[vx:bx,ux:ax]+=.429*np.exp(-.307*(U[None,:]**2+V[:,None]**2))
        out[:]=np.clip(np.rint((1-.63*occluded)*127),41,127).astype('uint8')*2
        data=zlib.compress(out.tobytes(),7)
        maps.append([key,W,H,x,z,W*scale,H*scale,base64.b64encode(data).decode('ascii')])
        print('Contact field',key,W,H,len(data)//1024,'KiB',flush=True)
    return maps
