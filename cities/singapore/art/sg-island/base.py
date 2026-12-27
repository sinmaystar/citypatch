"""Triangulated metric terrain for the editable national scene.
Run with the project's geodata Python environment from the repository root.
Keep all shore crossings, material changes and steep relief; simplify exactly
flat sea and plateau cells. Every sampled height comes from the game grid.
"""
from pathlib import Path
import numpy as np, gzip, time, sys, json
sys.path[:0]=['cities/singapore/geo','cities/singapore/art/sg-flora-estates']
from reservoirs import apply_banks,water_levels
from grounds import estate_mask
from scipy.spatial import Delaunay
from scipy.ndimage import maximum_filter,minimum_filter
d=Path('test/output/sg-island');d.mkdir(parents=True,exist_ok=True)
w,h=7680,5120
X,Z=-37888,-24576
with gzip.open('cities/singapore/survey.bin.gz','rb') as z:
    height,klass=np.frombuffer(z.read(w*h*2),dtype='u1').reshape(2,h,w)
    height,klass=height.copy(),klass.copy()
apply_banks(height,klass)
water=water_levels()
estates=estate_mask()
with open('cities/singapore/art/sg-resort/airside-height.json') as f:
    civil=json.load(f)
    assert civil['grid']==[w,h,8,1.5] and civil['origin']==[X,Z]
    raw=height.reshape(-1)
    for k,n,v in np.asarray(civil['patch']).reshape(-1,3):
        raw[k:k+n]=v
for z in range(-1464,-1431,8):
    for x in range(-3360,-3319,8):
        if (x+3342)**2+(z+1449)**2<=18**2:
            ix=(z-Z)//8,(x-X)//8
            if not klass[ix]:klass[ix]=height[ix]=3
# Read the public, planted terraces at Kranji. Lower the base where
# the more finely sampled sculpted lawn covers the terrain tiles.
def memorial_grade(x,z,y):
    j=np.where((abs(x+13781)<108)&(abs(z+15892)<152))[0]
    if not len(j):return
    with open('cities/singapore/art/sg-heritage/kranji-site.json') as inp:site=json.load(inp)
    X0,Z0,Y0,c,s=site['origin']
    u=(x[j]-X0)*c-(z[j]-Z0)*s
    v=(x[j]-X0)*s+(z[j]-Z0)*c
    def ease(t):
        f=np.clip(t,0,1)
        return f*f*(3-2*f)
    border=np.minimum.reduce([68.884-abs(u),28.211+v,122.47-v])
    lane=np.minimum.reduce([15.46-abs(u),v-76.2,150.37-v])
    fade=np.maximum(ease(border/7.683),ease(lane/6.521))
    from scipy.interpolate import RegularGridInterpolator
    fn=RegularGridInterpolator((site['bs'],site['us']),np.asarray(site['lawn']),bounds_error=False,fill_value=0.)
    lawn=Y0+fn((v,u))
    y[j]=np.where(fade>0,np.minimum(lawn-.15,lawn-.64*fade),y[j])
with gzip.open('cities/singapore/geo/material.gz','rb') as z:
    scans=np.frombuffer(z.read(),dtype='u1').reshape(h,w)
