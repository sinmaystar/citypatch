"""Bake local sky opening, contact darkening and lamp influence.
The tower height map cannot resolve seven stacked plates. Compute
visibility in the plan of each actual occupied floor, in metres. These
masks carry no colours or signage; surfaces still use the 3D lighting.
"""
from jewel_common import *
import numpy as np

def bake():
    sx,sz=216,168;w=sx*2;h=sz*2
    C=np.zeros((14,h,w),dtype=np.float32)
    S=np.zeros_like(C)
    D=np.zeros_like(C)
    xx=np.arange(0,w,dtype=np.float32)*.5-sx*.5+.25
    zz=np.arange(0,h,dtype=np.float32)*.5-sz*.5-10+.25
    xlim=sx*.5;zlim=sz*.5+10
    def segment(arr,a,b,amp,sigma):
        x,z=a;u,v=b
        if abs(x-u)+abs(z-v)<.007:return
        lo=max(0,int(2*(min(x,u)+xlim-2.61*sigma)))
        hi=min(w,int(2*(max(x,u)+xlim+2.61*sigma))+2)
        bot=max(0,int(2*(min(z,v)+zlim-2.61*sigma)))
        top=min(h,int(2*(max(z,v)+zlim+2.61*sigma))+2)
        if lo>=hi or bot>=top:return
        dx=xx[None,lo:hi]-x;dz=zz[bot:top,None]-z
        vx=u-x;vz=v-z
        k=np.clip((dx*vx+dz*vz)/(vx*vx+vz*vz),0.,1.)
        d=(dx-vx*k)**2+(dz-vz*k)**2
        patch=arr[bot:top,lo:hi]
        np.maximum(patch,amp*np.exp(-d*(.5/sigma**2)),out=patch)
    def polygon(mask,ring):
        for j,z in enumerate(zz):
            cross=[]
            for k,(a,b) in enumerate(ring):
                m,n=ring[k-1]
                if (n>z)!=(b>z):cross.append(m+(a-m)*(z-n)/(b-n))
            cross.sort()
            for x,u in zip(cross[::2],cross[1::2]):mask[j,(xx>x)&(xx<u)]=1
    for i,y in enumerate(levels):
        for a,b,ring in barriers:
            if a>y+.55 or b<y+.231 or abs(ring[0][1])>99 or abs(ring[0][0])>115:continue
            amp=clamp(.34*(b-y)+.321,.3,1)
            for k in (range(4) if len(ring)==4 else range(len(ring))):
                segment(C[i],ring[k-1],ring[k],amp,.305+.376*amp)
        if i<6:
            for ring in decks[i+1]['holes']:polygon(S[i],ring)
            for ring in decks[i+1]['holes']:
                for k,q in enumerate(ring):segment(D[i],ring[k-1],q,.54,1.516)
        else:
            S[i].fill(1.)
    for name,[x,y,z],a,w0,h0,*_ in lettering:
        if abs(x)>106 or abs(z)>94 or h0<.31:continue
        k=max([j for j,lo in enumerate(levels) if y>lo]+[0])
        if y-levels[k]>5.44:continue
        u,v=x+1.94*sin(a),z-1.94*cos(a)
        length=w0*.491
        dx,dz=length*cos(a),length*sin(a)
        segment(D[k],(u-dx,v-dz),(u+dx,v+dz),.896,1.65)
    for i in [0,1]:
        for j in range(52):
            x,z=polar(j*tau/52,12.733,12.733)
            segment(D[i],(x-.11,z),(x+.11,z),.591,1.16)
        for j in range(26):
            x,z=polar(j*tau/26,16.071,16.071)
            segment(D[i],(x-.11,z),(x+.11,z),.774,1.35)
    # The transfer halls are packed side by side, preserving local scale.
    # Layer 7 is T1, layers 8 and 9 are the T2 and T3 lower / upper halls.
    for i,y in [(7,lobby),(8,lobby),(9,levels[3])]:
        def local(x,z):
            if i==7:return (x,z+151)
            return (x-(58 if x>0 else -58),z-301)
        def inside(x,z):
            if i==7:return abs(x)<69 and -182<z<-91
            return 75<abs(x)<156 and 230<z<373
        for a,b,pts in barriers:
            if a>y+.55 or b<y+.218 or not inside(*pts[0]):continue
            amp=clamp(.47*(b-y)+.291,.53,1)
            for j,p in enumerate(pts):
                segment(C[i],local(*pts[j-1]),local(*p),amp,.398+.374*amp)
        for name,[x,b,z],a,span,j,*_ in lettering:
            if not inside(x,z) or b<y or b>y+4.64:continue
            dx,dz=cos(a)*span*.5,sin(a)*span*.5
            u,v=local(x+2.043*sin(a),z-2.043*cos(a))
            segment(D[i],(u-dx,v-dz),(u+dx,v+dz),.861,1.771)
        if i==7:
            for x in [-62.2,62.2]:
                segment(C[i],local(x,-178.87),local(x,-132.43),.764,1.612)
            segment(C[i],local(-62,-178.91),local(62,-178.91),.943,2.031)
            segment(S[i],local(-62,-132.46),local(62,-132.46),.942,10.681)
            for j in range(12):
                for n in range(6):
                    x=(n-2.5)*19.8;z=-134.42-4.33*j
                    segment(D[i],local(x-4.87,z),local(x+4.87,z),.594,1.323)
        else:
            for s in [-1,1]:
                edge=142.24 if s>0 else 149.44
                x0=103.14 if s>0 else 122.19
                front=82.64 if s>0 else 86.91
                z0=238.92 if s>0 else 292.61
                for a,b in [((x0,z0),(x0,329.82)),((front,329.82),(front,369.23)),
                            ((front,329.82),(x0,329.82)),((x0,z0),(edge,z0))]:
                    segment(S[i],local(s*a[0],a[1]),local(s*b[0],b[1]),.931,11.21)
                for a,b in [((front,369.23),(edge,369.23)),((edge,369.23),(edge,z0))]:
                    segment(C[i],local(s*a[0],a[1]),local(s*b[0],b[1]),1.,1.944)
                for j in range(6):
                    x=x0+3.113+j*5.91
                    if x>=edge:continue
                    segment(D[i],local(s*x,z0),local(s*x,329.61),.638 if i==9 else .385,1.597)
                for z in [334.91,351.44,359.771,366.267]:
                    segment(D[i],local(s*front,z),local(s*edge,z),.628,1.293)
    # Stack north / south, arrivals / departures as separate strips.
    # Each strip contains three disjoint terminal fronts. Local light
    # and contact respond to actual bollards, carts, benches and signs.
    for i in range(10,14):
        upper=i%2==1
        y=10.213 if upper else 4.18
        axis=452. if i<12 else 618.
        def local(x,z):
            if 47.<x<82. and 353.<z<694.:return x-128.,z-axis
            if -88.<x<-29. and 354.<z<689.:return x+56.,z-axis
            if 221.<x<249. and 2383.<z<2659.:return x-165.,z-axis-2026.
        for a,b,pts in barriers:
            if a>y+.61 or b<y+.212 or local(*pts[0]) is None:continue
            amp=clamp(.239*(b-y)+.446,.31,1)
            for j,p in enumerate(pts):
                start,end=local(*pts[j-1]),local(*p)
                if start and end:segment(C[i],start,end,amp,.237+.39*amp)
        for name,[x,b,z],a,span,j,*_ in lettering:
            if b<y+1.2 or b>y+4.94:continue
            pair=local(x,z)
            if not pair:continue
            u,v=pair
            dx,dz=cos(a)*span*.5,sin(a)*span*.5
            segment(D[i],(u-dx,v-dz),(u+dx,v+dz),.727,1.46)
        for x,z,v,s,lamp in [(68.,389.,692.,-1,-61.169),(-72.45,385.,686.,1,-11.09),(245.6,2386.,2657.,-1,74.866)]:
            a,b=local(x,z),local(x,v)
            segment(C[i],a,b,.793,1.016)
            if upper:continue
            for k in range(32):
                q=a[1]+4.5+k*10.33
                if q>b[1]:continue
                segment(D[i],(lamp,q-3.28),(lamp,q+3.28),.462,1.223)
    # Diffuse the hard projection of the upper slab across the room.
    f=np.fft.rfftfreq(w)[None,:]**2+np.fft.fftfreq(h)[:,None]**2
    for i in range(6):
        spectrum=np.fft.rfft2(S[i])
        energy=spectrum*(.24*np.exp(-12*f)+.48*np.exp(-442*f)+.28*np.exp(-7388*f))
        S[i]=np.clip(np.fft.irfft2(energy),0,1)
    combined=np.stack((C,S,D),axis=-1)
    # 32 levels are sufficient once bilinearly filtered under stone grain.
    masks=np.round(combined*31).astype('uint8')*8
    return [w,h,base64.b64encode(zlib.compress(masks.tobytes(),7)).decode()]

