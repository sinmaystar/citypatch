"""Non-playable context for the overview camera. Coarse 40 metre
terrain, coastline and land-cover derived from neighbouring open data.
In metres, same projection, no exteriors or roads outside the atlas.
"""
import sys, math, gzip, concurrent.futures, subprocess, zlib
sys.path.insert(0,'cities/singapore/geo')
from reflectance import download,D
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from pathlib import Path
def image_tile(pt):
    x,y=pt
    file=D/f'terrain{x}-{y}.png'
    if not file.exists():
        subprocess.run(['curl','--retry','3','--retry-delay','2','--max-time','60','-fsSL',f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png','-o',str(file)],check=True)
    im=np.array(Image.open(file),dtype=np.float32)
    return im[:,:,0]*256+im[:,:,1]+im[:,:,2]/256-32768

def dem(lon,lat):
    u=(lon/360+.5)*4096
    v=(.5-np.arcsinh(np.tan(np.radians(lat)))/(2*np.pi))*4096
    a,b=math.floor(u.min()),math.floor(u.max())
    c,e=math.floor(v.min()),math.floor(v.max())
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        z=np.block([list(pool.map(image_tile,[(x,y) for x in range(a,b+1)])) for y in range(c,e+1)])
    xy=np.array(np.meshgrid((v-c)*256-.5,(u-a)*256-.5,indexing='ij'))
    return map_coordinates(z,xy,order=1,mode='nearest')
def bounds():
    return np.arange(-75520,38300,40),np.arange(-70016,24840,40)
def data():
    x,z=bounds()
    elev=dem(103.882+x/111290,1.275-z/110575)
    print('Terrestrial context',elev.shape,elev.min(),elev.max(),flush=True)
    np.save(D/'strata.npy',elev)
    download({103:(range(2,12),range(1,12)),104:(range(3),range(1,12))})
if __name__=='__main__' and 'fetch' in sys.argv:data()


# Near the survey boundary keep EVERY sample from the outer 8 m line.
# This allows the mainland to connect to the playing surface without any
# overlapping coplanar faces or vertical walls at our data boundary.
X0,X1,Z0,Z1=-37888,23544,-24576,16376
out=Path('test/output/sg-island')
def scan(x,z):
    u=(103.882+x/111290-103)*12000
    v=(2-1.275+z/110575)*12000
    channel=np.zeros((len(z),len(x),3),np.float32)
    for lon in [103,104]:
        for i in (range(2,12) if lon==103 else range(3)):
            base=(lon-103)*12000
            I=np.nonzero((u>=base+1024*i)&(u<min(base+12000,base+1024*(i+1))))[0]
            if not len(I):continue
            for j in range(1,12):
                J=np.nonzero((v>=1024*j)&(v<min(12000,1024*(j+1))))[0]
                if not len(J):continue
                block=np.frombuffer(zlib.decompress((D/f's2-{lon}-{i}-{j}.z').read_bytes()),dtype='<u2').reshape(1024,1024,4)
                rgb=np.cumsum(block,axis=1,dtype=np.uint16)
                ix=u[I].astype(int)-base-i*1024;iy=v[J].astype(int)-j*1024
                r,g,b,nir=np.moveaxis(rgb[np.ix_(iy,ix)].astype('f'),2,0)
                ndvi=(nir-r)/(nir+r+1)
                brightness=(r*.38+g*.48+b*.14)/10000
                f=np.clip((ndvi-.076)/.701,0,1)
                t=np.clip((brightness-.026)/.168,0,1)
                wet=(nir<102)|(g>nir*1.173)
                channel[np.ix_(J,I)]=np.stack((f,t,wet),axis=2)
    return channel
def build():
    from scipy.ndimage import maximum_filter,minimum_filter,median_filter,gaussian_filter
    from scipy.spatial import Delaunay
    x,z=bounds()
    s=scan(x,z);f,t,wet=np.moveaxis(s,2,0)
    elev=np.load(D/'strata.npy')
    land=median_filter(((wet==0)|(elev>11)).astype('u1'),3)
    land[(elev< -13)&(f<.02)]=0
    coast=maximum_filter(land,3)!=minimum_filter(land,3)
    y=np.where(land,np.maximum(2,elev),-4.2)
    y[coast&land.astype(bool)]=np.minimum(y[coast&land.astype(bool)],3.76)
    y=gaussian_filter(y,.42)
    # Preserve the same physical colour relationships as the core
    # terrain. Haze at the far corners softens the change in resolution.
    f=np.where((elev>11)&(wet>0),.681,f)
    t=np.where(wet>0,.246,t)
    y=y.astype('f')
    gx,gz=np.meshgrid(x,z)
    inside=(gx>X0)&(gx<X1)&(gz>Z0)&(gz<Z1)
    color=np.stack((.134-.106*f,.181-.102*f,.053-.021*f),axis=2)
    g=np.clip((f-.132)/.48,0.,1.)[...,None]
    color=color*g+(t[...,None]*np.array([.241,.225,.214])+[.102,.106,.111])*(1-g)
    color[land==0]=[.055,.07,.065]
    far=np.clip((np.hypot(gx*.867+6000,gz+5800)-24700)/48300,0.,1.)[...,None]**1.3
    color=color*(1-far*.69)+np.array([.156,.227,.245])*far*.69
    image=np.clip(color**.45455*255,0,255).astype('u1')
    image[inside]=[186,186,187]
    Image.fromarray(image).resize((1120,933)).save(out/'border-check.png')
    raw=(maximum_filter(f,3)-minimum_filter(f,3))>.37
    db=((gx-X0)//40)%2==0
    a,b=np.indices(land.shape)
    keep=coast|((land==1)&(((a%2==0)&db&raw)|((a%4==0)&(b%4==0))))
    # The region outside the game is divided into 4 strips. Include the
    # shared boundary rows on each, even the submerged sections.
    with gzip.open('cities/singapore/survey.bin.gz','rb') as bin:
        h,k=np.frombuffer(bin.read(7680*5120*2),dtype='u1').reshape(2,5120,7680)
    with gzip.open('cities/singapore/geo/material.gz','rb') as bin:
        mat=np.frombuffer(bin.read(),dtype='u1').reshape(5120,7680)
    for num,(x0,x1,z0,z1) in enumerate([(x[0],x[-1],z[0],Z0),(x[0],x[-1],Z1,z[-1]),(x[0],X0,Z0,Z1),(X1,x[-1],Z0,Z1)]):
        main=(gx>=x0)&(gx<=x1)&(gz>=z0)&(gz<=z1)
        k2=main&keep
        near=(gx>=X0-32)&(gx<=X1+32)&(gz>=Z0-32)&(gz<=Z1+32)
        k2&=~near
        p=np.column_stack((gx[k2],-gz[k2],y[k2])).astype('f')
        c=color[k2].astype('f')
        if num<2:
            U=np.arange(x0,x1+1,8)
            V=np.full_like(U,Z0 if num==0 else Z1)
        else:
            V=np.arange(Z0,Z1+1,8)
            U=np.full_like(V,X0 if num==2 else X1)
        A=(U-X0)//8;B=(V-Z0)//8
        i=(U>=X0)&(U<=X1)&(V>=Z0)&(V<=Z1)
        uv=np.array([(V-z[0])/40,(U-x[0])/40])
        cy=map_coordinates(y,uv,order=1,mode='nearest')
        cc=np.stack([map_coordinates(v,uv,order=1,mode='nearest') for v in np.moveaxis(color,2,0)],axis=1)
        idx=(B[i],A[i]);value=mat[idx]
        cy[i]=np.where(k[idx]==0,-.86-.1*h[idx],h[idx]/1.5)
        veg=(value>>4)/15;bri=(value&15)/15
        grass=np.stack((.134-.106*veg,.181-.102*veg,.053-.021*veg),axis=1)
        built=np.outer(bri,[.241,.225,.214])+[.102,.106,.111]
        blend=np.where(value>0,np.clip((veg-.15)/.512,0,1),np.isin(k[idx],[1,3,4]))[:,None]
        cc[i]=grass*blend+built*(1-blend)
        seam=np.column_stack((U,-V,cy))
        p=np.concatenate((p,seam)).astype('f')
        c=np.concatenate((c,cc)).astype('f')
        faces=Delaunay(p[:,:2]).simplices.astype('i')
        faces=faces[(p[:,2][faces]>0).any(axis=1)]
        # No vertical fences on ocean-only edges of the point cloud.
        span=np.ptp(p[:,:2][faces],axis=1)
        faces=faces[(span.max(axis=1)<475)]
        np.savez(out/('border_%d.npz'%num),points=p,faces=faces,colour=c)
        print('Neighbouring land',num,len(p),len(faces),flush=True)
if __name__=='__main__' and 'build' in sys.argv:build()