def sectors():
    start=time.time();pts=polys=count=0
    for j in range(0,h-1,256):
        for i in range(0,w-1,256):
            clip=np.s_[j:min(h,j+257),i:min(w,i+257)]
            dem=height[clip];k=klass[clip]
            if not k.any():continue
            rows,cols=dem.shape
            land=(k!=0).astype('u1')
            rim=maximum_filter(land,3)!=minimum_filter(land,3)
            relief=np.where(land,dem/1.5,water[clip]*.5-.86-.1*dem)
            a,b=np.mgrid[:rows,:cols]
            # Retain an exact seam between batches and all edge crossings.
            borders=(a==0)|(b==0)|(a==rows-1)|(b==cols-1)
            retain=borders|rim
            retain|=(abs((b+i)*8+X+13781)<108)&(abs((a+j)*8+Z+15892)<152)
            retain|=((a%12==0)&(b%12==0))&land.astype('bool')
            raw=maximum_filter(relief,5)-minimum_filter(relief,5)
            retain|=((a%4==0)&(b%4==0))&(raw>.291)&(land==1)
            retain|=((a%2==0)&(b%2==0))&(raw>3.25)&(land==1)
            # Local extrema are retained even when off the regular lattice.
            retain|=((maximum_filter(relief,3)==relief)|(minimum_filter(relief,3)==relief))&(raw>9.4)&(land==1)
            t=scans[clip]
            veg=t>>4
            boundary=(maximum_filter(veg,3).astype('i')-minimum_filter(veg,3))>=6
            retain|=boundary&(a%2==0)&(b%2==0)&(land==1)
            site=np.column_stack((b[retain],a[retain]))
            dt=Delaunay(site)
            rough=dt.simplices.astype('i')
            major=(k[retain][rough]!=0).any(axis=1)
            # Interpolation error pass. Keep road cuts seated on the terrain
            # despite a coarse grid between ridges. Work only over land.
            candidates=(land==1)&~retain
            if candidates.any():
                from scipy.interpolate import LinearNDInterpolator
                q=LinearNDInterpolator(dt,relief[retain])
                patch=q(b[candidates],a[candidates])
                err=np.abs(patch-relief[candidates])
                retain[candidates]|=err>1.05
                site=np.column_stack((b[retain],a[retain]))
                dt=Delaunay(site)
            y=relief[retain]
            rough=dt.simplices.astype('i')
            major=(k[retain][rough]!=0).any(axis=1)
            # Clockwise in east/south becomes CCW in east/north.
            tri=rough[major,::-1]
            x=X+8*(b[retain]+i)
            z=Z+8*(a[retain]+j)
            y+=np.clip(1.-((x+11755.)**2+(z+8810.677)**2)/14400.,0.,1.)**2*10.963333
            memorial_grade(x,z,y)
            mask=(x> -17235)&(x< -16980)&(z> -6490)&(z< -6209)&(y>0)
            u,v=x[mask],z[mask]
            shelf=np.hypot(np.maximum(0,abs(u+17076+(v+6430)*.399)-24),np.maximum(0,abs(v+6349)-87))
            q=np.clip((shelf-3)/29,0,1)
            blend=q*q*(3-2*q)
            y[mask]=np.minimum(y[mask],(.328+.116*np.sin(u*.136+v*.068)+.059*np.cos(v*.192)+y[mask]*.071)*(1-blend)+blend*y[mask])
            f=veg[retain].astype('f')/15
            intensity=(scans[clip][retain]&15).astype('f')/15
            ground=np.clip((f-.15)/.512,0.,1.)
            cover=k[retain]
            ground=np.where(t[retain]>0,ground,np.isin(cover,[1,3,4]))
            ground=np.maximum(ground,estates[clip][retain].astype("f")/255)
            grass=np.stack([.134-.106*f,.181-.102*f,.053-.021*f],axis=1)
            built=np.outer(intensity,[.241,.225,.214])+[.102,.106,.111]
            pigment=grass*ground[:,None]+built*(1-ground[:,None])
            pigment[cover==5]=[.511,.404,.276]
            pigment[cover==0]=[.056,.074,.063]
            used,indices=np.unique(tri,return_inverse=True)
            p=np.column_stack((x,-z,y))[used]
            assert np.isfinite(p).all()
            out={'points':p.astype('f'),'faces':indices.reshape(-1,3).astype('i'),
                'colour':pigment[used].astype('f')}
            np.savez(d/f'base_{i:04d}_{j:04d}.npz',**out)
            pts+=len(p);polys+=len(tri);count+=1
        print('Northing',-(Z+8*j),pts,polys,count,round(time.time()-start,1),flush=True)
if __name__=='__main__':sectors()
