"""The 78 m concrete tower and the suspended three-storey head.
The mapped ring measures the widest part of the bowl. The shaft below
it is recessed so players can walk across the forecourt beneath it.
"""
from airside_common import *
import bmesh

def build():
    siteX,siteZ=site['tower']['center']
    foot=ground(siteX,siteZ)
    top=81.112
    shell=Kit('Changi Tower / central shaft and bowl',5350)
    trim=Kit('Changi Tower / glazing and edge bands',2060)
    close=Kit('Changi Tower / walkways and tiled soffit',584)
    lamp=Kit('Changi Tower / night beacons',3708,False)
    P=pivot(siteX,0,siteZ)
    def radial(a,r,y):return P(cos(a)*r,y,sin(a)*r)
    def lathe(k,col,r,z,R,Z,n=64,smooth=True):
        k.patch(col,n,1,lambda u,v:radial(-u*tau,mix(r,R,v),mix(z,Z,v)),smooth)
    def lip(k,col,r,y,h=.14,d=.176):
        lathe(k,col,r-d,y,r,y)
        lathe(k,col,r,y,r,y+h)
        lathe(k,col,r,y+h,r-d,y+h)
    def ribbed(k,col,r,y,n=64,s=.03):
        for j in range(n):
            a=j*tau/n;b=a+tau/n
            k.rod(col,radial(a,r,y),radial(b,r,y),s)
    # A compact public entrance and a plinth with several recessed
    # doors. Do not close off the whole ground projection of the head.
    sill(shell,precast,siteX,siteZ,8.43,foot-1.431,foot+.173,48)
    sill(shell,linen,siteX,siteZ,7.847,foot+.162,foot+4.98,48,7.823)
    lip(trim,dark,7.904,foot+.191,.451,.153)
    lip(trim,white,8.191,foot+4.291,.587,.494)
    lip(lamp,strip,7.883,foot+4.164,.066,.079)
    for j in range(24):
        a=j*tau/24
        f=pivot(*radial(a,7.766,foot),a+pi*.5)
        trim.box(dark,0,2.297,0,1.901,3.277,.172,f)
        trim.box(pool,0,2.294,-.111,1.761,3.116,.07,f)
        close.box(steel,0,2.482,-.166,1.812,.067,.051,f)
        if j%6==0:
            close.box(white,0,3.843,-.829,2.776,.22,1.766,f)
            for side in [-1,1]:
                close.box(bright,.079*side,1.626,-.23,.034,2.804,.083,f)
                close.box(nickel,.949*side,1.713,-.257,.131,3.332,.284,f)
    # Long full-height blue risers repeat in four paired groups. Between
    # them the cast concrete faces have narrow reveal joints at each lift.
    baseY=foot+4.91
    sill(shell,seal,siteX,siteZ,4.573,baseY-.394,50.941,48)
    for j in range(24):
        a=j*tau/24
        f=pivot(*radial(a,4.718,0),a+pi*.5)
        tall=50.244-baseY
        if j%6 in (1,2):
            trim.box(pool,0,baseY+tall*.5,-.049,1.198,tall,.138,f)
            trim.box(nickel,.596,baseY+tall*.5,-.144,.097,tall,.151,f)
            for i in range(17):
                h=baseY+(i+.5)*tall/17
                trim.box(bright,0,h,-.123,1.163,.117,.102,f)
                lamp.box(ice,0,h-.221,-.121,.924,.103,.031,f)
            for q in [-1,1]:lamp.box(ice,q*.509,baseY+tall*.5,-.138,.038,tall,.047,f)
        else:
            shell.box(linen if j%5 else white,0,baseY+tall*.5,-.091,1.238,tall,.443,f)
            trim.box(precast,.613,baseY+tall*.5,-.289,.043,tall,.084,f)
            if j%6 in [0,3]:lipCol=white
            else:lipCol=precast
            for h in range(11,50,3):
                close.box(lipCol,0,h,-.309,1.24,.021,.018,f)
    for i in range(4):
        a=pi*.5*i+pi*.121
        close.box(steel,0,0,0,2.24,.432,.47,pivot(*radial(a,5.017,baseY+.695),a+pi*.5))
    lip(shell,white,5.416,48.987,.818,.611)
    # The broad, canted underside is split into precast panels with
    # champagne strips at the outer edge and a shadow line at the throat.
    bowl=[(5.,49.711),(5.551,49.982),(6.353,50.358),(8.923,51.611),
          (11.923,53.711),(12.733,54.374),(12.974,54.972)]
    for (r,y),(u,h) in zip(bowl,bowl[1:]):
        lathe(shell,linen,r,y,u,h)
    for j in range(64):
        points=[radial(j*tau/64,r+.018,y-.017) for r,y in bowl]
        pipe(close,precast,points,.031)
    lip(trim,ash,13.016,54.884,.287,.386)
    lip(trim,white,13.131,55.103,.453,.423)
    lip(lamp,strip,13.146,55.327,.066,.063)
    # Ribbon windows, louvred service floor, observation glazing.
    for l,(r,b,t,R) in enumerate([(12.722,55.512,57.159,12.887),
                                 (12.615,58.042,59.781,12.615),
                                 (10.861,61.426,65.237,12.194)]):
        lathe(shell,[teal,azure,pool][l],r,b,R,t,48,False)
        for j in range(48):
            a=j*tau/48.
            trim.rod(dark if l==2 else nickel,radial(a,r+.027,b),radial(a,R+.027,t),.071,.092,5)
            if l!=2:
                close.rod(bright,radial(a+.063,r+.063,b),radial(a+.063,R+.063,t),.043)
            else:
                close.rod(nickel,radial(a,r+.057,b),radial(a,R+.134,t),.055)
        if l==0:
            lip(shell,precast,13.054,t,.837,.607)
            lip(trim,white,13.206,t+.392,.231,.311)
        elif l==1:
            lip(shell,dark,12.89,t,.841,2.26)
            lip(trim,white,13.131,t+.471,.414,.591)
            lathe(shell,nickel,12.927,60.654,10.621,61.453)
            for k in range(7):ribbed(trim,bright,12.751,b+.11+.225*k,48,.056)
        else:
            lip(shell,dark,12.401,t,.662,.382)
            lip(trim,bright,12.478,t+.622,.155,.522)
            lathe(shell,white,12.362,66.047,9.554,66.897)
    # Maintenance walkways and slender perimeter protective rails.
    for z,r in [(57.763,13.206),(60.481,13.102),(66.052,12.331)]:
        for j in range(48):
            a=j*tau/48.
            close.rod(bright,radial(a,r,z),radial(a,r,z+.853),.035)
            if j%8==0:signal(lamp,warn,radial(a,r,z+.917),.103,.195)
        for h in (.411,.821):ribbed(close,bright,r,z+h,48,.034)
    lip(lamp,ice,10.971,61.491,.417,.102)
    lip(lamp,strip,12.427,65.504,.147,.134)
    sill(shell,seal,siteX,siteZ,9.584,66.861,69.583,48)
    lip(trim,dark,9.825,67.222,.697,.361)
    for j in range(8):
        a=j*pi/4
        f=pivot(*radial(a,9.133,0),a+pi*.5)
        trim.box(nickel,0,68.225,-.273,1.167,1.591,.437,f)
        trim.box(precast,0,68.676,-.693,.696,.441,.833,f)
        pole=71.514+1.261*noise(j)
        trim.rod(dark,f(.187,69.276,0),f(.187,pole,0),.064,.033)
        close.rod(nickel,f(.187,pole-.132,0),f(.187,pole+.916,0),.029)
        signal(lamp,warn,f(.187,pole+.883,0))
    sill(shell,seal,siteX,siteZ,7.921,69.578,70.364,46)
    lip(trim,bright,8.027,69.477,.146,.573)
    lip(lamp,ice,7.979,70.307,.113,.171)
    sill(shell,white,siteX,siteZ,5.233,70.313,72.013,42)
    lip(trim,dark,5.461,71.613,.479,.371)
    lip(lamp,strip,5.476,71.733,.131,.246)
    # Panel joints follow an icosahedral subdivision on the radome,
    # without a false seam or a pinched texture pole at its apex.
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=4,radius=5.139)
    frost=surface('Radome composite panels',0xF4F1E9,45,.443,.152)
    haze=surface('Radome alternate panels',0xEDECE5,45,.418,.161)
    z0=top-5.139
    def at(v):return P(v.co.x,z0+v.co.z,-v.co.y)
    for j,face in enumerate(bm.faces):
        shell.polygon(haze if noise(j)<.41 else frost,*[at(v) for v in face.verts])
    for e in bm.edges:
        if min(v.co.z for v in e.verts)>-4.396:close.rod(precast,*[at(v) for v in e.verts],.016)
    bm.free()
    for j in range(12):
        a=j*tau/12
        f=pivot(*radial(a,11.161,foot),a+pi*.5)
        close.box(nickel,0,.221,0,.628,.441,.412,f)
        lamp.box(strip,0,.457,0,.552,.066,.263,f)
    volume(ellipse(P,13.2,13.2),52.84,66.893)
    volume(ellipse(P,9.73,9.73),66.888,70.633)
    volume(ellipse(P,5.21,5.21),70.324,81.113)
    volume(ellipse(P,4.96,4.96),foot-.433,52.842)
    volume(ellipse(P,7.91,7.91),foot-.126,foot+5.)

